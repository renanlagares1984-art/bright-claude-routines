import type { Licitacao } from "../types";
import { formatarData, formatarMoeda } from "@/components/format";

/**
 * Monta a mensagem de alerta de nova licitacao no formato padrao
 * (usado por todos os canais - WhatsApp, Webhook, Slack, Discord).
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
