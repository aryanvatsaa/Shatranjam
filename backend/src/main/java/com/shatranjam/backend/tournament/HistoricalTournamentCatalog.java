package com.shatranjam.backend.tournament;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

final class HistoricalTournamentCatalog {
    private static final Duration HISTORY_WINDOW = Duration.ofDays(365);
    private static final List<Entry> EVENTS = List.of(
            new Entry(
                    new TournamentSummary(
                            "H26CAND",
                            "FIDE Candidates Tournament 2026",
                            "candidates",
                            "completed",
                            "classical",
                            "Double round-robin",
                            null,
                            "Pegeia, Cyprus",
                            Instant.parse("2026-03-28T00:00:00Z"),
                            Instant.parse("2026-04-16T23:59:59Z"),
                            "https://candidates2026.fide.com/",
                            "https://candidates2026.fide.com/crosstable#open",
                            "https://candidates2026.fide.com/",
                            0,
                            "FIDE",
                            "Javokhir Sindarov won the Candidates and earned the right to challenge Gukesh."),
                    List.of()),
            new Entry(
                    new TournamentSummary(
                            "H26WCAND",
                            "FIDE Women's Candidates Tournament 2026",
                            "candidates",
                            "completed",
                            "classical",
                            "Double round-robin",
                            null,
                            "Pegeia, Cyprus",
                            Instant.parse("2026-03-28T00:00:00Z"),
                            Instant.parse("2026-04-16T23:59:59Z"),
                            "https://candidates2026.fide.com/",
                            "https://candidates2026.fide.com/crosstable#open",
                            "https://candidates2026.fide.com/",
                            0,
                            "FIDE",
                            "Vaishali Rameshbabu won the Women's Candidates and qualified for the 2027 title match."),
                    List.of()),
            new Entry(
                    new TournamentSummary(
                            "H26WORLD",
                            "World Chess Championship 2026",
                            "world_championship",
                            "completed",
                            "classical",
                            "World championship match",
                            "Classical",
                            "Cologny, Geneva, Switzerland",
                            Instant.parse("2026-11-24T00:00:00Z"),
                            Instant.parse("2026-12-12T23:59:59Z"),
                            "https://worldchampionship.fide.com/",
                            "https://www.chess.com/events/2026-fide-chess-world-championship/results",
                            "https://worldchampionship.fide.com/",
                            0,
                            "FIDE",
                            "Javokhir Sindarov defeated Gukesh Dommaraju 7.5-5.5."),
                    List.of("Gukesh Dommaraju", "Javokhir Sindarov")),
            new Entry(
                    new TournamentSummary(
                            "H26TATA",
                            "Tata Steel Chess Tournament 2026",
                            "super_tournament",
                            "completed",
                            "classical",
                            "Masters and Challengers",
                            "Classical",
                            "Wijk aan Zee, Netherlands",
                            Instant.parse("2026-01-16T00:00:00Z"),
                            Instant.parse("2026-02-01T23:59:59Z"),
                            "https://tatasteelchess.com/en",
                            null,
                            "https://tatasteelchess.com/en",
                            0,
                            "Tata Steel Chess",
                            "Nodirbek Abdusattorov won the Masters; Andy Woodward won the Challengers."),
                    List.of()),
            new Entry(
                    new TournamentSummary(
                            "H26GCL",
                            "Tech Mahindra Global Chess League 2026",
                            "league",
                            "completed",
                            "rapid",
                            "Team rapid league",
                            "Rapid",
                            "The Lalit Ashok, Bengaluru, India",
                            Instant.parse("2026-09-05T00:00:00Z"),
                            Instant.parse("2026-09-13T23:59:59Z"),
                            "https://globalchessleague.com/",
                            null,
                            "https://globalchessleague.com/",
                            0,
                            "Tech Mahindra Global Chess League",
                            "Ganges Grandmasters won the final against Alpine APL Pipers."),
                    List.of("Ganges Grandmasters", "Alpine APL Pipers")));

    private HistoricalTournamentCatalog() {
    }

    static List<TournamentSummary> completedWithinLastYear(Instant now) {
        Instant cutoff = now.minus(HISTORY_WINDOW);
        return EVENTS.stream()
                .map(Entry::tournament)
                .filter(tournament -> !tournament.endsAt().isBefore(cutoff)
                        && !tournament.endsAt().isAfter(now))
                .toList();
    }

    static Optional<TournamentDetailsResponse> findDetails(String id, Instant now) {
        Instant cutoff = now.minus(HISTORY_WINDOW);
        return EVENTS.stream()
                .filter(entry -> entry.tournament().id().equals(id))
                .filter(entry -> !entry.tournament().endsAt().isBefore(cutoff)
                        && !entry.tournament().endsAt().isAfter(now))
                .map(entry -> new TournamentDetailsResponse(
                        entry.tournament(),
                        entry.participants(),
                        List.of(),
                        List.of(),
                        null,
                        false,
                        now))
                .findFirst();
    }

    private record Entry(TournamentSummary tournament, List<String> participants) {
    }
}
