import { getSettings } from "@/lib/data";
import { Card, PageHeader, SubmitButton } from "@/components/ui";
import { salvarConfiguracoes } from "./actions";

export default async function ConfiguracoesPage() {
  const settings = await getSettings();

  return (
    <div>
      <PageHeader title="Configurações" subtitle="Automação de cobrança" />

      <Card className="max-w-xl">
        <form action={salvarConfiguracoes} className="space-y-4">
          <div className="flex items-start gap-3">
            <input
              id="cobrancaAutomaticaAtiva"
              name="cobrancaAutomaticaAtiva"
              type="checkbox"
              defaultChecked={settings.cobrancaAutomaticaAtiva}
              className="mt-1 h-5 w-5 accent-accent"
            />
            <label htmlFor="cobrancaAutomaticaAtiva" className="text-[14px] text-text">
              <span className="font-semibold">Cobrança automática por WhatsApp</span>
              <p className="mt-1 text-[13px] text-text-secondary">
                Todo dia, no vencimento de cada assinatura ativa, o sistema gera uma cobrança Pix na sua
                conta do Mercado Pago e manda a mensagem pelo WhatsApp automaticamente. Quando o cliente
                pagar, o pagamento é registrado sozinho no painel — sem precisar clicar em nada.
              </p>
            </label>
          </div>

          {!settings.cobrancaAutomaticaAtiva && (
            <p className="rounded-[10px] bg-[var(--warning-soft)] px-4 py-3 text-[13px] text-warning">
              Está desligada. Só ative depois de conferir que os vencimentos na base estão corretos —
              senão a primeira rodada pode cobrar assinaturas que já deveriam ter vencido há tempo.
            </p>
          )}

          <SubmitButton>Salvar</SubmitButton>
        </form>
      </Card>

      <Card className="mt-4 max-w-xl">
        <div className="text-[14px] font-semibold text-text">Backup</div>
        <p className="mt-1 mb-3 text-[13px] text-text-secondary">
          Baixa uma planilha com clientes, pendências, assinaturas e pagamentos. Ela contém dados
          pessoais: guarde em local seguro.
        </p>
        <a
          href="/api/backup"
          download
          className="inline-block rounded-[10px] border border-border px-5 py-2.5 text-[13.5px] font-semibold text-text hover:bg-border-soft"
        >
          Baixar backup (.xlsx)
        </a>
      </Card>
    </div>
  );
}
