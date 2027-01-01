# Marcação de Ponto

App de celular para marcar hora extra e gerar a folha de ponto do mês em PDF.

- Abra o endereço do GitHub Pages no Safari do iPhone e use **Compartilhar → Adicionar à Tela de Início**.
- As marcações ficam guardadas só no aparelho. Faça backup pela aba **Ajustes**.
- **Valor a receber:** o app mostra quanto as horas extras rendem já sem INSS e Imposto de Renda. A conta segue os demonstrativos da empresa: horas em decimal com 2 casas; noturna = horas × 60/52,5 × hora × (1,50 ou 2,00 + 0,35); RSR = extras de dia útil × (folgas fixas + feriados) ÷ dias úteis, sem RSR nas de folga e feriado. As tabelas de INSS e IR ficam em `TABELAS`, no `index.html`, e precisam ser atualizadas todo ano.
- **Demonstrativo:** envie o PDF, print ou foto do demonstrativo de pagamento e o app compara as horas extras com as marcações. A leitura é feita no aparelho (pasta `leitor/`), nada é enviado. O **Resumo do ano** junta os meses.
- Funciona sem internet depois da primeira abertura.

# Limpeza de Casco (pasta `casco/`)

App de celular para quem faz limpeza de casco por mergulho: agenda do dia, calendário, cadastro de embarcações e orçamento em PDF (R$ 15,00 por pé).

- Endereço: o mesmo do GitHub Pages, terminando em `/casco/`. Adicione à Tela de Início como o app de ponto.
- **Concluir limpeza** grava o dia em verde e marca a próxima em azul, 15 dias depois.
- **Preços:** o mergulho avulso é R$ 15,00 por pé. O plano mensal (2 mergulhos) usa o valor fechado que você colocar para cada tamanho na aba Preços. Se o barco tiver um plano fixo combinado (no cadastro dele), vale o valor do barco.
- Lembretes: o sino mostra os avisos do dia. Para ser avisado sem abrir o app, use "Pôr todas as limpezas no calendário do celular" (aviso 2 dias antes e às 07:00 do dia).
- Dados da empresa, logo, chave PIX e preço por pé ficam no botão de ajustes, no topo da Agenda. Faça backup por lá.
- **Não foi limpo:** guarda o dia e o motivo e já remarca, se tiver data.
- **Orçamentos gerados:** cada PDF fica guardado no fim da aba Orçamento e pode ser aberto de novo.
- **Cobrança:** escolha o barco, o serviço feito e se o cliente quer nota fiscal. O app monta a mensagem com o PIX ou a conta bancária para o WhatsApp, ou um PDF, e guarda o que falta receber. A nota fiscal em si é emitida fora do app. A equipe não vê esta aba.
- **Duas pessoas (opcional):** com o Firebase ligado em `casco/config.js`, o proprietário e a equipe veem os mesmos dados. O passo a passo está em `casco/CONFIGURAR-NUVEM.md` e as permissões em `casco/firestore.rules`. Com `config.js` em `null`, o app funciona só no aparelho.
- `casco/firebase.js` é o SDK do Firebase 13.5.1 empacotado com esbuild a partir de `casco/firebase-src.js`.

# Livre para Gastar (pasta `financas/`)

App de celular para saber quanto ainda dá para gastar no mês: receitas recebidas, menos contas fixas, poupança e gastos.

- Endereço: o mesmo do GitHub Pages, terminando em `/financas/`. Adicione à Tela de Início como os outros.
- **Conta paga com uma receita:** na conta fixa, escolha "Quando cair uma receita" (ex.: o aluguel da casa). Ela fica esperando e só desconta do saldo quando a receita for marcada como recebida.
- Ao pagar ou receber, dá para corrigir o valor e o dia daquele mês.
- No crédito, cada parcela conta no mês em que a fatura vence. Não anote o pagamento da fatura.
- Os dados ficam só no aparelho. Faça backup pelo botão de ajustes, no topo.
