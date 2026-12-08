"use client";

import { ACOES, TONS } from "@/lib/presets";
import type { ItemHistorico } from "./useHistory";

interface Props {
  aberto: boolean;
  itens: ItemHistorico[];
  onUsar: (item: ItemHistorico) => void;
  onRemover: (id: string) => void;
  onLimpar: () => void;
  onFechar: () => void;
}

function rotulo<T extends { id: string; rotulo: string }>(lista: readonly T[], id: string): string {
  return lista.find((i) => i.id === id)?.rotulo ?? id;
}

function quando(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

/** Últimas gerações, guardadas só neste navegador. Clique para trazer de volta à tela. */
export function HistoryPanel({ aberto, itens, onUsar, onRemover, onLimpar, onFechar }: Props) {
  if (!aberto) return null;
  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label="Histórico">
      <button type="button" aria-label="Fechar" className="flex-1 bg-black/50" onClick={onFechar} />
      <aside className="scrollbar-thin flex h-full w-full max-w-md flex-col gap-3 overflow-y-auto border-l border-line bg-surface-1 p-5">
        <header className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Histórico</h2>
          <div className="flex gap-2">
            {itens.length > 0 && (
              <button type="button" className="btn" onClick={onLimpar}>
                Limpar tudo
              </button>
            )}
            <button type="button" className="btn" onClick={onFechar}>
              Fechar <kbd>Esc</kbd>
            </button>
          </div>
        </header>
        {itens.length === 0 && <p className="text-sm text-muted">Nada gerado ainda neste navegador.</p>}
        <ul className="flex flex-col gap-2">
          {itens.map((item) => (
            <li key={item.id} className="rounded-xl border border-line bg-surface-2 p-3">
              <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted">
                <span>
                  {rotulo(ACOES, item.acao)} · {rotulo(TONS, item.tom)} · {quando(item.criadoEm)}
                </span>
                <button type="button" className="text-muted hover:text-bad" aria-label="Remover" onClick={() => onRemover(item.id)}>
                  ✕
                </button>
              </div>
              <button type="button" className="w-full text-left" onClick={() => onUsar(item)}>
                <p className="line-clamp-2 text-sm text-fg-2">{item.texto}</p>
                <p className="mt-1 line-clamp-3 text-sm">{item.resultado}</p>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
