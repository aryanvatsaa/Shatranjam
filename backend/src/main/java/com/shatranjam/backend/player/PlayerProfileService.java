package com.shatranjam.backend.player;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.shatranjam.backend.ranking.RankingPlayer;
import com.shatranjam.backend.ranking.RankingProviderUnavailableException;
import com.shatranjam.backend.ranking.RankingResponse;
import com.shatranjam.backend.ranking.RankingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.util.UriUtils;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class PlayerProfileService {
    private static final Logger logger = LoggerFactory.getLogger(PlayerProfileService.class);
    private static final String CHESS_COM_BASE_URL = "https://api.chess.com/pub";
    private static final String LICHESS_BASE_URL = "https://lichess.org/api";
    private static final Pattern FIDE_ID = Pattern.compile("/profile/(\\d+)(?:$|[?#])");
    private static final Pattern COUNTRY_CODE = Pattern.compile("/country/([A-Za-z]{2,3})/?$");
    private static final Pattern CHESS_COM_ARCHIVE =
            Pattern.compile("^https://api\\.chess\\.com/pub/player/[A-Za-z0-9_-]{2,30}/games/\\d{4}/\\d{2}$");

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final RankingService rankingService;
    private final VerifiedPlayerLinks verifiedPlayerLinks;

    public PlayerProfileService(
            @Qualifier("rankingRestClient") RestClient restClient,
            ObjectMapper objectMapper,
            RankingService rankingService,
            VerifiedPlayerLinks verifiedPlayerLinks) {
        this.restClient = restClient;
        this.objectMapper = objectMapper;
        this.rankingService = rankingService;
        this.verifiedPlayerLinks = verifiedPlayerLinks;
    }

    public PlayerProfile getProfile(String requestedSource, String requestedId) {
        String source = normalizeSource(requestedSource);
        return switch (source) {
            case "fide" -> getFideProfileOrCombined(validateFideId(requestedId));
            case "lichess" -> getLichessProfile(validateUsername(requestedId, "Lichess"));
            case "chesscom" -> getChessComProfileOrCombined(validateUsername(requestedId, "Chess.com"));
            default -> throw new IllegalArgumentException("Supported player sources are fide, lichess, and chesscom.");
        };
    }

    private PlayerProfile getFideProfileOrCombined(String fideId) {
        PlayerProfile fideProfile = getFideProfile(fideId);
        return verifiedPlayerLinks.chessComUsername(fideId)
                .map(username -> combineProfiles(
                        fideProfile, getChessComProfile(username, false)))
                .orElse(fideProfile);
    }

    private PlayerProfile getChessComProfileOrCombined(String username) {
        return verifiedPlayerLinks.fideId(username)
                .map(fideId -> combineProfiles(
                        getFideProfile(fideId),
                        getChessComProfile(
                                verifiedPlayerLinks.chessComUsername(fideId).orElse(username), false)))
                .orElseGet(() -> getChessComProfile(username, true));
    }

    private PlayerProfile combineProfiles(PlayerProfile fide, PlayerProfile chessCom) {
        List<PlayerRating> ratings = new ArrayList<>();
        fide.currentRatings().forEach(rating -> ratings.add(new PlayerRating(
                rating.format(), rating.rating(), rating.bestRating(), "FIDE")));
        chessCom.currentRatings().forEach(rating -> ratings.add(new PlayerRating(
                rating.format(), rating.rating(), rating.bestRating(), "Chess.com")));

        return new PlayerProfile(
                "combined",
                fide.providerId(),
                fide.fullName(),
                chessCom.username(),
                chessCom.biography(),
                null,
                chessCom.country(),
                chessCom.location(),
                fide.federation(),
                fide.fideId(),
                fide.title() != null ? fide.title() : chessCom.title(),
                null,
                fide.rank(),
                fide.rankFormat(),
                List.copyOf(ratings),
                List.of(),
                chessCom.careerStatistics(),
                chessCom.tournaments(),
                List.of(),
                fide.sourceUrl(),
                Instant.now(),
                chessCom.sourceUrl());
    }

    private PlayerProfile getFideProfile(String fideId) {
        List<RankingResponse> rankings;
        try {
            rankings = List.of(
                    rankingService.getRanking("fide", "classical", 100),
                    rankingService.getRanking("fide", "rapid", 100),
                    rankingService.getRanking("fide", "blitz", 100));
        } catch (RankingProviderUnavailableException exception) {
            logger.warn("Unable to retrieve FIDE profile {}", fideId, exception);
            throw new PlayerProfileUnavailableException(exception);
        }
        RankingResponse rankRanking = rankings.stream()
                .filter(ranking -> ranking.players().stream()
                        .anyMatch(candidate -> fideId.equals(fideIdFromUrl(candidate.profileUrl()))))
                .findFirst()
                .orElseThrow(() -> new PlayerNotFoundException("FIDE player " + fideId
                        + " is not present in the current top 100 FIDE rankings."));
        RankingPlayer player = rankRanking.players().stream()
                .filter(candidate -> fideId.equals(fideIdFromUrl(candidate.profileUrl())))
                .findFirst()
                .orElseThrow();
        List<PlayerRating> ratings = new ArrayList<>();
        for (RankingResponse ranking : rankings) {
            ranking.players().stream()
                    .filter(candidate -> fideId.equals(fideIdFromUrl(candidate.profileUrl())))
                    .findFirst()
                    .ifPresent(candidate -> ratings.add(new PlayerRating(
                            formatLabel(ranking.format()), candidate.rating(), null, "FIDE")));
        }
        return new PlayerProfile(
                "fide",
                fideId,
                player.name(),
                null,
                null,
                null,
                null,
                null,
                player.federation(),
                fideId,
                player.title(),
                null,
                player.rank(),
                formatLabel(rankRanking.format()),
                List.copyOf(ratings),
                List.of(),
                Map.of(),
                List.of(),
                List.of(),
                player.profileUrl(),
                Instant.now(),
                null);
    }

    private PlayerProfile getLichessProfile(String username) {
        String encodedUsername = UriUtils.encodePathSegment(username, StandardCharsets.UTF_8);
        try {
            JsonNode root = objectMapper.readTree(requireBody(restClient.get()
                    .uri(LICHESS_BASE_URL + "/user/" + encodedUsername)
                    .retrieve()
                    .body(String.class)));
            String profileUrl = text(root, "url", "https://lichess.org/@/" + encodedUsername);
            JsonNode profile = root.path("profile");
            List<PlayerRating> ratings = new ArrayList<>();
            List<PlayerRatingHistory> history = new ArrayList<>();
            for (String format : List.of("bullet", "blitz", "rapid", "classical", "ultraBullet")) {
                JsonNode performance = root.path("perfs").path(format);
                Integer rating = integer(performance, "rating");
                if (rating != null && !performance.path("prov").asBoolean(false)) {
                    ratings.add(new PlayerRating(formatLabel(format), rating, null, "Lichess"));
                }
            }
            Integer fideRating = integer(profile, "fideRating");
            if (fideRating != null) {
                ratings.add(new PlayerRating("FIDE", fideRating, null, "Lichess"));
            }

            JsonNode historyRoot = objectMapper.readTree(requireBody(restClient.get()
                    .uri(LICHESS_BASE_URL + "/user/" + encodedUsername + "/rating-history")
                    .retrieve()
                    .body(String.class)));
            if (historyRoot.isArray()) {
                for (JsonNode formatHistory : historyRoot) {
                    JsonNode values = formatHistory.path("points");
                    if (!values.isArray()) {
                        continue;
                    }
                    List<PlayerRatingPoint> points = new ArrayList<>();
                    for (JsonNode value : values) {
                        if (!value.isArray() || value.size() < 4
                                || !value.get(0).canConvertToInt()
                                || !value.get(1).canConvertToInt()
                                || !value.get(2).canConvertToInt()
                                || !value.get(3).canConvertToInt()) {
                            continue;
                        }
                        LocalDate date = LocalDate.of(value.get(0).asInt(), 1, 1)
                                .plusMonths(value.get(1).asInt())
                                .plusDays(value.get(2).asInt() - 1L);
                        points.add(new PlayerRatingPoint(date, value.get(3).asInt()));
                    }
                    if (!points.isEmpty()) {
                        history.add(new PlayerRatingHistory(
                                formatLabel(text(formatHistory, "name", "")), List.copyOf(points)));
                    }
                }
            } else {
                throw new IllegalStateException("The Lichess rating history response was not a list.");
            }
            List<PlayerGame> games = fetchLichessGames(encodedUsername, text(root, "id", username));

            Map<String, Long> statistics = new LinkedHashMap<>();
            JsonNode count = root.path("count");
            addStatistic(statistics, "Games", count, "all");
            addStatistic(statistics, "Rated games", count, "rated");
            addStatistic(statistics, "Wins", count, "win");
            addStatistic(statistics, "Draws", count, "draw");
            addStatistic(statistics, "Losses", count, "loss");
            return new PlayerProfile(
                    "lichess",
                    text(root, "id", username),
                    nonBlank(text(profile, "firstName", null), text(profile, "lastName", null)),
                    text(root, "username", username),
                    text(profile, "bio", null),
                    null,
                    text(profile, "country", null),
                    text(profile, "location", null),
                    null,
                    null,
                    text(root, "title", null),
                    null,
                    null,
                    null,
                    List.copyOf(ratings),
                    List.copyOf(history),
                    Map.copyOf(statistics),
                    List.of(),
                    List.copyOf(games),
                    profileUrl,
                    Instant.now(),
                    null);
        } catch (HttpClientErrorException.NotFound exception) {
            throw new PlayerNotFoundException("Lichess player " + username + " was not found.");
        } catch (RestClientException | JacksonException exception) {
            logger.warn("Unable to retrieve Lichess profile {}", username, exception);
            throw new PlayerProfileUnavailableException(exception);
        } catch (IllegalStateException | java.time.DateTimeException exception) {
            logger.warn("Unable to parse Lichess profile {}", username, exception);
            throw new PlayerProfileUnavailableException(exception);
        }
    }

    private PlayerProfile getChessComProfile(String username, boolean includeRecentGames) {
        String encodedUsername = UriUtils.encodePathSegment(username, StandardCharsets.UTF_8);
        String baseUrl = CHESS_COM_BASE_URL + "/player/" + encodedUsername;
        try {
            JsonNode profile = readJson(baseUrl);
            JsonNode stats = readJson(baseUrl + "/stats");
            JsonNode tournaments = readJson(baseUrl + "/tournaments");
            List<PlayerTournament> tournamentList = parseTournaments(tournaments);
            List<PlayerGame> games = includeRecentGames ? fetchRecentGames(baseUrl, username) : List.of();
            List<PlayerRating> ratings = new ArrayList<>();
            Map<String, Long> statistics = new LinkedHashMap<>();
            for (String format : List.of("rapid", "blitz", "bullet", "daily")) {
                JsonNode performance = stats.path("chess_" + format);
                JsonNode last = performance.path("last");
                Integer current = integer(last, "rating");
                Integer best = integer(performance.path("best"), "rating");
                if (current != null || best != null) {
                    ratings.add(new PlayerRating(formatLabel(format), current, best, "Chess.com"));
                }
                addStatistic(statistics, formatLabel(format) + " wins", performance.path("record"), "win");
                addStatistic(statistics, formatLabel(format) + " draws", performance.path("record"), "draw");
                addStatistic(statistics, formatLabel(format) + " losses", performance.path("record"), "loss");
                addStatistic(statistics, formatLabel(format) + " tournaments", performance.path("tournament"), "count");
            }
            Integer fideRating = integer(stats, "fide");
            if (fideRating != null) {
                ratings.add(new PlayerRating("FIDE", fideRating, null, "Chess.com"));
            }
            Long followers = longValue(profile, "followers");
            if (followers != null) {
                statistics.put("Followers", followers);
            }
            String country = countryCode(text(profile, "country", null));
            String profileUrl = text(profile, "url", "https://www.chess.com/member/" + encodedUsername);
            return new PlayerProfile(
                    "chesscom",
                    text(profile, "player_id", username),
                    text(profile, "name", username),
                    text(profile, "username", username),
                    text(profile, "bio", null),
                    text(profile, "avatar", null),
                    country,
                    text(profile, "location", null),
                    null,
                    null,
                    text(profile, "title", null),
                    null,
                    null,
                    null,
                    List.copyOf(ratings),
                    List.of(),
                    Map.copyOf(statistics),
                    List.copyOf(tournamentList),
                    List.copyOf(games),
                    profileUrl,
                    Instant.now(),
                    null);
        } catch (HttpClientErrorException.NotFound exception) {
            throw new PlayerNotFoundException("Chess.com player " + username + " was not found.");
        } catch (RestClientException | JacksonException exception) {
            logger.warn("Unable to retrieve Chess.com profile {}", username, exception);
            throw new PlayerProfileUnavailableException(exception);
        } catch (IllegalStateException | java.time.DateTimeException exception) {
            logger.warn("Unable to parse Chess.com profile {}", username, exception);
            throw new PlayerProfileUnavailableException(exception);
        }
    }

    private JsonNode readJson(String url) {
        String body = restClient.get().uri(url).retrieve().body(String.class);
        return objectMapper.readTree(requireBody(body));
    }

    private List<PlayerTournament> parseTournaments(JsonNode root) {
        List<PlayerTournament> tournaments = new ArrayList<>();
        for (String status : List.of("finished", "in_progress", "registered")) {
            JsonNode entries = root.path(status);
            if (!entries.isArray()) {
                continue;
            }
            for (JsonNode entry : entries) {
                if (tournaments.size() == 20) {
                    return List.copyOf(tournaments);
                }
                String url = text(entry, "@id", text(entry, "url", null));
                String name = url == null ? "Chess.com tournament" : url.substring(url.lastIndexOf('/') + 1);
                tournaments.add(new PlayerTournament(
                        name.replace('-', ' '),
                        text(entry, "status", status.replace('_', ' ')),
                        integer(entry, "placement"),
                        url));
            }
        }
        return tournaments;
    }

    private List<PlayerGame> fetchRecentGames(String baseUrl, String username) throws JacksonException {
        JsonNode archiveResponse = readJson(baseUrl + "/games/archives");
        JsonNode archives = archiveResponse.path("archives");
        if (!archives.isArray()) {
            throw new IllegalStateException("Chess.com returned an invalid game archive list.");
        }
        if (archives.isEmpty()) {
            return List.of();
        }
        String latestArchive = archives.get(archives.size() - 1).asText();
        if (!CHESS_COM_ARCHIVE.matcher(latestArchive).matches()) {
            throw new IllegalStateException("Chess.com returned an invalid game archive URL.");
        }
        JsonNode gameResponse = readJson(latestArchive);
        JsonNode gameNodes = gameResponse.path("games");
        if (!gameNodes.isArray()) {
            throw new IllegalStateException("Chess.com returned an invalid monthly game archive.");
        }
        List<PlayerGame> games = new ArrayList<>();
        for (int index = 0; index < gameNodes.size(); index++) {
            JsonNode game = gameNodes.get(index);
            JsonNode white = game.path("white");
            JsonNode black = game.path("black");
            String whiteUsername = text(white, "username", "");
            String blackUsername = text(black, "username", "");
            boolean playedWhite = username.equalsIgnoreCase(whiteUsername);
            if (!playedWhite && !username.equalsIgnoreCase(blackUsername)) {
                continue;
            }
            JsonNode player = playedWhite ? white : black;
            JsonNode opponent = playedWhite ? black : white;
            String result = chessComResult(text(player, "result", null));
            Long endTime = longValue(game, "end_time");
            games.add(new PlayerGame(
                    text(game, "url", Integer.toString(index)),
                    endTime == null ? null : Instant.ofEpochSecond(endTime),
                    text(opponent, "username", "Unknown opponent"),
                    integer(player, "rating"),
                    integer(opponent, "rating"),
                    result,
                    text(game, "url", null)));
        }
        games.sort(Comparator.comparing(
                PlayerGame::playedAt,
                Comparator.nullsLast(Comparator.reverseOrder())));
        return games.stream().limit(10).toList();
    }

    private List<PlayerGame> fetchLichessGames(String encodedUsername, String playerId) throws JacksonException {
        String response = restClient.get()
                .uri(LICHESS_BASE_URL + "/games/user/" + encodedUsername
                        + "?max=10&sort=dateDesc&pgnInJson=true")
                .header("Accept", "application/x-ndjson")
                .retrieve()
                .body(String.class);
        if (response == null || response.isBlank()) {
            return List.of();
        }
        List<PlayerGame> games = new ArrayList<>();
        for (String line : response.lines().toList()) {
            if (line.isBlank()) {
                continue;
            }
            JsonNode game = objectMapper.readTree(line);
            JsonNode white = game.path("players").path("white");
            JsonNode black = game.path("players").path("black");
            String whiteId = text(white.path("user"), "id", "");
            boolean playedWhite = playerId.equalsIgnoreCase(whiteId);
            JsonNode player = playedWhite ? white : black;
            JsonNode opponent = playedWhite ? black : white;
            String winner = text(game, "winner", null);
            String status = text(game, "status", "");
            String result = winner != null
                    ? winner.equalsIgnoreCase(playedWhite ? "white" : "black") ? "Win" : "Loss"
                    : status.equalsIgnoreCase("draw") ? "Draw" : "Unfinished";
            Long createdAt = longValue(game, "createdAt");
            String gameId = text(game, "id", "");
            games.add(new PlayerGame(
                    gameId,
                    createdAt == null ? null : Instant.ofEpochMilli(createdAt),
                    text(opponent.path("user"), "name", "Unknown opponent"),
                    integer(player, "rating"),
                    integer(opponent, "rating"),
                    result,
                    gameId.isBlank() ? null : "https://lichess.org/" + gameId));
        }
        return List.copyOf(games);
    }

    private String normalizeSource(String source) {
        if (source == null || source.isBlank()) {
            throw new IllegalArgumentException("A player source is required.");
        }
        return source.trim().toLowerCase(Locale.ROOT);
    }

    private String validateFideId(String id) {
        if (id == null || !id.matches("\\d{1,12}")) {
            throw new IllegalArgumentException("A FIDE ID must contain only digits.");
        }
        return id;
    }

    private String validateUsername(String id, String source) {
        if (id == null || !id.matches("[A-Za-z0-9_-]{2,30}")) {
            throw new IllegalArgumentException(source
                    + " player names may contain only letters, numbers, underscores, and hyphens.");
        }
        return id;
    }

    private String fideIdFromUrl(String url) {
        if (url == null) {
            return null;
        }
        Matcher matcher = FIDE_ID.matcher(url);
        return matcher.find() ? matcher.group(1) : null;
    }

    private String countryCode(String url) {
        if (url == null) {
            return null;
        }
        Matcher matcher = COUNTRY_CODE.matcher(url);
        return matcher.find() ? matcher.group(1).toUpperCase(Locale.ROOT) : url;
    }

    private String formatLabel(String value) {
        if (value == null || value.isBlank()) {
            return value;
        }
        return Character.toUpperCase(value.charAt(0)) + value.substring(1);
    }

    private String chessComResult(String result) {
        if (result == null) {
            return null;
        }
        return switch (result.toLowerCase(Locale.ROOT)) {
            case "win", "kingofthehill", "threecheck" -> "Win";
            case "agreed", "repetition", "stalemate", "insufficient", "50move", "timevsinsufficient" -> "Draw";
            case "checkmated", "timeout", "resigned", "lose", "abandoned" -> "Loss";
            default -> result;
        };
    }

    private String nonBlank(String first, String second) {
        String result = String.join(" ", List.of(first == null ? "" : first, second == null ? "" : second)).trim();
        return result.isEmpty() ? null : result;
    }

    private void addStatistic(Map<String, Long> statistics, String label, JsonNode node, String field) {
        Long value = longValue(node, field);
        if (value != null) {
            statistics.put(label, value);
        }
    }

    private String requireBody(String body) {
        if (body == null || body.isBlank()) {
            throw new IllegalStateException("The provider returned an empty response.");
        }
        return body;
    }

    private String text(JsonNode node, String field, String defaultValue) {
        JsonNode value = node.path(field);
        return value.isMissingNode() || value.isNull() ? defaultValue : value.asText(defaultValue);
    }

    private Integer integer(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return value.canConvertToInt() ? value.asInt() : null;
    }

    private Long longValue(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return value.canConvertToLong() ? value.asLong() : null;
    }
}
