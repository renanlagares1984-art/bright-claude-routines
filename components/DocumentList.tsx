import type { Documento } from "@/lib/types";

const ICONES: Record<Documento["tipo"], string> = {
  edital: "📄",
  anexo: "📎",
  outro: "🗂",
};

export default function DocumentList({ documentos }: { documentos: Documento[] }) {
  if (documentos.length === 0) {
    return <p className="text-sm text-slate-500">Nenhum documento disponivel.</p>;
  }

  return (
    <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
      {documentos.map((doc) => (
        <li key={doc.url} className="flex items-center justify-between gap-2 px-4 py-2.5">
          <span className="flex items-center gap-2 text-sm text-slate-700">
            <span>{ICONES[doc.tipo]}</span>
            {doc.nome}
          </span>
          <a
            href={doc.url}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-medium text-brand-600 hover:underline"
          >
            Baixar
          </a>
        </li>
      ))}
    </ul>
  );
}
