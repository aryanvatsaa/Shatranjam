package com.shatranjam.backend.ranking;

public record RankingPlayer(
        int rank,
        String name,
        String federation,
        int rating,
        String title,
        Integer trend,
        String profileUrl) {
}
