// Ajudantes de sessão: exige login, descobre o local do usuário, monta o topo.
import { onUser, obter, sair, trocarSenha, definir } from "./store.js?v=20261127171701";
import { ACESSO_LIVRE } from "./config.js?v=20261127171701";
import { parseYT } from "./yt.js?v=20261127171701";
import { aplicarCor } from "./cor.js?v=20261127171701";

export const destino = (papel) => (papel === "terapeuta" ? "terapeuta.html" : papel === "admin" ? "admin.html" : "recepcao.html");
export const hhmm = (ts) => new Date(ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
// ordem da agenda: horário marcado primeiro (se houver), depois ordem de chegada
export const porHorario = (a, b) => (a.horario || "99:99").localeCompare(b.horario || "99:99") || (a.chegouEm || 0) - (b.chegouEm || 0);
// texto de apoio de uma criança: horário marcado · chegou · iniciou · terminou
export const infoCrianca = (c) => [
  c.horario ? "horário " + c.horario : "",
  "chegou " + hhmm(c.chegouEm),
  c.inicioTs ? "iniciou " + hhmm(c.inicioTs) : "",
  c.fimTs ? "terminou " + hhmm(c.fimTs) : "",
].filter(Boolean).join(" · ");
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O/1/I para não confundir
export function gerarCodigo(n = 8) {
  const b = new Uint32Array(n); crypto.getRandomValues(b);
  return Array.from(b, (x) => ALFABETO[x % ALFABETO.length]).join("");
}
// "Nome do local" / "usuário" -> texto simples (a-z, 0-9, hífen)
export const slug = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Identidade do local = e-mail do administrador (codificado de forma reversível, sem pontos).
export const chaveEmail = (email) => (email || "").trim().toLowerCase().replace(/[^a-z0-9]/g, (c) => "_" + c.charCodeAt(0).toString(16));
// Funcionários não têm e-mail: o login vira um e-mail interno (nunca recebe mensagens).
// Sistema fechado: existe um único local, então o "local" do login da equipe é fixo.
export const SLUG_UNICO = "principal";
export const chaveAcesso = (usuario, slugLocal) => `${slug(usuario)}.${slugLocal}`;
export const emailEquipe = (chave, v) => `${chave}.v${v}@painel-chamadas.invalid`;
export const limparCodigo = (c) => (c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
export const formatarCodigo = (c) => c.replace(/(.{4})(?=.)/g, "$1-");

export function msgErro(e) {
  const c = (e && e.code) || "";
  if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return ACESSO_LIVRE ? "E-mail ou senha incorretos." : "Usuário/e-mail ou senha incorretos.";
  if (/email-already-in-use/.test(c)) return "Este e-mail já tem cadastro.";
  if (/weak-password/.test(c)) return "Senha fraca: use pelo menos 6 caracteres.";
  if (/invalid-email/.test(c)) return "E-mail inválido.";
  if (/too-many-requests/.test(c)) return "Muitas tentativas. Aguarde um pouco e tente de novo.";
  if (/permission-denied/.test(c)) return "Sem permissão para fazer isso.";
  if (/requires-recent-login/.test(c)) return "Por segurança, saia, entre de novo e repita.";
  if (/network/.test(c)) return "Sem internet. Tente de novo.";
  return (e && e.message) || "Algo deu errado.";
}

const primeiroUsuario = () => new Promise((res) => { let ok = false; onUser((u) => { if (!ok) { ok = true; res(u); } }); });
const parar = () => new Promise(() => {});

// Versão do site (vem do carimbo ?v= nos imports; ajuda a saber se o navegador pegou a versão nova)
export const VERSAO = new URL(import.meta.url).searchParams.get("v") || "dev";

// Se algo falhar sem querer, mostra um aviso na tela (em vez de a página ficar "morta" em silêncio).
function mostrarFalha(e) {
  const msg = (e && (e.message || e.code)) || String(e);
  let b = document.getElementById("falha");
  if (!b) { b = document.createElement("div"); b.id = "falha"; b.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:99;background:#8a1c1c;color:#fff;padding:12px 16px;font:14px system-ui"; document.body.append(b); }
  const perm = /permission|permiss/i.test(msg);
  b.textContent = perm && !ACESSO_LIVRE
    ? "Seu acesso foi alterado ou removido pela administração. Saia e entre de novo."
    : "Algo deu errado (versão " + VERSAO + "): " + msg + (perm ? " — confira se as regras do Firestore foram publicadas (arquivo firestore.rules)." : "");
}
addEventListener("unhandledrejection", (ev) => mostrarFalha(ev.reason));
addEventListener("error", (ev) => mostrarFalha(ev.error || ev.message));

export const LIVRE = ACESSO_LIVRE;
// Modo livre: cria (se preciso) o local de teste "demo", sem login.
export async function garantirLocalLivre() {
  let l = await obter("locais/demo");
  if (!l) { try { await definir("locais/demo", { nome: "Teste", slug: SLUG_UNICO, donoUid: "livre", criadoEm: Date.now() }); } catch {} }
  if (!(await obter("locais/demo/privado/config"))) { try { await definir("locais/demo/privado/config", { ntfy: gerarCodigo(14).toLowerCase() }); } catch {} }
  l = await obter("locais/demo");
  return l || { id: "demo", nome: "Teste" };
}

export async function exigir(papeis) {
  if (ACESSO_LIVRE) {
    const local = await garantirLocalLivre();
    aplicarCor(local.cor);
    let terapeutaId = ""; try { terapeutaId = localStorage.getItem("livreTerapeuta") || ""; } catch {}
    return { uid: "livre", email: "modo livre", loc: "demo", papel: papeis.includes("admin") ? "admin" : papeis[0], nome: "Teste", terapeutaId, local };
  }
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
  aplicarCor(local && local.cor);
  return { ...perfil, uid: u.uid, email: u.email, local: local || { nome: "(local removido)" } };
}

export function topo(perfil, titulo) {
  const h = document.getElementById("topo");
  h.innerHTML = '<div><h1></h1><small></small></div>' + (ACESSO_LIVRE ? '<a class="voltar toque" href="index.html">← início</a>' : '<button class="ghost" id="sair">Sair</button>');
  h.querySelector("h1").textContent = titulo;
  h.querySelector("small").textContent = `${perfil.local.nome} · ${perfil.nome || perfil.email}`;
  const sairBtn = h.querySelector("#sair");
  if (sairBtn) sairBtn.onclick = async () => { await sair(); location.replace("index.html"); };
}

// Cartão "Trocar minha senha" (todas as telas logadas)
export function cartaoSenha(onde) {
  if (ACESSO_LIVRE) return;
  const d = document.createElement("div");
  d.className = "card";
  d.innerHTML = '<h2>Trocar minha senha</h2><div class="row"><input type="password" placeholder="Nova senha (mín. 6)" autocomplete="new-password"><button>Trocar</button></div><div class="m"></div>';
  const m = d.querySelector(".m"), i = d.querySelector("input");
  d.querySelector("button").onclick = async () => {
    if ((i.value || "").length < 6) { m.innerHTML = '<div class="erro">A nova senha precisa ter pelo menos 6 caracteres.</div>'; return; }
    try { await trocarSenha(i.value); i.value = ""; m.innerHTML = '<div class="ok-msg">Senha alterada.</div>'; }
    catch (e) { m.innerHTML = '<div class="erro"></div>'; m.firstChild.textContent = msgErro(e); }
  };
  onde.append(d);
}

// Campo com o link e o botão "Copiar" colado ao lado.
export function grupoCopiar(texto) {
  const g = document.createElement("div"); g.className = "copia";
  const i = document.createElement("input"); i.readOnly = true; i.value = texto;
  const b = document.createElement("button"); b.textContent = "Copiar";
  b.onclick = async () => {
    try { await navigator.clipboard.writeText(texto); }
    catch { i.select(); document.execCommand("copy"); }
    b.textContent = "Copiado ✓"; setTimeout(() => (b.textContent = "Copiar"), 1800);
  };
  i.onfocus = () => i.select();
  g.append(i, b); return g;
}

// Cartão "Vídeo na TV": quem estiver na recepção/administração escolhe o que toca quando ninguém está sendo chamado.
export async function cartaoVideo(onde, B) {
  const d = document.createElement("div"); d.className = "card";
  d.innerHTML = `<h2>Vídeo na TV (YouTube)</h2>
    <p style="margin:0 0 8px;color:var(--mut)">Toca na TV enquanto ninguém está sendo chamado. Some durante a chamada e volta depois. Cole o link de um vídeo ou de uma lista de reprodução. (Alguns vídeos não permitem ser exibidos em outro site; se não aparecer, escolha outro.)</p>
    <input class="u" placeholder="Link do YouTube">
    <div class="m"></div>
    <div class="row" style="margin-top:8px"><button class="ap">Colocar na TV</button><button class="ghost pa">Parar vídeo</button></div>`;
  const u = d.querySelector(".u"), m = d.querySelector(".m");
  const msg = (t, ok) => { m.innerHTML = `<div class="${ok ? "ok-msg" : "erro"}"></div>`; m.firstChild.textContent = t; };
  try { const v = await obter(`${B}/painel/video`); if (v) { u.value = v.url || ""; if (v.ligado && v.url) msg("Vídeo ligado.", true); } } catch {}
  d.querySelector(".ap").onclick = async () => {
    if (!parseYT(u.value)) return msg("Não reconheci esse link do YouTube.");
    try { await definir(`${B}/painel/video`, { url: u.value.trim(), ligado: true }); msg("Pronto: o vídeo aparece na TV em poucos segundos, sempre que ninguém estiver sendo chamado.", true); } catch (e) { msg(msgErro(e)); }
  };
  d.querySelector(".pa").onclick = async () => {
    try { await definir(`${B}/painel/video`, { url: u.value.trim(), ligado: false }); msg("Vídeo parado.", true); } catch (e) { msg(msgErro(e)); }
  };
  onde.append(d);
}

// Texto seguro para HTML (inclusive dentro de atributos)
export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
// Preenche um <select> com opções criadas pelo DOM (nunca vira HTML)
export function preencherSelect(sel, itens, vazio) {
  const atual = sel.value; sel.textContent = "";
  if (vazio !== undefined) sel.append(new Option(vazio, ""));
  itens.forEach(([valor, texto]) => sel.append(new Option(texto, valor)));
  if ([...sel.options].some((o) => o.value === atual)) sel.value = atual;
}
// Etiqueta de status segura (só aceita os status conhecidos)
const ROTULOS = { aguardando: "Aguardando", chamando: "Chamando na TV", atendimento: "Em atendimento", finalizado: "Finalizado" };
export function etiqueta(status, rotulos) {
  const s = document.createElement("span"); const ok = Object.prototype.hasOwnProperty.call(ROTULOS, status);
  s.className = "tag" + (ok ? " " + status : ""); s.textContent = ok ? (rotulos || ROTULOS)[status] || ROTULOS[status] : "—"; return s;
}
// Aviso rápido no rodapé (não some quando a lista é redesenhada)
export function avisoRapido(texto) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#145a35;color:#fff;padding:12px 18px;border-radius:12px;font-weight:600;z-index:98;box-shadow:0 4px 14px #0004;max-width:90vw;text-align:center"; document.body.append(t); }
  t.textContent = texto; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => (t.hidden = true), 2200);
}
// Enter num campo aciona uma ação (sem bloquear a digitação)
export function aoEnter(campo, acao) { campo.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); acao(); } }); }
