package br.com.letrada.dto.game;

import br.com.letrada.game.Game;
import br.com.letrada.game.GameStatus;
import br.com.letrada.game.LetterResult;

import java.util.List;
import java.util.UUID;

public record GameResponse(
        UUID id,
        GameStatus status,
        List<List<LetterResult>> attempts,
        int remainingAttempts,
        String secretWord
) {
    public static GameResponse from(UUID id, Game game) {
        return new GameResponse(
                id,
                game.getStatus(),
                game.getAttempts(),
                game.getRemainingAttempts(),
                // A palavra secreta só é revelada quando a partida termina.
                game.isFinished() ? game.getSecretWord() : null
        );
    }
}
