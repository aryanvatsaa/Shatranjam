package com.shatranjam.backend.ranking;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.ObjectMapper;

class RankingServiceTest {
    @Test
    void parsesOfficialFideRowsAndAppliesRequestedLimit() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://ratings.fide.com/a_top.php?list=open"))
                .andRespond(withSuccess("""
                        <div class="title-page col-12">Top 100 Players December 2026</div>
                        <table><tr><th>#</th><th>Name</th><th>Fed</th><th>Rating</th></tr>
                        <tr><td><span class="rank_span">1</span></td><td><a href=/profile/42>Carlsen, Magnus</a></td><td> NOR </td><td>2804</td><td>1990</td><td>2804</td><td><span>1</span></td></tr>
                        <tr><td>2</td><td><a href=/profile/43>Caruana, Fabiano</a></td><td>USA</td><td>2792</td><td>1992</td><td>2792</td><td>1</td></tr></table>
                        """, MediaType.TEXT_HTML));

        RankingResponse response = service(builder).getRanking("FIDE", "classical", 10);

        assertEquals("Top 100 Players December 2026", response.rankingPeriod());
        assertEquals(2, response.players().size());
        assertEquals("Carlsen, Magnus", response.players().getFirst().name());
        assertEquals(2804, response.players().getFirst().rating());
        assertEquals("NOR", response.players().getFirst().federation());
        assertEquals("https://ratings.fide.com/profile/42", response.players().getFirst().profileUrl());
        assertEquals(0, response.players().getFirst().trend());
        assertNull(response.players().getFirst().title());
        server.verify();
    }

    @Test
    void normalizesLichessLeaderboardRatingsAndTitles() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://lichess.org/api/player/top/10/blitz"))
                .andRespond(withSuccess("""
                        {"users":[
                          {"id":"player_one","username":"Player One","title":"GM","perfs":{"blitz":{"rating":2800,"progress":12}}},
                          {"id":"player_two","username":"Player Two","perfs":{"blitz":{"rating":2750,"progress":-5}}}
                        ]}
                        """, MediaType.APPLICATION_JSON));

        RankingResponse response = service(builder).getRanking("lichess", "blitz", 10);

        assertEquals(2, response.players().size());
        assertEquals(1, response.players().getFirst().rank());
        assertEquals(2800, response.players().getFirst().rating());
        assertEquals("GM", response.players().getFirst().title());
        assertEquals(12, response.players().getFirst().trend());
        assertEquals("https://lichess.org/@/player_one", response.players().getFirst().profileUrl());
        server.verify();
    }

    @Test
    void mapsChessComLeaderboardMetadata() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://api.chess.com/pub/leaderboards"))
                .andRespond(withSuccess("""
                        {"live_rapid":[
                          {"rank":1,"username":"playerone","name":"Player One","score":2400,
                           "country":"https://api.chess.com/pub/country/US","title":"IM","url":"https://www.chess.com/member/playerone",
                           "trend_rank":{"direction":1,"delta":2}}
                        ]}
                        """, MediaType.APPLICATION_JSON));

        RankingResponse response = service(builder).getRanking("chesscom", "rapid", 10);

        assertEquals("rapid", response.format());
        assertEquals("US", response.players().getFirst().federation());
        assertEquals("IM", response.players().getFirst().title());
        assertEquals(2, response.players().getFirst().trend());
        server.verify();
    }

    @Test
    void normalizesLichessRatingHistoryDatesAndRejectsUnsupportedHistorySources() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://lichess.org/api/user/player_one/rating-history"))
                .andRespond(withSuccess("""
                        [{"name":"blitz","points":[[2024,1,31,2300],[2024,2,2,2310]]}]
                        """, MediaType.APPLICATION_JSON));

        RatingHistoryResponse response = service(builder)
                .getRatingHistory("lichess", "blitz", List.of("player_one"));

        assertEquals(LocalDate.of(2024, 3, 2), response.series().getFirst().points().getFirst().date());
        assertEquals(2310, response.series().getFirst().points().get(1).rating());
        assertThrows(IllegalArgumentException.class,
                () -> service(RestClient.builder()).getRatingHistory("fide", "blitz", List.of("player_one")));
        server.verify();
    }

    @Test
    void rejectsUnsupportedFormatAndInvalidLimitBeforeCallingProviders() {
        RankingService service = service(RestClient.builder());

        assertThrows(IllegalArgumentException.class, () -> service.getRanking("fide", "bullet", 10));
        assertThrows(IllegalArgumentException.class, () -> service.getRanking("lichess", "rapid", 20));
        assertThrows(IllegalArgumentException.class, () -> service.getRanking("chesscom", "rapid", 100));
    }

    private RankingService service(RestClient.Builder builder) {
        return new RankingService(builder.build(), new ObjectMapper());
    }
}
