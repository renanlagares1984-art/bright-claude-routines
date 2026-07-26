import type { Canal } from "../types";

export interface ResultadoEnvio {
  ok: boolean;
  simulado?: boolean;
  erro?: string;
}

export type ChannelAdapter = (destinatario: string, mensagem: string) => Promise<ResultadoEnvio>;

export const CANAIS_SUPORTADOS: Canal[] = [
  "whatsapp",
  "telegram",
  "email",
  "webhook",
  "slack",
  "discord",
];
