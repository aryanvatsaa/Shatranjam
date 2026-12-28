package com.shatranjam.backend.tournament;

public class TournamentNotFoundException extends RuntimeException {
    public TournamentNotFoundException(String id) {
        super("Tournament '%s' was not found.".formatted(id));
    }
}
