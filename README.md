# Shopping List QA Portfolio

Projeto de portfólio focado em **Qualidade de Software**, construído a partir de uma aplicação web pequena (uma lista de compras em JavaScript puro) e de uma suíte automatizada com **Playwright**.

A ideia aqui não foi apenas “escrever testes”. Foi montar um projeto que mostra, de ponta a ponta, como um QA pensa: análise de risco, desenho de cenários, automação, documentação, execução em múltiplos navegadores, relatórios, integração contínua e registro de defeitos encontrados.

A aplicação testada está em `app/` e foi copiada do projeto original [`shopping-list`](https://github.com/gusvsconcelos/shopping-list.git) apenas como referência. O projeto de testes é independente e pode ser cloneado e executado sozinho.

---

## O que este projeto demonstra

| Área | O que foi feito |
|---|---|
| Testes funcionais (E2E) | Fluxos de adicionar, excluir, calcular total, persistir e reordenar itens |
| Testes de smoke | Validação rápida dos elementos e fluxos essenciais |
| Testes de borda / caracterização | Cenários de entradas vazias, negativas e comportamentos indesejados conhecidos |
| Persistência | Uso de `localStorage` com seed controlado e reload |
| Drag-and-drop | Simulação determinística de eventos HTML5 com DataTransfer |
| Acessibilidade | Verificação com axe-core + checagens manuais automatizadas |
| Responsividade | Execução em viewport desktop e mobile |
| Testes visuais | Snapshots de estados estáveis no Chromium |
| Cross-browser | Chromium, Firefox, WebKit e Chromium mobile |
| Relatórios | Playwright HTML report, screenshot, vídeo e trace em falhas |
| CI | GitHub Actions rodando a suíte e enviando o relatório como artifact |
| Documentação de QA | Plano de testes, matriz de cenários, bug reports e guia de estudo |

---

## Resultado da execução local

Na máquina onde o projeto foi desenvolvido, a suíte completa rodou com sucesso nos navegadores com dependências disponíveis:

```text
71 passed
4 skipped
```

Os 4 testes pulados são os testes visuais nos projetos que não são `chromium` desktop. Isso é intencional: para evitar snapshots instáveis, as baselines visuais foram fixadas apenas para o projeto `chromium`.

O navegador **WebKit** está configurado no `playwright.config.ts` e é executado no GitHub Actions, onde as dependências do sistema são instaladas com `npx playwright install --with-deps`. Em uma máquina local sem essas dependências, basta rodar apenas os projetos desejados, por exemplo:

```bash
npx playwright test --project=chromium --project=firefox --project=mobile-chrome
```

---

## Como executar

### Pré-requisitos

- Node.js 20+
- npm
- Python 3 (usado apenas para servir os arquivos estáticos da aplicação)

### Instalação

```bash
npm install
npx playwright install
```

Se você estiver no Linux e quiser instalar também as dependências de sistema dos navegadores:

```bash
sudo npx playwright install --with-deps
```

### Rodando os testes

```bash
# Todos os testes em todos os projetos configurados
npm test

# Apenas smoke
npm run test:smoke

# Apenas testes funcionais E2E
npm run test:e2e

# Apenas acessibilidade
npm run test:a11y

# Apenas regressão visual
npm run test:visual

# Modo interativo (Debug / UI Mode)
npm run test:ui

# Executar com navegador visível
npm run test:headed
```

### Relatório

Depois de rodar os testes:

```bash
npm run test:report
```

O relatório HTML inclui:

- resultado por teste;
- tempo de execução;
- erro e stack trace;
- screenshot automático em falha;
- vídeo em falha;
- trace quando `trace: 'on-first-retry'` é acionado.

---

## Estrutura do projeto

```text
shopping-list-qa-portfolio/
├── app/                              # Cópia da aplicação shopping-list testada
│   ├── index.html
│   ├── script.js
│   ├── style.css
│   ├── favicon.png
│   └── README.original.md
├── docs/
│   ├── plano-de-testes.md            # Estratégia, escopo, riscos e critérios
│   ├── matriz-de-testes.md           # Matriz de cenários e cobertura
│   ├── bug-reports/                  # Defeitos encontrados durante a análise
│   └── GUIA-DE-ESTUDO.md             # Guia detalhado para estudar o projeto
├── tests/
│   ├── smoke/
│   │   └── smoke.spec.ts
│   ├── e2e/
│   │   ├── add-item.spec.ts
│   │   ├── delete-and-total.spec.ts
│   │   ├── persistence.spec.ts
│   │   ├── reorder.spec.ts
│   │   └── responsive.spec.ts
│   ├── accessibility/
│   │   └── a11y.spec.ts
│   ├── visual/
│   │   ├── visual.spec.ts
│   │   └── visual.spec.ts-snapshots/
│   ├── fixtures/
│   │   └── test-data.ts
│   └── pages/
│       └── shopping-list.page.ts
├── .github/workflows/
│   └── playwright.yml
├── playwright.config.ts
├── package.json
├── tsconfig.json
├── .gitignore
└── README.md
```

---

## Estratégia de testes em resumo

A aplicação é pequena, mas possui comportamentos que são ótimos para demonstrar pensamento de QA:

- estado persistido em `localStorage`;
- cálculo e formatação de moeda;
- manipulação do DOM;
- exclusão de elementos;
- reordenação por drag-and-drop;
- ausência de validação de entrada.

### Riscos priorizados

1. **Persistência incorreta** — se o estado salvo não voltar após reload, o usuário perde dados.
2. **Cálculo inconsistente do total** — afeta diretamente a confiabilidade da aplicação.
3. **Falha na exclusão** — pode deixar itens “fantasmas” entre DOM e storage.
4. **Ausência de validação** — permite nomes vazios, preços zerados e valores negativos.
5. **Drag-and-drop instável** — pode alterar ordem sem persistir.
6. **Acessibilidade** — ids duplicados e ausência de feedback visual de foco.

### Tipos de teste aplicados

- **Smoke testing**: confere se a aplicação carrega e se o fluxo principal está vivo.
- **Teste funcional E2E**: valida o comportamento do ponto de vista do usuário.
- **Teste de caracterização**: documenta o comportamento atual mesmo quando ele é indesejado.
- **Teste de regressão visual**: detecta mudanças inesperadas de layout.
- **Teste de acessibilidade automatizado**: usa axe-core para encontrar violações conhecidas.
- **Teste multi-browser e mobile**: verifica consistência entre motores e viewports.
- **Teste de persistência**: cobre o ciclo DOM → storage → reload → DOM.

---

## Page Object usado no projeto

O arquivo `tests/pages/shopping-list.page.ts` concentra os seletores e ações da aplicação:

- `goto(...)`: controla o estado inicial do `localStorage`;
- `addItem(name, price)`: preenche e adiciona item;
- `cardByName(name)`: localiza um card pelo nome;
- `deleteItem(name)`: exclui um item;
- `expectEmptyState()`: valida o estado vazio;
- `expectTotal(value)`: valida o total formatado;
- `getStoredItems()`: lê o storage diretamente;
- `getCardNames()`: lê a ordem visual dos cards;
- `dragCard(source, target)`: dispara eventos HTML5 de drag-and-drop de forma determinística.

Esse padrão deixa os testes mais legíveis e reduz duplicação de seletores.

---

## Decisões interessantes tomadas

### Seed controlado do localStorage

Para testar persistência de verdade, nem sempre o estado inicial pode ser reaplicado em cada reload. Por isso o Page Object tem a opção `seedOnce: true`: ela aplica o seed apenas na primeira navegação e permite que o reload seguinte carregue o estado real salvo pela aplicação.

### Drag-and-drop determinístico

O método `dragTo()` do Playwright nem sempre dispara os eventos customizados (`dragstart`, `dragover`, `dragend`) exatamente como a implementação da aplicação espera. Para evitar testes flaky, o helper `dragCard()` dispara os eventos diretamente no DOM com um `DataTransfer`.

### Defeitos viraram documentação

Alguns testes verificam o comportamento **atual**, mesmo ele sendo problemático. Isso foi feito de propósito e está sinalizado no código e nos bug reports. Em QA, esse tipo de teste é chamado de **teste de caracterização**: ele congela o comportamento conhecido para que mudanças futuras sejam visíveis.

### Acessibilidade com contexto

Os testes com axe desabilitam a regra `color-contrast` porque a fonte importada do Google Fonts pode variar entre execuções. Mesmo assim, o projeto registra a observação de contraste em documentação, mostrando que automação não substitui análise manual.

---

## Defeitos encontrados

Os detalhes completos estão em `docs/bug-reports/`. Resumo:

1. **QA-001** — Ausência de validação permite item com nome vazio.
2. **QA-002** — Preço vazio é aceito como `R$ 0,00`.
3. **QA-003** — Preço negativo é aceito e reduz o total.
4. **QA-004** — Botões de exclusão usam o mesmo `id` (`delete-item`).
5. **QA-005** — `outline: none` remove o indicador visual de foco dos inputs e botões.
6. **QA-006** — Pressionar `Enter` nos campos não adiciona o item.

---

## CI

O workflow `.github/workflows/playwright.yml`:

1. faz checkout do repositório;
2. configura Node 20;
3. instala dependências com `npm ci`;
4. instala navegadores com `npx playwright install --with-deps`;
5. executa `npm test`;
6. envia `playwright-report/` como artifact mesmo se o job falhar.

Isso mostra que a suíte não é só local: ela pode funcionar como porta de qualidade em um pipeline.

---

## Para quem vai avaliar este projeto

Se você está olhando este repositório como recrutador ou avaliador, o ponto principal é: **a automação é apenas a camada visível**. Por trás dela existe uma estratégia documentada, decisões sobre estabilidade de testes, registro de defeitos e uma preocupação real com acessibilidade e CI.

Se você é QA e quer estudar o projeto, comece pelo `docs/GUIA-DE-ESTUDO.md`. Ele explica não só o código, mas os conceitos usados em cada parte.
