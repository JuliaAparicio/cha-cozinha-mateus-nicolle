"use client";

import { useEffect, useState } from "react";

import type { Recado } from "@/app/lib/mural";
import Divisor from "./Divisor";

const POR_PAGINA = 10;

export default function Mural() {
  const [recados, setRecados] = useState<Recado[] | null>(null);
  const [mostrando, setMostrando] = useState(POR_PAGINA);
  const [nome, setNome] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    fetch("/api/mural")
      .then((r) => r.json())
      .then((dados) => setRecados(dados.recados ?? []))
      .catch(() => setRecados([]));
  }, []);

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (enviando) return;

    setErro("");
    setAviso("");
    setEnviando(true);

    try {
      const resposta = await fetch("/api/mural", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, mensagem }),
      });
      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        setErro(dados.erro ?? "Não foi possível enviar agora.");
        return;
      }

      setNome("");
      setMensagem("");

      if (dados.publicado) {
        setRecados((atual) => [dados.recado, ...(atual ?? [])]);
        setAviso("Mensagem publicada no mural! Obrigado pelo carinho 💚");
      } else {
        setAviso(
          "Recebemos sua mensagem! Ela aparecerá no mural assim que os noivos lerem 💚"
        );
      }
    } catch {
      setErro("Sem conexão. Verifique sua internet e tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section id="mural" className="bg-creme px-6 py-20">
      <div className="mx-auto max-w-md text-center">
        <h2 className="font-script text-5xl text-oliva-escuro sm:text-6xl">
          Mural de Recados
        </h2>
        <Divisor className="mt-4" />
        <p className="mt-6 text-texto">Deixe uma mensagem carinhosa para nós!</p>

        <form onSubmit={enviar} className="mt-6 space-y-3 text-left">
          <textarea
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            placeholder="Escreva sua mensagem..."
            rows={4}
            maxLength={500}
            className="w-full resize-none rounded-xl border border-bege bg-white/80 px-4 py-3 outline-none focus:border-dourado"
          />
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Seu nome (opcional)"
            maxLength={80}
            className="w-full rounded-xl border border-bege bg-white/80 px-4 py-3 outline-none focus:border-dourado"
          />
          <button
            type="submit"
            disabled={enviando || mensagem.trim().length < 2}
            className="w-full rounded-full bg-oliva-escuro py-3 text-lg text-white transition hover:bg-oliva disabled:opacity-50"
          >
            {enviando ? "Enviando..." : "Enviar mensagem"}
          </button>
        </form>

        {aviso && (
          <p className="mt-4 rounded-2xl bg-white/70 p-4 text-oliva-escuro">{aviso}</p>
        )}
        {erro && (
          <p role="alert" className="mt-4 text-red-800">
            {erro}
          </p>
        )}

        <div className="mt-10 space-y-3 text-left">
          {recados === null && (
            <p className="text-center text-texto/50">Carregando recados...</p>
          )}

          {recados?.length === 0 && (
            <p className="text-center text-texto/60">
              Seja o primeiro a deixar um recado! ✨
            </p>
          )}

          {recados?.slice(0, mostrando).map((recado) => (
            <article
              key={recado.id}
              className="flex gap-3 rounded-2xl border border-bege bg-white/70 p-4 shadow-sm"
            >
              <div className="flex-1">
                <p className="whitespace-pre-line text-texto">{recado.mensagem}</p>
                <p className="mt-2 text-sm text-texto/60">
                  — {recado.nome || "Com carinho, um convidado"}
                </p>
              </div>
              <span aria-hidden className="text-dourado">
                ♡
              </span>
            </article>
          ))}

          {recados && recados.length > mostrando && (
            <button
              type="button"
              onClick={() => setMostrando((n) => n + POR_PAGINA)}
              className="mx-auto block pt-2 text-sm text-texto/70 underline underline-offset-4"
            >
              Ver mais recados
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
