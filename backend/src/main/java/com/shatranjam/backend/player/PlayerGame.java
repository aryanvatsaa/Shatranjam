package com.shatranjam.backend.player;

import java.time.Instant;

public record PlayerGame(
        String id,
        Instant playedAt,
        String opponent,
        Integer playerRating,
        Integer opponentRating,
        String result,
        String url) {
}
