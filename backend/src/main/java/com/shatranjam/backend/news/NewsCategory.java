package com.shatranjam.backend.news;

import java.util.List;
import java.util.Locale;

public enum NewsCategory {
    TOURNAMENT_ANNOUNCEMENTS("tournament_announcements", "Tournament announcements"),
    PLAYER_NEWS("player_news", "Player news"),
    CHAMPIONSHIP_UPDATES("championship_updates", "Championship updates"),
    MAJOR_EVENT_COVERAGE("major_event_coverage", "Major event coverage"),
    GENERAL("general", "Chess news");

    private final String id;
    private final String label;

    NewsCategory(String id, String label) {
        this.id = id;
        this.label = label;
    }

    public String id() {
        return id;
    }

    public String label() {
        return label;
    }

    public static NewsCategory classify(String title, List<String> feedCategories) {
        String titleText = normalize(title);
        String categoriesText = normalize(String.join(" ", feedCategories));
        String combinedText = titleText + " " + categoriesText;

        if (containsAny(combinedText, "championship", "world champion", "world rapid", "world blitz")) {
            return CHAMPIONSHIP_UPDATES;
        }
        if (containsAny(
                titleText,
                "announces",
                "announced",
                "announcement",
                "entry list",
                "host city",
                "tournament calendar")) {
            return TOURNAMENT_ANNOUNCEMENTS;
        }
        if (containsAny(
                combinedText,
                "candidates",
                "chess olympiad",
                "world cup",
                "grand prix",
                "tata steel",
                "grand swiss",
                "world rapid",
                "world blitz")) {
            return MAJOR_EVENT_COVERAGE;
        }
        if (containsAny(categoriesText, "player", "people")
                || containsAny(
                        titleText,
                        "grandmaster",
                        " gm ",
                        "player",
                        " wins ",
                        " leads ",
                        " earns ",
                        " becomes ",
                        "retires",
                        "earns title",
                        "rating record")) {
            return PLAYER_NEWS;
        }
        if (containsAny(
                combinedText,
                "tournament")) {
            return TOURNAMENT_ANNOUNCEMENTS;
        }
        return GENERAL;
    }

    private static String normalize(String value) {
        return value == null ? "" : value.toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");
    }

    private static boolean containsAny(String value, String... terms) {
        for (String term : terms) {
            if (value.contains(term)) {
                return true;
            }
        }
        return false;
    }
}
