import Capa from "./componentes/casamento/Capa";
import ConfirmacaoPresenca from "./componentes/casamento/ConfirmacaoPresenca";
import Local from "./componentes/casamento/Local";
import Mural from "./componentes/casamento/Mural";
import NossaHistoria from "./componentes/casamento/NossaHistoria";
import Presentes from "./componentes/casamento/Presentes";
import Rodape from "./componentes/casamento/Rodape";

export default function Home() {
  return (
    <>
      <main>
        <Capa />
        <NossaHistoria />
        <Local />
        <Presentes />
        <ConfirmacaoPresenca />
        <Mural />
      </main>
      <Rodape />
    </>
  );
}
