"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { inputClass } from "@/components/ui";

type ClienteOption = { id: string; nome: string; telefone: string };

function formatLabel(c: ClienteOption) {
  return c.telefone ? `${c.nome} — ${c.telefone}` : c.nome;
}

export default function ClienteSelect({
  clientes,
  name,
  id,
  defaultValue,
  required,
}: {
  clientes: ClienteOption[];
  name: string;
  id?: string;
  defaultValue?: string;
  required?: boolean;
}) {
  const clienteInicial = clientes.find((c) => c.id === defaultValue);
  const [query, setQuery] = useState(clienteInicial ? formatLabel(clienteInicial) : "");
  const [selectedId, setSelectedId] = useState(defaultValue ?? "");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const termo = query.trim().toLowerCase();
  const termoDigits = termo.replace(/\D/g, "");
  const resultados = useMemo(() => {
    if (!termo) return clientes.slice(0, 50);
    return clientes
      .filter(
        (c) =>
          c.nome.toLowerCase().includes(termo) ||
          (termoDigits.length > 0 && c.telefone.replace(/\D/g, "").includes(termoDigits))
      )
      .slice(0, 50);
  }, [clientes, termo, termoDigits]);

  function escolher(c: ClienteOption) {
    setSelectedId(c.id);
    setQuery(formatLabel(c));
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <input
        type="text"
        name={name}
        value={selectedId}
        required={required}
        onChange={() => {}}
        tabIndex={-1}
        className="sr-only"
      />
      <input
        type="text"
        id={id}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setSelectedId("");
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Buscar por nome ou telefone…"
        autoComplete="off"
        className={inputClass}
      />
      {open && (
        <div className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-[10px] border border-border bg-card shadow-lg">
          {resultados.length === 0 ? (
            <div className="px-3.5 py-2.5 text-[13px] text-text-muted">Nenhum cliente encontrado.</div>
          ) : (
            resultados.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => escolher(c)}
                className="block w-full cursor-pointer px-3.5 py-2.5 text-left text-[13.5px] hover:bg-border-soft"
              >
                <span className="font-semibold text-text">{c.nome}</span>
                <span className="ml-2 text-text-secondary">{c.telefone || "sem telefone"}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
