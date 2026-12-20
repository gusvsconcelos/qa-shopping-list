# Plano de Testes — Shopping List QA Portfolio

## 1. Objetivo

Definir a estratégia de testes para a aplicação Shopping List, garantindo que os fluxos principais funcionem corretamente em diferentes navegadores e viewports, e documentando os defeitos encontrados durante a análise.

Este plano também serve como material de portfólio: ele mostra que a automação foi antecedida por análise de escopo, risco e priorização.

---

## 2. Contexto da aplicação

A aplicação é uma página web estática em HTML, CSS e JavaScript puro. Ela permite:

- adicionar itens com nome e preço;
- exibir itens em cards;
- calcular o total;
- excluir itens;
- persistir itens em `localStorage`;
- reordenar itens por drag-and-drop;
- exibir um estado vazio quando não há itens.

Não há backend, autenticação, API ou banco de dados externo. Todo o estado é mantido no navegador.

---

## 3. Escopo

### 3.1 Funcionalidades em escopo

| ID | Funcionalidade | Descrição |
|---|---|---|
| F1 | Carregamento inicial | Página carrega, elementos principais aparecem, estado vazio é exibido |
| F2 | Adicionar item | Inserir nome e preço e criar um card |
| F3 | Formatação de preço | Exibir preço em BRL (`pt-BR`) e calcular total |
| F4 | Excluir item | Remover card, atualizar storage e total |
| F5 | Persistência | Manter itens após reload |
| F6 | Estado vazio | Exibir placeholder quando a lista estiver vazia |
| F7 | Reordenação | Mudança de ordem por drag-and-drop e persistência da ordem |
| F8 | Responsividade | Uso em viewport desktop e mobile |
| F9 | Acessibilidade | Nomes acessíveis, foco e ausência de violações críticas no axe |
| F10 | Regressão visual | Estabilidade visual dos estados principais |

### 3.2 Fora de escopo

- Testes de API (a aplicação não possui API).
- Testes de performance/carga.
- Testes de segurança (ex.: XSS), embora a aplicação use `innerHTML` em alguns pontos.
- Compatibilidade com navegadores antigos ou versões específicas de SO.
- Internacionalização além de `pt-BR`.

---

## 4. Riscos e priorização

| Risco | Impacto | Probabilidade | Prioridade | Justificativa |
|---|---|---|---|---|
| Perda de itens após reload | Alto | Média | Alta | Persistência é a principal funcionalidade de estado |
| Total incorreto | Alto | Média | Alta | Afeta diretamente a finalidade da lista de compras |
| Exclusão não refletida no storage | Alto | Média | Alta | Pode gerar divergência entre UI e dados |
| Entrada inválida aceita | Médio | Alta | Alta | Não há validação de nome ou preço |
| Ordem não persistida | Médio | Média | Média | Drag-and-drop é implementado manualmente |
| Problemas de acessibilidade | Médio | Alta | Média | ids duplicados e foco sem indicador visual |
| Mudança visual inesperada | Baixo/Médio | Média | Média | Importante para evolução segura da UI |

---

## 5. Técnicas de teste aplicadas

### 5.1 Testes funcionais E2E

Validam o fluxo completo pela interface, como um usuário faria:

- preencher campos;
- clicar em adicionar/excluir;
- observar cards e total;
- recarregar a página;
- reordenar itens.

### 5.2 Smoke testing

Executa um subconjunto pequeno e rápido para responder: “a aplicação está viva?”.

### 5.3 Testes de borda e caracterização

Cobrem entradas inválidas e documentam o comportamento atual:

- nome vazio;
- preço vazio;
- preço negativo;
- inputs não limpos após adicionar;
- Enter não adiciona item.

Quando o comportamento é indesejado, o teste caracteriza o estado atual e um bug report é criado.

### 5.4 Testes de acessibilidade

Usam `@axe-core/playwright` e verificações adicionais:

- ausência de violações críticas/serious;
- `aria-label` nos inputs;
- focabilidade dos botões de exclusão;
- registro de ids duplicados.

### 5.5 Testes visuais

Snapshots dos estados:

- lista vazia;
- lista com três itens.

Baselines mantidas apenas no Chromium desktop para reduzir ruído.

### 5.6 Testes multi-browser e mobile

Projetos configurados:

- `chromium`;
- `firefox`;
- `webkit`;
- `mobile-chrome`.

---

## 6. Estratégia de dados de teste

Os dados ficam em `tests/fixtures/test-data.ts`:

```ts
sampleItems = [
  { name: 'Arroz', price: 'R$ 25,90', numericPrice: 2590, id: 'item-arroz' },
  { name: 'Feijão', price: 'R$ 7,50', numericPrice: 750, id: 'item-feijao' },
  { name: 'Leite', price: 'R$ 6,00', numericPrice: 600, id: 'item-leite' },
]
```

O total esperado para esse conjunto é `R$ 39,40`.

O seed é aplicado via `addInitScript`, garantindo que o `localStorage` seja configurado antes da execução do `script.js` da aplicação.

Quando o teste precisa validar persistência real após reload, é usado `seedOnce: true`, que evita reaplicar o seed na navegação seguinte.

---

## 7. Critérios de entrada

Antes de executar:

- dependências instaladas;
- navegadores do Playwright instalados;
- servidor estático disponível (`python3 -m http.server`, iniciado automaticamente pelo Playwright);
- aplicação em `app/` presente.

---

## 8. Critérios de saída / aceitação

Um cenário é considerado aprovado quando:

- todos os asserts esperados passam;
- não há erro de console relevante durante o fluxo;
- o estado visual e o `localStorage` estão consistentes;
- o total formatado corresponde ao esperado;
- não há violações críticas de acessibilidade nos testes axe.

A suíte é considerada aprovada quando:

- todos os testes não marcados como skip passam;
- o relatório HTML é gerado;
- não há testes flaky após repetição local.

---

## 9. Ambientes

| Ambiente | Uso |
|---|---|
| Local — Chromium desktop | Desenvolvimento e baseline visual |
| Local — Firefox desktop | Compatibilidade cross-browser |
| Local — WebKit desktop | Compatibilidade com engine Safari (via CI) |
| Local — Chromium mobile | Responsividade |
| GitHub Actions | Execução automatizada em push/PR |

---

## 10. Execução e relatórios

Comandos principais:

```bash
npm test
npm run test:smoke
npm run test:e2e
npm run test:a11y
npm run test:visual
npm run test:ui
npm run test:report
```

Evidências geradas automaticamente:

- screenshot em falha;
- vídeo em falha;
- trace na primeira retry;
- relatório HTML;
- artifact no GitHub Actions.

---

## 11. Limitações conhecidas

- Testes visuais dependem de fonte externa do Google Fonts; por isso, baselines foram limitadas ao Chromium.
- WebKit pode exigir dependências de sistema no Linux local; no CI elas são instaladas automaticamente.
- A aplicação não possui API, então não há testes de contrato/API neste projeto.
- A automação de acessibilidade encontra violações automáticas; revisões manuais ainda são necessárias em um projeto real.
