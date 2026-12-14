"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import { useCallback, useEffect, useState } from "react";

import type { ConviteAdmin, MensagemPix, RecadoAdmin } from "@/app/lib/dadosAdmin";
import { auth, entrarComEmail, sair } from "@/app/lib/firebase";

type Dados = {
  convites: ConviteAdmin[];
  recados: RecadoAdmin[];
  mensagensPix: MensagemPix[];
};

type Aba = "confirmacoes" | "mural" | "pix";

const ROTULO_STATUS = {
  confirmado: { texto: "Confirmado", cor: "bg-oliva text-white" },
  ausente: { texto: "Não irá", cor: "bg-red-100 text-red-800" },
  pendente: { texto: "Sem resposta", cor: "bg-bege text-texto/70" },
} as const;

function formatarData(iso: string | null) {
  return iso
    ? new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })
    : "";
}

function semAcento(texto: string) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// ------------------------------------------------------------------
// Login
// ------------------------------------------------------------------
function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);

  async function entrar(evento: React.FormEvent) {
    evento.preventDefault();
    setErro("");
    setEntrando(true);
    try {
      await entrarComEmail(email.trim(), senha);
    } catch {
      setErro("E-mail ou senha incorretos.");
    } finally {
      setEntrando(false);
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-creme px-6">
      <form
        onSubmit={entrar}
        className="w-full max-w-sm space-y-3 rounded-2xl border border-bege bg-white/70 p-6 shadow-sm"
      >
        <h1 className="text-center font-script text-4xl text-oliva-escuro">Área dos noivos</h1>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E-mail"
          autoComplete="username"
          className="w-full rounded-xl border border-bege bg-white px-4 py-3 outline-none focus:border-dourado"
        />
        <input
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          placeholder="Senha"
          autoComplete="current-password"
          className="w-full rounded-xl border border-bege bg-white px-4 py-3 outline-none focus:border-dourado"
        />
        <button
          type="submit"
          disabled={entrando || !email || !senha}
          className="w-full rounded-full bg-oliva-escuro py-3 text-white transition hover:bg-oliva disabled:opacity-50"
        >
          {entrando ? "Entrando..." : "Entrar"}
        </button>
        {erro && <p className="text-center text-red-800">{erro}</p>}
      </form>
    </main>
  );
}

// ------------------------------------------------------------------
// Abas
// ------------------------------------------------------------------
function Confirmacoes({ convites }: { convites: ConviteAdmin[] }) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<"todos" | "respondidos" | "pendentes">("todos");

  const pessoas = convites.flatMap((c) => c.membros);
  const total = {
    pessoas: pessoas.length,
    confirmados: pessoas.filter((p) => p.status === "confirmado").length,
    ausentes: pessoas.filter((p) => p.status === "ausente").length,
    pendentes: pessoas.filter((p) => p.status === "pendente").length,
    respondidos: convites.filter((c) => c.respondidoEm).length,
  };

  const lista = convites.filter((c) => {
    if (filtro === "respondidos" && !c.respondidoEm) return false;
    if (filtro === "pendentes" && c.respondidoEm) return false;
    if (!busca.trim()) return true;
    return c.membros.some((m) => semAcento(m.nome).includes(semAcento(busca.trim())));
  });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Confirmados", total.confirmados, "text-oliva-escuro"],
          ["Não vão", total.ausentes, "text-red-800"],
          ["Sem resposta", total.pendentes, "text-texto/70"],
          ["Convidados", total.pessoas, "text-texto"],
        ].map(([rotulo, valor, cor]) => (
          <div key={rotulo as string} className="rounded-2xl border border-bege bg-white/70 p-4 text-center">
            <p className={`text-3xl font-semibold ${cor}`}>{valor}</p>
            <p className="text-sm text-texto/70">{rotulo}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-texto/70">
        {total.respondidos} de {convites.length} convites já responderam.
      </p>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar nome..."
          className="flex-1 rounded-xl border border-bege bg-white px-4 py-2 outline-none focus:border-dourado"
        />
        <select
          value={filtro}
          onChange={(e) => setFiltro(e.target.value as typeof filtro)}
          className="rounded-xl border border-bege bg-white px-3 py-2"
        >
          <option value="todos">Todos os convites</option>
          <option value="respondidos">Já responderam</option>
          <option value="pendentes">Ainda não responderam</option>
        </select>
      </div>

      <div className="space-y-3">
        {lista.map((convite) => (
          <div key={convite.id} className="rounded-2xl border border-bege bg-white/70 p-4">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-semibold text-oliva-escuro">Convite {convite.numero}</p>
              <p className="text-xs text-texto/60">
                {convite.respondidoEm ? `Respondido em ${formatarData(convite.respondidoEm)}` : "Aguardando resposta"}
              </p>
            </div>
            <ul className="mt-2 space-y-1">
              {convite.membros.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3">
                  <span>{m.nome}</span>
                  <span className={`rounded-full px-3 py-0.5 text-xs ${ROTULO_STATUS[m.status].cor}`}>
                    {ROTULO_STATUS[m.status].texto}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {lista.length === 0 && <p className="text-center text-texto/60">Nenhum convite encontrado.</p>}
      </div>
    </div>
  );
}

function Mural({
  recados,
  moderar,
}: {
  recados: RecadoAdmin[];
  moderar: (id: string, acao: "aprovar" | "ocultar" | "excluir") => Promise<void>;
}) {
  const [ocupado, setOcupado] = useState<string | null>(null);
  const ordenados = [...recados].sort((a, b) => Number(a.aprovado) - Number(b.aprovado));

  async function agir(id: string, acao: "aprovar" | "ocultar" | "excluir") {
    if (acao === "excluir" && !window.confirm("Excluir este recado de vez?")) return;
    setOcupado(id);
    await moderar(id, acao);
    setOcupado(null);
  }

  if (recados.length === 0) {
    return <p className="text-center text-texto/60">Nenhum recado ainda.</p>;
  }

  return (
    <div className="space-y-3">
      {ordenados.map((r) => (
        <div
          key={r.id}
          className={`rounded-2xl border p-4 ${r.aprovado ? "border-bege bg-white/70" : "border-dourado bg-white"}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-full px-3 py-0.5 text-xs ${r.aprovado ? "bg-oliva text-white" : "bg-dourado/20 text-oliva-escuro"}`}
            >
              {r.aprovado ? "Publicado" : "Aguardando aprovação"}
            </span>
            <span className="text-xs text-texto/60">{formatarData(r.criadoEm)}</span>
          </div>
          <p className="mt-2 whitespace-pre-line">{r.mensagem}</p>
          <p className="mt-1 text-sm text-texto/60">— {r.nome || "(sem nome)"}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {r.aprovado ? (
              <button
                type="button"
                disabled={ocupado === r.id}
                onClick={() => agir(r.id, "ocultar")}
                className="rounded-full border border-bege px-4 py-1.5 text-sm hover:border-dourado disabled:opacity-50"
              >
                Tirar do mural
              </button>
            ) : (
              <button
                type="button"
                disabled={ocupado === r.id}
                onClick={() => agir(r.id, "aprovar")}
                className="rounded-full bg-oliva-escuro px-4 py-1.5 text-sm text-white hover:bg-oliva disabled:opacity-50"
              >
                Aprovar
              </button>
            )}
            <button
              type="button"
              disabled={ocupado === r.id}
              onClick={() => agir(r.id, "excluir")}
              className="rounded-full border border-red-200 px-4 py-1.5 text-sm text-red-800 hover:bg-red-50 disabled:opacity-50"
            >
              Excluir
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function MensagensPix({ mensagens }: { mensagens: MensagemPix[] }) {
  if (mensagens.length === 0) {
    return <p className="text-center text-texto/60">Nenhuma mensagem ainda.</p>;
  }
  return (
    <div className="space-y-3">
      {mensagens.map((m) => (
        <div key={m.id} className="rounded-2xl border border-bege bg-white/70 p-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-semibold text-oliva-escuro">{m.nome}</p>
            <p className="text-xs text-texto/60">{formatarData(m.criadoEm)}</p>
          </div>
          <p className="mt-2 whitespace-pre-line">{m.mensagem}</p>
        </div>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------
// Página
// ------------------------------------------------------------------
export default function AdminPage() {
  const [usuario, setUsuario] = useState<User | null | undefined>(undefined);
  const [dados, setDados] = useState<Dados | null>(null);
  const [erro, setErro] = useState("");
  const [aba, setAba] = useState<Aba>("confirmacoes");
  const [baixando, setBaixando] = useState(false);

  // Busca os dados usando o token do usuário logado
  const carregarPara = useCallback(async (conta: User) => {
    try {
      const token = await conta.getIdToken();
      const resposta = await fetch("/api/admin/resumo", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (resposta.status === 403) {
        setErro("Esta conta não tem permissão de administrador.");
        return;
      }
      if (!resposta.ok) throw new Error();
      setDados(await resposta.json());
      setErro("");
    } catch {
      setErro("Não foi possível carregar os dados.");
    }
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, (conta) => {
        setUsuario(conta);
        setDados(null);
        if (conta) carregarPara(conta);
      }),
    [carregarPara]
  );

  async function chamar(url: string, opcoes: RequestInit = {}) {
    const token = await usuario!.getIdToken();
    return fetch(url, {
      ...opcoes,
      headers: { ...opcoes.headers, Authorization: `Bearer ${token}` },
    });
  }

  async function moderar(id: string, acao: "aprovar" | "ocultar" | "excluir") {
    const resposta = await chamar("/api/admin/mural", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, acao }),
    });
    if (!resposta.ok) {
      window.alert("Não foi possível salvar. Tente novamente.");
      return;
    }
    setDados((atual) =>
      atual && {
        ...atual,
        recados:
          acao === "excluir"
            ? atual.recados.filter((r) => r.id !== id)
            : atual.recados.map((r) => (r.id === id ? { ...r, aprovado: acao === "aprovar" } : r)),
      }
    );
  }

  async function exportar() {
    setBaixando(true);
    try {
      const resposta = await chamar("/api/admin/exportar");
      if (!resposta.ok) throw new Error();
      const url = URL.createObjectURL(await resposta.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "casamento-nicolle-matheus.xlsx";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      window.alert("Não foi possível gerar a planilha.");
    } finally {
      setBaixando(false);
    }
  }

  if (usuario === undefined) {
    return <main className="flex min-h-svh items-center justify-center bg-creme">Carregando...</main>;
  }
  if (usuario === null) {
    return <Login />;
  }

  const pendentesMural = dados?.recados.filter((r) => !r.aprovado).length ?? 0;
  const abas: [Aba, string][] = [
    ["confirmacoes", "Confirmações"],
    ["mural", `Mural${pendentesMural ? ` (${pendentesMural})` : ""}`],
    ["pix", "Mensagens Pix"],
  ];

  return (
    <main className="min-h-svh bg-creme px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-script text-4xl text-oliva-escuro">Área dos noivos</h1>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={exportar}
              disabled={!dados || baixando}
              className="rounded-full bg-oliva-escuro px-4 py-2 text-sm text-white hover:bg-oliva disabled:opacity-50"
            >
              {baixando ? "Gerando..." : "Exportar Excel"}
            </button>
            <button
              type="button"
              onClick={() => usuario && carregarPara(usuario)}
              className="rounded-full border border-bege px-4 py-2 text-sm hover:border-dourado"
            >
              Atualizar
            </button>
            <button
              type="button"
              onClick={() => sair()}
              className="rounded-full border border-bege px-4 py-2 text-sm hover:border-dourado"
            >
              Sair
            </button>
          </div>
        </header>

        {erro && <p className="mt-6 rounded-xl bg-red-50 p-4 text-red-800">{erro}</p>}

        {dados && (
          <>
            <nav className="mt-6 flex gap-2 overflow-x-auto border-b border-bege">
              {abas.map(([id, rotulo]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAba(id)}
                  className={`whitespace-nowrap px-4 py-2 ${aba === id ? "border-b-2 border-oliva-escuro font-semibold text-oliva-escuro" : "text-texto/60"}`}
                >
                  {rotulo}
                </button>
              ))}
            </nav>
            <div className="mt-6">
              {aba === "confirmacoes" && <Confirmacoes convites={dados.convites} />}
              {aba === "mural" && <Mural recados={dados.recados} moderar={moderar} />}
              {aba === "pix" && <MensagensPix mensagens={dados.mensagensPix} />}
            </div>
          </>
        )}

        {!dados && !erro && <p className="mt-10 text-center text-texto/60">Carregando dados...</p>}
      </div>
    </main>
  );
}
