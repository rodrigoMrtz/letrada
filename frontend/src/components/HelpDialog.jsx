import { useEffect, useRef } from "react";

function Example({ word, highlightIndex, status }) {
  return (
    <div className="example-row" aria-hidden="true">
      {word.split("").map((letter, index) => (
        <span className={`tile ${index === highlightIndex ? status : ""}`} key={index}>{letter}</span>
      ))}
    </div>
  );
}

export default function HelpDialog({ open, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog className="help-dialog" ref={dialogRef} onClose={onClose} aria-labelledby="help-title">
      <div className="dialog-header">
        <h2 id="help-title">Como jogar</h2>
        <button className="icon-button" type="button" onClick={onClose} aria-label="Fechar ajuda">×</button>
      </div>
      <p>Você tem 6 tentativas para descobrir uma palavra de 5 letras. Acentos não são necessários.</p>
      <p>Toque numa casa da linha atual para escolher onde a próxima letra entra.</p>
      <Example word="MUNDO" highlightIndex={0} status="correct" />
      <p><strong>Verde:</strong> letra na posição certa.</p>
      <Example word="PRAIA" highlightIndex={1} status="present" />
      <p><strong>Amarelo:</strong> letra existe, mas em outra posição.</p>
      <Example word="LIVRO" highlightIndex={2} status="absent" />
      <p><strong>Cinza:</strong> letra não aparece na palavra.</p>
      <button className="primary-button dialog-button" type="button" onClick={onClose}>Entendi, jogar</button>
    </dialog>
  );
}
