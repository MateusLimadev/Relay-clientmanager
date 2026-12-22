import { requireSession } from "@/lib/dal";
import { db } from "@/lib/db/client";
import { cobrancasPix } from "@/lib/db/schema";
import { getAssinaturas, getClientes, getHistoricoPagamentos, getServidores } from "@/lib/data";
import { calcularVencimentos, round2, todayStr } from "@/lib/domain";
import { data, dataDoTimestamp, gerarPlanilha } from "@/lib/backup";

export const dynamic = "force-dynamic";

export async function GET() {
  await requireSession();

  const [clientes, assinaturas, pagamentos, servidores, cobrancas] = await Promise.all([
    getClientes(),
    getAssinaturas(),
    getHistoricoPagamentos(),
    getServidores(),
    db.select().from(cobrancasPix),
  ]);

  const porId = new Map(clientes.map((c) => [c.id, c]));
  const nome = (id: string | null) => (id ? (porId.get(id)?.nome ?? "") : "");
  const vencidas = assinaturas.filter((a) => a.status === "vencida");
  const devido = new Map<string, number>();
  for (const a of vencidas) devido.set(a.clienteId, (devido.get(a.clienteId) ?? 0) + Number(a.valorCliente));
  const hoje = todayStr();
  const diasDeAtraso = (v: string) => Math.round((Date.parse(hoje) - Date.parse(v)) / 86_400_000);

  // Uma linha por cliente, somando todos os logins. Cancelada, teste e gratuita não entram.
  const { vencidas: atrasadas, hoje: vencemHoje, proximos7dias } = calcularVencimentos(assinaturas);
  const soma = (itens: typeof assinaturas) => round2(itens.reduce((t, a) => t + Number(a.valorCliente), 0));
  const cobrar = clientes
    .map((c) => {
      const doCliente = (itens: typeof assinaturas) => itens.filter((a) => a.clienteId === c.id);
      const agora = [...doCliente(atrasadas), ...doCliente(vencemHoje)];
      return {
        c,
        vencido: soma(doCliente(atrasadas)),
        hoje: soma(doCliente(vencemHoje)),
        total: soma(agora),
        proximos: soma(doCliente(proximos7dias)),
        logins: agora.map((a) => `${a.servidorNome} ${a.login} (${a.vencimento.split("-").reverse().join("/")})`),
      };
    })
    .filter((l) => l.logins.length > 0 || l.proximos > 0)
    .sort((a, b) => b.total - a.total || a.c.nome.localeCompare(b.c.nome));

  const arquivo = await gerarPlanilha([
    {
      nome: "Quanto cobrar",
      colunas: [
        { titulo: "Cliente", largura: 28 },
        { titulo: "Telefone" },
        { titulo: "TOTAL A PAGAR", largura: 18, formato: "dinheiro" },
        { titulo: "Vencido", formato: "dinheiro" },
        { titulo: "Vence hoje", formato: "dinheiro" },
        { titulo: "Próximos 7 dias", largura: 18, formato: "dinheiro" },
        { titulo: "Logins a pagar (vencimento)", largura: 70 },
      ],
      linhas: cobrar.map((l) => [
        l.c.nome, l.c.telefone, l.total, l.vencido, l.hoje, l.proximos, l.logins.join("; "),
      ]),
    },
    {
      nome: "Clientes",
      colunas: [
        { titulo: "Nome", largura: 28 },
        { titulo: "Telefone" },
        { titulo: "Assinaturas" },
        { titulo: "Total vencido", formato: "dinheiro" },
        { titulo: "Criado em", formato: "data" },
        { titulo: "ID", largura: 38 },
      ],
      linhas: clientes.map((c) => [
        c.nome, c.telefone, c.totalAssinaturas ?? 0, devido.get(c.id) ?? 0, dataDoTimestamp(c.criadoEm), c.id,
      ]),
    },
    {
      nome: "Pendências",
      colunas: [
        { titulo: "Cliente", largura: 28 },
        { titulo: "Telefone" },
        { titulo: "Servidor" },
        { titulo: "Login" },
        { titulo: "Vencimento", formato: "data" },
        { titulo: "Dias de atraso" },
        { titulo: "Valor", formato: "dinheiro" },
      ],
      linhas: [...vencidas]
        .sort((a, b) => a.clienteNome.localeCompare(b.clienteNome))
        .map((a) => [
          a.clienteNome, porId.get(a.clienteId)?.telefone ?? "", a.servidorNome, a.login,
          data(a.vencimento), diasDeAtraso(a.vencimento), Number(a.valorCliente),
        ]),
    },
    {
      nome: "Assinaturas",
      colunas: [
        { titulo: "Cliente", largura: 28 },
        { titulo: "Servidor" },
        { titulo: "Login" },
        { titulo: "Status" },
        { titulo: "Valor", formato: "dinheiro" },
        { titulo: "Custo", formato: "dinheiro" },
        { titulo: "Dia pago", formato: "data" },
        { titulo: "Prazo (dias)" },
        { titulo: "Vencimento", formato: "data" },
        { titulo: "Observação", largura: 40 },
        { titulo: "Criado em", formato: "data" },
        { titulo: "Atualizado em", formato: "data" },
        { titulo: "ID", largura: 38 },
        { titulo: "ID cliente", largura: 38 },
        { titulo: "ID servidor", largura: 38 },
      ],
      linhas: assinaturas.map((a) => [
        a.clienteNome, a.servidorNome, a.login, a.status, Number(a.valorCliente), Number(a.custo),
        data(a.diaPago), a.prazoDias, data(a.vencimento), a.observacao,
        dataDoTimestamp(a.criadoEm), dataDoTimestamp(a.atualizadoEm), a.id, a.clienteId, a.servidorId,
      ]),
    },
    {
      nome: "Pagamentos",
      colunas: [
        { titulo: "Data", formato: "data" },
        { titulo: "Cliente", largura: 28 },
        { titulo: "Detalhe", largura: 40 },
        { titulo: "Origem" },
        { titulo: "Valor", formato: "dinheiro" },
        { titulo: "ID", largura: 38 },
      ],
      linhas: pagamentos.map((p) => [data(p.data), p.clienteNome, p.detalhe, p.origem, p.valor, p.id]),
    },
    {
      nome: "Cobranças Pix",
      colunas: [
        { titulo: "Criada em", formato: "data" },
        { titulo: "Cliente", largura: 28 },
        { titulo: "Descrição", largura: 40 },
        { titulo: "Status" },
        { titulo: "Valor", formato: "dinheiro" },
        { titulo: "Paga em", formato: "data" },
        { titulo: "TXID", largura: 30 },
      ],
      linhas: cobrancas.map((c) => [
        dataDoTimestamp(c.criadoEm), nome(c.clienteId), c.descricao, c.status, Number(c.valor),
        dataDoTimestamp(c.pagoEm), c.txid,
      ]),
    },
    {
      nome: "Servidores",
      colunas: [{ titulo: "Nome", largura: 28 }, { titulo: "Status" }, { titulo: "ID", largura: 38 }],
      linhas: servidores.map((s) => [s.nome, s.status, s.id]),
    },
  ]);

  return new Response(arquivo as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="relay-backup-${hoje}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
