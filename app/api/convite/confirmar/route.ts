import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";

import { obterDb } from "@/app/lib/firebaseAdmin";
import { COLECAO_CONVITES, type Membro } from "@/app/lib/convites";

export const dynamic = "force-dynamic";

const RESPOSTAS_VALIDAS = ["confirmado", "ausente"] as const;
type Resposta = (typeof RESPOSTAS_VALIDAS)[number];

/*
 * POST /api/convite/confirmar
 * Corpo:
 * {
 *   "conviteId": "convite-1",
 *   "respostas": { "1-1": "confirmado", "1-2": "ausente", "1-3": "confirmado" }
 * }
 *
 * Regras:
 * - só aceita pessoas que pertencem a esse convite (não dá para incluir ninguém);
 * - precisa responder todas as pessoas do convite;
 * - pode ser enviado de novo para mudar a resposta.
 */
export async function POST(request: Request) {
  try {
    const corpo = await request.json().catch(() => null);
    const conviteId = corpo?.conviteId;
    const respostas = corpo?.respostas;

    if (
      typeof conviteId !== "string" ||
      !/^convite-\d+$/.test(conviteId) ||
      typeof respostas !== "object" ||
      respostas === null ||
      Array.isArray(respostas)
    ) {
      return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });
    }

    const db = obterDb();
    const ref = db.collection(COLECAO_CONVITES).doc(conviteId);

    const membrosAtualizados = await db.runTransaction(async (transacao) => {
      const doc = await transacao.get(ref);

      if (!doc.exists) {
        throw new ErroValidacao("Convite não encontrado.", 404);
      }

      const membros = (doc.data()?.membros ?? []) as Membro[];
      const idsDoConvite = new Set(membros.map((m) => m.id));

      // Ninguém de fora do convite
      for (const id of Object.keys(respostas)) {
        if (!idsDoConvite.has(id)) {
          throw new ErroValidacao("Pessoa não pertence a este convite.", 400);
        }
      }

      const novos = membros.map((membro) => {
        const resposta = respostas[membro.id];

        if (!RESPOSTAS_VALIDAS.includes(resposta)) {
          throw new ErroValidacao(
            `Informe se ${membro.nome} irá ou não comparecer.`,
            400
          );
        }

        return { ...membro, status: resposta as Resposta };
      });

      transacao.update(ref, {
        membros: novos,
        respondidoEm: FieldValue.serverTimestamp(),
      });

      return novos;
    });

    return NextResponse.json({ ok: true, membros: membrosAtualizados });
  } catch (erro) {
    if (erro instanceof ErroValidacao) {
      return NextResponse.json({ erro: erro.message }, { status: erro.status });
    }

    console.error("Erro ao confirmar presença:", erro);
    return NextResponse.json(
      { erro: "Não foi possível salvar agora. Tente novamente." },
      { status: 500 }
    );
  }
}

class ErroValidacao extends Error {
  constructor(
    mensagem: string,
    public status: number
  ) {
    super(mensagem);
  }
}
