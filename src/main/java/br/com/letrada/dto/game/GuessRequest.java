package br.com.letrada.dto.game;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GuessRequest(
        @NotBlank(message = "A tentativa é obrigatória")
        @Size(min = 5, max = 5, message = "A tentativa deve ter exatamente 5 caracteres")
        String word
) {
}
