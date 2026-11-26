// Camada de dados: Firebase (tempo real entre aparelhos) ou modo teste local.
import { FIREBASE } from "./config.js";

export const MODO = FIREBASE && FIREBASE.projectId ? "firebase" : "local";
let impl;

async function iniciar() {
  if (impl) return impl;
  impl = MODO === "firebase" ? await firebaseImpl() : localImpl();
  return impl;
}

async function firebaseImpl() {
  const V = "10.12.2";
  const base = `https://www.gstatic.com/firebasejs/${V}`;
  const { initializeApp } = await import(`${base}/firebase-app.js`);
  const fs = await import(`${base}/firebase-firestore.js`);
  const db = fs.getFirestore(initializeApp(FIREBASE));
  return {
    listen: (c, cb) => fs.onSnapshot(fs.collection(db, c),
      (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (e) => console.error("Firestore:", e)),
    add: async (c, d) => (await fs.addDoc(fs.collection(db, c), d)).id,
    patch: (c, id, d) => fs.updateDoc(fs.doc(db, c, id), d),
    remove: (c, id) => fs.deleteDoc(fs.doc(db, c, id)),
  };
}

function localImpl() {
  const KEY = "clinica-local-db";
  const bc = "BroadcastChannel" in window ? new BroadcastChannel(KEY) : null;
  const subs = [];
  const ler = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const emitir = () => { const db = ler(); subs.forEach((s) => s.cb(Object.entries(db[s.c] || {}).map(([id, d]) => ({ id, ...d })))); };
  const gravar = (db) => { localStorage.setItem(KEY, JSON.stringify(db)); emitir(); bc && bc.postMessage(1); };
  bc && (bc.onmessage = emitir);
  window.addEventListener("storage", (e) => e.key === KEY && emitir());
  return {
    listen(c, cb) { const s = { c, cb }; subs.push(s); setTimeout(emitir, 0); return () => subs.splice(subs.indexOf(s), 1); },
    async add(c, d) { const db = ler(); const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); (db[c] ||= {})[id] = d; gravar(db); return id; },
    async patch(c, id, d) { const db = ler(); if (db[c]?.[id]) { db[c][id] = { ...db[c][id], ...d }; gravar(db); } },
    async remove(c, id) { const db = ler(); if (db[c]) { delete db[c][id]; gravar(db); } },
  };
}

export const listen = async (c, cb) => (await iniciar()).listen(c, cb);
export const add = async (c, d) => (await iniciar()).add(c, d);
export const patch = async (c, id, d) => (await iniciar()).patch(c, id, d);
export const remove = async (c, id) => (await iniciar()).remove(c, id);

export const inicioDoDia = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
