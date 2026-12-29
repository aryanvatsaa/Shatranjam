package com.shatranjam.backend.ranking;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.HtmlUtils;
import org.springframework.web.util.UriUtils;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class RankingService {
    private static final Logger logger = LoggerFactory.getLogger(RankingService.class);
    private static final String FIDE_BASE_URL = "https://ratings.fide.com";
    private static final String CHESS_COM_BASE_URL = "https://api.chess.com/pub";
    private static final String LICHESS_BASE_URL = "https://lichess.org/api";
    private static final Pattern TABLE_ROW = Pattern.compile("<tr\\b[^>]*>(.*?)</tr>", Pattern.CASE_INSENSITIVE | Pattern.DOTALL);
    private static final Pattern TABLE_CELL = Pattern.compile("<td\\b[^>]*>(.*?)</td>", Pattern.CASE_INSENSITIVE | Pattern.DOTALL);
    private static final Pattern PROFILE_LINK = Pattern.compile(
            "<a\\b[^>]*href\\s*=\\s*[\"']?([^\\s\"'>]+)[^>]*>(.*?)</a>",
            Pattern.CASE_INSENSITIVE | Pattern.DOTALL);
    private static final Pattern TAG = Pattern.compile("<[^>]+>");
    private static final Pattern COUNTRY_CODE = Pattern.compile("/country/([A-Za-z]{2,3})/?$");

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public RankingService(
            @Qualifier("rankingRestClient") RestClient restClient,
            ObjectMapper objectMapper) {
        this.restClient = restClient;
        this.objectMapper = objectMapper;
    }

    public RankingResponse getRanking(String requestedSource, String requestedFormat, int limit) {
        String source = normalize(requestedSource, "source");
        String format = normalize(requestedFormat, "format");
        validateLimit(limit);

        return switch (source) {
            case "fide" -> getFideRanking(format, limit);
            case "lichess" -> getLichessRanking(format, limit);
            case "chesscom" -> getChessComRanking(format, limit);
            default -> throw new IllegalArgumentException("Supported ranking sources are fide, lichess, and chesscom.");
        };
    }

    public RatingHistoryResponse getRatingHistory(
            String requestedSource,
            String requestedFormat,
            List<String> requestedPlayers) {
        String source = normalize(requestedSource, "source");
        String format = normalize(requestedFormat, "format");
        if (!"lichess".equals(source)) {
            throw new IllegalArgumentException("Rating history is currently available only for Lichess players.");
        }
        validateLichessFormat(format);
        if (requestedPlayers == null || requestedPlayers.isEmpty() || requestedPlayers.size() > 3) {
            throw new IllegalArgumentException("Select between one and three players to compare rating history.");
        }

        List<RatingHistorySeries> series = requestedPlayers.stream()
                .map(this::validateLichessUsername)
                .distinct()
                .map(username -> fetchLichessHistory(username, format))
                .toList();
        return new RatingHistoryResponse(source, format, series);
    }

    private RankingResponse getFideRanking(String format, int limit) {
        String list = switch (format) {
            case "classical" -> "open";
            case "rapid" -> "men_rapid";
            case "blitz" -> "men_blitz";
            default -> throw unsupportedFormat("FIDE", format, "classical, rapid, or blitz");
        };
        String sourceUrl = FIDE_BASE_URL + "/top_lists.phtml?list=" + list;
        try {
            String html = restClient.get()
                    .uri(FIDE_BASE_URL + "/a_top.php?list=" + list)
                    .retrieve()
                    .body(String.class);
            List<RankingPlayer> players = parseFidePlayers(html);
            if (players.isEmpty()) {
                throw new IllegalStateException("The FIDE ranking response did not contain player rows.");
            }
            return new RankingResponse(
                    "fide",
                    format,
                    sourceUrl,
                    parseFidePeriod(html),
                    Instant.now(),
                    limit,
                    100,
                    players.stream().limit(limit).toList());
        } catch (RestClientException | JacksonException exception) {
            logger.warn("Unable to retrieve FIDE {} rankings", format, exception);
            throw new RankingProviderUnavailableException(exception);
        } catch (IllegalStateException exception) {
            logger.warn("Unable to parse FIDE {} rankings", format, exception);
            throw new RankingProviderUnavailableException(exception);
        }
    }

    private RankingResponse getLichessRanking(String format, int limit) {
        validateLichessFormat(format);
        String sourceUrl = LICHESS_BASE_URL + "/player/top/" + limit + "/" + format;
        try {
            String body = restClient.get()
                    .uri(sourceUrl)
                    .retrieve()
                    .body(String.class);
            JsonNode root = objectMapper.readTree(requireBody(body));
            JsonNode users = root.path("users");
            if (!users.isArray() || users.isEmpty()) {
                throw new IllegalStateException("The Lichess leaderboard did not contain player rows.");
            }
            List<RankingPlayer> players = new ArrayList<>();
            int rank = 1;
            for (JsonNode user : users) {
                String username = text(user, "username", text(user, "id", null));
                JsonNode performance = user.path("perfs").path(format);
                if (username == null || !performance.path("rating").canConvertToInt()) {
                    continue;
                }
                String id = text(user, "id", username);
                players.add(new RankingPlayer(
                        rank++,
                        username,
                        null,
                        performance.path("rating").asInt(),
                        text(user, "title", null),
                        integer(performance, "progress"),
                        "https://lichess.org/@/" + UriUtils.encodePathSegment(id, StandardCharsets.UTF_8)));
            }
            if (players.isEmpty()) {
                throw new IllegalStateException("The Lichess leaderboard contained no valid player ratings.");
            }
            return new RankingResponse(
                    "lichess", format, sourceUrl, null, Instant.now(), limit, 100, List.copyOf(players));
        } catch (RestClientException | JacksonException exception) {
            logger.warn("Unable to retrieve Lichess {} rankings", format, exception);
            throw new RankingProviderUnavailableException(exception);
        } catch (IllegalStateException exception) {
            logger.warn("Unable to parse Lichess {} rankings", format, exception);
            throw new RankingProviderUnavailableException(exception);
        }
    }

    private RankingResponse getChessComRanking(String format, int limit) {
        if (limit > 50) {
            throw new IllegalArgumentException("Chess.com currently provides at most 50 players per leaderboard.");
        }
        String leaderboard = switch (format) {
            case "rapid" -> "live_rapid";
            case "blitz" -> "live_blitz";
            case "bullet" -> "live_bullet";
            case "daily" -> "daily";
            default -> throw unsupportedFormat("Chess.com", format, "rapid, blitz, bullet, or daily");
        };
        String sourceUrl = CHESS_COM_BASE_URL + "/leaderboards";
        try {
            String body = restClient.get()
                    .uri(sourceUrl)
                    .retrieve()
                    .body(String.class);
            JsonNode root = objectMapper.readTree(requireBody(body));
            JsonNode records = root.path(leaderboard);
            if (!records.isArray() || records.isEmpty()) {
                throw new IllegalStateException("The Chess.com leaderboard did not contain player rows.");
            }
            List<RankingPlayer> players = new ArrayList<>();
            for (JsonNode player : records) {
                String username = text(player, "username", null);
                if (username == null || !player.path("score").canConvertToInt()) {
                    continue;
                }
                String rank = text(player, "rank", Integer.toString(players.size() + 1));
                players.add(new RankingPlayer(
                        parsePositiveInt(rank, players.size() + 1),
                        text(player, "name", username),
                        parseChessComCountry(text(player, "country", null)),
                        player.path("score").asInt(),
                        text(player, "title", null),
                        chessComRankTrend(player.path("trend_rank")),
                        text(player, "url", "https://www.chess.com/member/" + username)));
            }
            if (players.isEmpty()) {
                throw new IllegalStateException("The Chess.com leaderboard contained no valid player ratings.");
            }
            return new RankingResponse(
                    "chesscom",
                    format,
                    sourceUrl,
                    null,
                    Instant.now(),
                    limit,
                    50,
                    players.stream().limit(limit).toList());
        } catch (RestClientException | JacksonException exception) {
            logger.warn("Unable to retrieve Chess.com {} rankings", format, exception);
            throw new RankingProviderUnavailableException(exception);
        } catch (IllegalStateException exception) {
            logger.warn("Unable to parse Chess.com {} rankings", format, exception);
            throw new RankingProviderUnavailableException(exception);
        }
    }

    private RatingHistorySeries fetchLichessHistory(String username, String format) {
        String encodedUsername = UriUtils.encodePathSegment(username, StandardCharsets.UTF_8);
        String profileUrl = "https://lichess.org/@/" + encodedUsername;
        try {
            String body = restClient.get()
                    .uri(LICHESS_BASE_URL + "/user/" + encodedUsername + "/rating-history")
                    .retrieve()
                    .body(String.class);
            JsonNode root = objectMapper.readTree(requireBody(body));
            if (!root.isArray()) {
                throw new IllegalStateException("The Lichess rating history response was not a list.");
            }
            List<RatingHistoryPoint> points = new ArrayList<>();
            for (JsonNode history : root) {
                if (!format.equalsIgnoreCase(text(history, "name", ""))) {
                    continue;
                }
                JsonNode values = history.path("points");
                if (!values.isArray()) {
                    continue;
                }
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
                    points.add(new RatingHistoryPoint(date, value.get(3).asInt()));
                }
            }
            return new RatingHistorySeries(username, profileUrl, List.copyOf(points));
        } catch (RestClientException | JacksonException exception) {
            logger.warn("Unable to retrieve Lichess rating history for {}", username, exception);
            throw new RankingProviderUnavailableException(exception);
        } catch (IllegalStateException | java.time.DateTimeException exception) {
            logger.warn("Unable to parse Lichess rating history for {}", username, exception);
            throw new RankingProviderUnavailableException(exception);
        }
    }

    private List<RankingPlayer> parseFidePlayers(String html) {
        if (html == null || html.isBlank()) {
            return List.of();
        }
        List<RankingPlayer> players = new ArrayList<>();
        Matcher rowMatcher = TABLE_ROW.matcher(html);
        while (rowMatcher.find()) {
            Matcher cellMatcher = TABLE_CELL.matcher(rowMatcher.group(1));
            List<String> cells = new ArrayList<>();
            List<String> cellMarkup = new ArrayList<>();
            while (cellMatcher.find()) {
                cellMarkup.add(cellMatcher.group(1));
                cells.add(cleanHtml(cellMatcher.group(1)));
            }
            if (cells.size() < 4) {
                continue;
            }
            int rank = parsePositiveInt(cells.get(0), -1);
            int rating = parsePositiveInt(cells.get(3), -1);
            if (rank < 1 || rating < 1) {
                continue;
            }
            Matcher nameMatcher = PROFILE_LINK.matcher(cellMarkup.get(1));
            String name = cells.get(1);
            String profileUrl = null;
            if (nameMatcher.find()) {
                name = cleanHtml(nameMatcher.group(2));
                String href = nameMatcher.group(1);
                profileUrl = href.startsWith("http") ? href : FIDE_BASE_URL + href;
            }
            if (name.isBlank()) {
                continue;
            }
            players.add(new RankingPlayer(
                    rank,
                    name,
                    cells.get(2).isBlank() ? null : cells.get(2),
                    rating,
                    null,
                    parseFideExpectedRankChange(rank, cells),
                    profileUrl));
        }
        return List.copyOf(players);
    }

    private String parseFidePeriod(String html) {
        Matcher titleMatcher = Pattern.compile(
                "<div\\b[^>]*class\\s*=\\s*[\"'][^\"']*title-page[^\"']*[\"'][^>]*>(.*?)</div>",
                Pattern.CASE_INSENSITIVE | Pattern.DOTALL).matcher(html);
        return titleMatcher.find() ? cleanHtml(titleMatcher.group(1)) : null;
    }

    private String parseChessComCountry(String countryUrl) {
        if (countryUrl == null) {
            return null;
        }
        Matcher matcher = COUNTRY_CODE.matcher(countryUrl);
        return matcher.find() ? matcher.group(1).toUpperCase(Locale.ROOT) : null;
    }

    private Integer parseFideExpectedRankChange(int rank, List<String> cells) {
        if (cells.size() < 7) {
            return null;
        }
        int expectedRank = parsePositiveInt(cells.get(6), -1);
        return expectedRank > 0 ? rank - expectedRank : null;
    }

    private Integer chessComRankTrend(JsonNode trend) {
        Integer delta = integer(trend, "delta");
        if (delta == null || delta == 0) {
            return delta;
        }
        JsonNode direction = trend.path("direction");
        if (direction.isNumber()) {
            int value = direction.asInt();
            if (value == 1) {
                return delta;
            }
            if (value == 2 || value == -1) {
                return -delta;
            }
            return null;
        }
        return switch (direction.asText("").toLowerCase(Locale.ROOT)) {
            case "up" -> delta;
            case "down" -> -delta;
            default -> null;
        };
    }

    private String normalize(String value, String label) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("A " + label + " is required.");
        }
        return value.trim().toLowerCase(Locale.ROOT);
    }

    private void validateLimit(int limit) {
        if (limit != 10 && limit != 50 && limit != 100) {
            throw new IllegalArgumentException("The ranking limit must be 10, 50, or 100.");
        }
    }

    private void validateLichessFormat(String format) {
        if (!List.of("bullet", "blitz", "rapid", "classical").contains(format)) {
            throw unsupportedFormat("Lichess", format, "bullet, blitz, rapid, or classical");
        }
    }

    private String validateLichessUsername(String username) {
        if (username == null || !username.matches("[A-Za-z0-9_-]{2,30}")) {
            throw new IllegalArgumentException("Lichess player names may contain only letters, numbers, underscores, and hyphens.");
        }
        return username;
    }

    private IllegalArgumentException unsupportedFormat(String source, String format, String allowed) {
        return new IllegalArgumentException(source + " supports " + allowed + " formats, not " + format + ".");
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

    private int parsePositiveInt(String value, int defaultValue) {
        try {
            int parsed = Integer.parseInt(value.trim());
            return parsed > 0 ? parsed : defaultValue;
        } catch (NumberFormatException exception) {
            return defaultValue;
        }
    }

    private String cleanHtml(String html) {
        String withoutTags = TAG.matcher(html).replaceAll(" ");
        return HtmlUtils.htmlUnescape(withoutTags)
                .replace('\u00a0', ' ')
                .replaceAll("\\s+", " ")
                .trim();
    }
}
