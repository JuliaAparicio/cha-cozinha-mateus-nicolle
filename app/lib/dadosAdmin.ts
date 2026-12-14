import type { Timestamp } from "firebase-admin/firestore";

import { COLECAO_CONVITES, type Membro } from "./convites";
import { obterDb } from "./firebaseAdmin";
import { COLECAO_MURAL } from "./mural";

export const COLECAO_PIX = "casamento_pix_mensagens";

export type ConviteAdmin = {
  id: string;
  numero: number;
  membros: Membro[];
  respondidoEm: string | null;
};

export type RecadoAdmin = {
  id: string;
  nome: string;
  mensagem: string;
  aprovado: boolean;
  criadoEm: string | null;
};

export type MensagemPix = {
  id: string;
  nome: string;
  mensagem: string;
  criadoEm: string | null;
};

function data(valor: unknown) {
  return valor && typeof (valor as Timestamp).toDate === "function"
    ? (valor as Timestamp).toDate().toISOString()
    : null;
}

export async function carregarDadosAdmin() {
  const db = obterDb();

  const [convitesSnap, muralSnap, pixSnap] = await Promise.all([
    db.collection(COLECAO_CONVITES).get(),
    db.collection(COLECAO_MURAL).orderBy("criadoEm", "desc").get(),
    db.collection(COLECAO_PIX).orderBy("criadoEm", "desc").get(),
  ]);

  const convites: ConviteAdmin[] = convitesSnap.docs
    .map((doc) => ({
      id: doc.id,
      numero: Number(doc.data().numero ?? 0),
      membros: (doc.data().membros ?? []) as Membro[],
      respondidoEm: data(doc.data().respondidoEm),
    }))
    .sort((a, b) => a.numero - b.numero);

  const recados: RecadoAdmin[] = muralSnap.docs.map((doc) => ({
    id: doc.id,
    nome: doc.data().nome ?? "",
    mensagem: doc.data().mensagem ?? "",
    aprovado: doc.data().aprovado === true,
    criadoEm: data(doc.data().criadoEm),
  }));

  const mensagensPix: MensagemPix[] = pixSnap.docs.map((doc) => ({
    id: doc.id,
    nome: doc.data().nome ?? "",
    mensagem: doc.data().mensagem ?? "",
    criadoEm: data(doc.data().criadoEm),
  }));

  return { convites, recados, mensagensPix };
}
