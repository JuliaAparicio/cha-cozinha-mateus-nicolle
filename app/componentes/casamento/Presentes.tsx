"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { CHAVE_PIX, LINK_HAVAN, PIX_COPIA_E_COLA } from "@/app/lib/pix";
import Divisor from "./Divisor";

async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}

function BotaoCopiar({ texto, rotulo }: { texto: string; rotulo: string }) {
  const [copiado, setCopiado] = useState(false);

  async function aoClicar() {
    if (await copiar(texto)) {
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    }
  }

  return (
    <button
      type="button"
      onClick={aoClicar}
      className="w-full rounded-full border border-oliva-escuro py-2.5 text-oliva-escuro transition hover:bg-oliva-escuro hover:text-white"
    >
      {copiado ? "Copiado! ✓" : rotulo}
    </button>
  );
}

function JanelaPix({ aoFechar }: { aoFechar: () => void }) {
  const [nome, setNome] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");

  // Fecha com ESC e trava a rolagem da página por trás
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && aoFechar();
    document.addEventListener("keydown", aoTeclar);
    const overflowAntes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflowAntes;
    };
  }, [aoFechar]);

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (enviando) return;
    setErro("");
    setEnviando(true);

    try {
      const resposta = await fetch("/api/pix/mensagem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, mensagem }),
      });
      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        setErro(dados.erro ?? "Não foi possível enviar agora.");
        return;
      }
      setEnviado(true);
    } catch {
      setErro("Sem conexão. Verifique sua internet e tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Presentear com Pix"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
      onClick={aoFechar}
    >
      <div
        className="max-h-[92svh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-creme px-6 pb-8 pt-4 text-center shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar"
            className="h-10 w-10 rounded-full text-2xl text-texto/60 hover:bg-bege"
          >
            ×
          </button>
        </div>

        <h3 className="font-script text-4xl text-oliva-escuro">Presentear com Pix</h3>
        <p className="mt-3 text-texto">
          Muito obrigado pelo carinho! Cada gesto de vocês torna esse momento
          ainda mais especial. 💚
        </p>

        <div className="mx-auto mt-6 w-52 rounded-2xl bg-white p-3 shadow-sm">
          <Image
            src="/pix-qrcode.png"
            alt="QR Code Pix dos noivos"
            width={410}
            height={410}
            className="h-auto w-full"
          />
        </div>
        <p className="mt-2 text-sm text-texto/60">
          Abra o app do seu banco e escaneie o código
        </p>

        <div className="mt-6 rounded-2xl border border-bege bg-white/70 p-4">
          <p className="text-sm uppercase tracking-[0.15em] text-texto/60">Chave Pix (e-mail)</p>
          <p className="mt-1 break-all text-lg text-oliva-escuro">{CHAVE_PIX}</p>
          <div className="mt-4 space-y-2">
            <BotaoCopiar texto={CHAVE_PIX} rotulo="Copiar chave Pix" />
            <BotaoCopiar texto={PIX_COPIA_E_COLA} rotulo="Copiar Pix copia e cola" />
          </div>
        </div>

        <div className="mt-8">
          <Divisor />
          <p className="mt-4 text-texto">
            Quer deixar uma mensagem para os noivos? Só eles vão ler. 🤍
          </p>

          {enviado ? (
            <p className="mt-4 rounded-2xl bg-white/70 p-4 text-oliva-escuro">
              Mensagem enviada! Os noivos vão amar ler. 💚
            </p>
          ) : (
            <form onSubmit={enviar} className="mt-4 space-y-3 text-left">
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Seu nome"
                maxLength={80}
                className="w-full rounded-xl border border-bege bg-white/80 px-4 py-3 outline-none focus:border-dourado"
              />
              <textarea
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                placeholder="Escreva sua mensagem..."
                rows={4}
                maxLength={1000}
                className="w-full resize-none rounded-xl border border-bege bg-white/80 px-4 py-3 outline-none focus:border-dourado"
              />
              <button
                type="submit"
                disabled={enviando || nome.trim().length < 2 || !mensagem.trim()}
                className="w-full rounded-full bg-oliva-escuro py-3 text-lg text-white transition hover:bg-oliva disabled:opacity-50"
              >
                {enviando ? "Enviando..." : "Enviar mensagem"}
              </button>
              {erro && (
                <p role="alert" className="text-center text-red-800">
                  {erro}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Presentes() {
  const [pixAberto, setPixAberto] = useState(false);

  return (
    <section id="presentes" className="bg-creme px-6 py-20">
      <div className="mx-auto max-w-xl text-center">
        <h2 className="font-script text-5xl text-oliva-escuro sm:text-6xl">
          Lista de Presentes
        </h2>
        <Divisor className="mt-4" />

        <p className="mt-6 text-texto">
          Sua presença já é o nosso maior presente! Mas, se quiser nos
          presentear, temos algumas opções especiais:
        </p>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5">
          <div className="flex flex-col items-center rounded-2xl border border-bege bg-bege/50 p-4 shadow-sm sm:p-6">
            <span aria-hidden className="text-4xl">🎁</span>
            <h3 className="mt-3 text-xl font-semibold leading-tight text-oliva-escuro">
              Presentear com Pix
            </h3>
            <p className="mt-2 flex-1 text-sm text-texto/80">
              Faça um Pix de forma simples e segura.
            </p>
            <button
              type="button"
              onClick={() => setPixAberto(true)}
              className="mt-4 w-full rounded-full bg-oliva-escuro px-2 py-2.5 text-sm text-white transition hover:bg-oliva"
            >
              Escolher essa opção
            </button>
          </div>

          <div className="flex flex-col items-center rounded-2xl border border-bege bg-bege/50 p-4 shadow-sm sm:p-6">
            <span aria-hidden className="text-4xl">🛍️</span>
            <h3 className="mt-3 text-xl font-semibold leading-tight text-oliva-escuro">
              Presentear com Havan
            </h3>
            <p className="mt-2 flex-1 text-sm text-texto/80">
              Acesse nossa lista de presentes na Havan.
            </p>
            <a
              href={LINK_HAVAN}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 w-full rounded-full bg-oliva-escuro px-2 py-2.5 text-sm text-white transition hover:bg-oliva"
            >
              Acessar a lista
            </a>
          </div>
        </div>

        <p className="mt-10 font-script text-3xl text-oliva-escuro">
                   Agradecemos de coração por todo o carinho!
        </p>
        <Divisor className="mt-4" />

        <div className="mt-10 rounded-2xl border border-dourado/40 bg-white/60 px-5 py-6">
          <p className="text-lg text-oliva-escuro">
            Não esqueça de confirmar sua presença! 
          </p>
          <p className="mt-1 text-texto/80">
            É rapidinho: basta buscar seu nome logo abaixo.
          </p>
          <a
            href="#confirmacao"
            className="mt-4 inline-block rounded-full bg-oliva-escuro px-6 py-2.5 text-white transition hover:bg-oliva"
          >
            Confirmar presença ↓
          </a>
        </div>
      </div>

      {pixAberto && <JanelaPix aoFechar={() => setPixAberto(false)} />}
    </section>
  );
}
