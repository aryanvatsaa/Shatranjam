package com.shatranjam.backend.player;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record PlayerProfile(
        String source,
        String providerId,
        String fullName,
        String username,
        String biography,
        String profilePhotoUrl,
        String country,
        String location,
        String federation,
        String fideId,
        String title,
        Integer birthYear,
        Integer rank,
        String rankFormat,
        List<PlayerRating> currentRatings,
        List<PlayerRatingHistory> ratingHistory,
        Map<String, Long> careerStatistics,
        List<PlayerTournament> tournaments,
        List<PlayerGame> historicalGames,
        String sourceUrl,
        Instant fetchedAt,
        String chessComSourceUrl) {
}
