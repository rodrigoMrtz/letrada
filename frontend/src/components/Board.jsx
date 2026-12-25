const STATUS_LABEL = {
  CORRECT: "posição correta",
  PRESENT: "presente em outra posição",
  ABSENT: "ausente",
};

export default function Board({ attempts, currentGuess, cursor, onSelectPosition, status, shakeRow }) {
  return (
    <section className="board" aria-label="Grade de tentativas">
      {Array.from({ length: 6 }, (_, rowIndex) => {
        const attempt = attempts[rowIndex];
        const isCurrent = rowIndex === attempts.length && status === "IN_PROGRESS";
        return (
          <div className={`board-row ${shakeRow === rowIndex ? "shake" : ""}`} key={rowIndex}>
            {Array.from({ length: 5 }, (_, columnIndex) => {
              const result = attempt?.[columnIndex];
              const letter = result?.letter || (isCurrent ? currentGuess[columnIndex] : "") || "";
              const className = [
                "tile",
                result ? result.status.toLowerCase() : "",
                !result && letter ? "filled" : "",
                isCurrent && columnIndex === cursor ? "selected" : "",
              ].join(" ");
              if (isCurrent) {
                // Casa da tentativa atual: clicavel, para escolher onde a
                // proxima letra entra (igual ao Termo).
                return (
                  <button
                    type="button"
                    className={className}
                    key={columnIndex}
                    onClick={() => onSelectPosition(columnIndex)}
                    aria-label={`Posição ${columnIndex + 1}${letter ? `, letra ${letter}` : ", vazia"}`}
                  >
                    {letter}
                  </button>
                );
              }
              return (
                <div
                  className={className}
                  key={columnIndex}
                  aria-label={result ? `${result.letter}, ${STATUS_LABEL[result.status]}` : undefined}
                >
                  {letter}
                </div>
              );
            })}
          </div>
        );
      })}
    </section>
  );
}
