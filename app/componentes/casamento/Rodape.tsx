// Deixe vazio ("") para esconder o ícone
const INSTAGRAM = "";
const EMAIL = "";

export default function Rodape() {
  return (
    <footer className="bg-oliva-escuro px-6 py-20 text-center text-creme">
      <div className="mx-auto max-w-md">
        <p className="font-script text-5xl text-white">Obrigada por estar aqui!</p>

        <p className="mt-6 leading-relaxed text-creme/90">
          Sua presença torna nosso casamento ainda mais especial.
        </p>
        <p className="mt-4 leading-relaxed text-creme/90">
          Contamos com vocês para celebrar esse momento tão importante das
          nossas vidas!
        </p>

        <div className="mx-auto mt-8 flex max-w-[220px] items-center gap-3 text-dourado">
          <span className="h-px flex-1 bg-dourado/60" />
          <span aria-hidden>♡</span>
          <span className="h-px flex-1 bg-dourado/60" />
        </div>

        <p className="mt-8 font-script text-5xl text-white">Nicolle &amp; Matheus</p>
        <p className="mt-2 tracking-[0.35em] text-creme/80">19 . 06 . 2027</p>

        {(INSTAGRAM || EMAIL) && (
          <div className="mt-8 flex justify-center gap-6 text-sm">
            {INSTAGRAM && (
              <a
                href={INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-dourado"
              >
                Instagram
              </a>
            )}
            {EMAIL && (
              <a href={`mailto:${EMAIL}`} className="underline underline-offset-4 hover:text-dourado">
                E-mail
              </a>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}
