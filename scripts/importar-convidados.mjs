/*
 * Importa a lista de convidados do casamento para o Firestore.
 *
 * Uso:
 *   npm run importar:convidados -- scripts/dados/convidados-teste.csv
 *   npm run importar:convidados -- scripts/dados/convidados.csv --substituir
 *
 * O arquivo CSV precisa ter as colunas: convite,nome
 * (pode ser separado por vírgula ou ponto e vírgula, como o Excel exporta)
 */

import { readFileSync } from "node:fs";
import { cert, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const COLECAO = "casamento_convites";

const arquivo = process.argv[2];
const substituir = process.argv.includes("--substituir");

if (!arquivo || arquivo.startsWith("--")) {
  console.error("❌ Informe o arquivo CSV. Ex.: npm run importar:convidados -- scripts/dados/convidados-teste.csv");
  process.exit(1);
}

// Mesma regra usada na busca: sem acento, minúsculo, só letras
function normalizar(texto) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// ---------- 1. Ler o CSV ----------
const texto = readFileSync(arquivo, "utf8").replace(/^﻿/, "");
const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

if (linhas.length < 2) {
  console.error("❌ O arquivo está vazio ou só tem o cabeçalho.");
  process.exit(1);
}

const separador = linhas[0].includes(";") ? ";" : ",";
const convites = new Map(); // numero -> [nomes]

linhas.slice(1).forEach((linha, i) => {
  const [colConvite, ...resto] = linha.split(separador);
  const numero = Number(colConvite.trim());
  const nome = resto.join(" ").replace(/\s+/g, " ").trim();

  if (!Number.isInteger(numero) || numero <= 0 || !nome) {
    console.error(`❌ Linha ${i + 2} inválida: "${linha}"`);
    process.exit(1);
  }

  if (!convites.has(numero)) convites.set(numero, []);
  convites.get(numero).push(nome);
});

// ---------- 2. Conectar no Firebase ----------
const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;

if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
  console.error("❌ Variáveis do Firebase não encontradas. Confira o .env.local.");
  process.exit(1);
}

initializeApp({
  credential: cert({
    projectId: FIREBASE_PROJECT_ID,
    clientEmail: FIREBASE_CLIENT_EMAIL,
    privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
});

const db = getFirestore();
const colecao = db.collection(COLECAO);

// ---------- 3. Proteção contra apagar confirmações sem querer ----------
const jaExiste = await colecao.limit(1).get();

if (!jaExiste.empty && !substituir) {
  console.error(
    "⚠️  Já existem convites cadastrados.\n" +
      "   Para apagar tudo e importar de novo, rode com --substituir\n" +
      "   (ATENÇÃO: isso apaga as confirmações de presença já feitas!)"
  );
  process.exit(1);
}

async function emLotes(itens, acao) {
  for (let i = 0; i < itens.length; i += 400) {
    const lote = db.batch();
    itens.slice(i, i + 400).forEach((item) => acao(lote, item));
    await lote.commit();
  }
}

if (substituir) {
  const antigos = await colecao.get();
  await emLotes(antigos.docs, (lote, doc) => lote.delete(doc.ref));
  console.log(`🗑️  ${antigos.size} convites antigos apagados.`);
}

// ---------- 4. Gravar ----------
const documentos = [...convites.entries()].map(([numero, nomes]) => ({
  id: `convite-${numero}`,
  dados: {
    numero,
    membros: nomes.map((nome, i) => ({
      id: `${numero}-${i + 1}`,
      nome,
      status: "pendente", // pendente | confirmado | ausente
    })),
    palavrasBusca: [
      ...new Set(nomes.flatMap((n) => normalizar(n).split(" ")).filter((p) => p.length >= 2)),
    ],
    respondidoEm: null,
    criadoEm: FieldValue.serverTimestamp(),
  },
}));

await emLotes(documentos, (lote, doc) => lote.set(colecao.doc(doc.id), doc.dados));

const totalPessoas = documentos.reduce((soma, d) => soma + d.dados.membros.length, 0);
console.log(`✅ ${documentos.length} convites e ${totalPessoas} pessoas importados para "${COLECAO}".`);
