import { obterAuth } from "./firebaseAdmin";

/*
 * Confere se quem chamou a rota é um dos administradores.
 * ADMIN_UID no .env.local pode ter um ou mais UIDs separados por vírgula:
 *   ADMIN_UID=uidDaJulia,uidDaNicolle
 */
export async function ehAdmin(request: Request) {
  const cabecalho = request.headers.get("authorization") ?? "";
  const token = cabecalho.startsWith("Bearer ") ? cabecalho.slice(7) : "";
  if (!token) return false;

  const permitidos = (process.env.ADMIN_UID ?? "")
    .split(",")
    .map((uid) => uid.trim())
    .filter(Boolean);

  try {
    const usuario = await obterAuth().verifyIdToken(token);
    return permitidos.includes(usuario.uid);
  } catch {
    return false;
  }
}
