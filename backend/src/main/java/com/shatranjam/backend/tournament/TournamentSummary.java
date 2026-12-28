package com.shatranjam.backend.tournament;

import java.time.Instant;

public record TournamentSummary(
        String id,
        String name,
        String category,
        String status,
        String speed,
        String format,
        String timeControl,
        String location,
        Instant startsAt,
        Instant endsAt,
        String website,
        String standingsUrl,
        String sourceUrl,
        int roundCount,
        String sourceName,
        String resultSummary) {
}
