import { z } from "zod";
import { ACOES, CANAIS, EMOJIS, IDIOMAS, INTENSIDADES, LIMITES, TONS, idsDe } from "./presets";

/** Corpo do POST /api/formatar. Validado na fronteira; tudo que o prompt usa passa por aqui. */
export const PedidoSchema = z.object({
  texto: z.string().trim().min(1, "Escreva a mensagem antes de gerar.").max(LIMITES.texto, `Máximo de ${LIMITES.texto} caracteres.`),
  acao: z.enum(idsDe(ACOES) as [string, ...string[]]),
  tom: z.enum(idsDe(TONS) as [string, ...string[]]).default("neutro"),
  canal: z.enum(idsDe(CANAIS) as [string, ...string[]]).default("whatsapp"),
  idioma: z.enum(idsDe(IDIOMAS) as [string, ...string[]]).default("pt-BR"),
  emojis: z.enum(idsDe(EMOJIS) as [string, ...string[]]).default("manter"),
  intensidade: z
    .number()
    .int()
    .refine((n): n is (typeof INTENSIDADES)[number]["id"] => INTENSIDADES.some((i) => i.id === n), "Intensidade inválida.")
    .default(2),
  limiteCaracteres: z.number().int().min(LIMITES.caracteresMin).max(LIMITES.caracteresMax).nullable().default(null),
  publico: z.string().trim().max(LIMITES.publico).default(""),
  instrucao: z.string().trim().max(LIMITES.instrucao).default(""),
});

export type Pedido = z.infer<typeof PedidoSchema>;
export type PedidoEntrada = z.input<typeof PedidoSchema>;

/** Eventos NDJSON emitidos pela rota, um por linha. */
export type EventoStream =
  | { t: "delta"; texto: string }
  | { t: "fim"; modelo: string; tokensEntrada: number; tokensSaida: number; custoUsd: number; duracaoMs: number }
  | { t: "erro"; mensagem: string };
