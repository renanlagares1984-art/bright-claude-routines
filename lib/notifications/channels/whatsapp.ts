import type { ResultadoEnvio } from "../types";

/**
 * Envia mensagem via WhatsApp Cloud API (ou outro provedor BSP compativel).
 * Requer WHATSAPP_API_URL, WHATSAPP_API_TOKEN e WHATSAPP_PHONE_NUMBER_ID.
 * O numero de destino padrao (ADMIN_PHONE) deve ser configurado via
 * variavel de ambiente, nunca fixo no codigo-fonte.
 */
export async function enviarWhatsapp(destinatario: string, mensagem: string): Promise<ResultadoEnvio> {
  const apiUrl = process.env.WHATSAPP_API_URL;
  const token = process.env.WHATSAPP_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!apiUrl || !token || !phoneNumberId) {
    console.log(`[whatsapp:simulado] para=${destinatario}\n${mensagem}`);
    return { ok: true, simulado: true };
  }

  try {
    const resp = await fetch(`${apiUrl}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: destinatario,
        type: "text",
        text: { body: mensagem },
      }),
    });
    if (!resp.ok) {
      return { ok: false, erro: `WhatsApp API respondeu ${resp.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, erro: err instanceof Error ? err.message : "Erro desconhecido" };
  }
}
