package com.shatranjam.backend.news;

public class NewsFeedsUnavailableException extends RuntimeException {
    public NewsFeedsUnavailableException() {
        super("News sources are temporarily unavailable.");
    }
}
