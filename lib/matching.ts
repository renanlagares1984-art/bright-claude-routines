import type { FiltroSalvo, Licitacao } from "./types";

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function dentroDoHorario(horario?: { inicio: string; fim: string }): boolean {
  if (!horario) return true;
  const agora = new Date();
  const minutosAgora = agora.getHours() * 60 + agora.getMinutes();
  const [hIni, mIni] = horario.inicio.split(":").map(Number);
  const [hFim, mFim] = horario.fim.split(":").map(Number);
  const minutosIni = hIni * 60 + mIni;
  const minutosFim = hFim * 60 + mFim;
  if (minutosIni <= minutosFim) {
    return minutosAgora >= minutosIni && minutosAgora <= minutosFim;
  }
  // horario cruza a meia-noite, ex: 22:00 - 06:00
  return minutosAgora >= minutosIni || minutosAgora <= minutosFim;
}

/**
 * Verifica se uma licitacao atende aos criterios de um filtro salvo.
 * Todos os criterios definidos no filtro devem ser satisfeitos (AND).
 * Filtros multiplos podem ser aplicados simultaneamente pelo chamador,
 * iterando sobre a lista de filtros do usuario.
 */
export function licitacaoAtendeFiltro(licitacao: Licitacao, filtro: FiltroSalvo): boolean {
  if (filtro.tags?.length) {
    const tagsLic = licitacao.tags.map(normalize);
    const algumaTagBate = filtro.tags.some((tag) => tagsLic.includes(normalize(tag)));
    if (!algumaTagBate) return false;
  }

  if (filtro.estado && normalize(filtro.estado) !== normalize(licitacao.estado)) return false;
  if (filtro.cidade && normalize(filtro.cidade) !== normalize(licitacao.cidade)) return false;

  if (filtro.orgao && !normalize(licitacao.orgao).includes(normalize(filtro.orgao))) return false;

  if (filtro.modalidade && normalize(filtro.modalidade) !== normalize(licitacao.modalidade)) return false;

  if (filtro.situacao && filtro.situacao !== licitacao.situacao) return false;

  if (filtro.cnpjOrgao && licitacao.cnpjOrgao !== filtro.cnpjOrgao) return false;

  if (
    filtro.valorMinimo !== undefined &&
    (licitacao.valorEstimado === undefined || licitacao.valorEstimado < filtro.valorMinimo)
  ) {
    return false;
  }
  if (
    filtro.valorMaximo !== undefined &&
    (licitacao.valorEstimado === undefined || licitacao.valorEstimado > filtro.valorMaximo)
  ) {
    return false;
  }

  if (filtro.dataInicio && licitacao.dataPublicacao < filtro.dataInicio) return false;
  if (filtro.dataFim && licitacao.dataPublicacao > filtro.dataFim) return false;

  if (filtro.palavraChave) {
    const alvo = normalize(`${licitacao.objeto} ${licitacao.descricaoCompleta}`);
    if (!alvo.includes(normalize(filtro.palavraChave))) return false;
  }

  if (filtro.tipoContratacao && normalize(licitacao.modalidade).indexOf(normalize(filtro.tipoContratacao)) === -1) {
    return false;
  }

  if (!dentroDoHorario(filtro.horarioNotificacao)) return false;

  return true;
}

export function buscarLicitacoes(
  licitacoes: Licitacao[],
  criterios: Partial<FiltroSalvo> & { texto?: string },
): Licitacao[] {
  return licitacoes.filter((l) => {
    if (criterios.texto) {
      const alvo = normalize(
        `${l.objeto} ${l.descricaoCompleta} ${l.orgao} ${l.numeroLicitacao} ${l.numeroProcesso}`,
      );
      if (!alvo.includes(normalize(criterios.texto))) return false;
    }
    return licitacaoAtendeFiltro(l, {
      id: "busca-adhoc",
      nome: "busca-adhoc",
      canais: [],
      destinatarios: {},
      ativo: true,
      criadoEm: "",
      ...criterios,
    });
  });
}
