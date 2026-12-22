package br.com.letrada.service;

import br.com.letrada.dto.game.GameResponse;
import br.com.letrada.dto.game.GuessRequest;
import br.com.letrada.exception.GameNotFoundException;
import br.com.letrada.game.Game;
import br.com.letrada.game.GameService;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Guarda as partidas em andamento e liga cada uma a um id.
 *
 * A regra do jogo continua no GameService: esta classe só cria a sessão,
 * encontra a partida pelo id e monta a resposta da API. As partidas ficam
 * em memória, então reiniciar a aplicação encerra os jogos em andamento.
 */
@Service
public class GameSessionService {

    private final GameService gameService;
    private final Map<UUID, Game> games = new ConcurrentHashMap<>();

    public GameSessionService(GameService gameService) {
        this.gameService = gameService;
    }

    public GameResponse startGame() {
        Game game = gameService.startGame();
        UUID id = UUID.randomUUID();
        games.put(id, game);

        return GameResponse.from(id, game);
    }

    public GameResponse submitGuess(UUID id, GuessRequest request) {
        Game game = findGame(id);

        gameService.makeGuess(game, request.word());

        return GameResponse.from(id, game);
    }

    public GameResponse findById(UUID id) {
        return GameResponse.from(id, findGame(id));
    }

    private Game findGame(UUID id) {
        Game game = games.get(id);
        if (game == null) {
            throw new GameNotFoundException(id);
        }
        return game;
    }
}
