import { timingSafeEqual } from "node:crypto";
import { ErroUsuario, formatar, mensagemDeErro } from "@/lib/claude";
import { criarLimitador } from "@/lib/ratelimit";
import { PedidoSchema, type EventoStream } from "@/lib/schema";

export const maxDuration = 60;

const MAX_BODY_CHARS = 50_000;
const limitador = criarLimitador(30, 60_000);

function erroJson(mensagem: string, status: number): Response {
  return Response.json({ erro: mensagem }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Compara em tempo constante para não vazar o código por tempo de resposta. */
function iguais(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/**
 * Com ACCESS_KEY definido, exige o mesmo valor no cabeçalho x-access-key.
 * Em produção o código é obrigatório: sem ele, qualquer pessoa com a URL gasta a sua chave.
 */
function autorizado(req: Request): boolean | "sem-chave" {
  const esperado = process.env.ACCESS_KEY?.trim();
  if (!esperado) return process.env.NODE_ENV === "production" ? "sem-chave" : true;
  return iguais(req.headers.get("x-access-key")?.trim() ?? "", esperado);
}

function mesmaOrigem(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function ipDe(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

export async function POST(req: Request): Promise<Response> {
  if (!mesmaOrigem(req)) return erroJson("Origem não autorizada.", 403);
  const acesso = autorizado(req);
  if (acesso === "sem-chave") return erroJson("ACCESS_KEY não configurada no servidor.", 503);
  if (!acesso) return erroJson("Código de acesso inválido.", 401);
  if (!process.env.ANTHROPIC_API_KEY) return erroJson("ANTHROPIC_API_KEY não configurada no servidor.", 500);

  const limite = limitador.permitir(ipDe(req));
  if (!limite.ok) {
    return erroJson(`Muitos pedidos. Aguarde ${Math.ceil(limite.aguardarMs / 1000)} s.`, 429);
  }

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_CHARS * 4) {
    return erroJson("Pedido grande demais.", 413);
  }
  const texto = await req.text();
  if (texto.length > MAX_BODY_CHARS) return erroJson("Pedido grande demais.", 413);
  let corpo: unknown;
  try {
    corpo = JSON.parse(texto);
  } catch {
    return erroJson("Corpo inválido: envie JSON.", 400);
  }
  const parsed = PedidoSchema.safeParse(corpo);
  if (!parsed.success) {
    return erroJson(parsed.error.issues[0]?.message ?? "Pedido inválido.", 400);
  }

  const encoder = new TextEncoder();
  const abort = new AbortController();
  req.signal.addEventListener("abort", () => abort.abort(), { once: true });

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let fechado = false;
      const emitir = (e: EventoStream) => {
        if (fechado) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
        } catch {
          fechado = true;
        }
      };
      try {
        await formatar(parsed.data, emitir, abort.signal);
      } catch (err) {
        if (!abort.signal.aborted) {
          if (!(err instanceof ErroUsuario)) console.error("[formatar]", err);
          emitir({ t: "erro", mensagem: mensagemDeErro(err) });
        }
      } finally {
        fechado = true;
        try {
          controller.close();
        } catch {
          /* já fechado pelo cliente */
        }
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
