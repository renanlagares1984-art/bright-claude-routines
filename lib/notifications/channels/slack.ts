import type { ResultadoEnvio } from "../types";

export async function enviarSlack(destinatario: string, mensagem: string): Promise<ResultadoEnvio> {
  const url = destinatario || process.env.SLACK_WEBHOOK_URL;

  if (!url) {
    console.log(`[slack:simulado]\n${mensagem}`);
    return { ok: true, simulado: true };
  }

  try {
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: mensagem }),
    });
    if (!resp.ok) {
      return { ok: false, erro: `Slack respondeu ${resp.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, erro: err instanceof Error ? err.message : "Erro desconhecido" };
  }
}
