"use client";

import { useEffect } from "react";

/** Uma combinação de teclas: `ctrl`, `shift`, `alt` + `key` (valor de KeyboardEvent.key, sem distinção de caixa). */
export interface Atalho {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  /** Texto exibido na ajuda, ex.: "Ctrl+Enter". */
  rotulo: string;
  descricao: string;
  acao: () => void;
}

const MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

export function rotuloTecla(a: Pick<Atalho, "key" | "ctrl" | "shift" | "alt">): string {
  const partes: string[] = [];
  if (a.ctrl) partes.push(MAC ? "⌘" : "Ctrl");
  if (a.alt) partes.push(MAC ? "⌥" : "Alt");
  if (a.shift) partes.push("Shift");
  partes.push(a.key === " " ? "Espaço" : a.key.length === 1 ? a.key.toUpperCase() : a.key);
  return partes.join("+");
}

/**
 * Registra atalhos globais. Ctrl é Cmd no Mac. `Alt+dígito` usa `event.code` (Digit1..9)
 * porque, com Alt, `event.key` pode virar outro caractere em alguns teclados.
 */
export function useShortcuts(atalhos: Atalho[], ativo = true) {
  useEffect(() => {
    if (!ativo) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.isComposing) return;
      const ctrl = MAC ? e.metaKey : e.ctrlKey;
      const tecla = e.key.toLowerCase();
      const digito = /^Digit(\d)$/.exec(e.code)?.[1] ?? null;
      for (const a of atalhos) {
        if (Boolean(a.ctrl) !== ctrl || Boolean(a.shift) !== e.shiftKey || Boolean(a.alt) !== e.altKey) continue;
        const alvo = a.key.toLowerCase();
        const bateu = alvo === tecla || (digito !== null && alvo === digito);
        if (!bateu) continue;
        e.preventDefault();
        e.stopPropagation();
        a.acao();
        return;
      }
    }
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [atalhos, ativo]);
}
