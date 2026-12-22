package br.com.letrada.controller;

import br.com.letrada.dto.game.GameResponse;
import br.com.letrada.dto.game.GuessRequest;
import br.com.letrada.service.GameSessionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/games")
public class GameController {

    private final GameSessionService gameSessionService;

    public GameController(GameSessionService gameSessionService) {
        this.gameSessionService = gameSessionService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GameResponse startGame() {
        return gameSessionService.startGame();
    }

    @PostMapping("/{id}/guesses")
    public GameResponse submitGuess(
            @PathVariable UUID id,
            @Valid @RequestBody GuessRequest request
    ) {
        return gameSessionService.submitGuess(id, request);
    }

    @GetMapping("/{id}")
    public GameResponse findById(@PathVariable UUID id) {
        return gameSessionService.findById(id);
    }
}
