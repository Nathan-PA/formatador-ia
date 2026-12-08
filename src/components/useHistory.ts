"use client";

import { useCallback } from "react";
import type { AcaoId, CanalId, TomId } from "@/lib/presets";
import { criarArmazem, useArmazem } from "./armazem";

export interface ItemHistorico {
  id: string;
  criadoEm: string;
  texto: string;
  resultado: string;
  acao: AcaoId;
  tom: TomId;
  canal: CanalId;
}

const MAXIMO = 30;
const armazem = criarArmazem<ItemHistorico[]>("formatador:historico", [], (bruto) => (Array.isArray(bruto) ? (bruto as ItemHistorico[]) : []));

/** Últimas gerações, só neste navegador. */
export function useHistory() {
  const itens = useArmazem(armazem);

  const adicionar = useCallback((item: Omit<ItemHistorico, "id" | "criadoEm">) => {
    const novo: ItemHistorico = { ...item, id: crypto.randomUUID(), criadoEm: new Date().toISOString() };
    armazem.definir((atual) => [novo, ...atual].slice(0, MAXIMO));
  }, []);

  const remover = useCallback((id: string) => armazem.definir((atual) => atual.filter((i) => i.id !== id)), []);
  const limpar = useCallback(() => armazem.definir([]), []);

  return { itens, adicionar, remover, limpar };
}
