package br.com.letrada.service;

import org.springframework.stereotype.Component;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

@Component
public class WordNormalizer {

    private static final Pattern DIACRITICS = Pattern.compile("\\p{M}+");

    public String normalize(String word) {
        String decomposedWord = Normalizer.normalize(
                word.trim(),
                Normalizer.Form.NFD
        );

        return DIACRITICS.matcher(decomposedWord)
                .replaceAll("")
                .toUpperCase(Locale.ROOT);
    }
}
