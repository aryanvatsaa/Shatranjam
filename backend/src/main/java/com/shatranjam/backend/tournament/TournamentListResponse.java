package com.shatranjam.backend.tournament;

import java.time.Instant;
import java.util.List;

public record TournamentListResponse(
        List<TournamentSummary> tournaments,
        Instant fetchedAt,
        List<TournamentSourceStatus> sources) {
}
