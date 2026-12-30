package com.shatranjam.backend.controller;

import com.shatranjam.backend.player.PlayerNotFoundException;
import com.shatranjam.backend.player.PlayerProfile;
import com.shatranjam.backend.player.PlayerProfileService;
import com.shatranjam.backend.player.PlayerProfileUnavailableException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/players")
public class PlayerController {
    private final PlayerProfileService playerProfileService;

    public PlayerController(PlayerProfileService playerProfileService) {
        this.playerProfileService = playerProfileService;
    }

    @GetMapping("/{source}/{playerId}")
    public PlayerProfile getProfile(
            @PathVariable String source,
            @PathVariable String playerId) {
        try {
            return playerProfileService.getProfile(source, playerId);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, exception.getMessage(), exception);
        }
    }

    @ExceptionHandler(PlayerNotFoundException.class)
    public ProblemDetail handlePlayerNotFound(PlayerNotFoundException exception) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(PlayerProfileUnavailableException.class)
    public ProblemDetail handleProfileUnavailable(PlayerProfileUnavailableException exception) {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_GATEWAY, "The selected provider could not return a usable player profile.");
    }
}
