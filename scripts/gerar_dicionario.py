#!/usr/bin/env python3
"""Gera a lista de palavras de 5 letras aceitas como tentativa no Letrada.

Fonte: VERO, o verificador ortográfico pt-BR do LibreOffice
(arquivos pt_BR.dic e pt_BR.aff do repositório LibreOffice/dictionaries).

O .dic guarda as palavras-base com "flags" e o .aff guarda as regras de
formação (plural, conjugações etc.) do formato Hunspell. Por isso não basta
ler o .dic: "letra", por exemplo, não está lá como linha própria, ela é
gerada a partir de "letrar" por uma regra. Este script usa a biblioteca
spylls para expandir essas regras e validar cada forma gerada.

Uso:
    pip install spylls
    python3 scripts/gerar_dicionario.py /caminho/para/pt_BR

O argumento é o caminho sem extensão dos arquivos pt_BR.dic/pt_BR.aff.
A saída é uma palavra por linha, normalizada (maiúsculas, sem acentos),
pronta para virar migration Flyway. Ver docs/dicionario.md.
"""

import re
import sys
import unicodedata

from spylls.hunspell import Dictionary


def normalizar(palavra: str) -> str:
    sem_acento = "".join(
        c for c in unicodedata.normalize("NFD", palavra)
        if unicodedata.category(c) != "Mn"
    )
    return sem_acento.upper()


def aplicar_sufixo(base: str, regra):
    if regra.strip and not base.endswith(regra.strip):
        return None
    if not regra.cond_regexp.search(base):
        return None
    return base[: len(base) - len(regra.strip)] + regra.add


def aplicar_prefixo(base: str, regra):
    if regra.strip and not base.startswith(regra.strip):
        return None
    if not regra.cond_regexp.search(base):
        return None
    return regra.add + base[len(regra.strip):]


def gerar_formas(dicionario) -> set:
    candidatas = set()
    for entrada in dicionario.dic.words:
        base = entrada.stem
        if not base or base.isdigit():
            continue
        formas = [base]
        com_sufixo = []
        for flag in entrada.flags:
            for regra in dicionario.aff.SFX.get(flag, []):
                forma = aplicar_sufixo(base, regra)
                if forma:
                    com_sufixo.append((forma, regra))
            for regra in dicionario.aff.PFX.get(flag, []):
                forma = aplicar_prefixo(base, regra)
                if not forma:
                    continue
                formas.append(forma)
                # Prefixo + sufixo juntos, quando as regras permitem.
                if regra.crossproduct:
                    for outra_flag in entrada.flags:
                        for regra_sufixo in dicionario.aff.SFX.get(outra_flag, []):
                            if not regra_sufixo.crossproduct:
                                continue
                            combinada = aplicar_sufixo(forma, regra_sufixo)
                            if combinada:
                                formas.append(combinada)
        formas += [forma for forma, _ in com_sufixo]
        # Sufixo sobre sufixo (ex.: diminutivo + plural).
        for forma, regra in com_sufixo:
            for flag in regra.flags:
                for regra2 in dicionario.aff.SFX.get(flag, []):
                    combinada = aplicar_sufixo(forma, regra2)
                    if combinada:
                        formas.append(combinada)
        for forma in formas:
            # Só formas comuns (minúsculas): nomes próprios ficam de fora.
            if forma[:1].islower() and re.fullmatch(r"[A-Z]{5}", normalizar(forma)):
                candidatas.add(forma)
    return candidatas


def main() -> None:
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(1)
    dicionario = Dictionary.from_files(sys.argv[1])
    validas = {
        normalizar(forma)
        for forma in gerar_formas(dicionario)
        if dicionario.lookup(forma) or dicionario.lookup(forma.lower())
    }
    print("\n".join(sorted(validas)))


if __name__ == "__main__":
    main()
