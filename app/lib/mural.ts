export const COLECAO_MURAL = "casamento_mural";

/*
 * true  = a mensagem só aparece no mural depois que os noivos aprovarem no admin
 * false = a mensagem aparece no mural na hora
 */
export const APROVACAO_PREVIA = false;

export type Recado = {
  id: string;
  nome: string;
  mensagem: string;
};
