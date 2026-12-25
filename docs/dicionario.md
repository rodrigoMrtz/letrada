# Dicionário de palavras

## De onde vêm as palavras

As palavras aceitas como tentativa vêm do **VERO**, o verificador
ortográfico de português brasileiro do LibreOffice, de Raimundo Santos
Moura e equipe:

- Fonte: repositório `LibreOffice/dictionaries`, pasta `pt_BR`
  (arquivos `pt_BR.dic` e `pt_BR.aff`)
- Créditos do projeto: http://pt-br.libreoffice.org/projetos/projeto-vero-verificador-ortografico/
- Licença: GNU Lesser General Public License versão 3 (LGPLv3) e Mozilla
  Public License, conforme o README do próprio dicionário.
  Copyright (C) 2006–2013 Raimundo Santos Moura.

## Como a lista foi gerada

O VERO usa o formato Hunspell: o `.dic` guarda palavras-base com flags e o
`.aff` guarda as regras que geram plurais, conjugações e outras formas.
Ler só o `.dic` deixaria de fora palavras comuns como "letra" e "saúde",
que nascem de regras aplicadas a outra palavra-base.

O script `scripts/gerar_dicionario.py` expande essas regras com a
biblioteca [spylls](https://github.com/zverok/spylls), valida cada forma
gerada no próprio dicionário e filtra:

- só palavras de **5 letras**;
- só formas comuns (minúsculas), sem nomes próprios;
- normalizadas como o jogo espera: maiúsculas e sem acentos
  (`saúde` vira `SAUDE`).

O resultado entra no banco pela migration Flyway
`V3__dicionario_vero.sql`. A aplicação **não** busca palavras na internet
ao subir: a lista fica versionada no repositório, então o deploy é
reproduzível.

## Tentativa x palavra secreta

A coluna `secret_eligible` da tabela `words` separa os dois papéis:

- `secret_eligible = true`: palavra comum do seed curado
  (`V2__seed_words.sql`), pode ser **sorteada como secreta**;
- `secret_eligible = false`: palavra do dicionário VERO, **aceita como
  tentativa**, mas nunca sorteada — o dicionário completo tem conjugações
  e palavras obscuras que seriam injustas como resposta.

Para ampliar o repertório de secretas no futuro, basta marcar mais
palavras comuns como `secret_eligible = true` numa nova migration.
