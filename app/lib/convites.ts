export const COLECAO_CONVITES = "casamento_convites";

export type StatusMembro = "pendente" | "confirmado" | "ausente";

export type Membro = {
  id: string;
  nome: string;
  status: StatusMembro;
};

export type Convite = {
  id: string;
  membros: Membro[];
};

// Mesma regra do script de importação: sem acento, minúsculo, só letras
export function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function palavras(texto: string) {
  return normalizar(texto)
    .split(" ")
    .filter((p) => p.length >= 2);
}
