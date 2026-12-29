package com.shatranjam.backend.ranking;

public class RankingProviderUnavailableException extends RuntimeException {
    public RankingProviderUnavailableException(Throwable cause) {
        super("A ranking provider could not be reached or returned invalid data.", cause);
    }
}
