"use client";

import { useEffect, useState } from "react";
import type { Canal, ConfigGeral, FiltroSalvo, Modalidade, NotificacaoRegistro, Situacao, TagDefinicao } from "@/lib/types";
import { formatarDataHora } from "@/components/format";

const CANAIS: Canal[] = ["whatsapp", "webhook", "slack", "discord"];

// Nomes de modalidade conforme a tabela de dominios do PNCP (Lei 14.133/2021).
const MODALIDADES: Modalidade[] = [
  "Pregão Eletrônico",
  "Pregão Presencial",
  "Concorrência Eletrônica",
  "Concorrência Presencial",
  "Concurso",
  "Leilão Eletrônico",
  "Leilão Presencial",
  "Diálogo Competitivo",
  "Dispensa",
  "Inexigibilidade",
  "Manifestação de Interesse",
  "Pré-qualificação",
  "Credenciamento",
];

const SITUACOES: Situacao[] = ["aberta", "em_analise", "homologada", "suspensa", "revogada", "encerrada"];

export default function AdminPage() {
  const [config, setConfig] = useState<ConfigGeral | null>(null);
  const [tags, setTags] = useState<TagDefinicao[]>([]);
  const [filtros, setFiltros] = useState<FiltroSalvo[]>([]);
  const [notificacoes, setNotificacoes] = useState<NotificacaoRegistro[]>([]);

  const [novaTag, setNovaTag] = useState({ label: "", categoria: "", keywords: "" });
  const [novoFiltro, setNovoFiltro] = useState({
    nome: "",
    tags: "",
    estado: "",
    cidade: "",
    orgao: "",
    modalidade: "" as Modalidade | "",
    situacao: "" as Situacao | "",
    valorMinimo: "",
    valorMaximo: "",
    dataInicio: "",
    dataFim: "",
    palavraChave: "",
    cnpjOrgao: "",
    tipoContratacao: "",
    horarioInicio: "",
    horarioFim: "",
    canais: [] as Canal[],
    destinatario: "",
  });

  async function carregarTudo() {
    const [cfgRes, tagsRes, filtrosRes, notifRes] = await Promise.all([
      fetch("/api/config").then((r) => r.json()),
      fetch("/api/tags").then((r) => r.json()),
      fetch("/api/filters").then((r) => r.json()),
      fetch("/api/notifications").then((r) => r.json()),
    ]);
    setConfig(cfgRes);
    setTags(tagsRes.tags ?? []);
    setFiltros(filtrosRes.filtros ?? []);
    setNotificacoes(notifRes.notificacoes ?? []);
  }

  useEffect(() => {
    carregarTudo();
  }, []);

  async function adicionarTag() {
    if (!novaTag.label) return;
    const id = novaTag.label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        label: novaTag.label,
        categoria: novaTag.categoria || undefined,
        keywords: novaTag.keywords.split(",").map((k) => k.trim()).filter(Boolean),
        ativa: true,
      }),
    });
    setNovaTag({ label: "", categoria: "", keywords: "" });
    carregarTudo();
  }

  async function alternarTag(tag: TagDefinicao) {
    await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...tag, ativa: !tag.ativa }),
    });
    carregarTudo();
  }

  async function removerTag(id: string) {
    await fetch(`/api/tags?id=${id}`, { method: "DELETE" });
    carregarTudo();
  }

  function alternarCanalNovoFiltro(canal: Canal) {
    setNovoFiltro((prev) => ({
      ...prev,
      canais: prev.canais.includes(canal) ? prev.canais.filter((c) => c !== canal) : [...prev.canais, canal],
    }));
  }

  async function adicionarFiltro() {
    if (!novoFiltro.nome || novoFiltro.canais.length === 0) return;
    const destinatarios: Partial<Record<Canal, string[]>> = {};
    const lista = novoFiltro.destinatario
      .split(",")
      .map((d) => d.trim())
      .filter(Boolean);
    for (const canal of novoFiltro.canais) {
      destinatarios[canal] = lista;
    }

    await fetch("/api/filters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: novoFiltro.nome,
        tags: novoFiltro.tags.split(",").map((t) => t.trim()).filter(Boolean),
        estado: novoFiltro.estado || undefined,
        cidade: novoFiltro.cidade || undefined,
        orgao: novoFiltro.orgao || undefined,
        modalidade: novoFiltro.modalidade || undefined,
        situacao: novoFiltro.situacao || undefined,
        valorMinimo: novoFiltro.valorMinimo ? Number(novoFiltro.valorMinimo) : undefined,
        valorMaximo: novoFiltro.valorMaximo ? Number(novoFiltro.valorMaximo) : undefined,
        dataInicio: novoFiltro.dataInicio || undefined,
        dataFim: novoFiltro.dataFim || undefined,
        palavraChave: novoFiltro.palavraChave || undefined,
        cnpjOrgao: novoFiltro.cnpjOrgao || undefined,
        tipoContratacao: novoFiltro.tipoContratacao || undefined,
        horarioNotificacao:
          novoFiltro.horarioInicio && novoFiltro.horarioFim
            ? { inicio: novoFiltro.horarioInicio, fim: novoFiltro.horarioFim }
            : undefined,
        canais: novoFiltro.canais,
        destinatarios,
        ativo: true,
      }),
    });
    setNovoFiltro({
      nome: "",
      tags: "",
      estado: "",
      cidade: "",
      orgao: "",
      modalidade: "",
      situacao: "",
      valorMinimo: "",
      valorMaximo: "",
      dataInicio: "",
      dataFim: "",
      palavraChave: "",
      cnpjOrgao: "",
      tipoContratacao: "",
      horarioInicio: "",
      horarioFim: "",
      canais: [],
      destinatario: "",
    });
    carregarTudo();
  }

  async function alternarFiltro(filtro: FiltroSalvo) {
    await fetch("/api/filters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...filtro, ativo: !filtro.ativo }),
    });
    carregarTudo();
  }

  async function removerFiltro(id: string) {
    await fetch(`/api/filters/${id}`, { method: "DELETE" });
    carregarTudo();
  }

  async function reenviar(id: string) {
    await fetch(`/api/notifications/${id}/resend`, { method: "POST" });
    carregarTudo();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-lg font-semibold text-slate-900">Painel de Configuracao</h1>
        <p className="text-sm text-slate-500">
          Gerencie tags monitoradas, filtros de alerta, canais de notificacao e o historico de envios.
        </p>
      </div>

      {config && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-2 text-sm font-semibold text-slate-700">Status dos Canais</h2>
          <div className="flex flex-wrap gap-2 text-xs">
            <span
              className={`rounded-md px-2 py-1 font-medium ${
                config.adminPhoneConfigured ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
              }`}
            >
              ADMIN_PHONE {config.adminPhoneConfigured ? "configurado" : "nao configurado"}
            </span>
            {CANAIS.map((canal) => (
              <span
                key={canal}
                className={`rounded-md px-2 py-1 font-medium capitalize ${
                  config.canaisAtivos.includes(canal) ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                }`}
              >
                {canal}: {config.canaisAtivos.includes(canal) ? "ativo" : "inativo (modo simulado)"}
              </span>
            ))}
          </div>
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">Tags Monitoradas</h2>
        <div className="mb-4 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag.id}
              className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${
                tag.ativa ? "bg-brand-50 text-brand-700" : "bg-slate-100 text-slate-400 line-through"
              }`}
            >
              {tag.label}
              <button onClick={() => alternarTag(tag)} className="hover:underline">
                {tag.ativa ? "desativar" : "ativar"}
              </button>
              <button onClick={() => removerTag(tag.id)} className="text-red-500 hover:underline">
                remover
              </button>
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            placeholder="Nome da tag"
            value={novaTag.label}
            onChange={(e) => setNovaTag({ ...novaTag, label: e.target.value })}
            className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
          <input
            placeholder="Categoria (opcional)"
            value={novaTag.categoria}
            onChange={(e) => setNovaTag({ ...novaTag, categoria: e.target.value })}
            className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
          <input
            placeholder="Palavras-chave (separadas por virgula)"
            value={novaTag.keywords}
            onChange={(e) => setNovaTag({ ...novaTag, keywords: e.target.value })}
            className="min-w-[240px] flex-1 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
          <button
            onClick={adicionarTag}
            className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            Adicionar tag
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">Filtros de Alerta</h2>
        <div className="mb-4 space-y-2">
          {filtros.map((f) => (
            <div key={f.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-100 px-3 py-2 text-sm">
              <div>
                <p className="font-medium text-slate-800">{f.nome}</p>
                <p className="text-xs text-slate-500">
                  tags: {f.tags?.join(", ") || "-"} · estado: {f.estado || "-"} · cidade: {f.cidade || "-"} ·
                  orgao: {f.orgao || "-"} · modalidade: {f.modalidade || "-"} · situacao: {f.situacao || "-"} ·
                  valor: {f.valorMinimo ?? "-"} a {f.valorMaximo ?? "-"} · periodo: {f.dataInicio || "-"} a{" "}
                  {f.dataFim || "-"} · palavra-chave: {f.palavraChave || "-"} · CNPJ: {f.cnpjOrgao || "-"} · tipo de
                  contratacao: {f.tipoContratacao || "-"} · horario:{" "}
                  {f.horarioNotificacao ? `${f.horarioNotificacao.inicio}-${f.horarioNotificacao.fim}` : "-"} ·
                  canais: {f.canais.join(", ")}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => alternarFiltro(f)} className="text-xs font-medium text-brand-600 hover:underline">
                  {f.ativo ? "desativar" : "ativar"}
                </button>
                <button onClick={() => removerFiltro(f.id)} className="text-xs font-medium text-red-500 hover:underline">
                  remover
                </button>
              </div>
            </div>
          ))}
          {filtros.length === 0 && <p className="text-sm text-slate-500">Nenhum filtro configurado ainda.</p>}
        </div>

        <div className="space-y-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap gap-2">
            <input
              placeholder="Nome do filtro"
              value={novoFiltro.nome}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, nome: e.target.value })}
              className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
            <input
              placeholder="Tags (separadas por virgula)"
              value={novoFiltro.tags}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, tags: e.target.value })}
              className="min-w-[220px] flex-1 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
            <input
              placeholder="UF"
              maxLength={2}
              value={novoFiltro.estado}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, estado: e.target.value.toUpperCase() })}
              className="w-16 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
            <input
              placeholder="Cidade"
              value={novoFiltro.cidade}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, cidade: e.target.value })}
              className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
            <input
              placeholder="Orgao"
              value={novoFiltro.orgao}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, orgao: e.target.value })}
              className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={novoFiltro.modalidade}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, modalidade: e.target.value as Modalidade | "" })}
              className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            >
              <option value="">Modalidade (todas)</option>
              {MODALIDADES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={novoFiltro.situacao}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, situacao: e.target.value as Situacao | "" })}
              className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            >
              <option value="">Situacao (todas)</option>
              {SITUACOES.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Valor min."
              value={novoFiltro.valorMinimo}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, valorMinimo: e.target.value })}
              className="w-28 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
            <input
              type="number"
              placeholder="Valor max."
              value={novoFiltro.valorMaximo}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, valorMaximo: e.target.value })}
              className="w-28 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-medium text-slate-500">
              Publicado de
              <input
                type="date"
                value={novoFiltro.dataInicio}
                onChange={(e) => setNovoFiltro({ ...novoFiltro, dataInicio: e.target.value })}
                className="ml-1 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-slate-500">
              ate
              <input
                type="date"
                value={novoFiltro.dataFim}
                onChange={(e) => setNovoFiltro({ ...novoFiltro, dataFim: e.target.value })}
                className="ml-1 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              placeholder="Palavra-chave (objeto/descricao)"
              value={novoFiltro.palavraChave}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, palavraChave: e.target.value })}
              className="min-w-[220px] flex-1 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
            <input
              placeholder="CNPJ do orgao"
              value={novoFiltro.cnpjOrgao}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, cnpjOrgao: e.target.value })}
              className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
            <input
              placeholder="Tipo de contratacao"
              value={novoFiltro.tipoContratacao}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, tipoContratacao: e.target.value })}
              className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Horario de notificacao:</span>
            <input
              type="time"
              value={novoFiltro.horarioInicio}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, horarioInicio: e.target.value })}
              className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
            <span className="text-xs text-slate-400">ate</span>
            <input
              type="time"
              value={novoFiltro.horarioFim}
              onChange={(e) => setNovoFiltro({ ...novoFiltro, horarioFim: e.target.value })}
              className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
            <span className="text-xs text-slate-400">(deixe em branco para notificar a qualquer hora)</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Canais:</span>
            {CANAIS.map((canal) => (
              <button
                key={canal}
                type="button"
                onClick={() => alternarCanalNovoFiltro(canal)}
                className={`rounded-md px-2 py-1 text-xs font-medium capitalize ${
                  novoFiltro.canais.includes(canal) ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {canal}
              </button>
            ))}
          </div>
          <input
            placeholder="Destinatarios (separados por virgula - numero/e-mail/URL de webhook conforme o canal)"
            value={novoFiltro.destinatario}
            onChange={(e) => setNovoFiltro({ ...novoFiltro, destinatario: e.target.value })}
            className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
          <p className="text-xs text-slate-400">
            Deixe em branco no canal WhatsApp para usar o ADMIN_PHONE configurado no ambiente.
          </p>
          <button
            onClick={adicionarFiltro}
            className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            Salvar filtro
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-slate-700">Historico de Notificacoes</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Licitacao</th>
                <th className="px-3 py-2">Canal</th>
                <th className="px-3 py-2">Destinatario</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Tentativas</th>
                <th className="px-3 py-2">Criado em</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {notificacoes.map((n) => (
                <tr key={n.id}>
                  <td className="px-3 py-2">{n.licitacaoId}</td>
                  <td className="px-3 py-2 capitalize">{n.canal}</td>
                  <td className="px-3 py-2">{n.destinatario}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                        n.status === "enviado"
                          ? "bg-emerald-100 text-emerald-700"
                          : n.status === "falhou"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {n.status}
                    </span>
                    {n.ultimoErro && <p className="text-xs text-red-500">{n.ultimoErro}</p>}
                  </td>
                  <td className="px-3 py-2">{n.tentativas}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{formatarDataHora(n.criadoEm)}</td>
                  <td className="px-3 py-2">
                    {n.status !== "enviado" && (
                      <button onClick={() => reenviar(n.id)} className="text-xs font-medium text-brand-600 hover:underline">
                        Reenviar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {notificacoes.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-4 text-center text-sm text-slate-500">
                    Nenhuma notificacao registrada ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
