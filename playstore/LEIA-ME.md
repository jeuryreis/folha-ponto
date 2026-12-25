# Marcação de Ponto · app Android (Play Store)

Esta pasta embrulha o app de ponto (o `index.html` da raiz do repositório) num aplicativo Android, com o [Capacitor](https://capacitorjs.com). O app é o mesmo do site: uma mudança no `index.html` vale para os dois.

- Pacote: `io.github.jeuryreis.ponto`
- As marcações ficam só no celular, como no iPhone. Para levar os dados do iPhone para o Android: no iPhone, **Ajustes → Salvar backup**; no Android, **Ajustes → Restaurar backup**.
- PDF e backup abrem a tela de compartilhar do Android (WhatsApp, Drive, e-mail).

## Gerar o app

Pelo GitHub (sem instalar nada): aba **Actions → App Android → Run workflow**. Ao terminar, baixe o arquivo `ponto-android-N` no fim da página:

- `app-debug.apk`: instala direto no celular, para testar.
- `app-release.aab`: o arquivo que vai para a Play Store (só sai assinado com a chave nos segredos, abaixo).

O número da versão (`versionCode`) é o número do build no Actions, então cada envio para a loja fica maior que o anterior, como a Play Store exige.

No computador (precisa de Node 24, Java 21 e o Android SDK):

```
cd playstore
npm ci
npm run sync
cd android && ./gradlew bundleRelease
```

## A chave de assinatura

A Play Store só aceita o app assinado. A chave (`.keystore`) e as senhas **nunca** vão para o repositório. Elas ficam:

- nos segredos do repositório no GitHub (Settings → Secrets and variables → Actions):
  `PONTO_KEYSTORE_BASE64` (o arquivo em base64), `PONTO_KEYSTORE_PASSWORD`, `PONTO_KEY_ALIAS`, `PONTO_KEY_PASSWORD`;
- ou, no computador, em `playstore/android/keystore.properties`:

```
storeFile=/caminho/ponto-upload.keystore
storePassword=...
keyAlias=ponto
keyPassword=...
```

Guarde uma cópia da chave e das senhas em lugar seguro (Drive, gerenciador de senhas). Com a **Assinatura de apps do Google Play** ligada (o padrão), essa chave é só a "chave de upload": se ela se perder, dá para pedir uma nova ao suporte do Google Play.

## Publicar na Play Store

1. Crie a conta de desenvolvedor em play.google.com/console (taxa única de US$ 25).
2. **Criar app** → nome "Marcação de Ponto", idioma Português (Brasil), App, Gratuito.
3. Envie o `app-release.aab` em **Teste → Teste fechado** (contas pessoais novas precisam de 12 testadores por 14 dias antes de publicar para todos) ou direto em **Produção** se a conta permitir.
4. Preencha a página da loja com os textos abaixo e as imagens da pasta `loja/`.
5. **Política de privacidade**: `https://jeuryreis.github.io/folha-ponto/privacidade.html`
6. **Segurança dos dados**: o app não coleta nem compartilha dados (tudo fica no aparelho, sem internet, sem conta).
7. **Classificação do conteúdo**: questionário → categoria Utilitário, responda "não" a tudo → Livre.
8. **Público-alvo**: 18 anos ou mais. **Anúncios**: não tem.

## Textos da página da loja

**Nome do app** (até 30): Marcação de Ponto

**Descrição curta** (até 80):
Marque hora extra com um toque, veja o valor do mês e gere a folha em PDF.

**Descrição completa:**

Marcação de Ponto é o app para quem faz hora extra e precisa entregar a folha de ponto no fim do mês.

• Iniciar e encerrar hora extra com um toque, com o relógio na tela.
• Calendário do mês com as horas de cada dia, folgas e feriados nacionais.
• Valor bruto das horas extras calculado como no holerite: 50%, sábado, 100% em folga e feriado, adicional noturno com hora reduzida e reflexo no DSR.
• Folga trabalhada: avisa a semana que ficou sem folga e soma no valor.
• Compensação de horas e justificativa de cada dia (viagem, folga e outras).
• Folha de ponto do mês em PDF, pronta para assinar, para mandar pelo WhatsApp ou e-mail.
• Funciona sem internet, a bordo ou longe do sinal.
• Sem cadastro e sem anúncios. As marcações ficam só no seu celular; faça backup quando quiser.

**Categoria:** Produtividade (ou Ferramentas)

## Imagens (pasta `loja/`)

- Ícone 512×512: `../icon-512.png`
- Recurso gráfico 1024×500: `loja/destaque-1024x500.png`
- Capturas de tela do celular (1080×1920): `loja/tela-1-inicio.png` a `loja/tela-4-editar.png` (feitas com dados de exemplo)
