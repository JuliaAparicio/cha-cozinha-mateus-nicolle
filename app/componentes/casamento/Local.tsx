import Divisor from "./Divisor";

const NOME_LOCAL = "Recanto Elefante";
const ENDERECO =
  "Av. Dr. Sergio Machado Brauner Antiga, Estr. da Lagoa, 2250 - Terra Preta, Mairiporã - SP, 07600-000";

const busca = encodeURIComponent(`${NOME_LOCAL}, ${ENDERECO}`);
const LINK_GOOGLE_MAPS = `https://www.google.com/maps/search/?api=1&query=${busca}`;
const LINK_WAZE = `https://waze.com/ul?q=${busca}&navigate=yes`;

// 19/06/2027 das 16h às 23h (horário de Brasília = UTC-3)
const LINK_AGENDA =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent("Casamento Nicolle & Matheus")}` +
  "&dates=20270619T190000Z/20270620T020000Z" +
  `&location=${busca}`;

export default function Local() {
  return (
    <section id="local" className="bg-creme px-6 py-20">
      <div className="mx-auto max-w-xl text-center">
        <h2 className="font-script text-5xl text-oliva-escuro sm:text-6xl">
          O Grande Dia
        </h2>
        <Divisor className="mt-4" />

        <p className="mt-8 text-sm uppercase tracking-[0.25em] text-dourado">
          Sábado
        </p>
        <p className="mt-1 text-3xl text-oliva-escuro">19 de junho de 2027</p>
        <p className="mt-1 text-xl text-texto">às 16h</p>

        <div className="mt-8 rounded-2xl border border-bege bg-white/70 p-5 shadow-sm">
          <p className="text-2xl font-semibold text-oliva-escuro">{NOME_LOCAL}</p>
          <p className="mt-2 text-texto/80">{ENDERECO}</p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <a
              href={LINK_GOOGLE_MAPS}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-oliva-escuro py-2.5 text-white transition hover:bg-oliva"
            >
              Google Maps
            </a>
            <a
              href={LINK_WAZE}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-oliva-escuro py-2.5 text-white transition hover:bg-oliva"
            >
              Waze
            </a>
          </div>

          <a
            href={LINK_AGENDA}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block rounded-full border border-oliva-escuro py-2.5 text-oliva-escuro transition hover:bg-oliva-escuro hover:text-white"
          >
            Salvar na agenda
          </a>
        </div>
      </div>
    </section>
  );
}