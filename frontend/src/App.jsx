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
  const [currentGuess, setCurrentGuess] = useState("");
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
    setCurrentGuess("");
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
    if (currentGuess.length !== 5) {
      setMessage({ text: "A palavra precisa ter 5 letras.", error: true });
      shake();
      return;
    }
    setMessage({ text: "Conferindo...", error: false });
    try {
      const updated = await runWithWakeState(() => submitGuess(game.id, currentGuess));
      setGame(updated);
      setCurrentGuess("");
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
      setCurrentGuess((guess) => guess.slice(0, -1));
      setMessage({ text: "", error: false });
    } else {
      const letter = normalizeLetter(rawKey);
      if (/^[A-Z]$/.test(letter)) {
        setCurrentGuess((guess) => (guess.length < 5 ? guess + letter : guess));
        setMessage({ text: "", error: false });
      }
    }
  }, [busy, game, helpOpen, sendGuess]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Enter") {
        event.preventDefault();
        handleKey("ENTER");
      } else if (event.key === "Backspace") {
        event.preventDefault();
        handleKey("BACKSPACE");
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
          <Board attempts={game?.attempts || []} currentGuess={currentGuess} status={game?.status} shakeRow={shakeRow} />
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
