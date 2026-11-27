// Ajudantes do YouTube (player embutido na TV)
export function parseYT(u) {
  u = (u || "").trim(); if (!u) return null;
  try {
    const x = new URL(/^https?:\/\//i.test(u) ? u : "https://" + u);
    const h = x.hostname.replace(/^(www|m|music)\./, "");
    const list = x.searchParams.get("list");
    let id = null;
    if (h === "youtu.be") id = x.pathname.slice(1).split("/")[0];
    else if (h === "youtube.com") {
      if (x.pathname === "/watch") id = x.searchParams.get("v");
      else { const m = x.pathname.match(/^\/(embed|shorts|live|v)\/([\w-]{11})/); if (m) id = m[2]; }
    } else return null;
    if (id && /^[\w-]{11}$/.test(id)) return list ? { id, list } : { id };
    return list ? { list } : null;
  } catch { return null; }
}
let apiPromise;
export function carregarYT() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  return (apiPromise ||= new Promise((ok, falha) => {
    const antes = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { antes && antes(); ok(); };
    const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = falha; document.head.append(s);
  }));
}
export function opcoesPlayer(cfg, eventos) {
  const pv = { autoplay: 1, controls: 0, rel: 0, playsinline: 1, modestbranding: 1, loop: 1, fs: 0, disablekb: 1 };
  const o = { width: "100%", height: "100%", playerVars: pv, events: eventos };
  if (cfg.id) o.videoId = cfg.id;
  if (cfg.list) { pv.listType = "playlist"; pv.list = cfg.list; } else pv.playlist = cfg.id; // loop de vídeo único precisa de "playlist"
  return o;
}
