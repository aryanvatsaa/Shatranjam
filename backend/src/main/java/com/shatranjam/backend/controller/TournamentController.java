package com.shatranjam.backend.controller;

import com.shatranjam.backend.tournament.TournamentDetailsResponse;
import com.shatranjam.backend.tournament.TournamentListResponse;
import com.shatranjam.backend.tournament.TournamentNotFoundException;
import com.shatranjam.backend.tournament.TournamentProviderUnavailableException;
import com.shatranjam.backend.tournament.TournamentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/tournaments")
public class TournamentController {
    private final TournamentService tournamentService;

    public TournamentController(TournamentService tournamentService) {
        this.tournamentService = tournamentService;
    }

    @GetMapping
    public TournamentListResponse getTournaments() {
        return tournamentService.getTournaments();
    }

    @GetMapping("/{id}")
    public TournamentDetailsResponse getTournament(@PathVariable String id) {
        try {
            return tournamentService.getTournament(id);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage(), exception);
        }
    }

    @ExceptionHandler(TournamentNotFoundException.class)
    public ProblemDetail handleNotFound(TournamentNotFoundException exception) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(TournamentProviderUnavailableException.class)
    public ProblemDetail handleUnavailable(TournamentProviderUnavailableException exception) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_GATEWAY, exception.getMessage());
    }
}
