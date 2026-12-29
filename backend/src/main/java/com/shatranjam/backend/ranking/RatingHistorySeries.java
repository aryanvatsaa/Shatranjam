package com.shatranjam.backend.ranking;

import java.util.List;

public record RatingHistorySeries(String player, String profileUrl, List<RatingHistoryPoint> points) {
}
