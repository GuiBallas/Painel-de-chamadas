# Painel de Chamadas

Sistema genérico para chamar pessoas por uma TV e avisar profissionais no celular.

## 🧪 Modo livre (teste)
`ACESSO_LIVRE = true` em `docs/config.js` (padrão atual): **sem login e sem código**. A tela inicial abre direto TV, Recepção, Terapeuta e Administração, todos usando um local de teste (`demo`). Requer o bloco `locais/demo` nas regras do Firestore (já está em `firestore.rules`). Os dados do local de teste são abertos a quem tiver o link: use só para experimentar.
Para voltar ao modo **com senha**: troque para `false` em `docs/config.js` e apague o bloco `match /locais/demo` das regras. Todo o código de login, convites, trava e configuração única continua no projeto, só desligado.

## Como funciona (sistema fechado, uso exclusivo de um único local)
- **Início**: só duas entradas: **Painel da TV** e **Entrar**.
- **📺 Painel da TV**: digita só o código do local. Mostra e fala as chamadas.
- **🔑 Entrar** (recepção e terapeutas): **usuário + senha**. Administração: link "Sou o administrador" (e-mail + senha).
- **Configuração única** (`criar.html`, sem link na tela inicial): cria o local e o administrador. Ao terminar, o sistema **tranca**: ninguém consegue criar outro local. Para reabrir, apague o documento `sistema/fechado` no console do Firebase.
- **⚙️ Administração**: código do local, cor, configurar a TV, convidar pessoas (atalhos **Recepção 1** e **Recepção 2**), criar acesso com senha provisória, redefinir/remover acessos e baixar backup.
- Terapeutas usam o **celular** (convite por link, aviso que vibra, instalar como app) e, se quiserem, também o computador: o mesmo usuário e senha funcionam em qualquer aparelho.

## Configuração única (Firebase, plano gratuito Spark)
1. **Authentication → Vamos começar → Método de login → E-mail/senha → Ativar** (o login da equipe usa isso por baixo, sem e-mail de verdade).
2. **Firestore Database → Regras** → cole o conteúdo de `firestore.rules` → **Publicar**.
3. Chaves do app Web já estão em `docs/config.js`.

## Publicação (GitHub Pages)
**Settings → Pages → Deploy from a branch → `main` / `/docs`**.

## Primeiro uso
1. Abra o site → **Criar meu local** → nome do local, seu nome, e-mail e senha. Anote o **código**.
2. Na recepção: cadastre as **terapias**, depois as **terapeutas** (cada uma ligada a uma terapia).
3. **Administração → Equipe e acessos**: crie o acesso de cada pessoa (usuário + senha provisória) e passe o nome do local, o usuário e a senha.
3b. Ou use **Convidar pessoa** (recomendado): copie o link e envie; a pessoa define o próprio usuário e senha.
4. Na TV: abra o site → **Painel (TV)** → digite o código → **ATIVAR SOM** (uma vez).
5. Celular da terapeuta: entrar → **Ativar avisos**; para aviso com tela bloqueada, instale o app **ntfy** e assine o tópico mostrado na tela.

## Segurança e dados
- Dados ficam no Firestore (replicado pelo Google). Só a equipe logada de um local lê/escreve cadastros; um local nunca enxerga outro.
- A TV lê as chamadas **apenas por saber o código** do local (8 caracteres sorteados). Não é possível listar locais. Quem tiver o código vê os nomes chamados; não o divulgue.
- Remover um acesso bloqueia a pessoa imediatamente. Esqueceu a senha? O administrador redefine em Administração.
- **Se o administrador esquecer a senha**, use "Esqueci a senha" na tela de entrada do administrador (link por e-mail).
- Cada pessoa pode trocar a própria senha no cartão "Trocar minha senha".
- O backup (`Baixar cópia dos dados`) gera um arquivo JSON. Faça de vez em quando; backup automático do Firebase exige plano pago.
- Avisos no celular passam pelo servidor público ntfy.sh com o nome da criança; use só o primeiro nome. O tópico é secreto, único por local e terapeuta.
