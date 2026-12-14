"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const DATA_CASAMENTO = new Date("2027-06-19T16:00:00-03:00");
const FOTO_CAPA: string | null = "/fotos/capa.jpg";

type Tempo = { dias: number; horas: number; minutos: number; segundos: number };

function calcularTempo(): Tempo {
  const diff = Math.max(0, DATA_CASAMENTO.getTime() - Date.now());
  return {
    dias: Math.floor(diff / 86_400_000),
    horas: Math.floor(diff / 3_600_000) % 24,
    minutos: Math.floor(diff / 60_000) % 60,
    segundos: Math.floor(diff / 1000) % 60,
  };
}

export default function Capa() {
  const [tempo, setTempo] = useState<Tempo | null>(null);

  useEffect(() => {
    const atualizar = () => setTempo(calcularTempo());
    atualizar();
    const id = setInterval(atualizar, 1000);
    return () => clearInterval(id);
  }, []);

  const itens = [
    { valor: tempo?.dias, rotulo: "Dias" },
    { valor: tempo?.horas, rotulo: "Horas" },
    { valor: tempo?.minutos, rotulo: "Min" },
    { valor: tempo?.segundos, rotulo: "Seg" },
  ];

  return (
    <section className="relative flex h-svh items-end justify-center overflow-hidden">
      {FOTO_CAPA ? (
        <Image
          src={FOTO_CAPA}
          alt="Nicolle e Matheus"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[62%_center]"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-oliva to-oliva-escuro" />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent from-35% via-black/30 via-60% to-black/80" />

      <div className="relative z-10 w-full max-w-md px-6 pb-6 text-center text-white">
        <h1 className="font-script text-5xl leading-tight drop-shadow">Nicolle &amp; Matheus</h1>
        <p className="mt-2 text-xs uppercase tracking-[0.2em]">O nosso grande dia está chegando!</p>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {itens.map((item) => (
            <div key={item.rotulo}>
              <span className="block text-3xl tabular-nums">
                {item.valor === undefined ? "--" : String(item.valor).padStart(2, "0")}
              </span>
              <span className="text-xs uppercase tracking-widest">{item.rotulo}</span>
            </div>
          ))}
        </div>
        <div className="my-3 flex items-center gap-3 text-dourado">
          <span className="h-px flex-1 bg-dourado/70" />
          <span>♡</span>
          <span className="h-px flex-1 bg-dourado/70" />
        </div>
        <p className="text-sm uppercase tracking-[0.25em]">19 de junho de 2027</p>
        <a href="#historia" aria-label="Rolar para baixo" className="mx-auto mt-3 flex h-10 w-10 items-center justify-center rounded-full border border-dourado/80 text-dourado transition hover:bg-white/10">⌄</a>
      </div>
    </section>
  );
}
