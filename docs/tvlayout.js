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
  imagem: "Imagem / logo",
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
  imagem: { w: 20, h: 20, tam: 4 },
  video: { w: 44, h: 50, tam: 4 },
};
export const PADRAO = {
  fundo: "#0b2239",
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
export const copiar = (o) => JSON.parse(JSON.stringify(o));
export const novoId = () => "i" + Math.random().toString(36).slice(2, 8);

// imagens enviadas (id -> data URL), carregadas do banco pela TV e pelo editor
export const IMG = new Map();
export async function carregarImagens(layout, carregar) {
  const ids = new Set([layout.fundoImg, ...layout.itens.filter((i) => i.tipo === "imagem").map((i) => i.img)].filter(Boolean));
  for (const id of ids) {
    if (IMG.has(id)) continue;
    try { const d = await carregar(id); if (d && d.dados) IMG.set(id, d.dados); } catch {}
  }
}
export const imagensUsadas = (layout) => new Set([layout.fundoImg, ...layout.itens.filter((i) => i.tipo === "imagem").map((i) => i.img)].filter(Boolean));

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
}
export function preencher(e, it, d) {
  let t = "";
  switch (it.tipo) {
    case "texto": t = it.texto || ""; break;
    case "nome": t = d.nome || it.vazio || ""; break;
    case "mensagem": t = d.mensagem || ""; break;
    case "relogio": t = d.hora || ""; break;
    case "local": t = d.local || ""; break;
    case "imagem": {
      const src = IMG.get(it.img);
      let im = e.firstChild;
      if (!im || im.tagName !== "IMG") { e.textContent = ""; im = document.createElement("img"); im.style.cssText = "width:100%;height:100%;pointer-events:none;display:block"; e.append(im); }
      im.style.objectFit = it.ajuste || "contain";
      if (src && im.getAttribute("src") !== src) im.src = src;
      if (!src) im.removeAttribute("src");
      return;
    }
    case "video":
      if (d.editor) t = "▶  Vídeo do YouTube";
      else return; // na TV o player do YouTube fica aqui dentro
      break;
    case "ultimas": t = d.ultimas && d.ultimas.length ? "Últimas: " + d.ultimas.join("  ·  ") : ""; break;
  }
  e.textContent = t;
}
export function criarElemento(it) { const e = document.createElement("div"); e.className = "tvi"; e.dataset.id = it.id; aplicar(e, it); return e; }

// Ajusta o quadro 16:9 ao espaço disponível e define a unidade de fonte (1% da altura).
export function ajustar(board, largMax, altMax) {
  const w = Math.min(largMax, altMax * 16 / 9), h = w * 9 / 16;
  board.style.width = w + "px"; board.style.height = h + "px";
  board.style.setProperty("--u", h / 100 + "px");
}
export function desenharTudo(board, layout, d) {
  board.style.background = layout.fundo || "#0b2239";
  const fi = layout.fundoImg && IMG.get(layout.fundoImg);
  board.style.backgroundImage = "none";
  if (fi) { board.style.backgroundImage = `url("${fi}")`; board.style.backgroundSize = "cover"; board.style.backgroundPosition = "center"; }
  board.innerHTML = "";
  layout.itens.forEach((it) => { const e = criarElemento(it); preencher(e, it, d); board.append(e); });
}
export function atualizarDados(board, layout, d) {
  layout.itens.forEach((it) => { const e = board.querySelector(`[data-id="${it.id}"]`); if (e) preencher(e, it, d); });
}
