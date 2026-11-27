// "Aplicativo" instalável pelo navegador (Android e iPhone), sem loja de aplicativos.
let adiado = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); adiado = e; });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

export function cartaoInstalar(onde) {
  const d = document.createElement("div");
  d.className = "card";
  d.innerHTML = `<h2>Instalar no celular</h2>
    <p style="margin:0 0 10px;color:var(--mut)">Coloque um ícone na tela inicial e abra como aplicativo, sem precisar de loja de aplicativos.</p>
    <div class="item"><div><b>🤖 Android</b><small class="dicaA">Use o Chrome.</small></div><button class="bA">Instalar</button></div>
    <div class="item"><div><b>🍎 iPhone (iOS)</b><small>1) Abra este site no <b>Safari</b>. 2) Toque em <b>Compartilhar</b> (quadrado com seta). 3) Toque em <b>Adicionar à Tela de Início</b>.</small></div></div>`;
  d.querySelector(".bA").onclick = async () => {
    if (adiado) { adiado.prompt(); await adiado.userChoice; adiado = null; }
    else d.querySelector(".dicaA").textContent = "No Chrome, toque no menu ⋮ e em “Instalar aplicativo” (ou “Adicionar à tela inicial”).";
  };
  onde.append(d);
}
