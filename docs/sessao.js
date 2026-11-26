// Ajudantes de sessão: exige login, descobre o local do usuário, monta o topo.
import { onUser, obter, sair } from "./store.js";

export const destino = (papel) => (papel === "terapeuta" ? "terapeuta.html" : "recepcao.html");
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O/1/I para não confundir
export function gerarCodigo(n = 8) {
  const b = new Uint32Array(n); crypto.getRandomValues(b);
  return Array.from(b, (x) => ALFABETO[x % ALFABETO.length]).join("");
}
export const limparCodigo = (c) => (c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
export const formatarCodigo = (c) => c.replace(/(.{4})(?=.)/g, "$1-");

export function msgErro(e) {
  const c = (e && e.code) || "";
  if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return "E-mail ou senha incorretos.";
  if (/email-already-in-use/.test(c)) return "Este e-mail já tem cadastro.";
  if (/weak-password/.test(c)) return "Senha fraca: use pelo menos 6 caracteres.";
  if (/invalid-email/.test(c)) return "E-mail inválido.";
  if (/too-many-requests/.test(c)) return "Muitas tentativas. Aguarde um pouco e tente de novo.";
  if (/permission-denied/.test(c)) return "Sem permissão para fazer isso.";
  if (/network/.test(c)) return "Sem internet. Tente de novo.";
  return (e && e.message) || "Algo deu errado.";
}

const primeiroUsuario = () => new Promise((res) => { let ok = false; onUser((u) => { if (!ok) { ok = true; res(u); } }); });
const parar = () => new Promise(() => {});

export async function exigir(papeis) {
  const u = await primeiroUsuario();
  if (!u) { location.replace("entrar.html"); return parar(); }
  const perfil = await obter("usuarios/" + u.uid);
  if (!perfil) {
    document.body.innerHTML = '<main><div class="card"><h2>Acesso sem local</h2><p>Esta conta não está ligada a nenhum local. Peça ao administrador do local para cadastrar o seu acesso.</p><button id="s">Sair</button></div></main>';
    document.getElementById("s").onclick = async () => { await sair(); location.replace("index.html"); };
    return parar();
  }
  if (!papeis.includes(perfil.papel)) { location.replace(destino(perfil.papel)); return parar(); }
  const local = await obter("locais/" + perfil.loc);
  return { ...perfil, uid: u.uid, email: u.email, local: local || { nome: "(local removido)" } };
}

export function topo(perfil, titulo) {
  const h = document.getElementById("topo");
  h.innerHTML = '<div><h1></h1><small></small></div><button class="ghost" id="sair">Sair</button>';
  h.querySelector("h1").textContent = titulo;
  h.querySelector("small").textContent = `${perfil.local.nome} · ${perfil.nome || perfil.email}`;
  h.querySelector("#sair").onclick = async () => { await sair(); location.replace("index.html"); };
}
