package com.shatranjam.backend.tournament;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class TournamentService {
    private static final Logger logger = LoggerFactory.getLogger(TournamentService.class);
    private static final String API_BASE_URL = "https://lichess.org/api/broadcast";
    private static final String LIST_URL = API_BASE_URL + "?nb=100";
    private static final Pattern PGN_TAG = Pattern.compile(
            "(?m)^\\[([A-Za-z][A-Za-z0-9_]*)\\s+\"((?:\\\\.|[^\"])*)\"]\\s*$");
    private static final Duration COMPLETION_GRACE_PERIOD = Duration.ofHours(12);

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public TournamentService(
            @Qualifier("newsRestClient") RestClient restClient,
            ObjectMapper objectMapper) {
        this.restClient = restClient;
        this.objectMapper = objectMapper;
    }

    public TournamentListResponse getTournaments() {
        List<TournamentSummary> tournaments = new ArrayList<>();
        List<TournamentSourceStatus> sources = new ArrayList<>();

        try {
            String ndjson = fetch(LIST_URL, "application/x-ndjson");
            for (String line : ndjson.split("\\R")) {
                if (line.isBlank()) {
                    continue;
                }
                JsonNode broadcast = parseJson(line);
                JsonNode tour = broadcast.path("tour");
                if (!tour.isMissingNode()) {
                    tournaments.add(toSummary(tour, broadcast.path("rounds")));
                }
            }
            if (tournaments.isEmpty()) {
                throw new TournamentProviderUnavailableException(
                        new IllegalStateException("The tournament provider returned no broadcast records."));
            }
            sources.add(new TournamentSourceStatus("Lichess Broadcast", "available", null));
        } catch (TournamentProviderUnavailableException exception) {
            sources.add(new TournamentSourceStatus(
                    "Lichess Broadcast",
                    "unavailable",
                    "Live and recent broadcasts could not be refreshed."));
        }

        Instant now = Instant.now();
        Instant historyCutoff = now.minus(Duration.ofDays(365));
        tournaments.removeIf(tournament -> "completed".equals(tournament.status())
                && (tournament.endsAt() == null || tournament.endsAt().isBefore(historyCutoff)));
        List<TournamentSummary> historical = HistoricalTournamentCatalog.completedWithinLastYear(now);
        tournaments.addAll(historical);
        sources.add(new TournamentSourceStatus("Historical tournament references", "available", null));

        if (tournaments.isEmpty() && sources.stream().anyMatch(source -> "unavailable".equals(source.status()))) {
            throw new TournamentProviderUnavailableException(
                    new IllegalStateException("No live or historical tournament data is available."));
        }

        List<TournamentSummary> ordered = tournaments.stream()
                .sorted(this::compareTournaments)
                .toList();
        return new TournamentListResponse(ordered, now, List.copyOf(sources));
    }

    public TournamentDetailsResponse getTournament(String id) {
        validateId(id);
        Instant now = Instant.now();
        var historicalDetails = HistoricalTournamentCatalog.findDetails(id, now);
        if (historicalDetails.isPresent()) {
            return historicalDetails.get();
        }

        JsonNode broadcast = parseJson(fetchTournamentJson(id));
        JsonNode tour = broadcast.path("tour");
        if (tour.isMissingNode() || tour.path("id").asText().isBlank()) {
            throw new TournamentNotFoundException(id);
        }

        JsonNode roundsNode = broadcast.path("rounds");
        TournamentSummary summary = toSummary(tour, roundsNode);
        List<TournamentRound> roundSummaries = toRounds(roundsNode);
        String pgn = fetchOptionalTournamentPgn(id);
        List<PgnGame> games = pgn == null ? List.of() : parsePgn(pgn);
        Map<String, List<TournamentPairing>> pairingsByRound = new LinkedHashMap<>();
        Map<String, BigDecimal> pointsByPlayer = new LinkedHashMap<>();
        Map<String, Integer> gamesByPlayer = new LinkedHashMap<>();

        for (TournamentRound round : roundSummaries) {
            pairingsByRound.put(round.id(), new ArrayList<>());
        }

        for (PgnGame game : games) {
            String roundId = findRoundId(game.broadcastUrl(), roundSummaries);
            if (roundId != null) {
                pairingsByRound.get(roundId).add(new TournamentPairing(
                        game.white(),
                        game.black(),
                        game.result(),
                        game.gameUrl()));
            }
            recordPlayer(game.white(), gamesByPlayer, pointsByPlayer);
            recordPlayer(game.black(), gamesByPlayer, pointsByPlayer);
            applyResult(game, pointsByPlayer);
        }

        List<TournamentRound> rounds = roundSummaries.stream()
                .map(round -> new TournamentRound(
                        round.id(),
                        round.name(),
                        round.startsAt(),
                        round.sourceUrl(),
                        List.copyOf(pairingsByRound.get(round.id()))))
                .toList();
        List<String> participants = gamesByPlayer.keySet().stream().sorted().toList();
        boolean hasPublishedResults = games.stream()
                .anyMatch(game -> game.white() != null
                        && game.black() != null
                        && !"*".equals(game.result()));
        List<TournamentStanding> standings = hasPublishedResults
                ? buildStandings(participants, pointsByPlayer, gamesByPlayer)
                : List.of();

        return new TournamentDetailsResponse(
                summary,
                participants,
                standings,
                rounds,
                API_BASE_URL + "/" + id + ".pgn",
                pgn != null,
                Instant.now());
    }

    private String fetchTournamentJson(String id) {
        try {
            String body = restClient.get()
                    .uri(API_BASE_URL + "/" + id)
                    .header("Accept", "application/json")
                    .retrieve()
                    .body(String.class);
            if (body == null || body.isBlank()) {
                throw new TournamentProviderUnavailableException(
                        new IllegalStateException("The tournament provider returned an empty response."));
            }
            return body;
        } catch (RestClientResponseException exception) {
            if (exception.getStatusCode().value() == 404) {
                throw new TournamentNotFoundException(id);
            }
            logger.warn("Unable to retrieve tournament {}", id, exception);
            throw new TournamentProviderUnavailableException(exception);
        } catch (RestClientException exception) {
            logger.warn("Unable to retrieve tournament {}", id, exception);
            throw new TournamentProviderUnavailableException(exception);
        }
    }

    private String fetchOptionalTournamentPgn(String id) {
        try {
            String body = restClient.get()
                    .uri(API_BASE_URL + "/" + id + ".pgn")
                    .header("Accept", "application/x-chess-pgn")
                    .retrieve()
                    .body(String.class);
            return body == null || body.isBlank() ? null : body;
        } catch (RestClientResponseException exception) {
            if (exception.getStatusCode().value() == 404) {
                return null;
            }
            logger.warn("Unable to retrieve tournament game archive {}", id, exception);
            throw new TournamentProviderUnavailableException(exception);
        } catch (RestClientException exception) {
            logger.warn("Unable to retrieve tournament game archive {}", id, exception);
            throw new TournamentProviderUnavailableException(exception);
        }
    }

    private String fetch(String url, String accept) {
        try {
            String body = restClient.get()
                    .uri(url)
                    .header("Accept", accept)
                    .retrieve()
                    .body(String.class);
            if (body == null || body.isBlank()) {
                throw new TournamentProviderUnavailableException(
                        new IllegalStateException("The tournament provider returned an empty response."));
            }
            return body;
        } catch (RestClientException exception) {
            logger.warn("Unable to retrieve tournament data from Lichess", exception);
            throw new TournamentProviderUnavailableException(exception);
        }
    }

    private JsonNode parseJson(String json) {
        try {
            return objectMapper.readTree(json);
        } catch (JacksonException exception) {
            logger.warn("Lichess returned invalid tournament JSON", exception);
            throw new TournamentProviderUnavailableException(exception);
        }
    }

    private TournamentSummary toSummary(JsonNode tour, JsonNode rounds) {
        String id = text(tour, "id");
        String name = text(tour, "name");
        JsonNode info = tour.path("info");
        List<Instant> dates = new ArrayList<>();
        JsonNode dateNodes = tour.path("dates");
        if (dateNodes.isArray()) {
            dateNodes.forEach(date -> addInstant(dates, date));
        }
        if (rounds.isArray()) {
            rounds.forEach(round -> addInstant(dates, round.path("startsAt")));
        }
        Instant startsAt = dates.stream().min(Comparator.naturalOrder()).orElse(null);
        Instant endsAt = dates.stream().max(Comparator.naturalOrder()).orElse(null);
        String timeControl = text(info, "tc");
        return new TournamentSummary(
                id,
                name,
                classifyCategory(name),
                classifyStatus(startsAt, endsAt),
                classifySpeed(text(info, "fideTC"), timeControl),
                text(info, "format"),
                timeControl,
                text(info, "location"),
                startsAt,
                endsAt,
                text(info, "website"),
                text(info, "standings"),
                text(tour, "url"),
                rounds.isArray() ? rounds.size() : 0,
                "Lichess Broadcast",
                null);
    }

    private List<TournamentRound> toRounds(JsonNode rounds) {
        if (!rounds.isArray()) {
            return List.of();
        }
        List<TournamentRound> result = new ArrayList<>();
        for (JsonNode round : rounds) {
            String id = text(round, "id");
            if (id == null) {
                continue;
            }
            result.add(new TournamentRound(
                    id,
                    text(round, "name"),
                    toInstant(round.path("startsAt")),
                    text(round, "url"),
                    List.of()));
        }
        return result;
    }

    private List<PgnGame> parsePgn(String pgn) {
        List<PgnGame> games = new ArrayList<>();
        Map<String, String> tags = new LinkedHashMap<>();
        Matcher matcher = PGN_TAG.matcher(pgn);
        while (matcher.find()) {
            if ("Event".equals(matcher.group(1)) && !tags.isEmpty()) {
                addPgnGame(games, tags);
                tags = new LinkedHashMap<>();
            }
            tags.put(matcher.group(1), unescape(matcher.group(2)));
        }
        addPgnGame(games, tags);
        return games;
    }

    private void addPgnGame(List<PgnGame> games, Map<String, String> tags) {
        if (tags.isEmpty()) {
            return;
        }
        games.add(new PgnGame(
                availableName(tags.get("White")),
                availableName(tags.get("Black")),
                tags.getOrDefault("Result", "*"),
                tags.get("BroadcastURL"),
                tags.get("GameURL") != null ? tags.get("GameURL") : tags.get("Site")));
    }

    private String findRoundId(String broadcastUrl, List<TournamentRound> rounds) {
        if (broadcastUrl == null) {
            return null;
        }
        return rounds.stream()
                .filter(round -> broadcastUrl.contains("/" + round.id()))
                .map(TournamentRound::id)
                .findFirst()
                .orElse(null);
    }

    private void recordPlayer(
            String player,
            Map<String, Integer> gamesByPlayer,
            Map<String, BigDecimal> pointsByPlayer) {
        if (player == null) {
            return;
        }
        gamesByPlayer.merge(player, 1, Integer::sum);
        pointsByPlayer.putIfAbsent(player, BigDecimal.ZERO);
    }

    private void applyResult(PgnGame game, Map<String, BigDecimal> pointsByPlayer) {
        if (game.white() == null || game.black() == null) {
            return;
        }
        switch (game.result()) {
            case "1-0" -> pointsByPlayer.merge(game.white(), BigDecimal.ONE, BigDecimal::add);
            case "0-1" -> pointsByPlayer.merge(game.black(), BigDecimal.ONE, BigDecimal::add);
            case "1/2-1/2" -> {
                pointsByPlayer.merge(game.white(), new BigDecimal("0.5"), BigDecimal::add);
                pointsByPlayer.merge(game.black(), new BigDecimal("0.5"), BigDecimal::add);
            }
            default -> {
            }
        }
    }

    private List<TournamentStanding> buildStandings(
            List<String> participants,
            Map<String, BigDecimal> pointsByPlayer,
            Map<String, Integer> gamesByPlayer) {
        List<TournamentStanding> ordered = participants.stream()
                .map(player -> new TournamentStanding(
                        0,
                        player,
                        pointsByPlayer.getOrDefault(player, BigDecimal.ZERO),
                        gamesByPlayer.get(player)))
                .sorted(Comparator
                        .comparing(TournamentStanding::points, Comparator.reverseOrder())
                        .thenComparing(TournamentStanding::player, String.CASE_INSENSITIVE_ORDER))
                .toList();
        List<TournamentStanding> ranked = new ArrayList<>();
        for (int index = 0; index < ordered.size(); index++) {
            TournamentStanding standing = ordered.get(index);
            ranked.add(new TournamentStanding(
                    index + 1,
                    standing.player(),
                    standing.points(),
                    standing.games()));
        }
        return List.copyOf(ranked);
    }

    private String classifyCategory(String name) {
        String normalized = name == null ? "" : name.toLowerCase(Locale.ROOT);
        if (normalized.contains("candidate")) {
            return "candidates";
        }
        if (normalized.contains("olympiad")) {
            return "olympiad";
        }
        if (normalized.contains("national")) {
            return "national";
        }
        if (normalized.contains("online") || normalized.contains("arena")) {
            return "online";
        }
        if (normalized.contains("world") && normalized.contains("championship")) {
            return "world_championship";
        }
        return "other";
    }

    private String classifySpeed(String fideTimeControl, String timeControl) {
        String normalized = fideTimeControl == null ? "" : fideTimeControl.toLowerCase(Locale.ROOT);
        if (normalized.contains("blitz")) {
            return "blitz";
        }
        if (normalized.contains("rapid")) {
            return "rapid";
        }
        if (normalized.contains("classical") || normalized.contains("standard")) {
            return "classical";
        }

        Matcher minutes = Pattern.compile("(\\d+(?:\\.\\d+)?)\\s*(?:min|minutes|m)\\b",
                Pattern.CASE_INSENSITIVE).matcher(timeControl == null ? "" : timeControl);
        if (!minutes.find()) {
            return "unknown";
        }
        double baseMinutes = Double.parseDouble(minutes.group(1));
        if (baseMinutes <= 10) {
            return "blitz";
        }
        return baseMinutes <= 60 ? "rapid" : "classical";
    }

    private String classifyStatus(Instant start, Instant end) {
        if (start == null) {
            return "unknown";
        }
        Instant now = Instant.now();
        if (now.isBefore(start)) {
            return "upcoming";
        }
        return end != null && now.isAfter(end.plus(COMPLETION_GRACE_PERIOD)) ? "completed" : "current";
    }

    private int statusOrder(String status) {
        return switch (status) {
            case "current" -> 0;
            case "upcoming" -> 1;
            case "completed" -> 2;
            default -> 3;
        };
    }

    private int compareTournaments(TournamentSummary left, TournamentSummary right) {
        int statusComparison = Integer.compare(statusOrder(left.status()), statusOrder(right.status()));
        if (statusComparison != 0) {
            return statusComparison;
        }
        Comparator<Instant> dateOrder = "completed".equals(left.status())
                ? Comparator.nullsLast(Comparator.reverseOrder())
                : Comparator.nullsLast(Comparator.naturalOrder());
        return dateOrder.compare(left.startsAt(), right.startsAt());
    }

    private void validateId(String id) {
        if (id == null || !id.matches("[A-Za-z0-9]{4,16}")) {
            throw new IllegalArgumentException("Invalid tournament ID.");
        }
    }

    private String text(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return value.isMissingNode() || value.isNull() || value.asText().isBlank()
                ? null
                : value.asText();
    }

    private void addInstant(List<Instant> dates, JsonNode value) {
        Instant instant = toInstant(value);
        if (instant != null) {
            dates.add(instant);
        }
    }

    private Instant toInstant(JsonNode value) {
        return value.isNumber() ? Instant.ofEpochMilli(value.asLong()) : null;
    }

    private String availableName(String value) {
        return value == null || value.isBlank() || "?".equals(value) ? null : value;
    }

    private String unescape(String value) {
        return value.replace("\\\"", "\"").replace("\\\\", "\\");
    }

    private record PgnGame(
            String white,
            String black,
            String result,
            String broadcastUrl,
            String gameUrl) {
    }
}
