package br.com.letrada.service;

import br.com.letrada.dto.game.GameResponse;
import br.com.letrada.dto.game.GuessRequest;
import br.com.letrada.exception.GameNotFoundException;
import br.com.letrada.exception.InvalidGuessException;
import br.com.letrada.game.Game;
import br.com.letrada.game.GameService;
import br.com.letrada.game.GameStatus;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GameSessionServiceTest {

    @Mock
    private GameService gameService;

    @InjectMocks
    private GameSessionService gameSessionService;

    @Test
    void shouldStartGameWithoutRevealingSecretWord() {
        when(gameService.startGame()).thenReturn(new Game("CASAS"));

        GameResponse game = gameSessionService.startGame();

        assertThat(game.id()).isNotNull();
        assertThat(game.status()).isEqualTo(GameStatus.IN_PROGRESS);
        assertThat(game.secretWord()).isNull();
        assertThat(game.remainingAttempts()).isEqualTo(Game.MAX_ATTEMPTS);
    }

    @Test
    void shouldRevealSecretWordWhenPlayerWins() {
        Game game = new Game("CASAS");
        when(gameService.startGame()).thenReturn(game);
        when(gameService.makeGuess(game, "CASAS")).thenAnswer(invocation -> {
            game.addAttempt(List.of());
            game.finishAttempt("CASAS", "CASAS");
            return List.of();
        });

        GameResponse started = gameSessionService.startGame();
        GameResponse result = gameSessionService.submitGuess(
                started.id(), new GuessRequest("CASAS"));

        assertThat(result.status()).isEqualTo(GameStatus.WON);
        assertThat(result.secretWord()).isEqualTo("CASAS");
        assertThat(result.attempts()).hasSize(1);
    }

    @Test
    void invalidGuessShouldNotConsumeAttempt() {
        Game game = new Game("CASAS");
        when(gameService.startGame()).thenReturn(game);
        when(gameService.makeGuess(game, "XXXXX"))
                .thenThrow(new InvalidGuessException("XXXXX"));

        GameResponse started = gameSessionService.startGame();

        assertThatThrownBy(() -> gameSessionService.submitGuess(
                started.id(), new GuessRequest("XXXXX")))
                .isInstanceOf(InvalidGuessException.class);
        assertThat(gameSessionService.findById(started.id()).remainingAttempts())
                .isEqualTo(Game.MAX_ATTEMPTS);
    }

    @Test
    void shouldThrowWhenGameDoesNotExist() {
        assertThatThrownBy(() -> gameSessionService.findById(UUID.randomUUID()))
                .isInstanceOf(GameNotFoundException.class);
    }
}
