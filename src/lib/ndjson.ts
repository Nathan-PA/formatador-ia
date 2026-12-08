/** Acumulador de NDJSON: recebe pedaços de texto e devolve as linhas completas já parseadas. */
export function criarLeitorNdjson<T>() {
  let resto = "";
  return {
    alimentar(pedaco: string): T[] {
      resto += pedaco;
      const linhas = resto.split("\n");
      resto = linhas.pop() ?? "";
      return linhas.filter((l) => l.trim() !== "").map((l) => JSON.parse(l) as T);
    },
    finalizar(): T[] {
      const ultima = resto.trim();
      resto = "";
      return ultima ? [JSON.parse(ultima) as T] : [];
    },
  };
}
