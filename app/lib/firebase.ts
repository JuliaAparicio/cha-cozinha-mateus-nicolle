import { getApps, initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, signOut } from "firebase/auth";

/*
 * Firebase no NAVEGADOR — usado só para o login da área admin.
 * (Essas chaves são públicas por natureza; quem protege os dados é o servidor.)
 */
const firebaseConfig = {
  apiKey: "AIzaSyApSi86ADSE-W-6uuZPE7nWVEWSd52bT1g",
  authDomain: "cha-de-cozinha-nicolle-mateus.firebaseapp.com",
  projectId: "cha-de-cozinha-nicolle-mateus",
  storageBucket: "cha-de-cozinha-nicolle-mateus.firebasestorage.app",
  messagingSenderId: "324768005173",
  appId: "1:324768005173:web:e7ac369eaee5fbc89d057c",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);

export async function entrarComEmail(email: string, senha: string) {
  const resultado = await signInWithEmailAndPassword(auth, email, senha);
  return resultado.user;
}

export function sair() {
  return signOut(auth);
}
