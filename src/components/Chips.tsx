"use client";

interface Opcao<K> {
  id: K;
  rotulo: string;
}

interface ChipsProps<K extends string | number> {
  titulo: string;
  opcoes: readonly Opcao<K>[];
  valor: K;
  onChange: (id: K) => void;
  /** Rótulo de atalho por índice (ex.: "Alt+1"), opcional. */
  atalhoPorIndice?: (i: number) => string | null;
  /** Atalho único que cicla as opções, exibido ao lado do título. */
  atalhoCiclo?: string;
}

/** Linha de botões de escolha única, com o atalho impresso no próprio chip. */
export function Chips<K extends string | number>({ titulo, opcoes, valor, onChange, atalhoPorIndice, atalhoCiclo }: ChipsProps<K>) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted">
        <span>{titulo}</span>
        {atalhoCiclo && <kbd>{atalhoCiclo}</kbd>}
      </div>
      <div role="radiogroup" aria-label={titulo} className="flex flex-wrap gap-2">
        {opcoes.map((o, i) => {
          const atalho = atalhoPorIndice?.(i) ?? null;
          return (
            <button
              key={String(o.id)}
              type="button"
              role="radio"
              aria-checked={o.id === valor}
              className="chip"
              onClick={() => onChange(o.id)}
            >
              {o.rotulo}
              {atalho && <kbd>{atalho}</kbd>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
