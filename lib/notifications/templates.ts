import type { Licitacao } from "../types";

function formatarMoeda(valor?: number): string {
  if (valor === undefined) return "Nao informado";
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarData(iso?: string): string {
  if (!iso) return "Nao informado";
  const [ano, mes, dia] = iso.split("-");
  if (!ano || !mes || !dia) return iso;
  return `${dia}/${mes}/${ano}`;
}

/**
 * Monta a mensagem de alerta de nova licitacao no formato padrao
 * (usado por todos os canais - WhatsApp, Telegram, Slack, Discord, etc).
 */
export function montarMensagemAlerta(licitacao: Licitacao): string {
  const categoria = licitacao.tags[0] ?? "Geral";
  return [
    "🚨 NOVA LICITACAO ENCONTRADA",
    "",
    "🏛 Orgao:",
    licitacao.orgao,
    "",
    "📍 Cidade:",
    `${licitacao.cidade} - ${licitacao.estado}`,
    "",
    "🏷 Categoria:",
    categoria,
    "",
    "📄 Modalidade:",
    licitacao.modalidade,
    "",
    "💰 Valor Estimado:",
    formatarMoeda(licitacao.valorEstimado),
    "",
    "📅 Abertura:",
    formatarData(licitacao.dataAbertura),
    "",
    "📝 Objeto:",
    licitacao.objeto,
    "",
    "🔗 Link Oficial:",
    licitacao.linkOficial,
    "",
    "📎 Edital:",
    licitacao.documentos.find((d) => d.tipo === "edital")?.url ?? "Nao disponivel",
  ].join("\n");
}
