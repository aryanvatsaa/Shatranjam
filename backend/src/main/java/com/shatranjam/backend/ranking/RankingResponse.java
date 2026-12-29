package com.shatranjam.backend.ranking;

import java.time.Instant;
import java.util.List;

public record RankingResponse(
        String source,
        String format,
        String sourceUrl,
        String rankingPeriod,
        Instant fetchedAt,
        int requestedLimit,
        int maximumLimit,
        List<RankingPlayer> players) {
}
