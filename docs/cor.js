// Cor do local: pinta botões, títulos e destaques do site, ajustando o contraste das letras.
const HEX = /^#[0-9a-f]{6}$/i;
export const hexOk = (c) => HEX.test(c || "");
const canais = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const lum = (h) => { const [r, g, b] = canais(h).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const mistura = (h, alvo, p) => "#" + canais(h).map((v) => Math.round(v * (1 - p) + alvo * p).toString(16).padStart(2, "0")).join("");
export const escurecer = (h, p = 0.72) => mistura(h, 0, p); // fundo escuro da TV na cor do local
export const PADRAO_COR = "#1f7ae0";

export function aplicarCor(h) {
  const s = document.documentElement.style;
  if (!hexOk(h)) { ["--pri", "--pri-tx", "--pri-link-l", "--pri-link-d"].forEach((v) => s.removeProperty(v)); try { localStorage.removeItem("painelCor"); } catch {} return; }
  s.setProperty("--pri", h);
  s.setProperty("--pri-tx", lum(h) > 0.45 ? "#10202f" : "#ffffff");               // letra sobre botão
  s.setProperty("--pri-link-l", lum(h) > 0.3 ? mistura(h, 0, 0.45) : h);          // texto colorido em tema claro
  s.setProperty("--pri-link-d", lum(h) < 0.25 ? mistura(h, 255, 0.5) : h);        // texto colorido em tema escuro
  try { localStorage.setItem("painelCor", h); } catch {}
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = h;
}
export function corSalva() { try { const c = localStorage.getItem("painelCor"); if (c) aplicarCor(c); } catch {} }
corSalva();
