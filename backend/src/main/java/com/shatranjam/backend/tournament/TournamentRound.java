package com.shatranjam.backend.tournament;

import java.time.Instant;
import java.util.List;

public record TournamentRound(
        String id,
        String name,
        Instant startsAt,
        String sourceUrl,
        List<TournamentPairing> pairings) {
}
