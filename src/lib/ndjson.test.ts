import { describe, expect, it } from "vitest";
import { criarLeitorNdjson } from "./ndjson";

describe("criarLeitorNdjson", () => {
  it("junta pedaços cortados no meio de uma linha", () => {
    const r = criarLeitorNdjson<{ t: string }>();
    expect(r.alimentar('{"t":"a"}\n{"t":')).toEqual([{ t: "a" }]);
    expect(r.alimentar('"b"}\n')).toEqual([{ t: "b" }]);
    expect(r.finalizar()).toEqual([]);
  });

  it("entrega a última linha sem quebra final em finalizar", () => {
    const r = criarLeitorNdjson<{ t: string }>();
    expect(r.alimentar('{"t":"x"}')).toEqual([]);
    expect(r.finalizar()).toEqual([{ t: "x" }]);
  });

  it("ignora linhas em branco", () => {
    const r = criarLeitorNdjson<{ t: string }>();
    expect(r.alimentar('\n\n{"t":"a"}\n\n')).toEqual([{ t: "a" }]);
  });
});
