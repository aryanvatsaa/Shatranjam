package com.shatranjam.backend.news;

import java.time.Instant;
import java.util.List;

public record NewsFeedResponse(
        List<NewsArticle> articles,
        Instant fetchedAt,
        List<NewsSourceStatus> sources) {
}
