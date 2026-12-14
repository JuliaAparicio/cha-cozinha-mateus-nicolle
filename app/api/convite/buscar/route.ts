import { NextResponse } from "next/server";

import { obterDb } from "@/app/lib/firebaseAdmin";
import {
  COLECAO_CONVITES,
  type Convite,
  type Membro,
  palavras,
} from "@/app/lib/convites";

export const dynamic = "force-dynamic";

/*
 * POST /api/convite/buscar
 * Corpo: { "nome": "Lilian Rosante" }
 *
 * Devolve os convites em que alguém tem TODAS as palavras digitadas no nome.
 * Exige nome e sobrenome, para evitar que alguém liste os convidados
 * digitando só "a" ou "Maria".
 */
export async function POST(request: Request) {
  try {
    const corpo = await request.json().catch(() => null);

    // Veio de uma sugestão clicada: busca direto pelo convite
    if (typeof corpo?.conviteId === "string") {
      if (!/^convite-\d+$/.test(corpo.conviteId)) {
        return NextResponse.json({ erro: "Convite inválido." }, { status: 400 });
      }
      const doc = await obterDb().collection(COLECAO_CONVITES).doc(corpo.conviteId).get();
      if (!doc.exists) {
        return NextResponse.json({ erro: "Convite não encontrado." }, { status: 404 });
      }
      const convite: Convite = { id: doc.id, membros: (doc.data()?.membros ?? []) as Membro[] };
      return NextResponse.json({ convites: [convite] });
    }

    const nome = typeof corpo?.nome === "string" ? corpo.nome : "";
    const busca = palavras(nome.slice(0, 100));

    if (busca.length < 2) {
      return NextResponse.json(
        { erro: "Digite seu nome e sobrenome." },
        { status: 400 }
      );
    }

    // Usa a palavra mais longa no filtro do Firestore (é a mais específica)
    const chave = [...busca].sort((a, b) => b.length - a.length)[0];

    const resultado = await obterDb()
      .collection(COLECAO_CONVITES)
      .where("palavrasBusca", "array-contains", chave)
      .limit(20)
      .get();

    const convites: Convite[] = resultado.docs
      .map((doc) => ({
        id: doc.id,
        membros: (doc.data().membros ?? []) as Membro[],
      }))
      .filter((convite) =>
        convite.membros.some((membro) => {
          const doNome = palavras(membro.nome);
          return busca.every((p) => doNome.includes(p));
        })
      );

    if (convites.length === 0) {
      return NextResponse.json(
        {
          erro:
            "Não encontramos seu nome na lista. Confira se digitou igual ao convite ou fale com os noivos.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ convites });
  } catch (erro) {
    console.error("Erro ao buscar convite:", erro);
    return NextResponse.json(
      { erro: "Não foi possível buscar agora. Tente novamente." },
      { status: 500 }
    );
  }
}
