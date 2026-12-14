import { NextResponse } from "next/server";

import { ehAdmin } from "@/app/lib/adminAuth";
import { obterDb } from "@/app/lib/firebaseAdmin";
import { COLECAO_MURAL } from "@/app/lib/mural";

export const dynamic = "force-dynamic";

/*
 * POST /api/admin/mural
 * Corpo: { "id": "abc123", "acao": "aprovar" | "ocultar" | "excluir" }
 */
export async function POST(request: Request) {
  if (!(await ehAdmin(request))) {
    return NextResponse.json({ erro: "Acesso negado." }, { status: 403 });
  }

  const corpo = await request.json().catch(() => null);
  const id = corpo?.id;
  const acao = corpo?.acao;

  if (typeof id !== "string" || !/^[A-Za-z0-9]{1,40}$/.test(id)) {
    return NextResponse.json({ erro: "Recado inválido." }, { status: 400 });
  }

  try {
    const ref = obterDb().collection(COLECAO_MURAL).doc(id);

    if (acao === "aprovar" || acao === "ocultar") {
      await ref.update({ aprovado: acao === "aprovar" });
    } else if (acao === "excluir") {
      await ref.delete();
    } else {
      return NextResponse.json({ erro: "Ação inválida." }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (erro) {
    console.error("Erro ao moderar recado:", erro);
    return NextResponse.json({ erro: "Não foi possível salvar." }, { status: 500 });
  }
}
