package com.shatranjam.backend.tournament;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.ObjectMapper;

class TournamentServiceTest {
    private static final String TOURNAMENT_ID = "tourn123";
    private static final String TOURNAMENT_JSON = """
            {
              "tour": {
                "id": "tourn123",
                "name": "World Championship Blitz",
                "url": "https://lichess.org/broadcast/world-blitz/tourn123",
                "dates": [1893456000000],
                "info": {
                  "format": "Swiss",
                  "tc": "3 min + 2 sec / move",
                  "fideTC": "blitz",
                  "location": "Sample City",
                  "website": "https://example.org",
                  "standings": "https://example.org/standings"
                }
              },
              "rounds": [{
                "id": "round001",
                "name": "Round 1",
                "startsAt": 1893456000000,
                "url": "https://lichess.org/broadcast/world-blitz/round-1/round001"
              }]
            }
            """;

    @Test
    void mergesBroadcastListingsWithRecentHistoricalEvents() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://lichess.org/api/broadcast?nb=100"))
                .andRespond(withSuccess(
                        singleLineTournamentJson() + System.lineSeparator(),
                        MediaType.parseMediaType("application/x-ndjson")));

        TournamentService service = service(builder);
        TournamentListResponse response = service.getTournaments();
        TournamentSummary liveBroadcast = response.tournaments().stream()
                .filter(tournament -> TOURNAMENT_ID.equals(tournament.id()))
                .findFirst()
                .orElseThrow();

        assertEquals("blitz", liveBroadcast.speed());
        assertEquals("world_championship", liveBroadcast.category());
        assertEquals("upcoming", liveBroadcast.status());
        assertEquals("Sample City", liveBroadcast.location());
        assertTrue(response.tournaments().stream().anyMatch(tournament -> "H26WORLD".equals(tournament.id())));
        assertEquals(2, response.sources().size());
        server.verify();
    }

    @Test
    void buildsParticipantsPairingsAndProvisionalStandingsFromPublishedPgn() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://lichess.org/api/broadcast/tourn123"))
                .andRespond(withSuccess(TOURNAMENT_JSON, MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://lichess.org/api/broadcast/tourn123.pgn"))
                .andRespond(withSuccess(pgn(), MediaType.parseMediaType("application/x-chess-pgn")));

        TournamentDetailsResponse response = service(builder).getTournament(TOURNAMENT_ID);

        assertEquals(3, response.participants().size());
        assertEquals(2, response.rounds().getFirst().pairings().size());
        assertEquals("Alice", response.rounds().getFirst().pairings().getFirst().white());
        assertEquals("Alice", response.standings().getFirst().player());
        assertEquals(BigDecimal.ONE, response.standings().getFirst().points());
        assertEquals("https://lichess.org/api/broadcast/tourn123.pgn", response.archiveUrl());
        server.verify();
    }

    @Test
    void keepsHistoricalEventsVisibleWhenTheBroadcastProviderIsUnavailable() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://lichess.org/api/broadcast?nb=100"))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE));

        TournamentListResponse response = service(builder).getTournaments();

        assertTrue(response.tournaments().stream().anyMatch(tournament -> "H26WORLD".equals(tournament.id())));
        assertEquals("unavailable", response.sources().getFirst().status());
        server.verify();
    }

    @Test
    void keepsTournamentDetailsWhenTheProviderHasNotPublishedItsArchive() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://lichess.org/api/broadcast/tourn123"))
                .andRespond(withSuccess(TOURNAMENT_JSON, MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://lichess.org/api/broadcast/tourn123.pgn"))
                .andRespond(withStatus(HttpStatus.NOT_FOUND));

        TournamentDetailsResponse response = service(builder).getTournament(TOURNAMENT_ID);

        assertFalse(response.archiveAvailable());
        assertEquals(1, response.rounds().size());
        assertEquals(0, response.participants().size());
        assertEquals(0, response.standings().size());
        server.verify();
    }

    @Test
    void servesHistoricalMatchDetailsWithoutRequestingTheBroadcastProvider() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

        TournamentDetailsResponse response = service(builder).getTournament("H26WORLD");

        assertEquals("Javokhir Sindarov defeated Gukesh Dommaraju 7.5-5.5.",
                response.tournament().resultSummary());
        assertEquals(List.of("Gukesh Dommaraju", "Javokhir Sindarov"), response.participants());
        assertFalse(response.archiveAvailable());
        server.verify();
    }

    @Test
    void onlyIncludesHistoricalEventsInsideTheTrailingYearWindow() {
        Instant referenceDate = Instant.parse("2026-12-28T00:00:00Z");
        List<TournamentSummary> recent = HistoricalTournamentCatalog.completedWithinLastYear(referenceDate);
        List<TournamentSummary> expired = HistoricalTournamentCatalog.completedWithinLastYear(
                Instant.parse("2027-12-28T00:00:00Z"));

        assertEquals(5, recent.size());
        assertTrue(recent.stream().anyMatch(tournament -> "H26WORLD".equals(tournament.id())));
        assertTrue(expired.isEmpty());
    }

    private static TournamentService service(RestClient.Builder builder) {
        return new TournamentService(builder.build(), new ObjectMapper());
    }

    private static String pgn() {
        return """
                [Event "Round 1"]
                [BroadcastURL "https://lichess.org/broadcast/world-blitz/round-1/round001"]
                [GameURL "https://lichess.org/broadcast/world-blitz/round-1/round001/game01"]
                [White "Alice"]
                [Black "Bob"]
                [Result "1-0"]

                1. e4 e5 1-0

                [Event "Round 1"]
                [BroadcastURL "https://lichess.org/broadcast/world-blitz/round-1/round001"]
                [GameURL "https://lichess.org/broadcast/world-blitz/round-1/round001/game02"]
                [White "Bob"]
                [Black "Carol"]
                [Result "1/2-1/2"]

                1. d4 d5 1/2-1/2
                """;
    }

    private static String singleLineTournamentJson() {
        return TOURNAMENT_JSON.replaceAll("\\s*\\r?\\n\\s*", "");
    }
}
