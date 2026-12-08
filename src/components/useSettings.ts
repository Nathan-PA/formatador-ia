"use client";

import { useCallback, useEffect } from "react";
import type { AcaoId, CanalId, EmojiId, IdiomaId, Intensidade, TomId } from "@/lib/presets";
import { criarArmazem, useArmazem } from "./armazem";

export interface Config {
  acao: AcaoId;
  tom: TomId;
  canal: CanalId;
  idioma: IdiomaId;
  emojis: EmojiId;
  intensidade: Intensidade;
  limiteCaracteres: number | null;
  publico: string;
  instrucao: string;
  chaveAcesso: string;
  tema: "dark" | "light";
}

export const CONFIG_PADRAO: Config = {
  acao: "comercial",
  tom: "neutro",
  canal: "whatsapp",
  idioma: "pt-BR",
  emojis: "manter",
  intensidade: 2,
  limiteCaracteres: null,
  publico: "",
  instrucao: "",
  chaveAcesso: "",
  tema: "dark",
};

const CHAVE_TEMA = "formatador:tema";
const armazem = criarArmazem<Config>("formatador:config", CONFIG_PADRAO, (bruto) => ({
  ...CONFIG_PADRAO,
  ...(typeof bruto === "object" && bruto ? (bruto as Partial<Config>) : {}),
}));

/** Configuração persistida no navegador. O tema é aplicado no <html> e guardado à parte para o script inicial. */
export function useSettings() {
  const config = useArmazem(armazem);

  useEffect(() => {
    document.documentElement.dataset.theme = config.tema === "light" ? "light" : "";
    try {
      localStorage.setItem(CHAVE_TEMA, config.tema);
    } catch {
      /* sem armazenamento: o tema vale só nesta visita */
    }
  }, [config.tema]);

  const atualizar = useCallback(<K extends keyof Config>(chave: K, valor: Config[K]) => {
    armazem.definir((atual) => ({ ...atual, [chave]: valor }));
  }, []);

  const restaurar = useCallback(() => {
    armazem.definir((atual) => ({ ...CONFIG_PADRAO, chaveAcesso: atual.chaveAcesso, tema: atual.tema }));
  }, []);

  return { config, atualizar, restaurar };
}
