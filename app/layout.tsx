import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Central de Licitacoes",
  description: "Consulta de editais e alertas inteligentes de novas licitacoes",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
            <Link href="/licitacoes" className="flex items-center gap-2 font-semibold text-brand-700">
              <span className="text-xl">📋</span>
              <span>Central de Licitacoes</span>
            </Link>
            <nav className="flex gap-4 text-sm font-medium text-slate-600">
              <Link href="/licitacoes" className="hover:text-brand-600">
                Consultar Editais
              </Link>
              <Link href="/admin" className="hover:text-brand-600">
                Painel Admin
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
      </body>
    </html>
  );
}
