import { NextResponse } from "next/server";

import { ehAdmin } from "@/app/lib/adminAuth";
import { carregarDadosAdmin } from "@/app/lib/dadosAdmin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await ehAdmin(request))) {
    return NextResponse.json({ erro: "Acesso negado." }, { status: 403 });
  }

  try {
    return NextResponse.json(await carregarDadosAdmin());
  } catch (erro) {
    console.error("Erro ao carregar dados do admin:", erro);
    return NextResponse.json({ erro: "Erro ao carregar os dados." }, { status: 500 });
  }
}
