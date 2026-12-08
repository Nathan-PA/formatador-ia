# Formatador IA

[![CI](https://github.com/Nathan-PA/formatador-ia/actions/workflows/ci.yml/badge.svg)](https://github.com/Nathan-PA/formatador-ia/actions/workflows/ci.yml)

Reescreve mensagens com IA: mais comercial, mais informal, mais formal, mais longa, mais curta, mais clara, mais persuasiva, só corrigir ou resumir, em oito tons e seis canais (WhatsApp, e-mail, Instagram, LinkedIn, site, SMS). Uma tela, tudo por atalho.

Modelo: **Claude Haiku 5.5** (US$ 0,10 / 0,50 por milhão de tokens). Uma mensagem típica custa cerca de US$ 0,0001 (menos de R$ 0,001).

## Rodar

```bash
cp .env.example .env.local   # preencha ANTHROPIC_API_KEY (e ACCESS_KEY se for expor na internet)
npm install
npm run dev                  # http://127.0.0.1:3020
```

`npm test` roda os testes (prompt, validação, rate limit, leitor NDJSON). `npm run build` gera a versão de produção.

## Atalhos

| Tecla | Faz |
|---|---|
| `Ctrl+Enter` | Gerar |
| `Ctrl+Shift+Enter` | Regenerar o último pedido |
| `Ctrl+Shift+Y` | Copiar resultado |
| `Ctrl+Shift+U` | Usar resultado como entrada (encadear) |
| `Ctrl+Shift+X` | Limpar entrada |
| `Alt+1` … `Alt+9` | Escolher a ação |
| `Alt+T` / `Alt+Shift+T` | Próximo / anterior tom |
| `Alt+C` | Próximo canal |
| `Alt+I` | Intensidade (leve → média → forte) |
| `Alt+E` | Emojis (manter → sem → com) |
| `Alt+S` | Configuração |
| `Alt+H` | Histórico |
| `Alt+M` | Tema claro/escuro |
| `Ctrl+/` | Lista de atalhos |
| `Esc` | Fechar painel, cancelar geração ou voltar ao texto |

No Mac, `Ctrl` vira `⌘` e `Alt` vira `⌥`.

## Como funciona

- `src/lib/presets.ts`: catálogo de ações, tons, canais, idiomas, emojis e intensidades, com a instrução de cada um. Para adicionar uma opção, basta incluir aqui; a interface e o prompt seguem.
- `src/lib/prompt.ts`: system fixo (só devolve a mensagem reescrita, não inventa fatos, não responde à mensagem) e mensagem do usuário com as escolhas da rodada e o texto entre `<mensagem>`.
- `src/app/api/formatar/route.ts`: valida com zod, exige mesma origem, aceita `ACCESS_KEY` opcional, limita 30 pedidos/min por IP e responde em NDJSON (stream).
- `src/lib/claude.ts`: chamada ao Haiku com `max_tokens` proporcional ao texto, esforço baixo, streaming; erros do SDK viram mensagens seguras.
- Configuração e histórico (30 itens) ficam só no navegador (`localStorage`).

## Deploy

Vercel, projeto Next.js padrão. Variáveis: `ANTHROPIC_API_KEY` (obrigatória) e `ACCESS_KEY` (obrigatória em produção: sem ela a API responde 503, para ninguém gastar a sua chave).

---


## Licença

MIT. Veja `LICENSE`.
