package br.com.letrada.game;

import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.stereotype.Service;

import br.com.letrada.entity.Word;
import br.com.letrada.repository.WordRepository;
import br.com.letrada.service.GuessValidator;

@Service 
public class GameService {

    private final GuessValidator guessValidator;
    private final GuessEvaluator guessEvaluator;
    private final WordRepository wordRepository;

    public GameService(
        GuessValidator guessValidator,
        GuessEvaluator guessEvaluator,
        WordRepository wordRepository
    ) {
        this.guessValidator = guessValidator;
        this.guessEvaluator = guessEvaluator;
        this.wordRepository = wordRepository;
    }

    public Game startGame() {
        List<Word> activeWords = wordRepository.findAllByActiveTrueAndSecretEligibleTrue();

        if(activeWords.isEmpty()) {
            throw new IllegalStateException(
                "Não existem palavras secretas disponíveis para iniciar uma partida.");
        }

        int randomIndex = ThreadLocalRandom.current()
            .nextInt(activeWords.size());

        Word selectedWord = activeWords.get(randomIndex);

        return new Game(selectedWord.getWord());

    }

    /*
     * Faz um palpite no jogo.
     *
     * @param game O jogo em andamento
     * @param guess O palpite do jogador
     * @return A lista de resultados das letras
     */
    public List<LetterResult> makeGuess(Game game, String guess) {
        if (game.getStatus() != GameStatus.IN_PROGRESS) {
            throw new IllegalStateException(
                "O jogo já foi encerrado."
            );
        }

        Word validatedWord = guessValidator.validate(guess);

        String normalizedGuess = validatedWord.getWord();

        List<LetterResult> results = guessEvaluator.evaluate(
            game.getSecretWord(),
            normalizedGuess
        );

        game.addAttempt(results);

        game.finishAttempt(
            game.getSecretWord(),
            normalizedGuess
        );

        return results;
    }
}