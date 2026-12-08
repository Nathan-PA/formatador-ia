import { criarLeitorNdjson } from "@/lib/ndjson";
import type { EventoStream, PedidoEntrada } from "@/lib/schema";

export interface ResultadoGeracao {
  modelo: string;
  tokensEntrada: number;
  tokensSaida: number;
  custoUsd: number;
  duracaoMs: number;
}

export class ErroGeracao extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
  }
}

/** Chama a API e entrega cada trecho em `onDelta`; resolve com a medição final. */
export async function gerar(
  pedido: PedidoEntrada,
  opcoes: { chaveAcesso: string; signal: AbortSignal; onDelta: (texto: string) => void },
): Promise<ResultadoGeracao> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (opcoes.chaveAcesso) headers["x-access-key"] = opcoes.chaveAcesso;

  const res = await fetch("/api/formatar", { method: "POST", headers, body: JSON.stringify(pedido), signal: opcoes.signal });
  if (!res.ok) {
    let mensagem = `Erro ${res.status}.`;
    try {
      const corpo = (await res.json()) as { erro?: string };
      if (corpo.erro) mensagem = corpo.erro;
    } catch {
      /* corpo não é JSON */
    }
    throw new ErroGeracao(mensagem, res.status);
  }
  if (!res.body) throw new ErroGeracao("Resposta vazia do servidor.");

  const leitor = criarLeitorNdjson<EventoStream>();
  const decoder = new TextDecoder();
  const reader = res.body.getReader();
  let fim: ResultadoGeracao | null = null;

  const tratar = (evento: EventoStream) => {
    if (evento.t === "delta") opcoes.onDelta(evento.texto);
    else if (evento.t === "erro") throw new ErroGeracao(evento.mensagem);
    else fim = { modelo: evento.modelo, tokensEntrada: evento.tokensEntrada, tokensSaida: evento.tokensSaida, custoUsd: evento.custoUsd, duracaoMs: evento.duracaoMs };
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    leitor.alimentar(decoder.decode(value, { stream: true })).forEach(tratar);
  }
  leitor.finalizar().forEach(tratar);

  if (!fim) throw new ErroGeracao("A geração terminou sem confirmação do servidor.");
  return fim;
}
