# QA-003 — Preço negativo é aceito e reduz o total

## Severidade

Média/Alta

## Prioridade

Alta

## Status

Aberto (comportamento atual documentado)

## Ambiente

- Aplicação Shopping List (`app/`)
- Navegador: Chromium/Firefox/WebKit
- Estado inicial: lista vazia

## Passos para reproduzir

1. Abra a aplicação.
2. Informe `Desconto indevido` no campo **Nome do item**.
3. Informe `-5` no campo **Preço do item**.
4. Clique no botão **`+`**.

## Resultado atual

- O item é adicionado com preço negativo.
- O valor numérico salvo é `-500`.
- O total é exibido como `-R$ 5,00`.

## Resultado esperado

- Preço negativo não deve ser aceito para um item de compra.
- O sistema deve exibir mensagem de erro e impedir a inclusão.

## Evidência automatizada

Teste: `tests/e2e/add-item.spec.ts`  
Caso: `permite preço negativo (defeito conhecido)`

```ts
const items = await app.getStoredItems();
expect(items[0].numericPrice).toBe(-500);
await app.expectTotal('-R$\u00a05,00');
```

## Impacto

Valores negativos podem distorcer o total e mascarar erros de preenchimento. Em um contexto real, poderiam representar fraude ou falha de integração.

## Sugestão de correção

- Validar `Number(price.value) > 0`.
- Bloquear caracteres inválidos no input, mantendo validação também no JavaScript.
- Definir regra clara: desconto é um conceito separado de preço negativo.
