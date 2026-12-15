import { COLECAO_CONVITES, type Membro, palavras } from "./convites";
import { obterDb } from "./firebaseAdmin";

export type NomeLista = {
  conviteId: string;
  nome: string;
  palavras: string[];
};

/*
 * Guarda a lista de nomes na memória do servidor por alguns minutos,
 * para não ler o banco inteiro a cada letra digitada.
 */
const VALIDADE_MS = 5 * 60 * 1000;
let cache: { quando: number; nomes: NomeLista[] } | null = null;

export async function obterListaNomes() {
  if (cache && Date.now() - cache.quando < VALIDADE_MS) {
    return cache.nomes;
  }

  const resultado = await obterDb().collection(COLECAO_CONVITES).get();
  const nomes = resultado.docs.flatMap((doc) =>
    ((doc.data().membros ?? []) as Membro[]).map((membro) => ({
      conviteId: doc.id,
      nome: membro.nome,
      palavras: palavras(membro.nome),
    }))
  );

  cache = { quando: Date.now(), nomes };
  return nomes;
}

// Quantas letras são diferentes (troca, falta ou sobra) entre duas palavras
function distancia(a: string, b: string) {
  const linha = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let anterior = linha[0];
    linha[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const guardado = linha[j];
      linha[j] = Math.min(
        linha[j] + 1,
        linha[j - 1] + 1,
        anterior + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      anterior = guardado;
    }
  }
  return linha[b.length];
}

/*
 * A palavra digitada "combina" com uma palavra do nome quando:
 * - é o começo dela ("lili" → "lilian"), ou
 * - tem 5+ letras e difere em no máximo 1 letra do começo dela ("lilan" → "lilian").
 */
function combina(digitada: string, doNome: string): number | null {
  if (doNome.startsWith(digitada)) return 0;
  if (digitada.length < 5) return null;

  const comeco = doNome.slice(0, digitada.length);
  const comecoMaior = doNome.slice(0, digitada.length + 1);
  const comecoMenor = doNome.slice(0, digitada.length - 1);
  const menor = Math.min(
    distancia(digitada, comeco),
    distancia(digitada, comecoMaior),
    distancia(digitada, comecoMenor)
  );
  return menor <= 1 ? 1 : null;
}

export function sugerir(nomes: NomeLista[], termo: string, limite = 6) {
  const busca = palavras(termo);
  if (busca.length === 0) return [];

  const encontrados: { item: NomeLista; erros: number }[] = [];

  for (const item of nomes) {
    let erros = 0;
    const ok = busca.every((p) => {
      const melhores = item.palavras
        .map((w) => combina(p, w))
        .filter((r): r is number => r !== null);
      if (melhores.length === 0) return false;
      erros += Math.min(...melhores);
      return true;
    });
    if (ok) encontrados.push({ item, erros });
  }

  return encontrados
    .sort((a, b) => a.erros - b.erros || a.item.nome.localeCompare(b.item.nome, "pt-BR"))
    .slice(0, limite)
    .map(({ item }) => ({ conviteId: item.conviteId, nome: item.nome }));
}
