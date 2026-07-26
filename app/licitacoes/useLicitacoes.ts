"use client";

import { useEffect, useState } from "react";
import type { Licitacao } from "@/lib/types";

interface Resultado {
  licitacoes: Licitacao[];
  total: number;
  loading: boolean;
}

export default function useLicitacoes(queryString: string): Resultado {
  const [licitacoes, setLicitacoes] = useState<Licitacao[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelado = false;
    setLoading(true);
    const timeout = setTimeout(() => {
      fetch(`/api/licitacoes${queryString ? `?${queryString}` : ""}`)
        .then((r) => r.json())
        .then((data) => {
          if (cancelado) return;
          setLicitacoes(data.licitacoes ?? []);
          setTotal(data.total ?? 0);
        })
        .finally(() => {
          if (!cancelado) setLoading(false);
        });
    }, 200);

    return () => {
      cancelado = true;
      clearTimeout(timeout);
    };
  }, [queryString]);

  return { licitacoes, total, loading };
}
