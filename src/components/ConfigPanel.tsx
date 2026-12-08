"use client";

import { useEffect, useRef } from "react";
import { CANAIS, EMOJIS, IDIOMAS, INTENSIDADES, LIMITES } from "@/lib/presets";
import type { Config } from "./useSettings";

interface Props {
  aberto: boolean;
  config: Config;
  atualizar: <K extends keyof Config>(chave: K, valor: Config[K]) => void;
  restaurar: () => void;
  onFechar: () => void;
}

/** Gaveta lateral de configuração. Tudo aqui vai junto no pedido e fica salvo no navegador. */
export function ConfigPanel({ aberto, config, atualizar, restaurar, onFechar }: Props) {
  const primeiro = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    if (aberto) primeiro.current?.focus();
  }, [aberto]);

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label="Configuração">
      <button type="button" aria-label="Fechar" className="flex-1 bg-black/50" onClick={onFechar} />
      <aside className="scrollbar-thin flex h-full w-full max-w-md flex-col gap-5 overflow-y-auto border-l border-line bg-surface-1 p-5">
        <header className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Configuração</h2>
          <button type="button" className="btn" onClick={onFechar}>
            Fechar <kbd>Esc</kbd>
          </button>
        </header>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Canal <kbd>Alt+C</kbd></span>
          <select ref={primeiro} className="field" value={config.canal} onChange={(e) => atualizar("canal", e.target.value as Config["canal"])}>
            {CANAIS.map((c) => (
              <option key={c.id} value={c.id}>{c.rotulo}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Intensidade da mudança <kbd>Alt+I</kbd></span>
          <select className="field" value={config.intensidade} onChange={(e) => atualizar("intensidade", Number(e.target.value) as Config["intensidade"])}>
            {INTENSIDADES.map((i) => (
              <option key={i.id} value={i.id}>{i.rotulo}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Emojis <kbd>Alt+E</kbd></span>
          <select className="field" value={config.emojis} onChange={(e) => atualizar("emojis", e.target.value as Config["emojis"])}>
            {EMOJIS.map((e) => (
              <option key={e.id} value={e.id}>{e.rotulo}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Idioma da resposta</span>
          <select className="field" value={config.idioma} onChange={(e) => atualizar("idioma", e.target.value as Config["idioma"])}>
            {IDIOMAS.map((i) => (
              <option key={i.id} value={i.id}>{i.rotulo}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Limite de caracteres (vazio = livre)</span>
          <input
            className="field"
            type="number"
            inputMode="numeric"
            min={LIMITES.caracteresMin}
            max={LIMITES.caracteresMax}
            placeholder="ex.: 300"
            value={config.limiteCaracteres ?? ""}
            onChange={(e) => atualizar("limiteCaracteres", e.target.value === "" ? null : Number(e.target.value))}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Quem vai ler</span>
          <input
            className="field"
            maxLength={LIMITES.publico}
            placeholder="ex.: dono de oficina mecânica, 50 anos"
            value={config.publico}
            onChange={(e) => atualizar("publico", e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Instrução extra (vale para toda geração)</span>
          <textarea
            className="field min-h-24"
            maxLength={LIMITES.instrucao}
            placeholder="ex.: sempre assinar como 'Equipe Comercial'; nunca prometer prazo"
            value={config.instrucao}
            onChange={(e) => atualizar("instrucao", e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Código de acesso (se o servidor exigir)</span>
          <input
            className="field"
            type="password"
            autoComplete="off"
            value={config.chaveAcesso}
            onChange={(e) => atualizar("chaveAcesso", e.target.value)}
          />
        </label>

        <label className="flex items-center justify-between gap-3 text-sm">
          <span className="text-muted">Tema claro <kbd>Alt+M</kbd></span>
          <input type="checkbox" className="size-5 accent-primary" checked={config.tema === "light"} onChange={(e) => atualizar("tema", e.target.checked ? "light" : "dark")} />
        </label>

        <button type="button" className="btn mt-auto self-start" onClick={restaurar}>
          Restaurar padrões
        </button>
      </aside>
    </div>
  );
}
