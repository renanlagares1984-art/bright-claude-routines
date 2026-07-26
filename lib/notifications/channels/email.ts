import type { ResultadoEnvio } from "../types";

/**
 * Envio de e-mail. Este adaptador e um ponto de extensao: em producao,
 * substitua o bloco simulado por uma chamada a um provedor SMTP/API
 * (ex: nodemailer, SendGrid, SES) usando as variaveis SMTP_* do .env.
 */
export async function enviarEmail(destinatario: string, mensagem: string): Promise<ResultadoEnvio> {
  const host = process.env.SMTP_HOST;

  if (!host) {
    console.log(`[email:simulado] para=${destinatario}\n${mensagem}`);
    return { ok: true, simulado: true };
  }

  console.log(`[email:pendente-integracao] configurar envio real via SMTP_HOST=${host}`);
  return { ok: false, erro: "Integracao SMTP nao implementada - configure um provedor real" };
}
