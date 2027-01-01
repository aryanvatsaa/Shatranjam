package com.shatranjam.backend.player;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Component;

@Component
public class VerifiedPlayerLinks {
    // Add only identity pairs verified by an authoritative cross-provider link.
    private static final Map<String, String> VERIFIED_FIDE_CHESSCOM_LINKS = Map.of();

    private final Map<String, String> chessComByFideId;
    private final Map<String, String> fideIdByChessComUsername;

    public VerifiedPlayerLinks() {
        this(VERIFIED_FIDE_CHESSCOM_LINKS);
    }

    public VerifiedPlayerLinks(Map<String, String> links) {
        Map<String, String> fideToChessCom = new LinkedHashMap<>();
        Map<String, String> chessComToFide = new HashMap<>();
        links.forEach((fideId, username) -> {
            if (fideId == null || !fideId.matches("\\d{1,12}")) {
                throw new IllegalArgumentException("Verified FIDE IDs must contain only digits.");
            }
            if (username == null || !username.matches("[A-Za-z0-9_-]{2,30}")) {
                throw new IllegalArgumentException("Verified Chess.com usernames have an invalid format.");
            }
            String normalizedUsername = username.toLowerCase(java.util.Locale.ROOT);
            if (chessComToFide.putIfAbsent(normalizedUsername, fideId) != null) {
                throw new IllegalArgumentException("A Chess.com username cannot link to multiple FIDE IDs.");
            }
            fideToChessCom.put(fideId, username);
        });
        chessComByFideId = Map.copyOf(fideToChessCom);
        fideIdByChessComUsername = Map.copyOf(chessComToFide);
    }

    public Optional<String> chessComUsername(String fideId) {
        return Optional.ofNullable(chessComByFideId.get(fideId));
    }

    public Optional<String> fideId(String chessComUsername) {
        if (chessComUsername == null) return Optional.empty();
        return Optional.ofNullable(fideIdByChessComUsername.get(
                chessComUsername.toLowerCase(java.util.Locale.ROOT)));
    }
}
