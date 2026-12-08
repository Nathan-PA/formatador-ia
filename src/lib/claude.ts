import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM, maxTokensPara, montarMensagem } from "./prompt";
import type { EventoStream, Pedido } from "./schema";

/**
 * Claude Haiku 5.5: o modelo mais barato da família (US$ 0,10 / 0,50 por milhão de tokens).
 * Thinking fica no padrão adaptativo com esforço baixo; reescrever texto não precisa de mais.
 * Sem temperature, sem prefill. Streaming para a resposta começar a aparecer na hora.
 */
export const MODELO = "claude-haiku-5-5";
const ESFORCO = "low";
const PRECO_USD_POR_MILHAO = { entrada: 0.1, saida: 0.5 };

let cliente: Anthropic | null = null;
function obterCliente(): Anthropic {
  if (!cliente) cliente = new Anthropic();
  return cliente;
}

export class ErroUsuario extends Error {}

/** Converte erros do SDK em mensagem segura para a tela, sem vazar detalhes internos. */
export function mensagemDeErro(err: unknown): string {
  if (err instanceof ErroUsuario) return err.message;
  if (err instanceof Anthropic.AuthenticationError) return "Chave da API inválida no servidor.";
  if (err instanceof Anthropic.RateLimitError) return "A API está no limite de uso. Tente de novo em alguns segundos.";
  if (err instanceof Anthropic.APIConnectionError) return "Sem conexão com a API. Tente de novo.";
  if (err instanceof Anthropic.APIError) return `A API recusou o pedido (${err.status ?? "erro"}).`;
  return "Falha inesperada ao gerar. Tente de novo.";
}

export function custoUsd(tokensEntrada: number, tokensSaida: number): number {
  return (tokensEntrada * PRECO_USD_POR_MILHAO.entrada + tokensSaida * PRECO_USD_POR_MILHAO.saida) / 1_000_000;
}

/** Gera a mensagem reescrita, chamando `emitir` a cada trecho e uma vez no fim. */
export async function formatar(pedido: Pedido, emitir: (e: EventoStream) => void, signal: AbortSignal): Promise<void> {
  const inicio = Date.now();
  const stream = obterCliente().messages.stream(
    {
      model: MODELO,
      max_tokens: maxTokensPara(pedido),
      output_config: { effort: ESFORCO },
      system: SYSTEM,
      messages: [{ role: "user", content: montarMensagem(pedido) }],
    },
    { signal },
  );

  stream.on("text", (texto) => emitir({ t: "delta", texto }));
  const final = await stream.finalMessage();

  if (final.stop_reason === "refusal") {
    throw new ErroUsuario("O modelo recusou reescrever este texto.");
  }
  const tokensEntrada = final.usage.input_tokens + (final.usage.cache_read_input_tokens ?? 0) + (final.usage.cache_creation_input_tokens ?? 0);
  const tokensSaida = final.usage.output_tokens;
  emitir({
    t: "fim",
    modelo: MODELO,
    tokensEntrada,
    tokensSaida,
    custoUsd: custoUsd(tokensEntrada, tokensSaida),
    duracaoMs: Date.now() - inicio,
  });
}
