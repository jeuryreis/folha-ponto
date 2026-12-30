# Ligar a nuvem do Limpeza de Casco

Faça na sua conta Google, em https://console.firebase.google.com. Os nomes dos botões podem mudar um pouco.

1. **Projeto:** toque em *Criar projeto*, dê um nome (ex.: `limpeza-casco`) e pode desligar o Google Analytics. Fique no plano gratuito (Spark).
2. **Login:** em *Authentication*, toque em *Começar*, escolha *E-mail/senha* e ative só a primeira opção.
3. **Contas:** em *Authentication > Usuários*, toque em *Adicionar usuário* duas vezes: uma para você e outra para a equipe. Use uma senha diferente para cada um.
4. **Fechar cadastros:** em *Authentication > Configurações > Ações do usuário*, desmarque a criação de contas pelo próprio usuário.
5. **Banco:** em *Firestore Database*, toque em *Criar banco de dados*, escolha a região `southamerica-east1` (São Paulo) e o *modo de produção*.
6. **Permissões:** em *Firestore Database > Regras*, apague tudo e cole o conteúdo de `firestore.rules`. Troque os dois textos `COLE_AQUI...` pelos UIDs que aparecem em *Authentication > Usuários* (o seu primeiro, o da equipe depois) e toque em *Publicar*.
7. **Dados de ligação:** em *Configurações do projeto > Seus apps*, toque no ícone `</>`, dê um nome e registre, sem marcar o Hosting. Copie `apiKey`, `authDomain`, `projectId` e `appId` para `config.js`.

Não coloque senhas neste repositório: ele é público.

Se a outra pessoa sair da equipe, apague a conta dela em *Authentication > Usuários* e tire o UID dela das regras.
