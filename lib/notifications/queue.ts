import type { Canal, NotificacaoRegistro } from "../types";
import { addNotificacao, getNotificacaoById, jaEnviado, marcarEnviado, updateNotificacao } from "../data/store";
import { enviarWhatsapp } from "./channels/whatsapp";
import { enviarTelegram } from "./channels/telegram";
import { enviarEmail } from "./channels/email";
import { enviarWebhook } from "./channels/webhook";
import { enviarSlack } from "./channels/slack";
import { enviarDiscord } from "./channels/discord";
import type { ChannelAdapter } from "./types";

const ADAPTERS: Record<Canal, ChannelAdapter> = {
  whatsapp: enviarWhatsapp,
  telegram: enviarTelegram,
  email: enviarEmail,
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
 * Enfileira e processa imediatamente uma notificacao (fila simples in-process
 * com persistencia em disco). Ignora silenciosamente se a mesma combinacao
 * licitacao+filtro+canal ja foi notificada, evitando duplicidade.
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
  };
  await addNotificacao(registro);
  await marcarEnviado(chaveDedup);

  return processarEnvio(registro.id, input.mensagem);
}

async function processarEnvio(notificacaoId: string, mensagem: string): Promise<NotificacaoRegistro | undefined> {
  const registro = await getNotificacaoById(notificacaoId);
  if (!registro) return undefined;

  const adapter = ADAPTERS[registro.canal];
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
 * notificacao que falhou. A mensagem precisa ser remontada pelo chamador
 * (nao e persistida em texto para evitar dados duplicados no historico).
 */
export async function reenviarNotificacao(notificacaoId: string, mensagem: string) {
  return processarEnvio(notificacaoId, mensagem);
}
