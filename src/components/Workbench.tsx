"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ACOES, CANAIS, EMOJIS, INTENSIDADES, LIMITES, TONS } from "@/lib/presets";
import { ErroGeracao, gerar, type ResultadoGeracao } from "./api";
import { Chips } from "./Chips";
import { ConfigPanel } from "./ConfigPanel";
import { HelpOverlay } from "./HelpOverlay";
import { HistoryPanel } from "./HistoryPanel";
import { ResultPanel, type Status } from "./ResultPanel";
import { useHistory, type ItemHistorico } from "./useHistory";
import { useSettings, type Config } from "./useSettings";
import { useShortcuts, type Atalho } from "./useShortcuts";

type Painel = "nenhum" | "config" | "ajuda" | "historico";

function proximo<T extends { id: string | number }>(lista: readonly T[], atual: T["id"], passo: 1 | -1): T["id"] {
  const i = lista.findIndex((x) => x.id === atual);
  return lista[(i + passo + lista.length) % lista.length].id;
}

export function Workbench() {
  const { config, atualizar, restaurar } = useSettings();
  const historico = useHistory();
  const [texto, setTexto] = useState("");
  const [resultado, setResultado] = useState("");
  const [status, setStatus] = useState<Status>("ocioso");
  const [erro, setErro] = useState<string | null>(null);
  const [meta, setMeta] = useState<ResultadoGeracao | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [painel, setPainel] = useState<Painel>("nenhum");
  const entrada = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const ultimoPedido = useRef<{ texto: string; config: Config } | null>(null);

  useEffect(() => {
    entrada.current?.focus();
  }, []);

  const cancelar = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const executar = useCallback(
    async (textoEntrada: string, cfg: Config) => {
      const limpo = textoEntrada.trim();
      if (!limpo) {
        setErro("Escreva a mensagem antes de gerar.");
        setStatus("erro");
        entrada.current?.focus();
        return;
      }
      cancelar();
      const abort = new AbortController();
      abortRef.current = abort;
      ultimoPedido.current = { texto: limpo, config: cfg };
      setStatus("gerando");
      setErro(null);
      setMeta(null);
      setResultado("");
      setCopiado(false);
      let acumulado = "";
      try {
        const fim = await gerar(
          {
            texto: limpo,
            acao: cfg.acao,
            tom: cfg.tom,
            canal: cfg.canal,
            idioma: cfg.idioma,
            emojis: cfg.emojis,
            intensidade: cfg.intensidade,
            limiteCaracteres: cfg.limiteCaracteres,
            publico: cfg.publico,
            instrucao: cfg.instrucao,
          },
          {
            chaveAcesso: cfg.chaveAcesso,
            signal: abort.signal,
            onDelta: (t) => {
              acumulado += t;
              setResultado(acumulado);
            },
          },
        );
        const final = acumulado.trim();
        setResultado(final);
        setMeta(fim);
        setStatus("pronto");
        historico.adicionar({ texto: limpo, resultado: final, acao: cfg.acao, tom: cfg.tom, canal: cfg.canal });
      } catch (err) {
        if (abort.signal.aborted) {
          setStatus(acumulado ? "pronto" : "ocioso");
          return;
        }
        const mensagem = err instanceof ErroGeracao ? err.message : "Falha ao gerar. Tente de novo.";
        setErro(mensagem);
        setStatus("erro");
        if (err instanceof ErroGeracao && err.status === 401) setPainel("config");
      } finally {
        if (abortRef.current === abort) abortRef.current = null;
      }
    },
    [cancelar, historico],
  );

  const gerarAgora = useCallback(() => void executar(texto, config), [executar, texto, config]);

  const regenerar = useCallback(() => {
    const ultimo = ultimoPedido.current;
    if (ultimo) void executar(ultimo.texto, { ...ultimo.config, ...config });
  }, [executar, config]);

  const copiar = useCallback(async () => {
    if (!resultado) return;
    try {
      await navigator.clipboard.writeText(resultado);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1_500);
    } catch {
      setErro("Não foi possível copiar. Selecione o texto e copie manualmente.");
    }
  }, [resultado]);

  const usarComoEntrada = useCallback(() => {
    if (!resultado) return;
    setTexto(resultado);
    setResultado("");
    setMeta(null);
    setStatus("ocioso");
    entrada.current?.focus();
  }, [resultado]);

  const limparEntrada = useCallback(() => {
    setTexto("");
    setErro(null);
    setStatus(resultado ? "pronto" : "ocioso");
    entrada.current?.focus();
  }, [resultado]);

  const usarDoHistorico = useCallback(
    (item: ItemHistorico) => {
      setTexto(item.texto);
      setResultado(item.resultado);
      setMeta(null);
      setStatus("pronto");
      atualizar("acao", item.acao);
      atualizar("tom", item.tom);
      atualizar("canal", item.canal);
      setPainel("nenhum");
    },
    [atualizar],
  );

  const alternarPainel = useCallback((p: Painel) => setPainel((atual) => (atual === p ? "nenhum" : p)), []);

  const escape = useCallback(() => {
    if (painel !== "nenhum") setPainel("nenhum");
    else if (status === "gerando") cancelar();
    else entrada.current?.focus();
  }, [painel, status, cancelar]);

  const atalhos = useMemo<Atalho[]>(
    () => [
      { key: "Enter", ctrl: true, rotulo: "Ctrl+Enter", descricao: "Gerar", acao: gerarAgora },
      { key: "Enter", ctrl: true, shift: true, rotulo: "Ctrl+Shift+Enter", descricao: "Regenerar o último pedido", acao: regenerar },
      { key: "y", ctrl: true, shift: true, rotulo: "Ctrl+Shift+Y", descricao: "Copiar resultado", acao: () => void copiar() },
      { key: "u", ctrl: true, shift: true, rotulo: "Ctrl+Shift+U", descricao: "Usar resultado como entrada", acao: usarComoEntrada },
      { key: "x", ctrl: true, shift: true, rotulo: "Ctrl+Shift+X", descricao: "Limpar entrada", acao: limparEntrada },
      ...ACOES.map<Atalho>((a, i) => ({ key: String(i + 1), alt: true, rotulo: `Alt+${i + 1}`, descricao: `Ação: ${a.rotulo}`, acao: () => atualizar("acao", a.id) })),
      { key: "t", alt: true, rotulo: "Alt+T", descricao: "Próximo tom", acao: () => atualizar("tom", proximo(TONS, config.tom, 1)) },
      { key: "t", alt: true, shift: true, rotulo: "Alt+Shift+T", descricao: "Tom anterior", acao: () => atualizar("tom", proximo(TONS, config.tom, -1)) },
      { key: "c", alt: true, rotulo: "Alt+C", descricao: "Próximo canal", acao: () => atualizar("canal", proximo(CANAIS, config.canal, 1)) },
      { key: "i", alt: true, rotulo: "Alt+I", descricao: "Intensidade (leve → média → forte)", acao: () => atualizar("intensidade", proximo(INTENSIDADES, config.intensidade, 1)) },
      { key: "e", alt: true, rotulo: "Alt+E", descricao: "Emojis (manter → sem → com)", acao: () => atualizar("emojis", proximo(EMOJIS, config.emojis, 1)) },
      { key: "s", alt: true, rotulo: "Alt+S", descricao: "Abrir/fechar configuração", acao: () => alternarPainel("config") },
      { key: "h", alt: true, rotulo: "Alt+H", descricao: "Abrir/fechar histórico", acao: () => alternarPainel("historico") },
      { key: "m", alt: true, rotulo: "Alt+M", descricao: "Alternar tema claro/escuro", acao: () => atualizar("tema", config.tema === "light" ? "dark" : "light") },
      { key: "/", ctrl: true, rotulo: "Ctrl+/", descricao: "Mostrar atalhos", acao: () => alternarPainel("ajuda") },
      { key: "Escape", rotulo: "Esc", descricao: "Fechar painel, cancelar geração ou voltar ao texto", acao: escape },
    ],
    [gerarAgora, regenerar, copiar, usarComoEntrada, limparEntrada, atualizar, config, alternarPainel, escape],
  );
  useShortcuts(atalhos);

  const tomAtual = TONS.find((t) => t.id === config.tom)?.rotulo ?? "";
  const canalAtual = CANAIS.find((c) => c.id === config.canal)?.rotulo ?? "";
  const intensidadeAtual = INTENSIDADES.find((i) => i.id === config.intensidade)?.rotulo ?? "";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[96rem] flex-col gap-4 px-4 py-4 md:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h1 className="text-xl font-semibold tracking-tight">
            Formatador <span className="text-primary">IA</span>
          </h1>
          <span className="hidden text-sm text-muted sm:inline">Reescreva qualquer mensagem no tom certo.</span>
        </div>
        <nav className="flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={() => alternarPainel("historico")}>
            Histórico <kbd>Alt+H</kbd>
          </button>
          <button type="button" className="btn" onClick={() => alternarPainel("config")}>
            Configuração <kbd>Alt+S</kbd>
          </button>
          <button type="button" className="btn" aria-label="Atalhos" onClick={() => alternarPainel("ajuda")}>
            ? <kbd>Ctrl+/</kbd>
          </button>
        </nav>
      </header>

      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-1 p-4">
        <Chips titulo="O que fazer" opcoes={ACOES} valor={config.acao} onChange={(id) => atualizar("acao", id)} atalhoPorIndice={(i) => `Alt+${i + 1}`} />
        <Chips titulo="Tom" opcoes={TONS} valor={config.tom} onChange={(id) => atualizar("tom", id)} atalhoCiclo="Alt+T" />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span>
            Canal: <strong className="text-fg-2">{canalAtual}</strong> <kbd>Alt+C</kbd>
          </span>
          <span>
            Intensidade: <strong className="text-fg-2">{intensidadeAtual}</strong> <kbd>Alt+I</kbd>
          </span>
          <span>
            Emojis: <strong className="text-fg-2">{EMOJIS.find((e) => e.id === config.emojis)?.rotulo}</strong> <kbd>Alt+E</kbd>
          </span>
          {config.limiteCaracteres && (
            <span>
              Limite: <strong className="text-fg-2">{config.limiteCaracteres} caracteres</strong>
            </span>
          )}
          {config.publico && (
            <span>
              Para: <strong className="text-fg-2">{config.publico}</strong>
            </span>
          )}
        </div>
      </div>

      <div className="grid flex-1 gap-4 lg:grid-cols-2">
        <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-1 p-4" aria-label="Mensagem original">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-sm uppercase tracking-wide text-muted">Sua mensagem</h2>
            <button type="button" className="btn" disabled={!texto} onClick={limparEntrada}>
              Limpar <kbd>Ctrl+Shift+X</kbd>
            </button>
          </header>
          <textarea
            ref={entrada}
            className="field scrollbar-thin min-h-[240px] flex-1 resize-y font-sans text-[17px] leading-relaxed"
            placeholder="Cole ou escreva a mensagem aqui. Ex.: Oi, tudo bem? Vi que vocês fazem site, quanto custa?"
            maxLength={LIMITES.texto}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            spellCheck
          />
          <footer className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-muted">
              {texto.length}/{LIMITES.texto}
            </span>
            <button type="button" className="btn btn-primary" disabled={status === "gerando" || !texto.trim()} onClick={gerarAgora}>
              {status === "gerando" ? "Gerando…" : `Gerar · ${ACOES.find((a) => a.id === config.acao)?.rotulo}${tomAtual !== "Neutro" ? ` · ${tomAtual}` : ""}`}
              <kbd>Ctrl+Enter</kbd>
            </button>
          </footer>
        </section>

        <ResultPanel
          status={status}
          resultado={resultado}
          erro={erro}
          meta={meta}
          copiado={copiado}
          onCopiar={() => void copiar()}
          onUsarComoEntrada={usarComoEntrada}
          onRegenerar={regenerar}
          onCancelar={cancelar}
        />
      </div>

      <ConfigPanel aberto={painel === "config"} config={config} atualizar={atualizar} restaurar={restaurar} onFechar={() => setPainel("nenhum")} />
      <HistoryPanel
        aberto={painel === "historico"}
        itens={historico.itens}
        onUsar={usarDoHistorico}
        onRemover={historico.remover}
        onLimpar={historico.limpar}
        onFechar={() => setPainel("nenhum")}
      />
      <HelpOverlay aberto={painel === "ajuda"} atalhos={atalhos} onFechar={() => setPainel("nenhum")} />
    </main>
  );
}
