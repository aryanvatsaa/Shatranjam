package com.shatranjam.backend.tournament;

import java.math.BigDecimal;

public record TournamentStanding(
        int rank,
        String player,
        BigDecimal points,
        int games) {
}
