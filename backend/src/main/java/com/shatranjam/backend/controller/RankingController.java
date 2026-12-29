package com.shatranjam.backend.controller;

import java.util.List;

import com.shatranjam.backend.ranking.RankingProviderUnavailableException;
import com.shatranjam.backend.ranking.RankingResponse;
import com.shatranjam.backend.ranking.RankingService;
import com.shatranjam.backend.ranking.RatingHistoryResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/rankings")
public class RankingController {
    private final RankingService rankingService;

    public RankingController(RankingService rankingService) {
        this.rankingService = rankingService;
    }

    @GetMapping
    public RankingResponse getRanking(
            @RequestParam(defaultValue = "fide") String source,
            @RequestParam(defaultValue = "classical") String format,
            @RequestParam(defaultValue = "50") int limit) {
        try {
            return rankingService.getRanking(source, format, limit);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage(), exception);
        }
    }

    @GetMapping("/history")
    public RatingHistoryResponse getRatingHistory(
            @RequestParam(defaultValue = "lichess") String source,
            @RequestParam(defaultValue = "blitz") String format,
            @RequestParam List<String> players) {
        try {
            return rankingService.getRatingHistory(source, format, players);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage(), exception);
        }
    }

    @ExceptionHandler(RankingProviderUnavailableException.class)
    public ProblemDetail handleProviderUnavailable(RankingProviderUnavailableException exception) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_GATEWAY, exception.getMessage());
    }
}
