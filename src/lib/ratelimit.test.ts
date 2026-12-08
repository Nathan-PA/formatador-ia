import { describe, expect, it } from "vitest";
import { criarLimitador } from "./ratelimit";

describe("criarLimitador", () => {
  it("permite até o máximo na janela e bloqueia o seguinte", () => {
    const l = criarLimitador(3, 1_000);
    expect(l.permitir("a", 0).ok).toBe(true);
    expect(l.permitir("a", 10).ok).toBe(true);
    expect(l.permitir("a", 20).ok).toBe(true);
    const r = l.permitir("a", 30);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.aguardarMs).toBe(970);
  });

  it("libera quando a janela passa e separa por chave", () => {
    const l = criarLimitador(1, 1_000);
    expect(l.permitir("a", 0).ok).toBe(true);
    expect(l.permitir("b", 0).ok).toBe(true);
    expect(l.permitir("a", 999).ok).toBe(false);
    expect(l.permitir("a", 1_000).ok).toBe(true);
  });
});
