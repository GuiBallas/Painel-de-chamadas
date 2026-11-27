// ============================================================
//  Painel de Chamadas — configuração técnica (Firebase)
//  O nome do local (clínica etc.) NÃO fica aqui: cada local
//  é criado pela tela "Criar meu local" e guardado no banco.
// ============================================================
export const APP_NOME = "Painel de Chamadas";

// MODO LIVRE (teste): true = sem login e sem código; todos os painéis abrem direto, num local de teste ("demo").
// Para voltar ao modo com senha, troque para false (e remova o bloco "locais/demo" das regras do Firestore).
export const ACESSO_LIVRE = true;

export const FIREBASE = {
  apiKey: "AIzaSyB4BerpGy7kakcnkOk2oEkaJj9d8rK_ukA",
  authDomain: "painel-599ed.firebaseapp.com",
  projectId: "painel-599ed",
  appId: "1:627081371681:web:38fd2654122a4d64b10360",
};
