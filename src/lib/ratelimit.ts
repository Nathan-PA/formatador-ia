/**
 * Limite de pedidos por chave (IP) em janela deslizante, em memória.
 * Na Vercel a instância é reaproveitada entre pedidos (Fluid Compute), então segura abuso
 * simples; não é contabilidade exata entre regiões.
 */

export interface Limitador {
  permitir(chave: string, agora?: number): { ok: true } | { ok: false; aguardarMs: number };
}

export function criarLimitador(maxPorJanela: number, janelaMs: number): Limitador {
  const historico = new Map<string, number[]>();

  function limpar(agora: number) {
    if (historico.size < 1_000) return;
    for (const [chave, marcas] of historico) {
      if (marcas.every((m) => agora - m >= janelaMs)) historico.delete(chave);
    }
  }

  return {
    permitir(chave, agora = Date.now()) {
      limpar(agora);
      const recentes = (historico.get(chave) ?? []).filter((m) => agora - m < janelaMs);
      if (recentes.length >= maxPorJanela) {
        const maisAntiga = Math.min(...recentes);
        return { ok: false, aguardarMs: janelaMs - (agora - maisAntiga) };
      }
      historico.set(chave, [...recentes, agora]);
      return { ok: true };
    },
  };
}
