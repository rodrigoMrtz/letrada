package br.com.letrada.exception;

import java.util.UUID;

public class GameNotFoundException extends RuntimeException {

    public GameNotFoundException(UUID id) {
        super("Partida não encontrada com o id: " + id);
    }
}
