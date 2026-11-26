# Painel de Chamadas

Sistema genérico (clínica, escola, consultório…) para chamar pessoas por uma TV e avisar profissionais no celular.

## Como funciona
- **Local**: cada clínica/espaço é um "local", com nome e um **código** (ex.: `QAP6-NNMP`). Os dados de um local ficam separados dos outros.
- **📺 Painel (TV)**: digita só o código do local. Mostra e fala as chamadas.
- **🧾 Recepção**: login (e-mail + senha). Cadastra terapias, terapeutas e crianças; registra chegada, avisa a terapeuta, chama na TV.
- **🩺 Terapeuta**: login (e-mail + senha). Vê só as próprias crianças e recebe aviso (vibra) no celular.
- **Administrador**: quem cria o local. Cria os acessos da equipe (recepção e terapeutas) e baixa um backup dos dados.

## Configuração única (Firebase, plano gratuito Spark)
1. **Authentication → Vamos começar → Método de login → E-mail/senha → Ativar**.
2. **Firestore Database → Regras** → cole o conteúdo de `firestore.rules` → **Publicar**.
3. Chaves do app Web já estão em `docs/config.js`.

## Publicação (GitHub Pages)
**Settings → Pages → Deploy from a branch → `main` / `/docs`**.

## Primeiro uso
1. Abra o site → **Criar meu local** → nome do local, seu nome, e-mail e senha. Anote o **código**.
2. Na recepção: cadastre as **terapias**, depois as **terapeutas** (cada uma ligada a uma terapia).
3. Em **Equipe e acessos**: crie o login de cada terapeuta/recepcionista (e-mail + senha provisória).
4. Na TV: abra o site → **Painel (TV)** → digite o código → **ATIVAR SOM** (uma vez).
5. Celular da terapeuta: entrar → **Ativar avisos**; para aviso com tela bloqueada, instale o app **ntfy** e assine o tópico mostrado na tela.

## Segurança e dados
- Dados ficam no Firestore (replicado pelo Google). Só a equipe logada de um local lê/escreve cadastros; um local nunca enxerga outro.
- A TV lê as chamadas **apenas por saber o código** do local (8 caracteres sorteados). Não é possível listar locais. Quem tiver o código vê os nomes chamados; não o divulgue.
- Remover um acesso na tela de Equipe bloqueia a pessoa imediatamente (a conta de e-mail continua existindo, sem acesso a nada).
- O backup (`Baixar cópia dos dados`) gera um arquivo JSON. Faça de vez em quando; backup automático do Firebase exige plano pago.
- Avisos no celular passam pelo servidor público ntfy.sh com o nome da criança; use só o primeiro nome. O tópico é secreto, único por local e terapeuta.
