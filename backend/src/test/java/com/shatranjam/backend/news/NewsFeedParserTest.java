package com.shatranjam.backend.news;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.util.List;

import javax.xml.stream.XMLStreamException;

import org.junit.jupiter.api.Test;

class NewsFeedParserTest {
    private final NewsFeedParser parser = new NewsFeedParser();

    @Test
    void parsesRssNewsAndCleansMarkup() throws XMLStreamException {
        String xml = """
                <rss version="2.0"><channel><item>
                  <title>FIDE World Rapid Championship 2026</title>
                  <link>https://example.org/news/rapid</link>
                  <description><![CDATA[<p>Day one &amp; results</p>]]></description>
                  <pubDate>Sat, 26 Dec 2026 22:06:39 +0000</pubDate>
                  <category>Chess news</category>
                </item></channel></rss>
                """;

        List<NewsArticle> articles = parser.parse(xml, source("FIDE", "https://fide.example/feed"));

        assertEquals(1, articles.size());
        NewsArticle article = articles.getFirst();
        assertEquals("Day one & results", article.excerpt());
        assertEquals("championship_updates", article.category());
        assertEquals(Instant.parse("2026-12-26T22:06:39Z"), article.publishedAt());
        assertEquals("https://example.org/news/rapid", article.articleUrl());
    }

    @Test
    void parsesAtomNewsAndUsesAlternateLink() throws XMLStreamException {
        String xml = """
                <feed xmlns="http://www.w3.org/2005/Atom">
                  <entry>
                    <title>A grandmaster earns a new title</title>
                    <link href="https://example.org/feed" rel="self"/>
                    <link href="/stories/new-title" rel="alternate"/>
                    <summary type="html">&lt;p&gt;A short &amp;amp; useful update.&lt;/p&gt;</summary>
                    <published>2026-12-26T22:06:39Z</published>
                    <category term="Players"/>
                  </entry>
                </feed>
                """;

        List<NewsArticle> articles = parser.parse(xml, source("Lichess", "https://example.org/blog.atom"));

        assertEquals(1, articles.size());
        NewsArticle article = articles.getFirst();
        assertEquals("https://example.org/stories/new-title", article.articleUrl());
        assertEquals("player_news", article.category());
        assertEquals("A short & useful update.", article.excerpt());
    }

    @Test
    void skipsUnsafeArticleUrls() throws XMLStreamException {
        String xml = """
                <rss version="2.0"><channel><item>
                  <title>Chess update</title>
                  <link>javascript:alert(1)</link>
                  <description>Update</description>
                </item></channel></rss>
                """;

        assertTrue(parser.parse(xml, source("Chess", "https://example.org/feed")).isEmpty());
    }

    @Test
    void classifiesPlayerRelatedResults() throws XMLStreamException {
        String xml = """
                <rss version="2.0"><channel><item>
                  <title>Nakamura Wins Bullet Brawl</title>
                  <link>https://example.org/news/nakamura-wins</link>
                </item></channel></rss>
                """;

        assertEquals(
                "player_news",
                parser.parse(xml, source("Chess.com", "https://example.org/feed")).getFirst().category());
    }

    @Test
    void classifiesTournamentAnnouncementsBeforeMajorEventCoverage() throws XMLStreamException {
        String xml = """
                <rss version="2.0"><channel><item>
                  <title>Tata Steel Chess 2027 announced</title>
                  <link>https://example.org/news/tata-steel</link>
                </item></channel></rss>
                """;

        assertEquals(
                "tournament_announcements",
                parser.parse(xml, source("FIDE", "https://example.org/feed")).getFirst().category());
    }

    @Test
    void capsExcerptsAtThreeHundredTwentyCharacters() throws XMLStreamException {
        String description = "A chess update with a concise summary. ".repeat(20);
        String xml = """
                <rss version="2.0"><channel><item>
                  <title>Chess update</title>
                  <link>https://example.org/news</link>
                  <description>%s</description>
                </item></channel></rss>
                """.formatted(description);

        String excerpt = parser.parse(xml, source("Chess", "https://example.org/feed"))
                .getFirst()
                .excerpt();

        assertTrue(excerpt.length() <= 320);
        assertTrue(excerpt.endsWith("…"));
    }

    @Test
    void rejectsExternalEntityDeclarations() {
        String xml = """
                <!DOCTYPE rss [<!ENTITY external SYSTEM "file:///etc/passwd">]>
                <rss version="2.0"><channel><item>
                  <title>&external;</title>
                  <link>https://example.org/story</link>
                </item></channel></rss>
                """;

        assertThrows(
                XMLStreamException.class,
                () -> parser.parse(xml, source("Chess", "https://example.org/feed")));
    }

    private static NewsFeedProperties.Feed source(String name, String url) {
        NewsFeedProperties.Feed feed = new NewsFeedProperties.Feed();
        feed.setName(name);
        feed.setUrl(url);
        feed.setSiteUrl(url);
        return feed;
    }
}
