package com.shatranjam.backend.news;

import java.io.StringReader;
import java.net.URI;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import javax.xml.stream.XMLInputFactory;
import javax.xml.stream.XMLStreamConstants;
import javax.xml.stream.XMLStreamException;
import javax.xml.stream.XMLStreamReader;

import org.springframework.stereotype.Component;

@Component
public class NewsFeedParser {
    private static final int MAX_EXCERPT_LENGTH = 320;
    private static final Pattern HTML_TAG = Pattern.compile("(?s)<[^>]*>");
    private static final Pattern WHITESPACE = Pattern.compile("\\s+");

    public List<NewsArticle> parse(String xml, NewsFeedProperties.Feed source) throws XMLStreamException {
        XMLInputFactory factory = XMLInputFactory.newFactory();
        factory.setProperty(XMLInputFactory.SUPPORT_DTD, false);
        factory.setProperty(XMLInputFactory.IS_SUPPORTING_EXTERNAL_ENTITIES, false);
        factory.setXMLResolver((publicId, systemId, baseUri, namespace) -> {
            throw new XMLStreamException("External entities are not allowed.");
        });

        List<NewsArticle> articles = new ArrayList<>();
        try (StringReader input = new StringReader(xml)) {
            XMLStreamReader reader = factory.createXMLStreamReader(input);
            try {
                while (reader.hasNext()) {
                    int event = reader.next();
                    if (event == XMLStreamConstants.START_ELEMENT
                            && ("item".equalsIgnoreCase(reader.getLocalName())
                                    || "entry".equalsIgnoreCase(reader.getLocalName()))) {
                        NewsArticle article = parseEntry(reader, source);
                        if (article != null) {
                            articles.add(article);
                        }
                    }
                }
            } finally {
                reader.close();
            }
        }
        return articles;
    }

    private NewsArticle parseEntry(XMLStreamReader reader, NewsFeedProperties.Feed source)
            throws XMLStreamException {
        String title = null;
        String excerpt = null;
        String articleUrl = null;
        String dateText = null;
        List<String> feedCategories = new ArrayList<>();
        int depth = 1;

        while (reader.hasNext() && depth > 0) {
            int event = reader.next();
            if (event == XMLStreamConstants.START_ELEMENT) {
                depth++;
                if (depth != 2) {
                    continue;
                }

                String name = reader.getLocalName().toLowerCase(Locale.ROOT);
                switch (name) {
                    case "title" -> {
                        title = readElementText(reader);
                        depth--;
                    }
                    case "description", "summary", "content" -> {
                        String value = readElementText(reader);
                        depth--;
                        if (excerpt == null || excerpt.isBlank()) {
                            excerpt = value;
                        }
                    }
                    case "pubdate", "published", "updated", "date" -> {
                        String value = readElementText(reader);
                        depth--;
                        if (dateText == null || dateText.isBlank()) {
                            dateText = value;
                        }
                    }
                    case "category" -> {
                        String term = reader.getAttributeValue(null, "term");
                        if (term != null && !term.isBlank()) {
                            feedCategories.add(term);
                        } else {
                            String value = readElementText(reader);
                            depth--;
                            if (!value.isBlank()) {
                                feedCategories.add(value);
                            }
                        }
                    }
                    case "link" -> {
                        String href = reader.getAttributeValue(null, "href");
                        String rel = reader.getAttributeValue(null, "rel");
                        if (href != null && (rel == null || "alternate".equalsIgnoreCase(rel))) {
                            articleUrl = href;
                        } else if (href == null) {
                            String value = readElementText(reader);
                            depth--;
                            if (!value.isBlank()) {
                                articleUrl = value;
                            }
                        }
                    }
                    default -> {
                    }
                }
            } else if (event == XMLStreamConstants.END_ELEMENT) {
                depth--;
            }
        }

        String cleanTitle = cleanText(title);
        String cleanArticleUrl = normalizeUrl(articleUrl, source.getUrl());
        if (cleanTitle.isBlank() || cleanArticleUrl == null) {
            return null;
        }

        NewsCategory category = NewsCategory.classify(cleanTitle, feedCategories);
        return new NewsArticle(
                cleanArticleUrl,
                cleanTitle,
                excerpt(cleanText(excerpt)),
                source.getName(),
                source.getSiteUrl(),
                cleanArticleUrl,
                parseDate(dateText),
                category.id(),
                category.label());
    }

    private static String readElementText(XMLStreamReader reader) throws XMLStreamException {
        StringBuilder text = new StringBuilder();
        int depth = 1;
        while (reader.hasNext() && depth > 0) {
            int event = reader.next();
            if (event == XMLStreamConstants.START_ELEMENT) {
                depth++;
            } else if (event == XMLStreamConstants.END_ELEMENT) {
                depth--;
            } else if (event == XMLStreamConstants.CHARACTERS
                    || event == XMLStreamConstants.CDATA
                    || event == XMLStreamConstants.ENTITY_REFERENCE) {
                text.append(reader.getText());
            }
        }
        return text.toString();
    }

    private static String normalizeUrl(String value, String sourceUrl) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            URI base = URI.create(sourceUrl);
            URI uri = base.resolve(URI.create(value.trim())).normalize();
            String scheme = uri.getScheme();
            if (uri.getHost() == null
                    || scheme == null
                    || (!"https".equalsIgnoreCase(scheme) && !"http".equalsIgnoreCase(scheme))) {
                return null;
            }
            return uri.toASCIIString();
        } catch (IllegalArgumentException exception) {
            return null;
        }
    }

    private static String cleanText(String value) {
        if (value == null) {
            return "";
        }
        String text = decodeEntities(value);
        text = HTML_TAG.matcher(text).replaceAll(" ");
        text = decodeEntities(text);
        text = HTML_TAG.matcher(text).replaceAll(" ");
        return WHITESPACE.matcher(text).replaceAll(" ").trim();
    }

    private static String decodeEntities(String value) {
        return value
                .replace("&nbsp;", " ")
                .replace("&#160;", " ")
                .replace("&#39;", "'")
                .replace("&apos;", "'")
                .replace("&quot;", "\"")
                .replace("&ldquo;", "\"")
                .replace("&rdquo;", "\"")
                .replace("&lsquo;", "'")
                .replace("&rsquo;", "'")
                .replace("&ndash;", "–")
                .replace("&mdash;", "—")
                .replace("&hellip;", "…")
                .replace("&lt;", "<")
                .replace("&gt;", ">")
                .replace("&amp;", "&");
    }

    private static String excerpt(String value) {
        if (value.length() <= MAX_EXCERPT_LENGTH) {
            return value;
        }
        int contentLimit = MAX_EXCERPT_LENGTH - 1;
        int end = value.lastIndexOf(' ', contentLimit);
        if (end < contentLimit / 2) {
            end = contentLimit;
        }
        return value.substring(0, end).trim() + "…";
    }

    private static Instant parseDate(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return OffsetDateTime.parse(value.trim(), DateTimeFormatter.RFC_1123_DATE_TIME).toInstant();
        } catch (DateTimeParseException ignored) {
            try {
                return Instant.parse(value.trim());
            } catch (DateTimeParseException ignoredAgain) {
                try {
                    return OffsetDateTime.parse(value.trim()).toInstant();
                } catch (DateTimeParseException invalidDate) {
                    return null;
                }
            }
        }
    }
}
