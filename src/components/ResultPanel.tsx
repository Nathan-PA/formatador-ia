"use client";

import type { ResultadoGeracao } from "./api";

export type Status = "ocioso" | "gerando" | "pronto" | "erro";

interface Props {
  status: Status;
  resultado: string;
  erro: string | null;
  meta: ResultadoGeracao | null;
  copiado: boolean;
  onCopiar: () => void;
  onUsarComoEntrada: () => void;
  onRegenerar: () => void;
  onCancelar: () => void;
}

function formatarCusto(usd: number): string {
  const brl = usd * 5.5; // câmbio aproximado, só para noção de ordem de grandeza
  return `US$ ${usd.toFixed(4)} (~R$ ${brl.toFixed(3)})`;
}

export function ResultPanel({ status, resultado, erro, meta, copiado, onCopiar, onUsarComoEntrada, onRegenerar, onCancelar }: Props) {
  const temResultado = resultado.length > 0;
  return (
    <section className="flex min-h-[320px] flex-col gap-3 rounded-2xl border border-line bg-surface-1 p-4" aria-live="polite" aria-label="Resultado">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm uppercase tracking-wide text-muted">Resultado</h2>
        <div className="flex flex-wrap gap-2">
          {status === "gerando" ? (
            <button type="button" className="btn" onClick={onCancelar}>
              Cancelar <kbd>Esc</kbd>
            </button>
          ) : (
            <>
              <button type="button" className="btn" disabled={!temResultado} onClick={onCopiar}>
                {copiado ? "Copiado ✓" : "Copiar"} <kbd>Ctrl+Shift+Y</kbd>
              </button>
              <button type="button" className="btn" disabled={!temResultado} onClick={onUsarComoEntrada}>
                Usar como entrada <kbd>Ctrl+Shift+U</kbd>
              </button>
              <button type="button" className="btn" disabled={!temResultado} onClick={onRegenerar}>
                Regenerar <kbd>Ctrl+Shift+Enter</kbd>
              </button>
            </>
          )}
        </div>
      </header>

      {status === "erro" && erro && (
        <p role="alert" className="rounded-lg border border-bad/40 bg-bad/10 px-3 py-2 text-sm text-fg">
          {erro}
        </p>
      )}

      <div className={`flex-1 whitespace-pre-wrap text-[17px] leading-relaxed ${status === "gerando" ? "streaming" : ""}`}>
        {temResultado ? resultado : status === "gerando" ? "" : <span className="text-muted">A versão reescrita aparece aqui. Escreva à esquerda, escolha uma ação e aperte Ctrl+Enter.</span>}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 font-mono text-xs text-muted">
        <span>{temResultado ? `${resultado.length} caracteres` : ""}</span>
        {meta && (
          <span>
            {meta.modelo} · {meta.tokensEntrada}→{meta.tokensSaida} tokens · {formatarCusto(meta.custoUsd)} · {(meta.duracaoMs / 1000).toFixed(1)} s
          </span>
        )}
      </footer>
    </section>
  );
}
