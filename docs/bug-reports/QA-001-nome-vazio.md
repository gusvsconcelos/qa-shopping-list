# QA-001 — Aplicação permite adicionar item com nome vazio

## Severidade

Média

## Prioridade

Alta

## Status

Aberto (documentado como comportamento atual; não foi corrigido no app copiado, pois o objetivo do repositório é testar o comportamento existente)

## Ambiente

- Aplicação Shopping List (`app/`)
- Navegador: Chromium/Firefox/WebKit
- Estado inicial: lista vazia

## Passos para reproduzir

1. Abra a aplicação.
2. Deixe o campo **Nome do item** vazio.
3. Informe `10` no campo **Preço do item**.
4. Clique no botão **`+`**.

## Resultado atual

- O item é adicionado à lista.
- O card aparece com o nome vazio.
- O item é salvo no `localStorage` com `name: ""`.
- O total é atualizado para `R$ 10,00`.

## Resultado esperado

- O item **não** deve ser adicionado.
- Deve ser exibida uma mensagem de validação, por exemplo: “Informe o nome do item”.
- O campo de nome deve estar marcado como inválido/focado.

## Evidência automatizada

Teste: `tests/e2e/add-item.spec.ts`  
Caso: `permite adicionar item sem nome (defeito conhecido)`

```ts
await app.priceInput.fill('10');
await app.addButton.click();

const items = await app.getStoredItems();
expect(items).toHaveLength(1);
expect(items[0].name).toBe('');
```

## Impacto

Itens sem identificação podem confundir o usuário, dificultar a exclusão correta e poluir a persistência.

## Sugestão de correção

- Validar `item.value.trim()` antes de criar o item.
- Usar `required` no input e/ou validação customizada com feedback visual.
- Não chamar `getItems()`/`createCard()` quando a validação falhar.

## Nota de QA

O teste foi escrito como **teste de caracterização**: ele confirma o comportamento atual para que uma futura correção seja detectada como mudança.
