# QA-002 — Preço vazio é aceito e convertido em R$ 0,00

## Severidade

Média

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
2. Informe `Produto sem preço` no campo **Nome do item**.
3. Deixe o campo **Preço do item** vazio.
4. Clique no botão **`+`**.

## Resultado atual

- O item é adicionado.
- O preço exibido é `R$ 0,00`.
- O valor numérico salvo é `0`.
- O total permanece/é exibido como `R$ 0,00`.

## Resultado esperado

- O item não deve ser adicionado sem preço válido.
- Deve haver mensagem de validação: “Informe um preço maior que zero”.
- O campo de preço deve ser marcado como inválido.

## Evidência automatizada

Teste: `tests/e2e/add-item.spec.ts`  
Caso: `permite adicionar item sem preço e exibe R$ 0,00 (defeito de validação)`

```ts
const items = await app.getStoredItems();
expect(items).toHaveLength(1);
expect(items[0].price).toBe('R$\u00a00,00');
expect(items[0].numericPrice).toBe(0);
```

## Impacto

O usuário pode registrar produtos sem valor, gerando um total enganoso e tornando a lista pouco confiável para planejamento de compras.

## Causa provável

`price.value * 100` converte string vazia em `0`, e `Intl.NumberFormat` formata zero normalmente.

## Sugestão de correção

- Validar se `price.value` está vazio antes do cálculo.
- Rejeitar valores `NaN`, `0` e negativos, conforme a regra de negócio.
- Exibir erro acessível associado ao campo (`aria-describedby`).
