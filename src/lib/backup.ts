import ExcelJS from "exceljs";

type Valor = string | number | Date | null;
type Coluna = { titulo: string; largura?: number; formato?: "data" | "dinheiro" };
export type Aba = { nome: string; colunas: Coluna[]; linhas: Valor[][] };

/** yyyy-MM-dd vira data de verdade no Excel (dá pra ordenar e filtrar). */
export function data(v: string | null | undefined): Date | null {
  return v ? new Date(`${v.slice(0, 10)}T00:00:00Z`) : null;
}

/** Timestamp do banco → dia no fuso do negócio. */
export function dataDoTimestamp(v: string | null | undefined): Date | null {
  if (!v) return null;
  return data(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date(v)));
}

export async function gerarPlanilha(abas: Aba[]) {
  const wb = new ExcelJS.Workbook();
  for (const aba of abas) {
    const ws = wb.addWorksheet(aba.nome, { views: [{ state: "frozen", ySplit: 1 }] });
    ws.columns = aba.colunas.map((c) => ({
      header: c.titulo,
      width: c.largura ?? 16,
      style:
        c.formato === "data"
          ? { numFmt: "dd/mm/yyyy" }
          : c.formato === "dinheiro"
            ? { numFmt: '"R$" #,##0.00' }
            : {},
    }));
    ws.addRows(aba.linhas);
    ws.getRow(1).font = { bold: true };
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: aba.colunas.length } };
  }
  return wb.xlsx.writeBuffer();
}
