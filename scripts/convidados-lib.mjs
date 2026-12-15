/*
 * Funções usadas pelo script de importação (separadas para poder testar).
 */
import { readFileSync } from "node:fs";

export function normalizar(texto) {
  return String(texto)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function limparNome(valor) {
  return String(valor ?? "").replace(/\s+/g, " ").trim();
}

function paraNumero(valor) {
  if (typeof valor === "number") return valor;
  const texto = String(valor ?? "").trim();
  return /^\d+$/.test(texto) ? Number(texto) : NaN;
}

/*
 * Recebe as linhas da planilha (cada linha = lista de células) e devolve
 * [{ numero, nome, linha }]. Aceita as colunas em qualquer ordem
 * (nome | convite ou convite | nome) e ignora cabeçalho e linhas vazias.
 */
export function lerLinhas(linhas) {
  const pessoas = [];
  const erros = [];

  linhas.forEach((celulas, i) => {
    const valores = celulas.filter((c) => String(c ?? "").trim() !== "");
    if (valores.length === 0) return;

    const numero = valores.map(paraNumero).find((n) => Number.isInteger(n) && n > 0);
    const nome = limparNome(valores.find((c) => !Number.isInteger(paraNumero(c))));

    if (numero === undefined && i === 0) return; // cabeçalho
    if (numero === undefined || !nome) {
      erros.push(`Linha ${i + 1}: "${valores.join(" | ")}"`);
      return;
    }
    pessoas.push({ numero, nome, linha: i + 1 });
  });

  return { pessoas, erros };
}

export async function lerArquivo(caminho) {
  if (caminho.toLowerCase().endsWith(".xlsx")) {
    const { default: ExcelJS } = await import("exceljs");
    const livro = new ExcelJS.Workbook();
    await livro.xlsx.readFile(caminho);
    const planilha = livro.worksheets[0];
    const linhas = [];
    planilha.eachRow({ includeEmpty: true }, (row) => {
      const v = Array.isArray(row.values) ? row.values.slice(1) : [];
      linhas.push(v.map((c) => (c && typeof c === "object" && "text" in c ? c.text : c)));
    });
    return lerLinhas(linhas);
  }

  const texto = readFileSync(caminho, "utf8").replace(/^﻿/, "");
  const linhasTexto = texto.split(/\r?\n/);
  const separador = linhasTexto[0].includes(";") ? ";" : ",";
  return lerLinhas(linhasTexto.map((l) => l.split(separador)));
}

function palavrasBusca(nomes) {
  return [...new Set(nomes.flatMap((n) => normalizar(n).split(" ")).filter((p) => p.length >= 2))];
}

/*
 * Monta os convites novos a partir da planilha.
 * `antigos` (opcional) = convites que já estão no banco. Quem já respondeu
 * mantém a resposta, procurando pelo NOME (mesmo que tenha mudado de convite).
 */
export function montarConvites(pessoas, antigos = []) {
  const respostaPorNome = new Map();
  for (const convite of antigos) {
    for (const membro of convite.membros ?? []) {
      respostaPorNome.set(normalizar(membro.nome), {
        status: membro.status ?? "pendente",
        respondidoEm: convite.respondidoEm ?? null,
      });
    }
  }

  const porNumero = new Map();
  for (const p of pessoas) {
    if (!porNumero.has(p.numero)) porNumero.set(p.numero, []);
    porNumero.get(p.numero).push(p.nome);
  }

  const vistos = new Set();
  const relatorio = { novos: [], mantidos: 0, respostasMantidas: 0, removidos: [] };

  const convites = [...porNumero.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([numero, nomes]) => {
      let respondidoEm = null;
      const membros = nomes.map((nome, i) => {
        const chave = normalizar(nome);
        vistos.add(chave);
        const anterior = respostaPorNome.get(chave);
        if (anterior) {
          relatorio.mantidos++;
          if (anterior.status !== "pendente") {
            relatorio.respostasMantidas++;
            if (anterior.respondidoEm && (!respondidoEm || anterior.respondidoEm > respondidoEm)) {
              respondidoEm = anterior.respondidoEm;
            }
          }
        } else if (antigos.length > 0) {
          relatorio.novos.push(nome);
        }
        return { id: `${numero}-${i + 1}`, nome, status: anterior?.status ?? "pendente" };
      });

      return {
        id: `convite-${numero}`,
        dados: { numero, membros, palavrasBusca: palavrasBusca(nomes), respondidoEm },
      };
    });

  for (const convite of antigos) {
    for (const membro of convite.membros ?? []) {
      if (!vistos.has(normalizar(membro.nome))) {
        relatorio.removidos.push(`${membro.nome} (${membro.status ?? "pendente"})`);
      }
    }
  }

  return { convites, relatorio };
}

export function avisosDaLista(pessoas) {
  const avisos = [];

  const repetidos = new Map();
  for (const p of pessoas) {
    const chave = normalizar(p.nome);
    repetidos.set(chave, [...(repetidos.get(chave) ?? []), p]);
  }
  for (const lista of repetidos.values()) {
    if (lista.length > 1) {
      avisos.push(`Nome repetido: ${lista[0].nome} (linhas ${lista.map((p) => p.linha).join(", ")})`);
    }
  }

  // mesmo convite em blocos separados da planilha (costuma ser número digitado errado)
  const blocos = [];
  for (const p of pessoas) {
    if (!blocos.length || blocos[blocos.length - 1].numero !== p.numero) blocos.push({ numero: p.numero, linha: p.linha });
  }
  const contagem = new Map();
  blocos.forEach((b) => contagem.set(b.numero, [...(contagem.get(b.numero) ?? []), b.linha]));
  for (const [numero, linhas] of contagem) {
    if (linhas.length > 1) avisos.push(`Convite ${numero} aparece em partes separadas da planilha (a partir das linhas ${linhas.join(", ")})`);
  }

  for (const p of pessoas) {
    if (normalizar(p.nome).split(" ").length < 2) {
      avisos.push(`Só um nome: "${p.nome}" (linha ${p.linha}) — essa pessoa só vai achar o convite pelas sugestões`);
    }
  }
  return avisos;
}
