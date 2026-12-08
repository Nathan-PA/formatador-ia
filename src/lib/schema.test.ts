import { describe, expect, it } from "vitest";
import { PedidoSchema } from "./schema";

describe("PedidoSchema", () => {
  it("aplica padrões quando só texto e ação vêm", () => {
    const p = PedidoSchema.parse({ texto: " oi ", acao: "curta" });
    expect(p).toEqual({
      texto: "oi",
      acao: "curta",
      tom: "neutro",
      canal: "whatsapp",
      idioma: "pt-BR",
      emojis: "manter",
      intensidade: 2,
      limiteCaracteres: null,
      publico: "",
      instrucao: "",
    });
  });

  it("recusa texto vazio e ação desconhecida", () => {
    expect(PedidoSchema.safeParse({ texto: "   ", acao: "curta" }).success).toBe(false);
    expect(PedidoSchema.safeParse({ texto: "oi", acao: "gritar" }).success).toBe(false);
  });

  it("recusa texto acima do limite e intensidade fora da lista", () => {
    expect(PedidoSchema.safeParse({ texto: "x".repeat(6_001), acao: "curta" }).success).toBe(false);
    expect(PedidoSchema.safeParse({ texto: "oi", acao: "curta", intensidade: 4 }).success).toBe(false);
    expect(PedidoSchema.safeParse({ texto: "oi", acao: "curta", intensidade: 3 }).success).toBe(true);
  });

  it("valida o limite de caracteres e aceita nulo", () => {
    expect(PedidoSchema.safeParse({ texto: "oi", acao: "curta", limiteCaracteres: 5 }).success).toBe(false);
    expect(PedidoSchema.safeParse({ texto: "oi", acao: "curta", limiteCaracteres: null }).success).toBe(true);
    expect(PedidoSchema.safeParse({ texto: "oi", acao: "curta", limiteCaracteres: 280 }).success).toBe(true);
  });
});
