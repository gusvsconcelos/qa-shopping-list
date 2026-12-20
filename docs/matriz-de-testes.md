# Matriz de Testes — Shopping List QA Portfolio

Esta matriz conecta funcionalidades, cenários e testes automatizados. Ela ajuda a visualizar a cobertura e a rastreabilidade do plano de testes.

---

## Legenda

- **Prioridade**: Alta, Média, Baixa
- **Tipo**: Funcional, Smoke, Borda, Persistência, Acessibilidade, Visual, Responsivo
- **Resultado atual**: Passou / Passou (caracteriza defeito) / Skipped

---

## Matriz por funcionalidade

| ID | Funcionalidade | Cenário | Tipo | Prioridade | Teste | Resultado |
|---|---|---|---|---|---|---|
| CT-001 | Carregamento | Página carrega com título, inputs, botão, placeholder e total zerado | Smoke | Alta | `smoke.spec.ts` → carrega a aplicação... | Passou |
| CT-002 | Adicionar | Adiciona item com nome e preço formatado em BRL | Funcional | Alta | `add-item.spec.ts` → adiciona item com nome... | Passou |
| CT-003 | Adicionar | Adiciona múltiplos itens e soma total | Funcional | Alta | `add-item.spec.ts` → adiciona múltiplos itens... | Passou |
| CT-004 | Adicionar | Inputs permanecem preenchidos após adicionar | Borda | Média | `add-item.spec.ts` → mantém os inputs... | Passou (caracteriza comportamento) |
| CT-005 | Validação | Nome vazio é aceito | Borda | Alta | `add-item.spec.ts` → permite adicionar item sem nome... | Passou (caracteriza defeito) |
| CT-006 | Validação | Preço vazio vira R$ 0,00 | Borda | Alta | `add-item.spec.ts` → permite adicionar item sem preço... | Passou (caracteriza defeito) |
| CT-007 | Validação | Preço negativo é aceito e reduz total | Borda | Alta | `add-item.spec.ts` → permite preço negativo... | Passou (caracteriza defeito) |
| CT-008 | Excluir | Remove item e recalcula total | Funcional | Alta | `delete-and-total.spec.ts` → remove um item... | Passou |
| CT-009 | Excluir | Remove último item e volta estado vazio | Funcional | Alta | `delete-and-total.spec.ts` → ao remover o último item... | Passou |
| CT-010 | Excluir | Exclui itens em sequência | Funcional | Média | `delete-and-total.spec.ts` → exclui itens em sequência... | Passou |
| CT-011 | Persistência | Carrega itens salvos no storage | Persistência | Alta | `persistence.spec.ts` → carrega itens salvos... | Passou |
| CT-012 | Persistência | Itens adicionados sobrevivem ao reload | Persistência | Alta | `persistence.spec.ts` → persiste itens adicionados... | Passou |
| CT-013 | Persistência | Exclusão sobrevive ao reload | Persistência | Alta | `persistence.spec.ts` → persiste exclusão após reload | Passou |
| CT-014 | Persistência | Estado vazio sobrevive ao reload | Persistência | Média | `persistence.spec.ts` → mantém estado vazio... | Passou |
| CT-015 | Reordenação | Ordem visual muda e persiste após reload | Funcional | Alta | `reorder.spec.ts` → reordena itens visualmente... | Passou |
| CT-016 | Reordenação | Total permanece após reordenação | Funcional | Média | `reorder.spec.ts` → mantém o total após reordenação | Passou |
| CT-017 | Responsividade | Fluxo principal funciona em viewport mobile | Responsivo | Alta | `responsive.spec.ts` → renderiza corretamente em viewport mobile | Passou |
| CT-018 | Responsividade | Nome longo não impede exclusão | Responsivo | Média | `responsive.spec.ts` → inputs e botão... | Passou |
| CT-019 | Acessibilidade | Estado vazio sem violações críticas/serious | Acessibilidade | Alta | `a11y.spec.ts` → estado vazio... | Passou |
| CT-020 | Acessibilidade | Lista com itens sem violações críticas/serious | Acessibilidade | Alta | `a11y.spec.ts` → estado com itens... | Passou |
| CT-021 | Acessibilidade | Inputs possuem `aria-label` | Acessibilidade | Alta | `a11y.spec.ts` → controles principais... | Passou |
| CT-022 | Acessibilidade | Botões de exclusão são focáveis; ids duplicados são registrados | Acessibilidade | Média | `a11y.spec.ts` → botões de exclusão... | Passou (registra defeito) |
| CT-023 | Visual | Snapshot do estado vazio | Visual | Média | `visual.spec.ts` → estado vazio | Passou no Chromium / Skipped nos demais |
| CT-024 | Visual | Snapshot da lista com itens | Visual | Média | `visual.spec.ts` → lista com itens | Passou no Chromium / Skipped nos demais |
| CT-025 | Smoke | Adicionar item e atualizar total no fluxo rápido | Smoke | Alta | `smoke.spec.ts` → permite adicionar um item... | Passou |

> Cada cenário funcional é executado nos projetos `chromium`, `firefox`, `webkit` e `mobile-chrome`. Os testes visuais são executados apenas em `chromium` desktop.

---

## Cobertura por tipo

| Tipo | Quantidade de cenários | Observação |
|---|---:|---|
| Smoke | 2 | Elements + fluxo principal |
| Funcional | 11 | Inclui exclusão, total e reordenação |
| Borda / caracterização | 4 | Inclui entradas inválidas e comportamentos atuais |
| Persistência | 4 | cobre storage e reload |
| Responsividade | 2 | desktop e mobile |
| Acessibilidade | 4 | axe + checagens manuais |
| Visual | 2 | duas baselines no Chromium |

---

## Rastreabilidade para bug reports

| Bug report | Cenário relacionado | Evidência automatizada |
|---|---|---|
| QA-001 — nome vazio aceito | CT-005 | `add-item.spec.ts` |
| QA-002 — preço vazio vira zero | CT-006 | `add-item.spec.ts` |
| QA-003 — preço negativo aceito | CT-007 | `add-item.spec.ts` |
| QA-004 — ids duplicados em botões de exclusão | CT-022 | `a11y.spec.ts` |
| QA-005 — outline removido | Observação manual | CSS `style.css` |
| QA-006 — Enter não adiciona item | Observação manual/decisão de escopo | Documentado no bug report |

---

## Como usar esta matriz

- Em uma entrevista, use-a para explicar **por que** cada teste existe.
- Em manutenção, use-a para encontrar rapidamente onde cobrir uma mudança.
- Em evolução da aplicação, adicione novos IDs CT para novos requisitos.
