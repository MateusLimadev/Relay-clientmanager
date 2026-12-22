"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

function Confirmar() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="cursor-pointer rounded-[10px] bg-success px-5 py-2.5 text-[13.5px] font-bold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
    >
      {pending ? "Registrando…" : "Confirmar pagamento"}
    </button>
  );
}

export default function RegistrarPagamentoGrupoModal({
  clienteNome,
  total,
  itens,
  action,
}: {
  clienteNome: string;
  total: string;
  itens: { id: string; servidorNome: string; login: string; vencimentoAtual: string; novoVencimento: string }[];
  action: (formData: FormData) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="cursor-pointer text-[13px] font-semibold text-success">
        Pagou tudo
      </button>

      {open && (
        <div onClick={() => setOpen(false)} className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-full w-full max-w-[420px] overflow-y-auto rounded-2xl border border-border bg-card p-[22px]"
          >
            <div className="text-[17px] font-bold text-text">{clienteNome}</div>
            <div className="mb-4 text-[12.5px] text-text-secondary">
              {itens.length} assinaturas · {total}
            </div>

            <form action={action}>
              <ul className="flex flex-col gap-1.5 text-[13px] text-text-secondary">
                {itens.map((i) => (
                  <li key={i.id}>
                    <input type="hidden" name="item" value={`${i.id}|${i.vencimentoAtual}`} />
                    {i.servidorNome} · {i.login} → pago até <b className="text-text">{i.novoVencimento}</b>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="cursor-pointer rounded-[10px] border border-border px-4 py-2.5 text-[13.5px] font-semibold text-text hover:bg-border-soft"
                >
                  Cancelar
                </button>
                <Confirmar />
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
