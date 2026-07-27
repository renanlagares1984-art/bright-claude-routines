import type { Canal, NotificacaoRegistro } from "../types";
import { addNotificacao, getNotificacaoById, jaEnviado, marcarEnviado, updateNotificacao } from "../data/store";
import { enviarWebhook } from "./channels/webhook";
import { enviarSlack } from "./channels/slack";
import { enviarDiscord } from "./channels/discord";
import type { ChannelAdapter } from "./types";

// WhatsApp nao tem adapter proprio: a notificacao fica "pendente" e e
// enviada por fora, pelo workflow n8n que integra com o Helena.app (ver
// GET /api/notifications/pending e POST /api/notifications/callback).
const ADAPTERS: Partial<Record<Canal, ChannelAdapter>> = {
  webhook: enviarWebhook,
  slack: enviarSlack,
  discord: enviarDiscord,
};

const MAX_TENTATIVAS = 3;

function gerarId(): string {
  return `not-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

interface EnfileirarInput {
  licitacaoId: string;
  filtroId: string;
  canal: Canal;
  destinatario: string;
  mensagem: string;
}

/**
 * Enfileira uma notificacao (persistida em disco), evitando duplicidade pela
 * combinacao licitacao+filtro+canal. Canais com adapter proprio (webhook,
 * slack, discord) sao processados imediatamente; WhatsApp fica "pendente"
 * para ser buscado e enviado pelo workflow n8n (Helena.app).
 */
export async function enfileirarNotificacao(input: EnfileirarInput): Promise<NotificacaoRegistro | undefined> {
  const chaveDedup = `${input.licitacaoId}:${input.filtroId}:${input.canal}`;
  if (await jaEnviado(chaveDedup)) {
    return undefined;
  }

  const registro: NotificacaoRegistro = {
    id: gerarId(),
    licitacaoId: input.licitacaoId,
    filtroId: input.filtroId,
    canal: input.canal,
    destinatario: input.destinatario,
    status: "pendente",
    tentativas: 0,
    criadoEm: new Date().toISOString(),
    mensagem: input.canal === "whatsapp" ? input.mensagem : undefined,
  };
  await addNotificacao(registro);
  await marcarEnviado(chaveDedup);

  if (input.canal === "whatsapp") {
    return registro;
  }
  return processarEnvio(registro.id, input.mensagem);
}

async function processarEnvio(notificacaoId: string, mensagem: string): Promise<NotificacaoRegistro | undefined> {
  const registro = await getNotificacaoById(notificacaoId);
  if (!registro) return undefined;

  const adapter = ADAPTERS[registro.canal];
  if (!adapter) return registro;

  const tentativas = registro.tentativas + 1;
  const resultado = await adapter(registro.destinatario, mensagem);

  if (resultado.ok) {
    return updateNotificacao(notificacaoId, {
      status: "enviado",
      tentativas,
      enviadoEm: new Date().toISOString(),
      ultimoErro: undefined,
    });
  }

  return updateNotificacao(notificacaoId, {
    status: tentativas >= MAX_TENTATIVAS ? "falhou" : "reprocessando",
    tentativas,
    ultimoErro: resultado.erro,
  });
}

/**
 * Reenvio manual (painel de configuracao) ou retry automatico de uma
 * notificacao que falhou. Para WhatsApp isso apenas volta o status para
 * "pendente" (o n8n busca de novo em ate 5 min); para os demais canais a
 * mensagem precisa ser remontada pelo chamador e o envio e refeito na hora.
 */
export async function reenviarNotificacao(notificacaoId: string, mensagem: string) {
  const registro = await getNotificacaoById(notificacaoId);
  if (!registro) return undefined;

  if (registro.canal === "whatsapp") {
    return updateNotificacao(notificacaoId, { status: "pendente", ultimoErro: undefined, mensagem });
  }
  return processarEnvio(notificacaoId, mensagem);
}
