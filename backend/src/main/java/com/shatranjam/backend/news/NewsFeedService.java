package com.shatranjam.backend.news;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;

import javax.xml.stream.XMLStreamException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Service
public class NewsFeedService {
    private static final Logger logger = LoggerFactory.getLogger(NewsFeedService.class);

    private final RestClient restClient;
    private final NewsFeedParser parser;
    private final NewsFeedProperties properties;
    private final Executor feedExecutor;

    public NewsFeedService(
            RestClient newsRestClient,
            NewsFeedParser parser,
            NewsFeedProperties properties,
            @Qualifier("newsFeedExecutor") Executor feedExecutor) {
        this.restClient = newsRestClient;
        this.parser = parser;
        this.properties = properties;
        this.feedExecutor = feedExecutor;
    }

    public NewsFeedResponse getNews() {
        List<NewsArticle> articles = new ArrayList<>();
        List<NewsSourceStatus> sourceStatuses = new ArrayList<>();
        int availableSources = 0;

        List<CompletableFuture<FeedResult>> requests = properties.getFeeds().stream()
                .map(feed -> CompletableFuture.supplyAsync(() -> fetchFeed(feed), feedExecutor))
                .toList();
        for (CompletableFuture<FeedResult> request : requests) {
            FeedResult result = request.join();
            articles.addAll(result.articles());
            sourceStatuses.add(result.status());
            if ("available".equals(result.status().status())) {
                availableSources++;
            }
        }

        if (availableSources == 0) {
            throw new NewsFeedsUnavailableException();
        }

        Map<String, NewsArticle> uniqueArticles = new LinkedHashMap<>();
        for (NewsArticle article : articles) {
            uniqueArticles.putIfAbsent(article.articleUrl(), article);
        }
        List<NewsArticle> sortedArticles = uniqueArticles.values().stream()
                .sorted(Comparator.comparing(
                        NewsArticle::publishedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();

        return new NewsFeedResponse(sortedArticles, Instant.now(), List.copyOf(sourceStatuses));
    }

    private FeedResult fetchFeed(NewsFeedProperties.Feed feed) {
        try {
            String xml = restClient.get()
                    .uri(feed.getUrl())
                    .retrieve()
                    .body(String.class);
            if (xml == null || xml.isBlank()) {
                throw new XMLStreamException("The feed returned an empty response.");
            }
            List<NewsArticle> articles = parser.parse(xml, feed);
            return new FeedResult(
                    articles,
                    new NewsSourceStatus(feed.getName(), feed.getSiteUrl(), "available", null));
        } catch (RestClientException | XMLStreamException exception) {
            logger.warn("Unable to retrieve chess news from {}", feed.getName(), exception);
            return new FeedResult(
                    List.of(),
                    new NewsSourceStatus(
                            feed.getName(),
                            feed.getSiteUrl(),
                            "unavailable",
                            "This source could not be reached. Try again later."));
        }
    }

    private record FeedResult(List<NewsArticle> articles, NewsSourceStatus status) {
    }
}
