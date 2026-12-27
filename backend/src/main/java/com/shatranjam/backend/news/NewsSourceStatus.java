package com.shatranjam.backend.news;

public record NewsSourceStatus(
        String name,
        String sourceUrl,
        String status,
        String message) {
}
