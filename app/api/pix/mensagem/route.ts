import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";

import { obterDb } from "@/app/lib/firebaseAdmin";

export const dynamic = "force-dynamic";

const COLECAO = "casamento_pix_mensagens";

/*
 * POST /api/pix/mensagem
 * Corpo: { "nome": "Ana", "mensagem": "Felicidades!" }
 *
 * Mensagem PRIVADA deixada por quem presenteou com Pix.
 * Só os noivos veem (pelo admin). Não aparece no mural.
 */
export async function POST(request: Request) {
  try {
    const corpo = await request.json().catch(() => null);
    const nome = typeof corpo?.nome === "string" ? corpo.nome.trim() : "";
    const mensagem =
      typeof corpo?.mensagem === "string" ? corpo.mensagem.trim() : "";

    if (nome.length < 2 || nome.length > 80) {
      return NextResponse.json(
        { erro: "Informe seu nome para os noivos saberem quem enviou." },
        { status: 400 }
      );
    }

    if (mensagem.length < 1 || mensagem.length > 1000) {
      return NextResponse.json(
        { erro: "Escreva uma mensagem de até 1000 caracteres." },
        { status: 400 }
      );
    }

    await obterDb().collection(COLECAO).add({
      nome,
      mensagem,
      criadoEm: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true });
  } catch (erro) {
    console.error("Erro ao salvar mensagem do Pix:", erro);
    return NextResponse.json(
      { erro: "Não foi possível enviar agora. Tente novamente." },
      { status: 500 }
    );
  }
}
