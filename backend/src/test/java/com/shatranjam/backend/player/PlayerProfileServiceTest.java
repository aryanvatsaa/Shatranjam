package com.shatranjam.backend.player;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.time.LocalDate;
import java.util.List;

import com.shatranjam.backend.ranking.RankingService;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.ObjectMapper;

class PlayerProfileServiceTest {
    @Test
    void loadsLichessProfileRatingsHistoryGamesAndCareerCounts() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://lichess.org/api/user/player_one"))
                .andRespond(withSuccess("""
                        {"id":"player_one","username":"Player One","url":"https://lichess.org/@/Player_One",
                         "title":"GM","profile":{"firstName":"Player","lastName":"One","bio":"A short bio","country":"US","fideRating":2700},
                         "perfs":{"blitz":{"rating":2800},"rapid":{"rating":2500},"bullet":{"rating":1500,"prov":true}},
                         "count":{"all":1200,"rated":900,"win":500,"draw":200,"loss":200}}
                        """, MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://lichess.org/api/user/player_one/rating-history"))
                .andRespond(withSuccess("""
                        [{"name":"blitz","points":[[2024,1,1,2750],[2024,2,2,2800]]}]
                        """, MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://lichess.org/api/games/user/player_one?max=10&sort=dateDesc&pgnInJson=true"))
                .andRespond(withSuccess("""
                        {"id":"game123","createdAt":1700000000000,"winner":"white","players":{"white":{"user":{"id":"player_one","name":"Player One"},"rating":2800},"black":{"user":{"id":"opponent_one","name":"Opponent"},"rating":2600}}}
                        """, MediaType.parseMediaType("application/x-ndjson")));

        PlayerProfile profile = service(builder).getProfile("lichess", "player_one");

        assertEquals("Player One", profile.fullName());
        assertEquals("GM", profile.title());
        assertEquals(2700, profile.currentRatings().stream()
                .filter(rating -> rating.format().equals("FIDE"))
                .findFirst().orElseThrow().rating());
        assertFalse(profile.currentRatings().stream().anyMatch(rating -> rating.format().equals("Bullet")));
        assertEquals(LocalDate.of(2024, 3, 2), profile.ratingHistory().getFirst().points().getLast().date());
        assertEquals("Opponent", profile.historicalGames().getFirst().opponent());
        assertEquals("Win", profile.historicalGames().getFirst().result());
        assertEquals(1200L, profile.careerStatistics().get("Games"));
        server.verify();
    }

    @Test
    void loadsChessComProfileRatingsTournamentsAndRecentGames() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://api.chess.com/pub/player/playerone"))
                .andRespond(withSuccess("""
                        {"player_id":42,"username":"playerone","name":"Player One","title":"GM",
                         "avatar":"https://images.chesscomfiles.com/player.png",
                         "country":"https://api.chess.com/pub/country/US",
                         "url":"https://www.chess.com/member/playerone","followers":12}
                        """, MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.chess.com/pub/player/playerone/stats"))
                .andRespond(withSuccess("""
                        {"chess_blitz":{"last":{"rating":2700},"best":{"rating":2800},
                         "record":{"win":10,"loss":4,"draw":3}},"fide":2680}
                        """, MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.chess.com/pub/player/playerone/tournaments"))
                .andRespond(withSuccess("""
                        {"finished":[{"@id":"https://www.chess.com/tournament/example-event",
                         "url":"https://api.chess.com/pub/tournament/example","placement":1,"status":"winner"}]}
                        """, MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.chess.com/pub/player/playerone/games/archives"))
                .andRespond(withSuccess("""
                        {"archives":["https://api.chess.com/pub/player/playerone/games/2026/12"]}
                        """, MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.chess.com/pub/player/playerone/games/2026/12"))
                .andRespond(withSuccess("""
                        {"games":[{"url":"https://www.chess.com/game/live/1","end_time":1790000000,
                         "white":{"username":"playerone","rating":2700,"result":"win"},
                         "black":{"username":"opponent","rating":2600,"result":"checkmated"}}]}
                        """, MediaType.APPLICATION_JSON));

        PlayerProfile profile = service(builder).getProfile("chesscom", "playerone");

        assertEquals("Player One", profile.fullName());
        assertEquals("US", profile.country());
        assertEquals("GM", profile.title());
        assertEquals("https://images.chesscomfiles.com/player.png", profile.profilePhotoUrl());
        assertEquals(2800, profile.currentRatings().stream()
                .filter(rating -> rating.format().equals("Blitz"))
                .findFirst().orElseThrow().bestRating());
        assertEquals(1, profile.tournaments().getFirst().placement());
        assertEquals("opponent", profile.historicalGames().getFirst().opponent());
        assertEquals(12L, profile.careerStatistics().get("Followers"));
        server.verify();
    }

    @Test
    void loadsFideProfilesOnlyWhenPlayerAppearsInCurrentClassicalTopHundred() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        for (int attempt = 0; attempt < 2; attempt++) {
            for (String list : List.of("open", "men_rapid", "men_blitz")) {
                server.expect(requestTo("https://ratings.fide.com/a_top.php?list=" + list))
                        .andRespond(withSuccess("""
                                <table><tr><th>#</th><th>Name</th><th>Fed</th><th>Rating</th></tr>
                                <tr><td>1</td><td><a href=/profile/42>Player One</a></td><td>USA</td><td>2700</td></tr></table>
                                """, MediaType.TEXT_HTML));
            }
        }

        PlayerProfile profile = service(builder).getProfile("fide", "42");

        assertEquals("Player One", profile.fullName());
        assertEquals("42", profile.fideId());
        assertEquals(1, profile.rank());
        assertEquals("Classical", profile.rankFormat());
        assertEquals(3, profile.currentRatings().size());
        assertNull(profile.birthYear());
        assertThrows(PlayerNotFoundException.class, () -> service(builder).getProfile("fide", "99"));
        server.verify();
    }

    @Test
    void labelsFideRankWithTheFormatWherePlayerIsRanked() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://ratings.fide.com/a_top.php?list=open"))
                .andRespond(withSuccess("""
                        <table><tr><th>#</th><th>Name</th><th>Fed</th><th>Rating</th></tr>
                        <tr><td>1</td><td><a href=/profile/99>Other Player</a></td><td>USA</td><td>2701</td></tr></table>
                        """, MediaType.TEXT_HTML));
        server.expect(requestTo("https://ratings.fide.com/a_top.php?list=men_rapid"))
                .andRespond(withSuccess("""
                        <table><tr><th>#</th><th>Name</th><th>Fed</th><th>Rating</th></tr>
                        <tr><td>4</td><td><a href=/profile/42>Player One</a></td><td>USA</td><td>2700</td></tr></table>
                        """, MediaType.TEXT_HTML));
        server.expect(requestTo("https://ratings.fide.com/a_top.php?list=men_blitz"))
                .andRespond(withSuccess("""
                        <table><tr><th>#</th><th>Name</th><th>Fed</th><th>Rating</th></tr>
                        <tr><td>1</td><td><a href=/profile/99>Other Player</a></td><td>USA</td><td>2701</td></tr></table>
                        """, MediaType.TEXT_HTML));

        PlayerProfile profile = service(builder).getProfile("fide", "42");

        assertEquals(4, profile.rank());
        assertEquals("Rapid", profile.rankFormat());
        server.verify();
    }

    @Test
    void rejectsMalformedProviderIdentifiersBeforeMakingRequests() {
        PlayerProfileService service = service(RestClient.builder());

        assertThrows(IllegalArgumentException.class, () -> service.getProfile("lichess", "player/../other"));
        assertThrows(IllegalArgumentException.class, () -> service.getProfile("fide", "42a"));
        assertThrows(IllegalArgumentException.class, () -> service.getProfile("unknown", "player_one"));
    }

    @Test
    void rejectsNonChessComHostsReturnedAsGameArchiveUrls() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://api.chess.com/pub/player/playerone"))
                .andRespond(withSuccess("""
                        {"player_id":42,"username":"playerone","name":"Player One"}
                        """, MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.chess.com/pub/player/playerone/stats"))
                .andRespond(withSuccess("{}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.chess.com/pub/player/playerone/tournaments"))
                .andRespond(withSuccess("{}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.chess.com/pub/player/playerone/games/archives"))
                .andRespond(withSuccess("""
                        {"archives":["https://example.com/other-data"]}
                        """, MediaType.APPLICATION_JSON));

        assertThrows(PlayerProfileUnavailableException.class,
                () -> service(builder).getProfile("chesscom", "playerone"));
        server.verify();
    }

    private PlayerProfileService service(RestClient.Builder builder) {
        RestClient restClient = builder.build();
        ObjectMapper objectMapper = new ObjectMapper();
        return new PlayerProfileService(restClient, objectMapper, new RankingService(restClient, objectMapper));
    }
}
