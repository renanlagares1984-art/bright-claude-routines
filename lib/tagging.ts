import type { Licitacao, TagDefinicao } from "./types";

const DIACRITICS = /[̀-ͯ]/g;

function normalize(text: string): string {
  return text.normalize("NFD").replace(DIACRITICS, "").toLowerCase();
}

/**
 * Classifica automaticamente uma licitacao com base no objeto/descricao,
 * comparando contra as palavras-chave de cada tag ativa. Uma licitacao
 * pode receber multiplas tags. Tags ja atribuidas manualmente sao preservadas.
 */
export function classificarTags(
  licitacao: Pick<Licitacao, "objeto" | "descricaoCompleta" | "tags">,
  tagsDisponiveis: TagDefinicao[],
): string[] {
  const texto = normalize(`${licitacao.objeto} ${licitacao.descricaoCompleta}`);
  const detectadas = tagsDisponiveis
    .filter((tag) => tag.ativa)
    .filter((tag) => tag.keywords.some((kw) => texto.includes(normalize(kw))))
    .map((tag) => tag.label);

  return Array.from(new Set([...(licitacao.tags ?? []), ...detectadas]));
}
