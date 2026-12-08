"use client";

import type { Atalho } from "./useShortcuts";

interface Props {
  aberto: boolean;
  atalhos: Atalho[];
  onFechar: () => void;
}

/** Lista de todos os atalhos, agrupada por descrição. */
export function HelpOverlay({ aberto, atalhos, onFechar }: Props) {
  if (!aberto) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Atalhos de teclado">
      <button type="button" aria-label="Fechar" className="absolute inset-0 bg-black/60" onClick={onFechar} />
      <div className="relative w-full max-w-lg rounded-2xl border border-line bg-surface-1 p-5 shadow-2xl">
        <header className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Atalhos</h2>
          <button type="button" className="btn" onClick={onFechar}>
            Fechar <kbd>Esc</kbd>
          </button>
        </header>
        <ul className="scrollbar-thin max-h-[70vh] divide-y divide-line overflow-y-auto text-sm">
          {atalhos.map((a) => (
            <li key={a.rotulo} className="flex items-center justify-between gap-4 py-2">
              <span className="text-fg-2">{a.descricao}</span>
              <kbd className="shrink-0">{a.rotulo}</kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
