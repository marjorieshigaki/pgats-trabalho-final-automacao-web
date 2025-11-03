# pgats-automacao-web

Projeto de automação de testes (UI Web) com Cypress, cobrindo os casos de teste do site Automation Exercise.

## Requisitos
- Cypress ^13.13.0
- Apenas seletores CSS (sem XPath)
- Reporter mochawesome
- Execução local via `npm test`
- Execução automática via GitHub Actions (Chrome)

## Como executar localmente

1. Instale as dependências:

```bash
npm ci || npm install
```

2. Rode os testes em modo headless (gera relatório mochawesome):

```bash
npm test
```

3. (Opcional) Abra o Cypress em modo interativo:

```bash
npm run cy:open
```

## Estrutura

```
pgats-automacao-web/
  cypress/
    e2e/
      automation-exercise.cy.js
    fixtures/
      example.json
  cypress.config.js
  package.json
  .github/
    workflows/
      cypress.yml
  .gitignore
  README.md
```

## Relatórios
Os relatórios mochawesome são gerados em `cypress/reports`. O workflow publica os artefatos para consulta no pipeline.

## Observações
- Os testes usam somente seletores CSS (muitos por `data-qa`, ids e classes do site).
- Para o cadastro (TC01), é gerado um e-mail único por execução, evitando conflito com e-mails existentes.
- Alguns fluxos do site podem exibir modais/overlays; asserções e cliques foram escritos de forma tolerante para reduzir flakiness.
