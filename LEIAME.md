# Painel de Chamadas

Sistema genérico para chamar pessoas por uma TV e avisar profissionais no celular.

## Como funciona
A página inicial tem 3 caminhos: **Entrar em uma sala** (TV, só o código), **Entrar no meu local** (recepção, terapeutas e administrador: o sistema abre a tela certa para cada papel) e **Criar meu local**.

- **Local**: cada espaço é um "local", com nome e um **código** (ex.: `QAP6-NNMP`). Os dados de um local ficam separados dos outros.
- **📺 Painel (TV)**: digita só o código do local. Mostra e fala as chamadas.
- **🧾 Recepção** e **🩺 Terapeuta**: entram com **nome do local + usuário + senha** (sem e-mail).
- **⚙️ Administração** (botão no topo da Recepção, só para o administrador): código do local, criar/remover acessos da equipe, **redefinir senha** de qualquer pessoa e baixar backup.
- **📺 Configurar a TV** (na Administração): um quadro 16:9 onde a dona arrasta, redimensiona e colore cada elemento (nome chamado, mensagem, caixas, textos, relógio, nome do local, últimas chamadas). A TV atualiza sozinha.
- **Convite** (Administração → Convidar pessoa): a dona informa nome e onde a pessoa trabalha e recebe um link (botão **Copiar**). A pessoa abre o link, confirma o nome e **escolhe o próprio usuário e senha** (a administração nunca sabe a senha). O link vale **7 dias** e só funciona **uma vez**. Dá para cancelar convites pendentes e "Redefinir por convite". A criação com senha provisória continua disponível como alternativa.
- **Instalar no celular**: depois de aceitar o convite (e na tela da terapeuta) há o cartão "Instalar no celular": Android (botão, pelo Chrome) e iPhone (Safari → Compartilhar → Adicionar à Tela de Início). É o próprio site instalado como aplicativo, sem loja.
- **Arte da TV**: elementos com **ímã** (grudam nas bordas e no centro dos outros, com linhas-guia; segure Alt para mover sem ímã), botões de alinhar, cores e tamanhos. Não há envio de imagens, para não consumir o espaço gratuito do banco.
- **Vídeo do YouTube na TV**: recepção ou administração colam um link (vídeo ou lista). Toca quando ninguém está sendo chamado; some durante a chamada (`Tempo da chamada` no editor, padrão 20 s) e volta depois. Alguns vídeos não permitem ser exibidos em outros sites.
- **Cor do local** (Administração → Cor do local): pinta botões, títulos e destaques do site para toda a equipe e vira o fundo padrão da TV. O contraste das letras se ajusta sozinho em cores claras.
- **Administrador**: quem cria o local. Entra com **e-mail + senha** (o e-mail serve para recuperar a senha por link).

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
