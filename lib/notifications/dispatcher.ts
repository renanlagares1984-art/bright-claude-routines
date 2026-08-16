import type { Licitacao } from "../types";
import { getFiltros, getLicitacaoById, getNotificacoes } from "../data/store";
import { licitacaoAtendeFiltro } from "../matching";
import { montarMensagemAlerta } from "./templates";
import { enfileirarNotificacao, reenviarNotificacao } from "./queue";

/**
 * Fluxo de alerta automatico:
 * 1. Nova licitacao chega (ja classificada com tags).
 * 2. Compara contra cada filtro salvo e ativo.
 * 3. Em caso de correspondencia, dispara notificacao em cada canal
 *    configurado no filtro (com fallback para ADMIN_PHONE no WhatsApp
 *    quando o filtro nao define destinatarios especificos).
 * 4. A deduplicacao por licitacao+filtro+canal e feita na fila (queue.ts).
 */
export async function processarNovaLicitacao(licitacao: Licitacao) {
  const filtros = await getFiltros();
  const mensagem = montarMensagemAlerta(licitacao);
  const disparos = [];

  for (const filtro of filtros) {
    if (!filtro.ativo) continue;
    if (!licitacaoAtendeFiltro(licitacao, filtro)) continue;

    for (const canal of filtro.canais) {
      const destinatarios = filtro.destinatarios[canal]?.length
        ? filtro.destinatarios[canal]!
        : canal === "whatsapp" && process.env.ADMIN_PHONE
          ? [process.env.ADMIN_PHONE]
          : [];

      for (const destinatario of destinatarios) {
        disparos.push(
          enfileirarNotificacao({
            licitacaoId: licitacao.id,
            filtroId: filtro.id,
            canal,
            destinatario,
            mensagem,
          }),
        );
      }
    }
  }

  const resultados = await Promise.all(disparos);
  return resultados.filter(Boolean);
}

/**
 * Retentativa automatica das notificacoes com status "reprocessando" (canais
 * com adapter proprio - webhook, slack, discord). WhatsApp fica de fora: seu
 * retry e feito externamente pelo n8n, que ja busca `GET
 * /api/notifications/pending` a cada 5 minutos. Esta funcao e chamada nesse
 * mesmo endpoint, reaproveitando essa cadencia ja existente em producao para
 * disparar as retentativas dos demais canais sem precisar de um agendador
 * proprio nesta aplicacao.
 */
export async function reprocessarNotificacoesComFalha() {
  const comFalha = (await getNotificacoes()).filter(
    (n) => n.status === "reprocessando" && n.canal !== "whatsapp",
  );

  const resultados = await Promise.all(
    comFalha.map(async (registro) => {
      const licitacao = await getLicitacaoById(registro.licitacaoId);
      if (!licitacao) return undefined;
      return reenviarNotificacao(registro.id, montarMensagemAlerta(licitacao));
    }),
  );

  return resultados.filter(Boolean);
}
