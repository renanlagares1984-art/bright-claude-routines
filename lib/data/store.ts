import { promises as fs } from "node:fs";
import path from "node:path";
import licitacoesSeed from "./licitacoes.sample.json";
import tagsSeed from "./tags.seed.json";
import type {
  ConfigGeral,
  Canal,
  FiltroSalvo,
  Licitacao,
  NotificacaoRegistro,
  TagDefinicao,
} from "../types";

interface Db {
  licitacoes: Licitacao[];
  tags: TagDefinicao[];
  filtros: FiltroSalvo[];
  notificacoes: NotificacaoRegistro[];
  enviosProcessados: string[]; // chave `${licitacaoId}:${filtroId}:${canal}` ja notificada
}

const RUNTIME_DIR = path.join(process.cwd(), "data", "runtime");
const DB_PATH = path.join(RUNTIME_DIR, "db.json");

let cache: Db | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

function seedDb(): Db {
  return {
    licitacoes: licitacoesSeed as unknown as Licitacao[],
    tags: tagsSeed as unknown as TagDefinicao[],
    filtros: [],
    notificacoes: [],
    enviosProcessados: [],
  };
}

async function loadDb(): Promise<Db> {
  if (cache) return cache;
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    cache = JSON.parse(raw) as Db;
  } catch {
    cache = seedDb();
    await persist();
  }
  return cache;
}

async function persist(): Promise<void> {
  if (!cache) return;
  await fs.mkdir(RUNTIME_DIR, { recursive: true });
  const snapshot = JSON.stringify(cache, null, 2);
  writeQueue = writeQueue.then(() => fs.writeFile(DB_PATH, snapshot, "utf-8"));
  await writeQueue;
}

export async function getLicitacoes(): Promise<Licitacao[]> {
  const db = await loadDb();
  return db.licitacoes;
}

export async function getLicitacaoById(id: string): Promise<Licitacao | undefined> {
  const db = await loadDb();
  return db.licitacoes.find((l) => l.id === id);
}

export async function upsertLicitacao(licitacao: Licitacao): Promise<Licitacao> {
  const db = await loadDb();
  const idx = db.licitacoes.findIndex((l) => l.id === licitacao.id);
  if (idx >= 0) {
    db.licitacoes[idx] = licitacao;
  } else {
    db.licitacoes.unshift(licitacao);
  }
  await persist();
  return licitacao;
}

export async function getTags(): Promise<TagDefinicao[]> {
  const db = await loadDb();
  return db.tags;
}

export async function upsertTag(tag: TagDefinicao): Promise<TagDefinicao> {
  const db = await loadDb();
  const idx = db.tags.findIndex((t) => t.id === tag.id);
  if (idx >= 0) db.tags[idx] = tag;
  else db.tags.push(tag);
  await persist();
  return tag;
}

export async function removeTag(id: string): Promise<void> {
  const db = await loadDb();
  db.tags = db.tags.filter((t) => t.id !== id);
  await persist();
}

export async function getFiltros(): Promise<FiltroSalvo[]> {
  const db = await loadDb();
  return db.filtros;
}

export async function upsertFiltro(filtro: FiltroSalvo): Promise<FiltroSalvo> {
  const db = await loadDb();
  const idx = db.filtros.findIndex((f) => f.id === filtro.id);
  if (idx >= 0) db.filtros[idx] = filtro;
  else db.filtros.push(filtro);
  await persist();
  return filtro;
}

export async function removeFiltro(id: string): Promise<void> {
  const db = await loadDb();
  db.filtros = db.filtros.filter((f) => f.id !== id);
  await persist();
}

export async function getNotificacoes(): Promise<NotificacaoRegistro[]> {
  const db = await loadDb();
  return db.notificacoes;
}

export async function getNotificacaoById(id: string): Promise<NotificacaoRegistro | undefined> {
  const db = await loadDb();
  return db.notificacoes.find((n) => n.id === id);
}

export async function addNotificacao(n: NotificacaoRegistro): Promise<NotificacaoRegistro> {
  const db = await loadDb();
  db.notificacoes.unshift(n);
  await persist();
  return n;
}

export async function updateNotificacao(
  id: string,
  patch: Partial<NotificacaoRegistro>,
): Promise<NotificacaoRegistro | undefined> {
  const db = await loadDb();
  const idx = db.notificacoes.findIndex((n) => n.id === id);
  if (idx < 0) return undefined;
  db.notificacoes[idx] = { ...db.notificacoes[idx], ...patch };
  await persist();
  return db.notificacoes[idx];
}

export async function getNotificacoesPendentes(canal?: Canal): Promise<NotificacaoRegistro[]> {
  const db = await loadDb();
  return db.notificacoes.filter((n) => n.status === "pendente" && (!canal || n.canal === canal));
}

export async function jaEnviado(chave: string): Promise<boolean> {
  const db = await loadDb();
  return db.enviosProcessados.includes(chave);
}

export async function marcarEnviado(chave: string): Promise<void> {
  const db = await loadDb();
  if (!db.enviosProcessados.includes(chave)) {
    db.enviosProcessados.push(chave);
    await persist();
  }
}

export async function getConfigGeral(): Promise<ConfigGeral> {
  const canaisAtivos: Canal[] = [];
  // WhatsApp e considerado "ativo" quando o segredo compartilhado com o n8n
  // esta configurado (quem efetivamente envia, via Helena.app, e o workflow n8n).
  if (process.env.N8N_SHARED_SECRET && process.env.ADMIN_PHONE) canaisAtivos.push("whatsapp");
  if (process.env.NOTIFY_WEBHOOK_URL) canaisAtivos.push("webhook");
  if (process.env.SLACK_WEBHOOK_URL) canaisAtivos.push("slack");
  if (process.env.DISCORD_WEBHOOK_URL) canaisAtivos.push("discord");
  return {
    adminPhoneConfigured: Boolean(process.env.ADMIN_PHONE),
    canaisAtivos,
  };
}
