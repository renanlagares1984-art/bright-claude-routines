import type { ResultadoEnvio } from "../types";

export async function enviarTelegram(destinatario: string, mensagem: string): Promise<ResultadoEnvio> {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    console.log(`[telegram:simulado] para=${destinatario}\n${mensagem}`);
    return { ok: true, simulado: true };
  }

  try {
    const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: destinatario, text: mensagem }),
    });
    if (!resp.ok) {
      return { ok: false, erro: `Telegram API respondeu ${resp.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, erro: err instanceof Error ? err.message : "Erro desconhecido" };
  }
}
