const ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ç"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
];

export default function Keyboard({ statuses, disabled, onKey }) {
  return (
    <section className="keyboard" aria-label="Teclado virtual">
      {ROWS.map((row, rowIndex) => (
        <div className="keyboard-row" key={rowIndex}>
          {row.map((key) => {
            const normalized = key.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            const status = statuses.get(normalized);
            const wide = key === "ENTER" || key === "BACKSPACE";
            return (
              <button
                type="button"
                key={key}
                className={`key ${wide ? "wide" : ""} ${status ? status.toLowerCase() : ""}`}
                disabled={disabled}
                onClick={() => onKey(key)}
                aria-label={key === "ENTER" ? "Enviar tentativa" : key === "BACKSPACE" ? "Apagar letra" : `Letra ${key}`}
              >
                {key === "BACKSPACE" ? "⌫" : key}
              </button>
            );
          })}
        </div>
      ))}
    </section>
  );
}
