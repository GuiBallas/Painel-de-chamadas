// Layout da TV: um quadro 16:9 com elementos posicionados em % (x, y, largura, altura).
// O mesmo código desenha o editor (administração) e a TV, então o que se vê no editor é o que aparece na TV.
export const TIPOS = {
  nome: "Nome de quem é chamado",
  mensagem: "Mensagem (Dirija-se…)",
  texto: "Texto livre",
  caixa: "Caixa colorida",
  relogio: "Relógio",
  local: "Nome do local",
  ultimas: "Últimas chamadas",
  video: "Vídeo do YouTube",
};
export const NOVO = {
  nome: { vazio: "Aguardando chamadas…", w: 90, h: 28, tam: 14, negrito: true },
  mensagem: { w: 80, h: 12, tam: 6, cor: "#ffd666" },
  texto: { texto: "Texto", w: 40, h: 10, tam: 5 },
  caixa: { w: 30, h: 20, tam: 4, cor: "#1b3a5c" },
  relogio: { w: 20, h: 8, tam: 4, alinha: "right" },
  local: { w: 40, h: 8, tam: 4, alinha: "left" },
  ultimas: { w: 90, h: 12, tam: 3.4, alinha: "left", cor: "#cbd5e1" },
  video: { w: 44, h: 50, tam: 4 },
};
export const PADRAO = {
  fundo: "", // vazio = segue a cor do local (fundo escuro na cor escolhida na Administração)
  tempo: 20, // segundos que a chamada fica na tela antes de voltar ao vídeo/descanso
  itens: [
    { id: "i1", tipo: "local", x: 3, y: 3, w: 50, h: 8, tam: 4, cor: "#ffffff", alinha: "left" },
    { id: "i2", tipo: "relogio", x: 75, y: 3, w: 22, h: 8, tam: 4, cor: "#ffffff", alinha: "right" },
    { id: "i3", tipo: "texto", texto: "Chamando", x: 10, y: 20, w: 80, h: 10, tam: 5, cor: "#ffffff", alinha: "center" },
    { id: "i4", tipo: "nome", vazio: "Aguardando chamadas…", x: 5, y: 31, w: 90, h: 28, tam: 14, cor: "#ffffff", alinha: "center", negrito: true },
    { id: "i5", tipo: "mensagem", x: 10, y: 62, w: 80, h: 12, tam: 6, cor: "#ffd666", alinha: "center" },
    { id: "i6", tipo: "ultimas", x: 3, y: 86, w: 94, h: 10, tam: 3.4, cor: "#cbd5e1", alinha: "left" },
  ],
};
// Layout inicial do local: fundo escuro na cor escolhida pela administração (se houver)
import { escurecer, hexOk } from "./cor.js?v=20261127172309";
export const padraoDoLocal = () => JSON.parse(JSON.stringify(PADRAO));
// Cor de fundo "automática": tom escuro da cor do local, ou o azul-escuro padrão
export const fundoAuto = (local) => (local && hexOk(local.cor) ? escurecer(local.cor) : "#0b2239");
export const copiar = (o) => JSON.parse(JSON.stringify(o));
export const novoId = () => "i" + Math.random().toString(36).slice(2, 8);

const JUST = { left: "flex-start", center: "center", right: "flex-end" };
export function aplicar(e, it) {
  const s = e.style;
  s.left = it.x + "%"; s.top = it.y + "%"; s.width = it.w + "%"; s.height = it.h + "%";
  s.fontSize = `calc(var(--u, 1px) * ${it.tam})`;
  s.color = it.cor || "#ffffff";
  s.justifyContent = JUST[it.alinha || "center"];
  s.textAlign = it.alinha || "center";
  s.fontWeight = it.negrito ? "800" : "500";
  if (it.tipo === "caixa") { s.background = it.cor || "#1b3a5c"; s.borderRadius = "calc(var(--u, 1px) * 1.5)"; }
  else if (it.tipo === "video") { s.background = "#000"; s.borderRadius = "calc(var(--u, 1px) * 1)"; }
  else s.background = "transparent";
  encaixar(e, it);
}
// Faz o texto caber no quadro: se passar da caixa, a letra diminui até caber.
export function encaixar(e, it) {
  if (it.tipo === "caixa" || !e.isConnected || (it.tipo === "video" && !e.textContent)) return;
  let f = 1;
  e.style.overflowWrap = "normal";
  e.style.fontSize = `calc(var(--u, 1px) * ${it.tam})`;
  for (let i = 0; i < 40 && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1); i++) {
    f *= 0.85; e.style.fontSize = `calc(var(--u, 1px) * ${it.tam * f})`;
  }
  if (e.scrollWidth > e.clientWidth + 1) e.style.overflowWrap = "anywhere";
}
export function preencher(e, it, d) {
  let t = "";
  switch (it.tipo) {
    case "texto": t = it.texto || ""; break;
    case "nome": t = d.nome || it.vazio || ""; break;
    case "mensagem": t = d.mensagem || ""; break;
    case "relogio": t = d.hora || ""; break;
    case "local": t = d.local || ""; break;
    case "video":
      if (d.editor) t = "▶  Vídeo do YouTube";
      else return; // na TV o player do YouTube fica aqui dentro
      break;
    case "ultimas": t = d.ultimas && d.ultimas.length ? "Últimas: " + d.ultimas.join("  ·  ") : ""; break;
  }
  if (e.textContent !== t) { e.textContent = t; encaixar(e, it); }
}
export function criarElemento(it) { const e = document.createElement("div"); e.className = "tvi"; e.dataset.id = it.id; aplicar(e, it); return e; }

// Ajusta o quadro 16:9 ao espaço disponível e define a unidade de fonte (1% da altura).
export function ajustar(board, largMax, altMax, layout) {
  const w = Math.min(largMax, altMax * 16 / 9), h = w * 9 / 16;
  board.style.width = w + "px"; board.style.height = h + "px";
  board.style.setProperty("--u", h / 100 + "px");
  if (layout) layout.itens.forEach((it) => { const e = board.querySelector(`[data-id="${CSS.escape(it.id)}"]`); if (e) encaixar(e, it); });
}
export function desenharTudo(board, layout, d, fundo) {
  board.style.background = layout.fundo || fundo || "#0b2239";
  board.innerHTML = "";
  layout.itens.forEach((it) => { if (!TIPOS[it.tipo]) return; const e = criarElemento(it); board.append(e); preencher(e, it, d); encaixar(e, it); });
}
export function atualizarDados(board, layout, d) {
  layout.itens.forEach((it) => { const e = board.querySelector(`[data-id="${CSS.escape(it.id)}"]`); if (e) preencher(e, it, d); });
}
