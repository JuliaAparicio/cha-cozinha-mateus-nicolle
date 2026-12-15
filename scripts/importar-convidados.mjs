/*
 * Importa a lista de convidados do casamento para o Firestore.
 *
 * Aceita .xlsx (planilha do Excel/Google Sheets) ou .csv,
 * com as colunas NOME e CONVITE em qualquer ordem, com ou sem cabeçalho.
 *
 * Modos:
 *   --simular     só mostra o que vai acontecer, NÃO grava nada
 *   --atualizar   troca a lista e MANTÉM as confirmações de quem já respondeu
 *   --substituir  apaga tudo e importa do zero (perde as confirmações!)
 *
 * Exemplos:
 *   npm run importar:convidados -- scripts/dados/lista.xlsx --simular
 *   npm run importar:convidados -- scripts/dados/lista.xlsx --atualizar
 */

import { cert, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

import { avisosDaLista, lerArquivo, montarConvites } from "./convidados-lib.mjs";

const COLECAO = "casamento_convites";

const arquivo = process.argv[2];
const simular = process.argv.includes("--simular");
const atualizar = process.argv.includes("--atualizar");
const substituir = process.argv.includes("--substituir");

if (!arquivo || arquivo.startsWith("--")) {
  console.error("❌ Informe o arquivo. Ex.: npm run importar:convidados -- scripts/dados/lista.xlsx --simular");
  process.exit(1);
}
if (atualizar && substituir) {
  console.error("❌ Use --atualizar OU --substituir, não os dois.");
  process.exit(1);
}

// ---------- 1. Ler a planilha ----------
const { pessoas, erros } = await lerArquivo(arquivo);

if (erros.length) {
  console.error("❌ Linhas com problema (corrija na planilha):");
  erros.forEach((e) => console.error("   " + e));
  process.exit(1);
}
if (pessoas.length === 0) {
  console.error("❌ Nenhum convidado encontrado no arquivo.");
  process.exit(1);
}

const avisos = avisosDaLista(pessoas);
const totalConvites = new Set(pessoas.map((p) => p.numero)).size;
console.log(`📋 Planilha: ${pessoas.length} pessoas em ${totalConvites} convites.`);
if (avisos.length) {
  console.log("⚠️  Confira:");
  avisos.forEach((a) => console.log("   - " + a));
}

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

const atuaisSnap = await colecao.get();
const atuais = atuaisSnap.docs.map((d) => {
  const dados = d.data();
  return {
    id: d.id,
    membros: dados.membros ?? [],
    respondidoEm: dados.respondidoEm?.toDate?.().toISOString() ?? null,
  };
});

if (atuais.length > 0 && !atualizar && !substituir && !simular) {
  console.error(
    "⚠️  Já existem convites cadastrados. Escolha:\n" +
      "   --atualizar   (mantém as confirmações de quem já respondeu)\n" +
      "   --substituir  (apaga tudo, inclusive confirmações)\n" +
      "   Dica: rode antes com --simular para ver o que vai mudar."
  );
  process.exit(1);
}

// ---------- 3. Montar ----------
const { convites, relatorio } = montarConvites(pessoas, substituir ? [] : atuais);
const respondidas = atuais.flatMap((c) => c.membros).filter((m) => m.status !== "pendente").length;

console.log(`\n🔎 No banco hoje: ${atuais.length} convites, ${respondidas} pessoas já responderam.`);
if (!substituir && atuais.length > 0) {
  console.log(`   Pessoas que continuam na lista: ${relatorio.mantidos} (${relatorio.respostasMantidas} respostas mantidas)`);
  console.log(`   Pessoas novas: ${relatorio.novos.length}${relatorio.novos.length ? " → " + relatorio.novos.join(", ") : ""}`);
  console.log(`   Pessoas que saem: ${relatorio.removidos.length}${relatorio.removidos.length ? " → " + relatorio.removidos.join(", ") : ""}`);
}
if (substituir && respondidas > 0) {
  console.log(`   ⚠️  --substituir vai APAGAR as ${respondidas} respostas já dadas.`);
}

if (simular) {
  console.log("\n🧪 Simulação: nada foi gravado.");
  process.exit(0);
}

// ---------- 4. Gravar ----------
async function emLotes(itens, acao) {
  for (let i = 0; i < itens.length; i += 400) {
    const lote = db.batch();
    itens.slice(i, i + 400).forEach((item) => acao(lote, item));
    await lote.commit();
  }
}

const idsNovos = new Set(convites.map((c) => c.id));
const sobrando = atuaisSnap.docs.filter((d) => !idsNovos.has(d.id));
await emLotes(sobrando, (lote, doc) => lote.delete(doc.ref));

await emLotes(convites, (lote, c) =>
  lote.set(colecao.doc(c.id), {
    ...c.dados,
    respondidoEm: c.dados.respondidoEm ? new Date(c.dados.respondidoEm) : null,
    criadoEm: FieldValue.serverTimestamp(),
  })
);

console.log(`\n✅ ${convites.length} convites e ${pessoas.length} pessoas gravados em "${COLECAO}".`);
if (sobrando.length) console.log(`🗑️  ${sobrando.length} convites que não existem mais foram apagados.`);
console.log("ℹ️  As sugestões de nome no site podem levar até 5 minutos para mostrar a lista nova.");
