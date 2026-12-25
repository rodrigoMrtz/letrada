import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Board from "./components/Board.jsx";
import HelpDialog from "./components/HelpDialog.jsx";
import Keyboard from "./components/Keyboard.jsx";
import ResultPanel from "./components/ResultPanel.jsx";
import { API_URL, startGame, submitGuess } from "./services/api.js";

const STATUS_PRIORITY = { ABSENT: 1, PRESENT: 2, CORRECT: 3 };
const WAKE_MESSAGE_DELAY_MS = 2500;

function normalizeLetter(letter) {
  return letter.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
}

export default function App() {
  const [game, setGame] = useState(null);
  // A tentativa e um array de 5 casas ("" = vazia) e o cursor diz em qual
  // casa a proxima letra entra. E isso que permite clicar numa posicao e
  // digitar direto nela, sem apagar as letras vizinhas.
  const [currentGuess, setCurrentGuess] = useState(["", "", "", "", ""]);
  const [cursor, setCursor] = useState(0);
  const [message, setMessage] = useState({ text: "Sorteando uma palavra...", error: false });
  const [busy, setBusy] = useState(true);
  const [waking, setWaking] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [shakeRow, setShakeRow] = useState(null);
  const wakeTimer = useRef(null);

  const keyboardStatuses = useMemo(() => {
    const statuses = new Map();
    (game?.attempts || []).flat().forEach(({ letter, status }) => {
      const normalized = normalizeLetter(letter);
      const current = statuses.get(normalized);
      if (!current || STATUS_PRIORITY[status] > STATUS_PRIORITY[current]) {
        statuses.set(normalized, status);
      }
    });
    return statuses;
  }, [game]);

  const runWithWakeState = useCallback(async (operation) => {
    setBusy(true);
    setWaking(false);
    wakeTimer.current = window.setTimeout(() => setWaking(true), WAKE_MESSAGE_DELAY_MS);
    try {
      return await operation();
    } finally {
      window.clearTimeout(wakeTimer.current);
      setWaking(false);
      setBusy(false);
    }
  }, []);

  const newGame = useCallback(async () => {
    setCurrentGuess(["", "", "", "", ""]);
    setCursor(0);
    setMessage({ text: "Sorteando uma palavra...", error: false });
    try {
      const created = await runWithWakeState(startGame);
      setGame(created);
      setMessage({ text: "Boa sorte! Digite sua primeira palavra.", error: false });
    } catch (error) {
      setGame(null);
      setMessage({ text: `${error.message} Toque em ↻ para tentar novamente.`, error: true });
    }
  }, [runWithWakeState]);

  useEffect(() => {
    newGame();
  }, [newGame]);

  const shake = useCallback(() => {
    setShakeRow(game?.attempts.length ?? 0);
    window.setTimeout(() => setShakeRow(null), 450);
  }, [game]);

  const sendGuess = useCallback(async () => {
    if (!game || game.status !== "IN_PROGRESS" || busy) return;
    if (currentGuess.some((letter) => letter === "")) {
      setMessage({ text: "A palavra precisa ter 5 letras.", error: true });
      shake();
      return;
    }
    setMessage({ text: "Conferindo...", error: false });
    try {
      const updated = await runWithWakeState(() => submitGuess(game.id, currentGuess.join("")));
      setGame(updated);
      setCurrentGuess(["", "", "", "", ""]);
      setCursor(0);
      if (updated.status === "WON") setMessage({ text: "Você acertou!", error: false });
      else if (updated.status === "LOST") setMessage({ text: "Fim de jogo.", error: false });
      else setMessage({
        text: `${updated.remainingAttempts} ${updated.remainingAttempts === 1 ? "tentativa restante" : "tentativas restantes"}.`,
        error: false,
      });
    } catch (error) {
      // Palavra inválida não consome tentativa: mantemos o texto para corrigir.
      setMessage({ text: error.message, error: true });
      shake();
    }
  }, [busy, currentGuess, game, runWithWakeState, shake]);

  const handleKey = useCallback((rawKey) => {
    if (busy || helpOpen || !game || game.status !== "IN_PROGRESS") return;
    if (rawKey === "ENTER") {
      sendGuess();
    } else if (rawKey === "BACKSPACE") {
      // Apaga a letra da casa selecionada; se ela ja estiver vazia,
      // volta uma casa e apaga a de la (igual ao Termo).
      if (currentGuess[cursor] !== "") {
        setCurrentGuess((guess) => guess.map((letter, i) => (i === cursor ? "" : letter)));
      } else if (cursor > 0) {
        setCurrentGuess((guess) => guess.map((letter, i) => (i === cursor - 1 ? "" : letter)));
        setCursor(cursor - 1);
      }
      setMessage({ text: "", error: false });
    } else if (rawKey === "ARROW_LEFT") {
      setCursor((position) => Math.max(0, position - 1));
    } else if (rawKey === "ARROW_RIGHT") {
      setCursor((position) => Math.min(4, position + 1));
    } else {
      const letter = normalizeLetter(rawKey);
      if (/^[A-Z]$/.test(letter)) {
        const nextGuess = currentGuess.map((current, i) => (i === cursor ? letter : current));
        setCurrentGuess(nextGuess);
        // Avanca para a proxima casa vazia a direita; se nao houver,
        // anda uma casa (sem passar da ultima).
        const nextEmpty = nextGuess.findIndex((current, i) => i > cursor && current === "");
        setCursor(nextEmpty === -1 ? Math.min(4, cursor + 1) : nextEmpty);
        setMessage({ text: "", error: false });
      }
    }
  }, [busy, cursor, currentGuess, game, helpOpen, sendGuess]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Enter") {
        event.preventDefault();
        handleKey("ENTER");
      } else if (event.key === "Backspace") {
        event.preventDefault();
        handleKey("BACKSPACE");
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        handleKey("ARROW_LEFT");
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        handleKey("ARROW_RIGHT");
      } else if (/^[a-zA-ZçÇáàâãéèêíïóôõöúüñ]$/u.test(event.key)) {
        handleKey(event.key);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleKey]);

  return (
    <div className="page-shell">
      <header className="topbar">
        <button className="icon-button" type="button" onClick={() => setHelpOpen(true)} aria-label="Como jogar">?</button>
        <div className="brand"><span className="brand-mark">L</span><span>LETRADA</span></div>
        <button className="icon-button" type="button" onClick={newGame} disabled={busy} aria-label="Nova partida" title="Nova partida">↻</button>
      </header>

      <main className="game">
        <p className="tagline">Descubra a palavra de 5 letras em até 6 tentativas.</p>
        <div className={`message ${message.error ? "error" : ""}`} role="status" aria-live="polite">
          {waking ? "Acordando o servidor… a primeira partida pode demorar um pouco." : message.text}
        </div>

        <div className="board-wrap">
          <Board attempts={game?.attempts || []} currentGuess={currentGuess} cursor={cursor} onSelectPosition={setCursor} status={game?.status} shakeRow={shakeRow} />
          {busy && (
            <div className="loading-card" role="status">
              <span className="spinner" aria-hidden="true" />
              <strong>{waking ? "Acordando o servidor" : "Carregando"}</strong>
              <span>{waking ? "O plano gratuito dorme sem uso. Só um instante…" : "Preparando sua partida…"}</span>
            </div>
          )}
        </div>

        <ResultPanel game={game} onPlayAgain={newGame} disabled={busy} />
        <Keyboard statuses={keyboardStatuses} disabled={busy || !game || game.status !== "IN_PROGRESS"} onKey={handleKey} />

        <footer className="game-footer">
          <span>Partidas ilimitadas</span><span aria-hidden="true">•</span>
          <a href={`${API_URL}/swagger-ui.html`} target="_blank" rel="noreferrer">API / Swagger</a>
        </footer>
      </main>

      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
