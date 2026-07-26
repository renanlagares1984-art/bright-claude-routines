import type { ResultadoEnvio } from "../types";

export async function enviarWebhook(destinatario: string, mensagem: string): Promise<ResultadoEnvio> {
  const url = destinatario || process.env.NOTIFY_WEBHOOK_URL;

  if (!url) {
    console.log(`[webhook:simulado]\n${mensagem}`);
    return { ok: true, simulado: true };
  }

  try {
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: mensagem }),
    });
    if (!resp.ok) {
      return { ok: false, erro: `Webhook respondeu ${resp.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, erro: err instanceof Error ? err.message : "Erro desconhecido" };
  }
}
