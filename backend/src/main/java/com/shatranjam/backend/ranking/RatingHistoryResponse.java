package com.shatranjam.backend.ranking;

import java.util.List;

public record RatingHistoryResponse(
        String source,
        String format,
        List<RatingHistorySeries> series) {
}
