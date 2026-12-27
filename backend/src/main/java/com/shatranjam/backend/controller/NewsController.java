package com.shatranjam.backend.controller;

import com.shatranjam.backend.news.NewsFeedResponse;
import com.shatranjam.backend.news.NewsFeedService;
import com.shatranjam.backend.news.NewsFeedsUnavailableException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/news")
public class NewsController {
    private final NewsFeedService newsFeedService;

    public NewsController(NewsFeedService newsFeedService) {
        this.newsFeedService = newsFeedService;
    }

    @GetMapping
    public NewsFeedResponse getNews() {
        return newsFeedService.getNews();
    }

    @ExceptionHandler(NewsFeedsUnavailableException.class)
    public ProblemDetail handleUnavailableFeeds(NewsFeedsUnavailableException exception) {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_GATEWAY,
                exception.getMessage());
    }
}
