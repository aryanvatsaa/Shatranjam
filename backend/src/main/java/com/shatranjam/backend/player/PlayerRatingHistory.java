package com.shatranjam.backend.player;

import java.util.List;

public record PlayerRatingHistory(String format, List<PlayerRatingPoint> points) {
}
