package com.shatranjam.backend.news;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class NewsFeedServiceTest {
    @Test
    void returnsAvailableArticlesAndReportsFailedSources() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://fide.example/feed"))
                .andRespond(withSuccess(rss("FIDE article", "https://fide.example/story"), MediaType.APPLICATION_XML));
        server.expect(requestTo("https://chess.example/feed"))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE));

        NewsFeedService service = new NewsFeedService(
                builder.build(),
                new NewsFeedParser(),
                properties(
                        source("FIDE", "https://fide.example/feed"),
                        source("Chess.com", "https://chess.example/feed")),
                Runnable::run);

        NewsFeedResponse response = service.getNews();

        assertEquals(1, response.articles().size());
        assertEquals("FIDE article", response.articles().getFirst().title());
        assertEquals("available", response.sources().getFirst().status());
        assertEquals("unavailable", response.sources().get(1).status());
        assertTrue(response.sources().get(1).message().contains("could not be reached"));
        server.verify();
    }

    @Test
    void failsExplicitlyWhenEverySourceIsUnavailable() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://fide.example/feed"))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE));

        NewsFeedService service = new NewsFeedService(
                builder.build(),
                new NewsFeedParser(),
                properties(source("FIDE", "https://fide.example/feed")),
                Runnable::run);

        assertThrows(NewsFeedsUnavailableException.class, service::getNews);
        server.verify();
    }

    @Test
    void deduplicatesArticlesByOriginalUrl() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://fide.example/feed"))
                .andRespond(withSuccess(rss("FIDE headline", "https://example.org/shared"), MediaType.APPLICATION_XML));
        server.expect(requestTo("https://chess.example/feed"))
                .andRespond(withSuccess(rss("Chess.com headline", "https://example.org/shared"), MediaType.APPLICATION_XML));

        NewsFeedService service = new NewsFeedService(
                builder.build(),
                new NewsFeedParser(),
                properties(
                        source("FIDE", "https://fide.example/feed"),
                        source("Chess.com", "https://chess.example/feed")),
                Runnable::run);

        NewsFeedResponse response = service.getNews();

        assertEquals(1, response.articles().size());
        assertEquals("FIDE headline", response.articles().getFirst().title());
        server.verify();
    }

    private static NewsFeedProperties properties(NewsFeedProperties.Feed... feeds) {
        NewsFeedProperties properties = new NewsFeedProperties();
        properties.setFeeds(List.of(feeds));
        return properties;
    }

    private static NewsFeedProperties.Feed source(String name, String url) {
        NewsFeedProperties.Feed feed = new NewsFeedProperties.Feed();
        feed.setName(name);
        feed.setUrl(url);
        feed.setSiteUrl(url);
        return feed;
    }

    private static String rss(String title, String link) {
        return """
                <rss version="2.0"><channel><item>
                  <title>%s</title>
                  <link>%s</link>
                  <description>Sample excerpt</description>
                  <pubDate>Sat, 26 Dec 2026 22:06:39 +0000</pubDate>
                </item></channel></rss>
                """.formatted(title, link);
    }
}
