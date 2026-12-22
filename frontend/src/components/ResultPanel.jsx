export default function ResultPanel({ game, onPlayAgain, disabled }) {
  if (!game || game.status === "IN_PROGRESS") return null;
  const won = game.status === "WON";
  const attempts = game.attempts.length;

  return (
    <section className="result-panel">
      <p className="result-title">{won ? "🎉 Você venceu!" : "Não foi dessa vez"}</p>
      <p className="result-text">
        A palavra era <strong>{game.secretWord}</strong>
        {won ? ` e você acertou em ${attempts} ${attempts === 1 ? "tentativa" : "tentativas"}.` : "."}
      </p>
      <button className="primary-button" type="button" onClick={onPlayAgain} disabled={disabled}>
        Jogar novamente
      </button>
    </section>
  );
}
