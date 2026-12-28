package com.shatranjam.backend.tournament;

import java.time.Instant;
import java.util.List;

public record TournamentDetailsResponse(
        TournamentSummary tournament,
        List<String> participants,
        List<TournamentStanding> standings,
        List<TournamentRound> rounds,
        String archiveUrl,
        boolean archiveAvailable,
        Instant fetchedAt) {
}
