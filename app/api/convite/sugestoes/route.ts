import { NextResponse } from "next/server";

import { normalizar } from "@/app/lib/convites";
import { obterListaNomes, sugerir } from "@/app/lib/listaNomes";

export const dynamic = "force-dynamic";

/*
 * POST /api/convite/sugestoes
 * Corpo: { "termo": "lili" }
 * Devolve até 6 nomes da lista para o "autocompletar".
 */
export async function POST(request: Request) {
  try {
    const corpo = await request.json().catch(() => null);
    const termo = typeof corpo?.termo === "string" ? corpo.termo.slice(0, 60) : "";

    if (normalizar(termo).replace(/\s/g, "").length < 3) {
      return NextResponse.json({ sugestoes: [] });
    }

    const nomes = await obterListaNomes();
    return NextResponse.json({ sugestoes: sugerir(nomes, termo) });
  } catch (erro) {
    console.error("Erro nas sugestões:", erro);
    return NextResponse.json({ sugestoes: [] }, { status: 500 });
  }
}
