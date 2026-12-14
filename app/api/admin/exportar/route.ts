import ExcelJS from "exceljs";

import { ehAdmin } from "@/app/lib/adminAuth";
import { carregarDadosAdmin } from "@/app/lib/dadosAdmin";

export const dynamic = "force-dynamic";

const STATUS: Record<string, string> = {
  confirmado: "Confirmado",
  ausente: "Não irá",
  pendente: "Sem resposta",
};

function formatarData(iso: string | null) {
  return iso
    ? new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })
    : "";
}

function estilizarCabecalho(planilha: ExcelJS.Worksheet) {
  const cabecalho = planilha.getRow(1);
  cabecalho.font = { bold: true, color: { argb: "FFFFFFFF" } };
  cabecalho.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF45472A" } };
  planilha.views = [{ state: "frozen", ySplit: 1 }];
}

export async function GET(request: Request) {
  if (!(await ehAdmin(request))) {
    return new Response("Acesso negado.", { status: 403 });
  }

  const { convites, recados, mensagensPix } = await carregarDadosAdmin();
  const livro = new ExcelJS.Workbook();

  const confirmacoes = livro.addWorksheet("Confirmações");
  confirmacoes.columns = [
    { header: "Convite", key: "convite", width: 10 },
    { header: "Nome", key: "nome", width: 36 },
    { header: "Situação", key: "status", width: 16 },
    { header: "Respondido em", key: "respondido", width: 22 },
  ];
  for (const convite of convites) {
    for (const membro of convite.membros) {
      confirmacoes.addRow({
        convite: convite.numero,
        nome: membro.nome,
        status: STATUS[membro.status] ?? membro.status,
        respondido: formatarData(convite.respondidoEm),
      });
    }
  }
  estilizarCabecalho(confirmacoes);

  const mural = livro.addWorksheet("Mural");
  mural.columns = [
    { header: "Nome", key: "nome", width: 28 },
    { header: "Mensagem", key: "mensagem", width: 70 },
    { header: "Publicado", key: "aprovado", width: 12 },
    { header: "Enviado em", key: "data", width: 22 },
  ];
  recados.forEach((r) =>
    mural.addRow({
      nome: r.nome || "(sem nome)",
      mensagem: r.mensagem,
      aprovado: r.aprovado ? "Sim" : "Não",
      data: formatarData(r.criadoEm),
    })
  );
  estilizarCabecalho(mural);

  const pix = livro.addWorksheet("Mensagens Pix");
  pix.columns = [
    { header: "Nome", key: "nome", width: 28 },
    { header: "Mensagem", key: "mensagem", width: 70 },
    { header: "Enviado em", key: "data", width: 22 },
  ];
  mensagensPix.forEach((m) =>
    pix.addRow({ nome: m.nome, mensagem: m.mensagem, data: formatarData(m.criadoEm) })
  );
  estilizarCabecalho(pix);

  const arquivo = await livro.xlsx.writeBuffer();

  return new Response(arquivo as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="casamento-nicolle-matheus.xlsx"',
    },
  });
}
