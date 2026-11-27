// Camada de dados + login.
//  • Firebase (produção): Authentication (e-mail/senha) + Firestore.
//  • Modo teste local (sem projectId): tudo no navegador, só para experimentar.
import { FIREBASE } from "./config.js?v=20261127172309";

export const MODO = FIREBASE && FIREBASE.projectId ? "firebase" : "local";
let impl;
const iniciar = async () => (impl ||= MODO === "firebase" ? await firebaseImpl() : localImpl());

async function firebaseImpl() {
  const base = "https://www.gstatic.com/firebasejs/10.12.2";
  const { initializeApp } = await import(`${base}/firebase-app.js`);
  const A = await import(`${base}/firebase-auth.js`);
  const F = await import(`${base}/firebase-firestore.js`);
  const app = initializeApp(FIREBASE);
  const auth = A.getAuth(app);
  const db = F.getFirestore(app);
  const ref = (p) => F.doc(db, ...p.split("/"));
  const col = (p) => F.collection(db, ...p.split("/"));
  const consulta = (p, f) => (f ? F.query(col(p), F.where(...f)) : col(p));
  const lista = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }));
  return {
    onUser: (cb) => A.onAuthStateChanged(auth, (u) => cb(u ? { uid: u.uid, email: u.email } : null)),
    entrar: async (e, s) => (await A.signInWithEmailAndPassword(auth, e, s)).user.uid,
    sair: () => A.signOut(auth),
    criarConta: async (e, s) => (await A.createUserWithEmailAndPassword(auth, e, s)).user.uid,
    // cria a conta de um funcionário SEM deslogar o administrador
    criarContaEquipe: async (e, s) => {
      const a2 = initializeApp(FIREBASE, "equipe-" + Date.now());
      const au = A.getAuth(a2);
      const uid = (await A.createUserWithEmailAndPassword(au, e, s)).user.uid;
      await A.signOut(au);
      return uid;
    },
    recuperarSenha: (e) => A.sendPasswordResetEmail(auth, e),
    trocarSenha: (n) => A.updatePassword(auth.currentUser, n),
    ouvir: (p, cb, f, erro) => F.onSnapshot(consulta(p, f), (s) => cb(lista(s)), (e) => (erro ? erro(e) : console.error(e))),
    ouvirDoc: (p, cb, erro) => F.onSnapshot(ref(p), (s) => cb(s.exists() ? { id: s.id, ...s.data() } : null), (e) => (erro ? erro(e) : console.error(e))),
    listar: async (p, f) => lista(await F.getDocs(consulta(p, f))),
    obter: async (p) => { const s = await F.getDoc(ref(p)); return s.exists() ? { id: s.id, ...s.data() } : null; },
    criar: async (p, d) => (await F.addDoc(col(p), d)).id,
    definir: (p, d) => F.setDoc(ref(p), d),
    atualizar: (p, d) => F.updateDoc(ref(p), d),
    apagar: (p) => F.deleteDoc(ref(p)),
    lote: async (ops) => { const b = F.writeBatch(db); ops.forEach((o) => (o.merge ? b.set(ref(o.path), o.data, { merge: true }) : b.set(ref(o.path), o.data))); await b.commit(); },
  };
}

function localImpl() {
  const KEY = "painel-local-db", UK = "painel-local-users", SK = "painel-local-sessao";
  const bc = "BroadcastChannel" in window ? new BroadcastChannel(KEY) : null;
  const subs = [], authSubs = [];
  const J = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
  const erro = (code) => Object.assign(new Error(code), { code });
  const filhos = (db, p) => Object.entries(db).filter(([k]) => k.startsWith(p + "/") && !k.slice(p.length + 1).includes("/")).map(([k, v]) => ({ id: k.slice(p.length + 1), ...v }));
  const passa = (d, f) => !f || (f[1] === "==" ? d[f[0]] === f[2] : f[1] === "<" ? d[f[0]] < f[2] : d[f[0]] >= f[2]);
  const dados = (p, f) => filhos(J(KEY), p).filter((d) => passa(d, f));
  const um = (p) => { const d = J(KEY)[p]; return d ? { id: p.split("/").pop(), ...d } : null; };
  const emitir = () => subs.forEach((s) => s.cb(s.doc ? um(s.p) : dados(s.p, s.f)));
  const emitirAuth = () => { const u = J(SK).u || null; authSubs.forEach((cb) => cb(u)); };
  const gravar = (db) => { localStorage.setItem(KEY, JSON.stringify(db)); emitir(); bc && bc.postMessage(1); };
  bc && (bc.onmessage = emitir);
  window.addEventListener("storage", (e) => { if (e.key === KEY) emitir(); if (e.key === SK) emitirAuth(); });
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  return {
    onUser(cb) { authSubs.push(cb); setTimeout(() => cb(J(SK).u || null), 0); },
    async entrar(e, s) { const u = J(UK)[e.toLowerCase()]; if (!u || u.senha !== s) throw erro("auth/invalid-credential"); localStorage.setItem(SK, JSON.stringify({ u: { uid: u.uid, email: e } })); emitirAuth(); return u.uid; },
    async sair() { localStorage.removeItem(SK); emitirAuth(); },
    async criarConta(e, s) { const uid = await this.criarContaEquipe(e, s); await this.entrar(e, s); return uid; },
    async criarContaEquipe(e, s) { const us = J(UK); e = e.toLowerCase(); if (us[e]) throw erro("auth/email-already-in-use"); if (s.length < 6) throw erro("auth/weak-password"); const uid = "u" + id(); us[e] = { uid, senha: s }; localStorage.setItem(UK, JSON.stringify(us)); return uid; },
    async recuperarSenha() {},
    async trocarSenha(n) { const us = J(UK), e = (J(SK).u || {}).email; if (!us[e.toLowerCase()]) throw erro("auth/requires-recent-login"); if (n.length < 6) throw erro("auth/weak-password"); us[e.toLowerCase()].senha = n; localStorage.setItem(UK, JSON.stringify(us)); },
    ouvir(p, cb, f) { const s = { p, f, cb }; subs.push(s); setTimeout(() => cb(dados(p, f)), 0); return () => subs.splice(subs.indexOf(s), 1); },
    ouvirDoc(p, cb) { const s = { p, doc: true, cb }; subs.push(s); setTimeout(() => cb(um(p)), 0); return () => subs.splice(subs.indexOf(s), 1); },
    async listar(p, f) { return dados(p, f); },
    async obter(p) { const d = J(KEY)[p]; return d ? { id: p.split("/").pop(), ...d } : null; },
    async criar(p, d) { const db = J(KEY), i = id(); db[p + "/" + i] = d; gravar(db); return i; },
    async definir(p, d) { const db = J(KEY); db[p] = d; gravar(db); },
    async atualizar(p, d) { const db = J(KEY); if (db[p]) { db[p] = { ...db[p], ...d }; gravar(db); } },
    async apagar(p) { const db = J(KEY); delete db[p]; gravar(db); },
    async lote(ops) { const db = J(KEY); if (ops.some((o) => /^(locais\/[^/]+|nomes\/[^/]+|sistema\/[^/]+)$/.test(o.path) && db[o.path])) throw erro("permission-denied"); ops.forEach((o) => (db[o.path] = o.merge ? { ...(db[o.path] || {}), ...o.data } : o.data)); gravar(db); },
  };
}

const U = (f) => async (...a) => (await iniciar())[f](...a);
export const onUser = U("onUser"), entrar = U("entrar"), sair = U("sair"), criarConta = U("criarConta"),
  criarContaEquipe = U("criarContaEquipe"), recuperarSenha = U("recuperarSenha"), trocarSenha = U("trocarSenha"), ouvir = U("ouvir"),
  listar = U("listar"), ouvirDoc = U("ouvirDoc"), obter = U("obter"), criar = U("criar"), definir = U("definir"),
  atualizar = U("atualizar"), apagar = U("apagar"), lote = U("lote");

export const inicioDoDia = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
