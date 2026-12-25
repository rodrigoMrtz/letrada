package br.com.letrada.service;


import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import br.com.letrada.entity.Word;
import br.com.letrada.game.Game;
import br.com.letrada.game.GameService;
import br.com.letrada.game.GameStatus;
import br.com.letrada.game.GuessEvaluator;
import br.com.letrada.game.LetterResult;
import br.com.letrada.repository.WordRepository;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith (MockitoExtension.class)
class GameServiceTest {
    
    @Mock 
    private GuessValidator guessValidator;

    @Mock 
    private GuessEvaluator guessEvaluator;

    @Mock 
    private WordRepository wordRepository;

    @InjectMocks 
    private GameService gameService;

    @Test 
    void shouldStartGameWithASecretEligibleWord() {
        Word word = new Word(
            "LIVRO",
            "pt_BR",
            "geral",
            "EASY",
            true
        );

        when(wordRepository.findAllByActiveTrueAndSecretEligibleTrue())
            .thenReturn(List.of(word));
        
        Game game = gameService.startGame();

        assertThat(game.getSecretWord()).isEqualTo("LIVRO");
        assertThat(game.getStatus()).isEqualTo(GameStatus.IN_PROGRESS);
        assertThat(game.getAttempts()).isEmpty();
    }
    
    @Test 
    void shouldThrowExceptionWhenThereAreNoSecretEligibleWords() {
        when(wordRepository.findAllByActiveTrueAndSecretEligibleTrue())
            .thenReturn(List.of());

        assertThatThrownBy(() -> gameService.startGame())
            .isInstanceOf(IllegalStateException.class)
            .hasMessage(
                "Não existem palavras secretas disponíveis para iniciar uma partida."
            );
    }

    @Test 
    void shouldRegisterAnIncorrectGuess() {
        Game game = new Game("LIVRO");

        Word guess = new Word(
            "PNEUS", 
            "pt-BR", 
            "geral", 
            "EASY", 
            true
        );

        when(guessValidator.validate(guess.getWord()))
            .thenReturn(guess);

        when(guessEvaluator.evaluate("LIVRO", "PNEUS"))
            .thenReturn(List.of());
        
        List<LetterResult> results = 
            gameService.makeGuess(game, "PNEUS");
        
        assertThat(results).isEmpty();
        assertThat(game.getAttempts()).hasSize(1);
        assertThat(game.getStatus())
            .isEqualTo(GameStatus.IN_PROGRESS);
        
        verify(guessValidator).validate("PNEUS");
        verify(guessEvaluator).evaluate("LIVRO", "PNEUS");
        
    }

    @Test 
    void shouldWinWhenGuessMatchesSecretWord() {
        Game game = new Game("LIVRO");

        Word guess = new Word(
            "LIVRO", 
            "pt-BR", 
            "geral", 
            "EASY", 
            true
        );

        when(guessValidator.validate(guess.getWord()))
            .thenReturn(guess);
        
        when(guessEvaluator.evaluate("LIVRO", "LIVRO"))
            .thenReturn(List.of());
        
        gameService.makeGuess(game, guess.getWord());
        
        assertThat(game.getAttempts()).hasSize(1);
        assertThat(game.getStatus())
            .isEqualTo(GameStatus.WON);
    }

    @Test 
    void shouldLoseAfterSixIncorrectGuesses() {
        Game game = new Game("LIVRO");

        //Simula cinco tentativas incorretas
        for(int i = 0; i < 5; i++) {
            game.addAttempt(List.of());
        }

        Word guess = new Word(
            "CARRO", "pt-BR", "geral", "EASY", true);

        when(guessValidator.validate(guess.getWord()))
            .thenReturn(guess);
        
        when(guessEvaluator.evaluate("LIVRO", "CARRO"))
            .thenReturn(List.of());
        
        gameService.makeGuess(game, guess.getWord());
        
        assertThat(game.getAttempts()).hasSize(6);
        assertThat(game.getStatus())
            .isEqualTo(GameStatus.LOST);
    }

    @Test 
    void shouldNotAcceptGuessAfterGameIsFinished() {
        Game game = new Game("LIVRO");

        game.setStatus(GameStatus.WON);

        assertThrows(IllegalStateException.class, 
            () -> gameService.makeGuess(game, "CARRO")
        );

        verify(guessValidator, never()).validate("CARRO");
        verify(guessEvaluator, never()).evaluate(anyString(), anyString());
    }
}
