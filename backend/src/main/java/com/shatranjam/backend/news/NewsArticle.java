package com.shatranjam.backend.news;

import java.time.Instant;

public record NewsArticle(
        String id,
        String title,
        String excerpt,
        String sourceName,
        String sourceUrl,
        String articleUrl,
        Instant publishedAt,
        String category,
        String categoryLabel) {
}
