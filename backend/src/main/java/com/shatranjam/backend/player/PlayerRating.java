package com.shatranjam.backend.player;

public record PlayerRating(String format, Integer rating, Integer bestRating, String source) {
    public PlayerRating(String format, Integer rating, Integer bestRating) {
        this(format, rating, bestRating, null);
    }
}
