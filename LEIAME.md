# Painel da Clínica

Três telas, tudo gratuito:

| Tela | Endereço | Quem usa |
|---|---|---|
| 📺 TV | `/tv.html` | Smart TV da recepção (fala o nome) |
| 🧾 Recepção | `/recepcao.html` | Quem registra a chegada e chama |
| 🩺 Terapeuta | `/terapeuta.html` | Celular da terapeuta (vibra e avisa) |

## Como colocar no ar (≈15 min, sem custo)

### 1. Banco de dados em tempo real (Firebase, plano gratuito Spark)
1. Entre em <https://console.firebase.google.com> → **Adicionar projeto**.
2. **Build → Firestore Database → Criar banco** (modo produção, região `southamerica-east1`).
3. Aba **Regras** → cole o conteúdo de `firestore.rules` → **Publicar**.
4. **Configurações do projeto (engrenagem) → Seus apps → `</>` Web** → registre o app e copie o `firebaseConfig`.
5. Cole `apiKey`, `authDomain`, `projectId`, `appId` em `docs/config.js`.

### 2. Hospedagem (GitHub Pages, gratuito)
No GitHub: **Settings → Pages → Deploy from a branch → `main` / pasta `/docs`**.
O site fica em `https://guiballas.github.io/Painel-de-chamadas/`.

### 3. Avisos no celular da terapeuta (ntfy, gratuito)
1. Em `docs/config.js`, troque `NTFY_PREFIXO` por um texto aleatório longo (é o "segredo" dos avisos).
2. No celular da terapeuta: instale o app **ntfy**, assine o tópico exibido em `terapeuta.html` (aparece em "Avisos com a tela bloqueada").
3. Deixe vibração/prioridade alta ligadas para o tópico.

### 4. Na TV
Abra `…/tv.html` no navegador da TV, aperte **OK em "ATIVAR SOM"** (o navegador exige um clique para poder falar).
Se a TV não falar (alguns navegadores de Smart TV não têm voz), use um Chromecast/Fire TV Stick/mini-PC com Chrome na entrada HDMI; o site é o mesmo.

## Limitações da versão inicial
- Sem login: qualquer pessoa com o link pode abrir os painéis. Não guarde dados clínicos aqui. Próximo passo natural: login por PIN/e-mail.
- Os avisos ntfy passam pelo servidor público ntfy.sh com o nome da criança; use só o primeiro nome.
- Sem `firebaseConfig` o site roda em "modo teste" (só no mesmo navegador), útil para experimentar.
