"use client";

import type { Modalidade, Situacao, TagDefinicao } from "@/lib/types";

export interface FiltrosDashboard {
  q: string;
  estado: string;
  cidade: string;
  orgao: string;
  modalidade: Modalidade | "";
  situacao: Situacao | "";
  valorMin: string;
  valorMax: string;
  dataInicio: string;
  dataFim: string;
  cnpjOrgao: string;
  tipoContratacao: string;
  tags: string[];
}

export const FILTROS_VAZIOS: FiltrosDashboard = {
  q: "",
  estado: "",
  cidade: "",
  orgao: "",
  modalidade: "",
  situacao: "",
  valorMin: "",
  valorMax: "",
  dataInicio: "",
  dataFim: "",
  cnpjOrgao: "",
  tipoContratacao: "",
  tags: [],
};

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

interface Props {
  tags: TagDefinicao[];
  value: FiltrosDashboard;
  onChange: (value: FiltrosDashboard) => void;
}

export default function FiltersPanel({ tags, value, onChange }: Props) {
  function set<K extends keyof FiltrosDashboard>(key: K, v: FiltrosDashboard[K]) {
    onChange({ ...value, [key]: v });
  }

  function toggleTag(label: string) {
    const active = value.tags.includes(label);
    set(
      "tags",
      active ? value.tags.filter((t) => t !== label) : [...value.tags, label],
    );
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-500">Estado (UF)</label>
        <input
          value={value.estado}
          onChange={(e) => set("estado", e.target.value.toUpperCase())}
          maxLength={2}
          placeholder="GO"
          className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-500">Cidade</label>
        <input
          value={value.cidade}
          onChange={(e) => set("cidade", e.target.value)}
          className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-500">Orgao</label>
        <input
          value={value.orgao}
          onChange={(e) => set("orgao", e.target.value)}
          className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-500">Modalidade</label>
        <select
          value={value.modalidade}
          onChange={(e) => set("modalidade", e.target.value as Modalidade | "")}
          className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        >
          <option value="">Todas</option>
          {MODALIDADES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-500">Situacao</label>
        <select
          value={value.situacao}
          onChange={(e) => set("situacao", e.target.value as Situacao | "")}
          className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        >
          <option value="">Todas</option>
          {SITUACOES.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-500">Valor min.</label>
          <input
            type="number"
            value={value.valorMin}
            onChange={(e) => set("valorMin", e.target.value)}
            className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-500">Valor max.</label>
          <input
            type="number"
            value={value.valorMax}
            onChange={(e) => set("valorMax", e.target.value)}
            className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-500">Publicado de</label>
          <input
            type="date"
            value={value.dataInicio}
            onChange={(e) => set("dataInicio", e.target.value)}
            className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-500">ate</label>
          <input
            type="date"
            value={value.dataFim}
            onChange={(e) => set("dataFim", e.target.value)}
            className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-500">CNPJ do orgao</label>
        <input
          value={value.cnpjOrgao}
          onChange={(e) => set("cnpjOrgao", e.target.value)}
          placeholder="00.000.000/0000-00"
          className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-500">Tipo de contratacao</label>
        <input
          value={value.tipoContratacao}
          onChange={(e) => set("tipoContratacao", e.target.value)}
          placeholder="ex: eletronico, presencial"
          className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-500">Tags</label>
        <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">
          {tags.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => toggleTag(tag.label)}
              className={`rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                value.tags.includes(tag.label)
                  ? "bg-brand-600 text-white ring-brand-600"
                  : "bg-brand-50 text-brand-700 ring-brand-100"
              }`}
            >
              {tag.label}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onChange(FILTROS_VAZIOS)}
        className="w-full rounded-md border border-slate-300 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
      >
        Limpar filtros
      </button>
    </div>
  );
}
