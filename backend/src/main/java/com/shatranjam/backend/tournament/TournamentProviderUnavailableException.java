package com.shatranjam.backend.tournament;

public class TournamentProviderUnavailableException extends RuntimeException {
    public TournamentProviderUnavailableException() {
        super("Tournament data is temporarily unavailable.");
    }

    public TournamentProviderUnavailableException(Throwable cause) {
        super("Tournament data is temporarily unavailable.", cause);
    }
}
