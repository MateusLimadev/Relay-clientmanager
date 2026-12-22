"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { addDays, round2 } from "@/lib/domain";
import { formatDate, formatMoney } from "@/lib/format";
import { inputClass, labelClass } from "@/components/ui";

type Item = { id: string; servidorNome: string; login: string; vencimento: string; valor: number; prazoDias: number };

function Confirmar({ desabilitado }: { desabilitado: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || desabilitado}
      className="cursor-pointer rounded-[10px] bg-success px-5 py-2.5 text-[13.5px] font-bold text-accent-foreground disabled:opacity-50"
    >
      {pending ? "Renovando…" : "Confirmar renovação"}
    </button>
  );
}

export default function RenovarTudoModal({
  clienteNome,
  itens,
  hoje,
  action,
}: {
  clienteNome: string;
  itens: Item[];
  hoje: string;
  action: (formData: FormData) => void;
}) {
  const [open, setOpen] = useState(false);
  const [dias, setDias] = useState("30");
  const [valorDigitado, setValorDigitado] = useState<string | null>(null);

  const n = Number(dias);
  const diasOk = Number.isInteger(n) && n >= 30 && n <= 365;
  const sugerido = diasOk ? round2(itens.reduce((t, i) => t + (i.valor * n) / (i.prazoDias || 30), 0)) : 0;
  const valor = valorDigitado ?? sugerido.toFixed(2);
  const escolher = (v: string) => {
    setDias(v);
    setValorDigitado(null);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          escolher("30");
          setOpen(true);
        }}
        className="cursor-pointer rounded-[10px] bg-success px-4 py-2.5 text-[13.5px] font-bold text-accent-foreground hover:opacity-90"
      >
        Renovar tudo
      </button>

      {open && (
        <div onClick={() => setOpen(false)} className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-full w-full max-w-[460px] overflow-y-auto rounded-2xl border border-border bg-card p-[22px]"
          >
            <div className="text-[17px] font-bold text-text">Renovar {clienteNome}</div>
            <div className="mb-4 text-[12.5px] text-text-secondary">{itens.length} login(s)</div>

            <form action={action}>
              <label className={labelClass}>Por quantos dias? (30 a 365)</label>
              <div className="mb-2 flex gap-2">
                {["30", "60", "90", "180"].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => escolher(d)}
                    className={`cursor-pointer rounded-[10px] border px-3 py-1.5 text-[13px] font-semibold ${
                      dias === d ? "border-success text-success" : "border-border text-text"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <input
                name="dias"
                type="number"
                min={30}
                max={365}
                step={1}
                required
                value={dias}
                onChange={(e) => escolher(e.target.value)}
                className={inputClass}
              />

              <ul className="my-3 flex flex-col gap-1.5 text-[13px] text-text-secondary">
                {itens.map((i) => (
                  <li key={i.id}>
                    <input type="hidden" name="item" value={`${i.id}|${i.vencimento}`} />
                    {i.servidorNome} · {i.login}: {formatDate(i.vencimento)}
                    {diasOk && (
                      <>
                        {" → "}
                        <b className="text-text">{formatDate(addDays(i.vencimento > hoje ? i.vencimento : hoje, n))}</b>
                      </>
                    )}
                  </li>
                ))}
              </ul>

              <label className={labelClass}>Valor recebido (sugerido: {formatMoney(sugerido)})</label>
              <input
                name="valorTotal"
                type="number"
                min={0}
                step="0.01"
                required
                value={valor}
                onChange={(e) => setValorDigitado(e.target.value)}
                className={inputClass}
              />

              <div className="mt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="cursor-pointer rounded-[10px] border border-border px-4 py-2.5 text-[13.5px] font-semibold text-text"
                >
                  Cancelar
                </button>
                <Confirmar desabilitado={!diasOk} />
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
