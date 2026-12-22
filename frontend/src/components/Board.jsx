const STATUS_LABEL = {
  CORRECT: "posição correta",
  PRESENT: "presente em outra posição",
  ABSENT: "ausente",
};

export default function Board({ attempts, currentGuess, status, shakeRow }) {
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
              ].join(" ");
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
