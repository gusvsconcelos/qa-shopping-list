# Guia de Estudo — Shopping List QA Portfolio

Este documento foi criado para você estudar o projeto e, no futuro, ser capaz de reconstruí-lo sem depender de “vibe coding”.

A ideia é ligar cada pedaço do código a um conceito de QA. Não é apenas um tutorial de Playwright: é um guia de raciocínio de testes.

---

## Sumário

1. [Como estudar este projeto](#1-como-estudar-este-projeto)
2. [Conceitos fundamentais de QA aplicados](#2-conceitos-fundamentais-de-qa-aplicados)
3. [Anatomia do projeto](#3-anatomia-do-projeto)
4. [Playwright: configuração e projetos](#4-playwright-configuração-e-projetos)
5. [Page Object Model](#5-page-object-model)
6. [Fixtures e dados de teste](#6-fixtures-e-dados-de-teste)
7. [Testes smoke](#7-testes-smoke)
8. [Testes funcionais E2E](#8-testes-funcionais-e2e)
9. [Persistência e localStorage](#9-persistência-e-localstorage)
10. [Drag-and-drop e testes determinísticos](#10-drag-and-drop-e-testes-determinísticos)
11. [Testes de caracterização](#11-testes-de-caracterização)
12. [Acessibilidade](#12-acessibilidade)
13. [Testes visuais](#13-testes-visuais)
14. [Relatórios, trace, screenshot e vídeo](#14-relatórios-trace-screenshot-e-vídeo)
15. [CI com GitHub Actions](#15-ci-com-github-actions)
16. [Bug reports](#16-bug-reports)
17. [Exercícios propostos](#17-exercícios-propostos)
18. [Como explicar este projeto em uma entrevista](#18-como-explicar-este-projeto-em-uma-entrevista)

---

## 1. Como estudar este projeto

Uma boa ordem de estudo:

1. Leia `README.md` para entender o objetivo geral.
2. Leia `docs/plano-de-testes.md` para entender a estratégia antes da automação.
3. Leia `docs/matriz-de-testes.md` para ver a rastreabilidade.
4. Abra `app/script.js` e entenda o comportamento da aplicação.
5. Estude `tests/pages/shopping-list.page.ts`.
6. Estude os testes em `tests/smoke/`.
7. Estude os testes em `tests/e2e/`.
8. Estude acessibilidade, visual e CI.
9. Leia os bug reports.
10. Refaça um teste do zero sem olhar o original.

Dica: não tente memorizar código. Entenda **por que** cada decisão existe.

---

## 2. Conceitos fundamentais de QA aplicados

### 2.1 QA vs testes

**QA (Quality Assurance)** é o trabalho de prevenir defeitos e aumentar a confiança no produto.  
**Teste** é a execução/verificação que gera evidência sobre a qualidade.

Neste projeto, QA aparece em:

- análise de risco;
- escolha do que testar;
- priorização;
- documentação;
- registro de defeitos;
- decisão de automatizar ou apenas documentar.

Teste aparece em:

- `expect(...)`;
- execução nos navegadores;
- relatórios;
- snapshots;
- resultados.

### 2.2 Teste funcional

Teste funcional verifica se uma funcionalidade faz o que o requisito diz.  
Exemplo: “ao adicionar Arroz a R$ 10,00, o total deve ser R$ 10,00”.

### 2.3 Smoke test

Smoke test é uma verificação rápida e ampla, usada para responder: “a build está minimamente saudável?”.

Exemplo aqui:

- a página abre;
- título está correto;
- inputs e botão existem;
- estado vazio aparece;
- adicionar item funciona.

### 2.4 Teste de regressão

Teste de regressão garante que algo que já funcionava continuou funcionando.  
Toda a suíte E2E funciona como regressão quando executada após mudanças.

### 2.5 Teste de caracterização

Às vezes o sistema tem um comportamento indesejado que ainda não será corrigido. O teste de caracterização registra o comportamento **atual**, não o ideal.

Exemplo:

```ts
expect(items[0].name).toBe('');
```

Esse assert é “estranho” de propósito: ele congela o defeito conhecido QA-001. Quando o bug for corrigido, o teste vai falhar e avisará que é preciso atualizar a expectativa.

### 2.6 Teste exploratório

Teste exploratório é investigação guiada por conhecimento, sem script rígido.  
Aqui ele aparece indiretamente na descoberta de bugs como `outline: none`, `Enter` não adicionar e ids duplicados.

### 2.7 Priorização de risco

Nem todo bug tem o mesmo peso. Uma falha de persistência é mais crítica que um nome longo visualmente estranho.

Priorização combina:

- **impacto**: quanto prejudica o usuário/negócio;
- **probabilidade**: quão fácil é acontecer;
- **visibilidade**: quão perceptível é.

---

## 3. Anatomia do projeto

### `app/`

Contém a aplicação testada. Mantemos uma cópia para o repositório ser autocontido.

Pontos importantes do `script.js`:

- `getItems()` lê inputs, formata preço e salva no storage;
- `createCard()` cria o card do último item;
- `getCards()` reconstrói cards a partir do storage;
- `createElement()` monta DOM de um card;
- `removeItem()` filtra o item e remove o card;
- `getTotal()` soma `numericPrice` e formata BRL;
- `saveItemOrder()` salva a ordem atual dos cards;
- `handleDrag()` implementa drag-and-drop;
- `DOMContentLoaded` inicializa a aplicação.

### `tests/`

Contém a automação dividida por tipo:

- `smoke/` — verificações rápidas;
- `e2e/` — fluxos principais e bordas;
- `accessibility/` — axe e validações manuais automatizadas;
- `visual/` — snapshots;
- `fixtures/` — dados reutilizáveis;
- `pages/` — Page Object.

### `docs/`

Contém o “cérebro” do projeto:

- plano de testes;
- matriz;
- bugs;
- guia de estudo.

---

## 4. Playwright: configuração e projetos

Abra `playwright.config.ts`.

### `testDir`

```ts
testDir: './tests',
```

Diz ao Playwright onde procurar arquivos `*.spec.ts`.

### `fullyParallel`

```ts
fullyParallel: true,
```

Permite que testes rodem em paralelo. Bom para velocidade, mas exige isolamento de estado.

### `retries`

```ts
retries: process.env.CI ? 2 : 0,
```

No CI, testes que falham são repetidos até duas vezes. Isso ajuda a distinguir falhas reais de instabilidade ambiental.

> Atenção: retries não devem esconder testes flaky. Se um teste falha e passa na retry, investigue.

### `workers`

```ts
workers: process.env.CI ? 2 : undefined,
```

No CI, limitamos a 2 workers para evitar consumo excessivo de recursos.

### `use.baseURL`

```ts
baseURL: 'http://localhost:4173',
```

Permite usar `page.goto('/')` em vez de URL completa.

### `locale`

```ts
locale: 'pt-BR',
```

Importante porque a aplicação formata moeda com `Intl` e `toLocaleString`.

### `webServer`

```ts
webServer: {
  command: 'python3 -m http.server 4173 --directory app',
  url: 'http://localhost:4173',
  reuseExistingServer: !process.env.CI,
  timeout: 120000,
}
```

O Playwright sobe o servidor automaticamente antes dos testes e o derruba depois.

- `reuseExistingServer: !CI`: localmente reaproveita um servidor já aberto; no CI sempre cria um novo.
- `timeout`: tempo máximo para o servidor ficar pronto.

### `projects`

```ts
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
]
```

Cada projeto é uma combinação de navegador + configuração de dispositivo. O mesmo teste roda em todos, sem duplicar código.

---

## 5. Page Object Model

Page Object Model (POM) é um padrão que separa:

- **como interagir com a página** (Page Object);
- **o que verificar** (teste).

Sem POM, um teste fica assim:

```ts
await page.locator('#item').fill('Arroz');
await page.locator('#price').fill('10');
await page.locator('#add').click();
await expect(page.locator('#total')).toHaveText('Total: R$ 10,00');
```

Com POM:

```ts
await app.addItem('Arroz', '10');
await app.expectTotal('R$\u00a010,00');
```

### Vantagens

- menos duplicação;
- testes mais legíveis;
- mudança de seletor em um só lugar;
- melhor manutenção.

### O que o Page Object deste projeto faz

`ShoppingListPage` expõe:

- locators (`nameInput`, `priceInput`, `cards`, `total`);
- ações (`goto`, `addItem`, `deleteItem`, `dragCard`);
- expectativas auxiliares (`expectEmptyState`, `expectTotal`);
- leituras de estado (`getStoredItems`, `getCardNames`).

### Locators usados

```ts
page.locator('#item')
page.locator('.card')
page.locator('.card').filter({ has: page.locator('.itemName', { hasText: name }) })
```

`filter({ has: ... })` é muito útil para encontrar um elemento pai pelo texto de um filho.

---

## 6. Fixtures e dados de teste

`tests/fixtures/test-data.ts` contém:

- constantes da aplicação (`APP`);
- tipo `StoredItem`;
- lista `sampleItems`;
- função `formatBRL`.

### Por que separar dados?

- Consistência: todos os testes usam os mesmos itens de referência.
- Manutenção: mudar um preço afeta um só arquivo.
- Legibilidade: `sampleItems` é mais claro que repetir objetos.

### Sobre o espaço de non-breaking (`\u00a0`)

`Intl.NumberFormat('pt-BR')` gera algo como:

```text
R$ 10,00
```

O espaço depois de `R$` é um **non-breaking space** (`U+00A0`), não um espaço comum. Por isso usamos `\u00a0` nas expectativas.

---

## 7. Testes smoke

Arquivo: `tests/smoke/smoke.spec.ts`

### Teste 1 — carregamento

Verifica:

- título;
- presença dos inputs;
- botão de adicionar;
- estado vazio;
- total zerado.

### Teste 2 — fluxo principal

Adiciona um item e confere:

- card aparece;
- preço formatado;
- total atualizado.

### Por que smoke é importante?

Porque se o smoke falha, não adianta investigar testes profundos: a aplicação já não está saudável.

---

## 8. Testes funcionais E2E

Arquivos em `tests/e2e/`.

### Adicionar item

Cenários:

- preço formatado em BRL;
- múltiplos itens e soma correta;
- inputs não limpos após adicionar;
- nome vazio aceito;
- preço vazio vira zero;
- preço negativo aceito.

### Excluir e total

Cenários:

- remoção recalcula total;
- remoção do último item volta placeholder;
- exclusões em sequência mantêm consistência.

### O que é verificado além da UI?

Em vários testes, lemos o `localStorage`:

```ts
const items = await app.getStoredItems();
expect(items.map((i) => i.name)).toEqual(['Arroz', 'Leite']);
```

Isso garante que a UI e o estado persistido estejam sincronizados.

---

## 9. Persistência e localStorage

A aplicação usa:

```js
localStorage.setItem('items', JSON.stringify(items));
JSON.parse(localStorage.getItem('items'));
```

### Desafio em testes

Se o estado inicial for reaplicado antes de cada navegação, um `page.reload()` não testa persistência real: ele apenas reaplica o seed.

### Solução: `seedOnce`

No Page Object:

```ts
if (seedOnce) {
  await this.page.addInitScript((seed) => {
    const flag = '__qa_skip_seed';
    if (sessionStorage.getItem(flag)) {
      sessionStorage.removeItem(flag);
      return;
    }
    localStorage.clear();
    if (seed) localStorage.setItem('items', JSON.stringify(seed));
    sessionStorage.setItem(flag, '1');
  }, items ?? null);
}
```

Lógica:

1. Na primeira navegação, configura o seed.
2. Marca uma flag no `sessionStorage`.
3. Em navegações seguintes (reload), não reaplica o seed.
4. Assim, o reload lê o estado realmente salvo pela aplicação.

### Diferença entre localStorage e sessionStorage

- `localStorage`: persiste entre abas e sessões até ser limpo.
- `sessionStorage`: vive apenas na sessão da aba.

Usamos `sessionStorage` só como flag de controle do teste.

---

## 10. Drag-and-drop e testes determinísticos

A aplicação implementa drag-and-drop com eventos HTML5:

- `dragstart`;
- `dragover`;
- `dragend`.

O `dragTo()` nativo do Playwright tenta simular arrastar com o mouse, mas implementações customizadas podem reagir de forma imprevisível.

Por isso criamos:

```ts
await app.dragCard('Leite', 'Arroz');
```

O helper:

1. encontra o card origem e destino;
2. cria um `DataTransfer`;
3. dispara `dragstart` na origem;
4. dispara `dragover` no destino;
5. dispara `dragend` na origem.

Isso torna o teste determinístico e independente de detalhes de animação do navegador.

### Lição de QA

Teste automatizado precisa ser estável. Às vezes, simular o evento diretamente é mais confiável do que simular o gesto do usuário — desde que isso ainda represente o comportamento que você quer verificar.

---

## 11. Testes de caracterização

Arquivo: `add-item.spec.ts`, bloco “Validação e defeitos conhecidos”.

Exemplo:

```ts
test('permite preço negativo (defeito conhecido)', async ({ page }) => {
  // ...
  expect(items[0].numericPrice).toBe(-500);
});
```

Esse teste **passa**, mas documenta um bug.

### Quando usar

- sistema legado;
- bug que temporariamente não será corrigido;
- mudança de comportamento precisa ser detectada;
- você quer criar uma “rede de segurança” antes de refatorar.

### Como evoluir

Quando o bug for corrigido:

1. o teste vai falhar;
2. você atualiza o nome e as expectativas;
3. o teste passa a verificar o comportamento correto;
4. o bug report é marcado como corrigido.

---

## 12. Acessibilidade

Arquivo: `tests/accessibility/a11y.spec.ts`.

### axe-core

```ts
const results = await new AxeBuilder({ page }).analyze();
```

`@axe-core/playwright` injecta o axe na página e retorna violações.

Filtramos:

```ts
const impactful = results.violations.filter((v) =>
  ['critical', 'serious'].includes(v.impact || ''),
);
```

Assim, o teste falha apenas para violações de maior impacto. Violações `minor`/`moderate` são registradas em documentação.

### `disableRules(['color-contrast'])`

Contraste depende de fonte externa e renderização. Em um projeto real, você deve validar contraste manualmente e/ou com configuração controlada.

### Verificações manuais automatizadas

- `aria-label` nos inputs;
- foco nos botões;
- contagem de ids duplicados.

### Lição

Acessibilidade automatizada pega parte dos problemas. Navegação por teclado, leitura por leitor de tela e contraste com fontes reais exigem revisão humana.

---

## 13. Testes visuais

Arquivo: `tests/visual/visual.spec.ts`.

```ts
await expect(page.locator('main')).toHaveScreenshot('estado-vazio.png');
```

### Como funciona

1. Playwright renderiza o elemento.
2. Compara com a imagem baseline.
3. Se diferente, falha e gera uma imagem “actual”.

### Baselines

Estão em:

```text
tests/visual/visual.spec.ts-snapshots/
```

Foram geradas com:

```bash
npx playwright test --update-snapshots
```

### Por que só Chromium desktop?

Viewport e engine mudam a renderização. Manter uma baseline por combinação aumenta manutenção e ruído. Aqui foi escolhido um escopo menor e estável.

### Quando usar snapshot?

- estados visuais estáveis;
- componentes com pouco dinamismo;
- detectar mudanças acidentais de layout.

Evite snapshots de:

- datas/horas;
- animações;
- dados aleatórios;
- fontes externas não controladas.

---

## 14. Relatórios, trace, screenshot e vídeo

Configuração:

```ts
trace: 'on-first-retry',
screenshot: 'only-on-failure',
video: 'retain-on-failure',
```

### Screenshot

Imagem da página no momento da falha. Ajuda a ver o estado visual.

### Vídeo

Grava a sessão do teste. Ajuda a entender a sequência de ações que levou ao erro.

### Trace

O trace é o recurso mais poderoso: permite “voltar no tempo” no Playwright Trace Viewer.

Para abrir:

```bash
npm run test:report
```

No relatório HTML, clique no teste falho e depois em `trace.zip`.

### HTML reporter

```ts
reporter: [
  ['list'],
  ['html', { open: 'never' }],
]
```

- `list`: saída legível no terminal;
- `html`: relatório navegável;
- `open: 'never'`: não abre navegador automaticamente.

---

## 15. CI com GitHub Actions

Arquivo: `.github/workflows/playwright.yml`.

### Gatilhos

```yml
on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]
```

### Etapas

1. `actions/checkout@v4`
2. `actions/setup-node@v4` com Node 20
3. `npm ci`
4. `npx playwright install --with-deps`
5. `npm test`
6. upload do relatório com `if: always()`

### Por que `npm ci`?

`npm ci` instala exatamente o que está no `package-lock.json`. É mais determinístico que `npm install`.

### Por que `if: always()`?

Para enviar o relatório mesmo quando os testes falham — justamente quando ele é mais útil.

### Lição de QA

Automação que só roda na máquina do desenvolvedor tem valor limitado. CI transforma testes em uma barreira de qualidade repetível.

---

## 16. Bug reports

Cada bug em `docs/bug-reports/` segue uma estrutura:

- título;
- severidade;
- prioridade;
- status;
- ambiente;
- passos;
- resultado atual;
- resultado esperado;
- evidência;
- impacto;
- sugestão de correção.

### Severidade vs prioridade

- **Severidade**: impacto técnico/negócio do defeito.
- **Prioridade**: ordem em que deve ser corrigido.

Um bug pode ter severidade alta e prioridade baixa se afetar um cenário raro, por exemplo.

### Bom bug report responde

- O que aconteceu?
- O que deveria acontecer?
- Como reproduzir?
- Onde foi visto?
- Qual o impacto?
- Há evidência?

---

## 17. Exercícios propostos

Para fixar o conhecimento, tente fazer sem consultar o código original:

### Exercício 1 — Novo teste funcional

Crie um teste que:

1. adicione dois itens;
2. exclua o primeiro;
3. verifique total;
4. recarregue;
5. verifique que o item excluído não voltou.

### Exercício 2 — Novo bug report

Investigue o uso de `innerHTML` em `getPlaceholder()` e `getTotal()` e escreva um bug report sobre risco de XSS, mesmo que não automatize.

### Exercício 3 — Refatore o Page Object

Adicione um método:

```ts
async addItemAndExpect(name: string, price: string, total: string)
```

Depois use em três testes.

### Exercício 4 — Acessibilidade

Adicione um teste que verifique se os botões de exclusão possuem `aria-label` com o nome do item. Hoje isso não existe, então o teste deve caracterizar o comportamento atual ou falhar como bug conhecido.

### Exercício 5 — Estabilidade

Rode a suíte cinco vezes seguidas. Observe se há flaky tests. Se houver, investigue antes de culpar o navegador.

### Exercício 6 — Matriz

Adicione um novo CT à matriz para cada exercício acima.

---

## 18. Como explicar este projeto em uma entrevista

Use uma narrativa curta:

> “Eu peguei uma aplicação simples de lista de compras e montei um projeto de QA completo ao redor dela. Comecei pelo plano de testes, priorizando riscos como persistência e cálculo do total. Depois implementei uma suíte Playwright com smoke, E2E, testes de caracterização, acessibilidade com axe, regressão visual e execução em múltiplos navegadores. Também documentei seis bugs encontrados e configurei CI com GitHub Actions. O ponto que mais gosto é que os testes de comportamentos indesejados foram escritos como characterization tests, então o repositório mostra não só automação, mas raciocínio de QA.”

Se perguntarem sobre um detalhe técnico:

- **Persistência**: explique `seedOnce` e por que reaplicar seed quebraria o teste.
- **Drag-and-drop**: explique por que disparar eventos HTML5 é mais determinístico.
- **Acessibilidade**: explique diferença entre axe e validação manual.
- **CI**: explique `npm ci`, `install --with-deps` e artifact.
- **Bugs**: explique severidade vs prioridade.
- **Caracterização**: explique por que um teste “passando” pode documentar um defeito.

---

## Frases para guardar

- “Automação é evidência; QA é decisão.”
- “Nem todo teste deve passar como se o sistema estivesse correto: às vezes ele deve documentar o estado atual.”
- “Teste estável é teste que você consegue confiar.”
- “Acessibilidade automatizada encontra problemas; revisão humana encontra os outros.”
- “Se o teste falha só no CI, o problema pode ser ambiente, não aplicação.”
