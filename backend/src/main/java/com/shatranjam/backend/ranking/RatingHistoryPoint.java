package com.shatranjam.backend.ranking;

import java.time.LocalDate;

public record RatingHistoryPoint(LocalDate date, int rating) {
}
