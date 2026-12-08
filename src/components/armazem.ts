"use client";

import { useSyncExternalStore } from "react";

/**
 * Valor persistido no localStorage exposto como store externo (useSyncExternalStore):
 * no servidor devolve o padrão, no cliente lê uma vez e mantém o snapshot estável.
 */
export interface Armazem<T> {
  obter(): T;
  definir(valor: T | ((atual: T) => T)): void;
  assinar(cb: () => void): () => void;
  obterPadrao(): T;
}

export function criarArmazem<T>(chave: string, padrao: T, normalizar: (bruto: unknown) => T = (b) => b as T): Armazem<T> {
  let valor: T | undefined;
  const ouvintes = new Set<() => void>();

  function obter(): T {
    if (valor !== undefined) return valor;
    try {
      const bruto = localStorage.getItem(chave);
      valor = bruto === null ? padrao : normalizar(JSON.parse(bruto));
    } catch {
      valor = padrao;
    }
    return valor;
  }

  return {
    obter,
    obterPadrao: () => padrao,
    definir(novo) {
      valor = typeof novo === "function" ? (novo as (atual: T) => T)(obter()) : novo;
      try {
        localStorage.setItem(chave, JSON.stringify(valor));
      } catch {
        /* armazenamento indisponível: segue só em memória */
      }
      ouvintes.forEach((cb) => cb());
    },
    assinar(cb) {
      ouvintes.add(cb);
      return () => ouvintes.delete(cb);
    },
  };
}

export function useArmazem<T>(armazem: Armazem<T>): T {
  return useSyncExternalStore(armazem.assinar, armazem.obter, armazem.obterPadrao);
}
