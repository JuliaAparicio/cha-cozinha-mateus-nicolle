import Capa from "./componentes/casamento/Capa";
import ConfirmacaoPresenca from "./componentes/casamento/ConfirmacaoPresenca";
import NossaHistoria from "./componentes/casamento/NossaHistoria";

const secoes = [
  { id: "presentes", titulo: "Lista de Presentes" },
  { id: "mural", titulo: "Mural de Recados" },
];

export default function Home() {
  return (
    <main>
      <Capa />
      <NossaHistoria />
      <ConfirmacaoPresenca />

      {secoes.map((secao) => (
        <section
          key={secao.id}
          id={secao.id}
          className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-16 text-center"
        >
          <h2 className="font-script text-5xl text-oliva-escuro">
            {secao.titulo}
          </h2>
          <p className="mt-4 text-texto/70">Em breve 💚</p>
        </section>
      ))}
    </main>
  );
}