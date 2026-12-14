import Image from "next/image";
import Divisor from "./Divisor";

const INICIO = [
  "Era uma vez, dois jovens que ainda não sabiam que suas histórias estavam prestes a se tornar uma só.",
  "Tudo começou de um jeito simples, em uma rua, entre amigos, tardes de diversão e partidas de pingue-pongue. Sem que percebessem, ali começava a ser escrita uma história que nenhum dos dois imaginava viver.",
  "Foi em meio a encontros despretensiosos que Matheus e Nicolle se conheceram. O que começou como uma simples amizade ganhou novos capítulos, até que, no tempo certo, o carinho se transformou em amor.",
  "E como toda boa história, essa também teve seus momentos de espera, descobertas e aprendizados. Ao longo de seis anos, os dois cresceram, amadureceram e construíram, dia após dia, um amor que escolheu permanecer.",
  "Talvez, naquele primeiro encontro, eles ainda não soubessem, mas Deus já conhecia cada capítulo dessa história.",
];

const FINAL = [
  "E agora, depois de tantas páginas escritas, chega o momento de iniciar um novo capítulo. Não o fim de um conto de fadas, mas o começo de uma vida inteira de amor, fé e sonhos compartilhados.",
];

// Fotos em public/fotos/ — a ordem aqui é a ordem em que aparecem
const FOTOS = [
  "/fotos/historia-1.jpg",
  "/fotos/historia-2.jpg",
  "/fotos/historia-3.jpg",
  "/fotos/historia-4.jpg",
  "/fotos/historia-5.jpg",
  "/fotos/historia-6.jpg",
];

const ROTACAO = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3", "-rotate-2", "rotate-1"];

export default function NossaHistoria() {
  return (
    <section id="historia" className="bg-creme px-6 py-20">
      <div className="mx-auto max-w-xl text-center">
        <h2 className="font-script text-5xl text-oliva-escuro sm:text-6xl">
          Nossa História
        </h2>
        <Divisor className="mt-4" />

        <p className="mt-8 font-script text-4xl text-dourado">Era uma vez…</p>

        <div className="mt-6 space-y-5 leading-relaxed text-texto">
          {INICIO.map((texto) => (
            <p key={texto}>{texto}</p>
          ))}
        </div>

        <blockquote className="my-10 border-y border-dourado/40 py-6">
          <p className="text-xl italic text-oliva-escuro">
            “Tudo tem o seu tempo determinado, e há tempo para todo propósito
            debaixo do céu.”
          </p>
          <cite className="mt-2 block text-sm uppercase not-italic tracking-[0.2em] text-dourado">
            Eclesiastes 3:1
          </cite>
        </blockquote>

        <div className="space-y-5 leading-relaxed text-texto">
          {FINAL.map((texto) => (
            <p key={texto}>{texto}</p>
          ))}
        </div>

        <p className="mt-8 font-script text-3xl text-oliva-escuro">
          E viverão, a partir daqui, o seu para sempre. 🤍
        </p>

        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
          {FOTOS.map((foto, i) => (
            <div
              key={foto}
              className={`bg-white p-2 pb-7 shadow-lg ${ROTACAO[i % ROTACAO.length]}`}
            >
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src={foto}
                  alt="Nicolle e Matheus"
                  fill
                  sizes="(max-width: 640px) 50vw, 200px"
                  className="object-cover"
                />
              </div>
            </div>
          ))}
        </div>

        <p className="mt-14 font-script text-3xl text-oliva-escuro">
          Obrigada por fazer parte da nossa história!
        </p>
        <Divisor className="mt-4" />
      </div>
    </section>
  );
}
