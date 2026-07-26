import type { Licitacao } from "../types";
import { getFiltros } from "../data/store";
import { licitacaoAtendeFiltro } from "../matching";
import { montarMensagemAlerta } from "./templates";
import { enfileirarNotificacao } from "./queue";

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
