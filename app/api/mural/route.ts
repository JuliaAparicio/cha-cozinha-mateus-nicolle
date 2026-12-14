import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";

import { obterDb } from "@/app/lib/firebaseAdmin";
import { APROVACAO_PREVIA, COLECAO_MURAL, type Recado } from "@/app/lib/mural";

export const dynamic = "force-dynamic";

/*
 * GET /api/mural
 * Devolve os recados APROVADOS, do mais novo para o mais antigo.
 */
export async function GET() {
  try {
    const resultado = await obterDb()
      .collection(COLECAO_MURAL)
      .orderBy("criadoEm", "desc")
      .limit(300)
      .get();

    const recados: Recado[] = resultado.docs
      .filter((doc) => doc.data().aprovado === true)
      .map((doc) => ({
        id: doc.id,
        nome: doc.data().nome ?? "",
        mensagem: doc.data().mensagem ?? "",
      }));

    return NextResponse.json({ recados });
  } catch (erro) {
    console.error("Erro ao carregar o mural:", erro);
    return NextResponse.json(
      { erro: "Não foi possível carregar os recados." },
      { status: 500 }
    );
  }
}

/*
 * POST /api/mural
 * Corpo: { "nome": "Família Souza" (opcional), "mensagem": "Felicidades!" }
 */
export async function POST(request: Request) {
  try {
    const corpo = await request.json().catch(() => null);
    const nome = typeof corpo?.nome === "string" ? corpo.nome.trim() : "";
    const mensagem =
      typeof corpo?.mensagem === "string" ? corpo.mensagem.trim() : "";

    if (nome.length > 80) {
      return NextResponse.json(
        { erro: "O nome pode ter no máximo 80 caracteres." },
        { status: 400 }
      );
    }

    if (mensagem.length < 2 || mensagem.length > 500) {
      return NextResponse.json(
        { erro: "Escreva uma mensagem de até 500 caracteres." },
        { status: 400 }
      );
    }

    const publicado = !APROVACAO_PREVIA;

    const ref = await obterDb().collection(COLECAO_MURAL).add({
      nome,
      mensagem,
      aprovado: publicado,
      criadoEm: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      ok: true,
      publicado,
      recado: { id: ref.id, nome, mensagem },
    });
  } catch (erro) {
    console.error("Erro ao salvar recado:", erro);
    return NextResponse.json(
      { erro: "Não foi possível enviar agora. Tente novamente." },
      { status: 500 }
    );
  }
}
