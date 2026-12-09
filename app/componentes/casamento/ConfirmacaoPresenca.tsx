"use client";

import { useState } from "react";

import Divisor from "./Divisor";

type Status = "pendente" | "confirmado" | "ausente";
type Resposta = "confirmado" | "ausente";
type Membro = { id: string; nome: string; status: Status };
type Convite = { id: string; membros: Membro[] };

function juntarNomes(nomes: string[]) {
  if (nomes.length <= 1) return nomes[0] ?? "";
  return `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`;
}

function primeiroNome(nome: string) {
  return nome.split(" ")[0];
}

async function enviar(url: string, corpo: unknown) {
  const resposta = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
  const dados = await resposta.json().catch(() => ({}));
  return { ok: resposta.ok, dados };
}

export default function ConfirmacaoPresenca() {
  const [nome, setNome] = useState("");
  const [convites, setConvites] = useState<Convite[] | null>(null);
  const [convite, setConvite] = useState<Convite | null>(null);
  const [respostas, setRespostas] = useState<Record<string, Resposta>>({});
  const [concluido, setConcluido] = useState<Membro[] | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  function escolherConvite(escolhido: Convite) {
    setConvite(escolhido);
    setConcluido(null);
    setErro("");
    // Se a pessoa já respondeu antes, mostra as respostas anteriores
    setRespostas(
      Object.fromEntries(
        escolhido.membros
          .filter((m) => m.status !== "pendente")
          .map((m) => [m.id, m.status as Resposta])
      )
    );
  }

  function recomecar() {
    setNome("");
    setConvites(null);
    setConvite(null);
    setRespostas({});
    setConcluido(null);
    setErro("");
  }

  async function buscar(evento: React.FormEvent) {
    evento.preventDefault();
    if (carregando) return;

    setErro("");
    setConvites(null);
    setConvite(null);
    setConcluido(null);
    setCarregando(true);

    try {
      const { ok, dados } = await enviar("/api/convite/buscar", { nome });

      if (!ok) {
        setErro(dados.erro ?? "Não foi possível buscar agora.");
        return;
      }

      setConvites(dados.convites);
      if (dados.convites.length === 1) {
        escolherConvite(dados.convites[0]);
      }
    } catch {
      setErro("Sem conexão. Verifique sua internet e tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  async function confirmar() {
    if (!convite || carregando) return;

    const semResposta = convite.membros.find((m) => !respostas[m.id]);
    if (semResposta) {
      setErro(`Informe se ${primeiroNome(semResposta.nome)} vai ou não.`);
      return;
    }

    setErro("");
    setCarregando(true);

    try {
      const { ok, dados } = await enviar("/api/convite/confirmar", {
        conviteId: convite.id,
        respostas,
      });

      if (!ok) {
        setErro(dados.erro ?? "Não foi possível salvar agora.");
        return;
      }

      setConcluido(dados.membros);
    } catch {
      setErro("Sem conexão. Verifique sua internet e tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section id="confirmacao" className="bg-creme px-6 py-20">
      <div className="mx-auto max-w-md text-center">
        <h2 className="font-script text-5xl text-oliva-escuro sm:text-6xl">
          Confirmação de Presença
        </h2>
        <Divisor className="mt-4" />

        <p className="mt-6 text-texto">
          Para confirmarmos sua presença, por favor, busque pelo seu nome abaixo:
        </p>

        {/* ---------- Busca ---------- */}
        {!convite && (
          <form onSubmit={buscar} className="mt-8 flex flex-col gap-3">
            <div className="flex items-center gap-3 rounded-full border border-bege bg-white/80 px-5 py-3 shadow-sm focus-within:border-dourado">
              <span aria-hidden className="text-texto/50">
                ⌕
              </span>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Digite seu nome e sobrenome..."
                autoComplete="name"
                className="w-full bg-transparent text-lg outline-none placeholder:text-texto/40"
              />
            </div>
            <button
              type="submit"
              disabled={carregando || nome.trim().length < 3}
              className="rounded-full bg-oliva-escuro py-3 text-lg text-white transition hover:bg-oliva disabled:opacity-50"
            >
              {carregando ? "Buscando..." : "Buscar convite"}
            </button>
          </form>
        )}

        {/* ---------- Mais de um convite com esse nome ---------- */}
        {!convite && convites && convites.length > 1 && (
          <div className="mt-6 space-y-3">
            <p className="text-texto">Encontramos mais de um convite. Qual é o seu?</p>
            {convites.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => escolherConvite(c)}
                className="w-full rounded-2xl border border-bege bg-white/70 p-4 transition hover:border-dourado"
              >
                {juntarNomes(c.membros.map((m) => m.nome))}
              </button>
            ))}
          </div>
        )}

        {/* ---------- Escolher quem vai ---------- */}
        {convite && !concluido && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-bege bg-white/70 text-left shadow-sm">
            <div className="bg-bege/70 px-5 py-4 text-center">
              <p className="text-sm uppercase tracking-[0.15em] text-texto/70">
                Convite para
              </p>
              <p className="mt-1 text-lg font-semibold text-oliva-escuro">
                {juntarNomes(convite.membros.map((m) => primeiroNome(m.nome)))}
              </p>
            </div>

            <ul className="divide-y divide-bege">
              {convite.membros.map((membro) => (
                <li key={membro.id} className="px-5 py-4">
                  <p className="font-semibold text-texto">{membro.nome}</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(
                      [
                        ["confirmado", "Vou ✓"],
                        ["ausente", "Não poderei ir"],
                      ] as const
                    ).map(([valor, rotulo]) => {
                      const ativo = respostas[membro.id] === valor;
                      return (
                        <button
                          key={valor}
                          type="button"
                          aria-pressed={ativo}
                          onClick={() =>
                            setRespostas((atual) => ({ ...atual, [membro.id]: valor }))
                          }
                          className={`rounded-full border py-2 text-base transition ${
                            ativo
                              ? "border-oliva-escuro bg-oliva-escuro text-white"
                              : "border-bege bg-white text-texto hover:border-dourado"
                          }`}
                        >
                          {rotulo}
                        </button>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-3 px-5 pb-5 pt-2">
              <button
                type="button"
                onClick={confirmar}
                disabled={carregando}
                className="w-full rounded-full bg-oliva-escuro py-3 text-lg text-white transition hover:bg-oliva disabled:opacity-50"
              >
                {carregando ? "Salvando..." : "Confirmar presença"}
              </button>
              <button
                type="button"
                onClick={recomecar}
                className="w-full text-sm text-texto/60 underline underline-offset-4"
              >
                Não é você? Buscar outro nome
              </button>
            </div>
          </div>
        )}

        {/* ---------- Sucesso ---------- */}
        {concluido && convite && (
          <div className="mt-8 rounded-2xl border border-bege bg-white/70 p-6 shadow-sm">
            <p className="font-script text-4xl text-oliva-escuro">Obrigado!</p>
            <p className="mt-2 text-texto">Sua resposta foi registrada 💚</p>

            <ul className="mt-5 space-y-2 text-left">
              {concluido.map((m) => (
                <li key={m.id} className="flex justify-between gap-3 border-b border-bege pb-2">
                  <span>{m.nome}</span>
                  <span className={m.status === "confirmado" ? "text-oliva" : "text-texto/50"}>
                    {m.status === "confirmado" ? "Confirmado" : "Não irá"}
                  </span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => escolherConvite({ ...convite, membros: concluido })}
              className="mt-5 text-sm text-texto/60 underline underline-offset-4"
            >
              Alterar resposta
            </button>
          </div>
        )}

        {erro && (
          <p role="alert" className="mt-4 text-red-800">
            {erro}
          </p>
        )}

        <Divisor className="mt-10" />
        <p className="mt-3 text-sm text-texto/70">
          Sua confirmação nos ajuda a planejar cada detalhe com muito amor!
        </p>
      </div>
    </section>
  );
}
