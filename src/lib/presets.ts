/**
 * Catálogo de ações, tons, canais e demais opções da interface e do prompt.
 * Única fonte: o cliente lê daqui para montar os chips e o servidor para montar o prompt.
 */

export interface Preset<K extends string> {
  id: K;
  rotulo: string;
  /** Instrução entregue ao modelo. */
  instrucao: string;
}

export const ACOES = [
  { id: "comercial", rotulo: "Mais comercial", instrucao: "Reescreva com foco em venda: benefício claro para quem lê, valor antes de preço, chamada para ação objetiva no fim." },
  { id: "informal", rotulo: "Mais informal", instrucao: "Reescreva em tom de conversa, leve e próximo, como quem fala com um conhecido, sem perder a correção." },
  { id: "formal", rotulo: "Mais formal", instrucao: "Reescreva em registro formal e cortês, sem gírias, sem abreviações, com tratamento respeitoso." },
  { id: "longa", rotulo: "Mais longa", instrucao: "Expanda a mensagem com contexto, detalhes e exemplos úteis, mantendo o sentido original. Não invente fatos." },
  { id: "curta", rotulo: "Mais curta", instrucao: "Reduza ao essencial, cortando redundância e preâmbulo, sem perder nenhuma informação importante." },
  { id: "clara", rotulo: "Mais clara", instrucao: "Reescreva para ficar fácil de entender: frases curtas, uma ideia por frase, ordem lógica, sem jargão." },
  { id: "persuasiva", rotulo: "Mais persuasiva", instrucao: "Reescreva para convencer: argumento forte primeiro, prova ou especificidade, objeção antecipada, pedido claro." },
  { id: "corrigir", rotulo: "Só corrigir", instrucao: "Corrija apenas ortografia, gramática, pontuação e concordância. Mantenha o estilo, o tom e as palavras do autor." },
  { id: "resumir", rotulo: "Resumir", instrucao: "Resuma a mensagem nos pontos principais, em poucas frases ou em uma lista curta, sem adicionar conteúdo." },
] as const satisfies readonly Preset<string>[];

export const TONS = [
  { id: "neutro", rotulo: "Neutro", instrucao: "" },
  { id: "amigavel", rotulo: "Amigável", instrucao: "Tom amigável e caloroso." },
  { id: "profissional", rotulo: "Profissional", instrucao: "Tom profissional, seguro e educado." },
  { id: "direto", rotulo: "Direto", instrucao: "Tom direto, sem rodeios nem floreios." },
  { id: "empatico", rotulo: "Empático", instrucao: "Tom empático, que reconhece a situação de quem lê antes de pedir algo." },
  { id: "confiante", rotulo: "Confiante", instrucao: "Tom confiante e assertivo, sem arrogância." },
  { id: "urgente", rotulo: "Urgente", instrucao: "Tom de urgência real, com prazo ou consequência clara, sem alarmismo falso." },
  { id: "divertido", rotulo: "Divertido", instrucao: "Tom bem-humorado e leve, com no máximo uma piada discreta." },
] as const satisfies readonly Preset<string>[];

export const CANAIS = [
  { id: "whatsapp", rotulo: "WhatsApp", instrucao: "Formato de WhatsApp: parágrafos curtos, sem saudação longa, sem assunto, no máximo um link. Negrito só com *asteriscos* e com moderação." },
  { id: "email", rotulo: "E-mail", instrucao: "Formato de e-mail: linha de assunto na primeira linha (prefixo 'Assunto:'), saudação, corpo em parágrafos e assinatura curta." },
  { id: "instagram", rotulo: "Instagram", instrucao: "Formato de Instagram (legenda ou DM): frases curtas, quebra de linha para respirar, hashtags só se o texto original tiver." },
  { id: "linkedin", rotulo: "LinkedIn", instrucao: "Formato de LinkedIn: primeira linha como gancho, parágrafos de uma a duas linhas, linguagem profissional sem ser engessada." },
  { id: "site", rotulo: "Site", instrucao: "Texto para página web: títulos curtos quando fizer sentido, parágrafos escaneáveis, chamada para ação." },
  { id: "sms", rotulo: "SMS", instrucao: "Formato de SMS: até 160 caracteres, sem emojis, sem quebras de linha." },
] as const satisfies readonly Preset<string>[];

export const IDIOMAS = [
  { id: "pt-BR", rotulo: "Português (BR)", instrucao: "Escreva em português do Brasil." },
  { id: "en", rotulo: "English", instrucao: "Write in natural English." },
  { id: "es", rotulo: "Español", instrucao: "Escribe en español neutro." },
] as const satisfies readonly Preset<string>[];

export const EMOJIS = [
  { id: "manter", rotulo: "Manter como está", instrucao: "Mantenha os emojis que já existem; não acrescente novos." },
  { id: "remover", rotulo: "Sem emojis", instrucao: "Não use nenhum emoji." },
  { id: "adicionar", rotulo: "Com emojis", instrucao: "Use emojis com moderação (no máximo três), onde reforcem o sentido." },
] as const satisfies readonly Preset<string>[];

export const INTENSIDADES = [
  { id: 1, rotulo: "Leve", instrucao: "Aplique a mudança de forma sutil: altere o mínimo necessário e preserve as palavras do autor." },
  { id: 2, rotulo: "Média", instrucao: "Aplique a mudança de forma equilibrada: reescreva o que precisar, preservando a estrutura geral." },
  { id: 3, rotulo: "Forte", instrucao: "Aplique a mudança com força: reescreva livremente, mantendo apenas o sentido e os fatos." },
] as const;

export type AcaoId = (typeof ACOES)[number]["id"];
export type TomId = (typeof TONS)[number]["id"];
export type CanalId = (typeof CANAIS)[number]["id"];
export type IdiomaId = (typeof IDIOMAS)[number]["id"];
export type EmojiId = (typeof EMOJIS)[number]["id"];
export type Intensidade = (typeof INTENSIDADES)[number]["id"];

export const LIMITES = {
  texto: 6_000,
  publico: 200,
  instrucao: 500,
  caracteresMin: 20,
  caracteresMax: 6_000,
} as const;

export function idsDe<T extends readonly { id: string | number }[]>(lista: T): T[number]["id"][] {
  return lista.map((item) => item.id);
}
