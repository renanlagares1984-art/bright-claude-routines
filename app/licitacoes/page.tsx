"use client";

import { useEffect, useMemo, useState } from "react";
import useSWRLikeFetch from "./useLicitacoes";
import FiltersPanel, { FILTROS_VAZIOS, type FiltrosDashboard } from "@/components/FiltersPanel";
import LicitacaoCard from "@/components/LicitacaoCard";
import LicitacaoTable from "@/components/LicitacaoTable";
import type { TagDefinicao } from "@/lib/types";

type Visualizacao = "cards" | "tabela";

export default function LicitacoesPage() {
  const [filtros, setFiltros] = useState<FiltrosDashboard>(FILTROS_VAZIOS);
  const [visualizacao, setVisualizacao] = useState<Visualizacao>("cards");
  const [tags, setTags] = useState<TagDefinicao[]>([]);

  useEffect(() => {
    fetch("/api/tags")
      .then((r) => r.json())
      .then((d) => setTags(d.tags ?? []));
  }, []);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (filtros.q) params.set("q", filtros.q);
    if (filtros.estado) params.set("estado", filtros.estado);
    if (filtros.cidade) params.set("cidade", filtros.cidade);
    if (filtros.orgao) params.set("orgao", filtros.orgao);
    if (filtros.modalidade) params.set("modalidade", filtros.modalidade);
    if (filtros.situacao) params.set("situacao", filtros.situacao);
    if (filtros.valorMin) params.set("valorMin", filtros.valorMin);
    if (filtros.valorMax) params.set("valorMax", filtros.valorMax);
    if (filtros.dataInicio) params.set("dataInicio", filtros.dataInicio);
    if (filtros.dataFim) params.set("dataFim", filtros.dataFim);
    if (filtros.cnpjOrgao) params.set("cnpjOrgao", filtros.cnpjOrgao);
    if (filtros.tipoContratacao) params.set("tipoContratacao", filtros.tipoContratacao);
    if (filtros.tags.length) params.set("tags", filtros.tags.join(","));
    return params.toString();
  }, [filtros]);

  const { licitacoes, total, loading } = useSWRLikeFetch(queryString);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
      <aside>
        <FiltersPanel tags={tags} value={filtros} onChange={setFiltros} />
      </aside>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            value={filtros.q}
            onChange={(e) => setFiltros({ ...filtros, q: e.target.value })}
            placeholder="Pesquisar por objeto, orgao, numero do processo..."
            className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm shadow-sm sm:max-w-md"
          />

          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">
              {loading ? "Carregando..." : `${total} licitacao(oes) encontrada(s)`}
            </span>
            <div className="flex rounded-lg border border-slate-300 p-0.5 text-sm">
              <button
                onClick={() => setVisualizacao("cards")}
                className={`rounded-md px-3 py-1 ${visualizacao === "cards" ? "bg-brand-600 text-white" : "text-slate-600"}`}
              >
                Cards
              </button>
              <button
                onClick={() => setVisualizacao("tabela")}
                className={`rounded-md px-3 py-1 ${visualizacao === "tabela" ? "bg-brand-600 text-white" : "text-slate-600"}`}
              >
                Tabela
              </button>
            </div>
          </div>
        </div>

        {visualizacao === "cards" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {licitacoes.map((l) => (
              <LicitacaoCard key={l.id} licitacao={l} />
            ))}
            {!loading && licitacoes.length === 0 && (
              <p className="col-span-full py-10 text-center text-sm text-slate-500">
                Nenhuma licitacao encontrada para os filtros aplicados.
              </p>
            )}
          </div>
        ) : (
          <LicitacaoTable licitacoes={licitacoes} />
        )}
      </section>
    </div>
  );
}
