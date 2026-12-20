# QA-004 — Botões de exclusão usam o mesmo id `delete-item`

## Severidade

Baixa/Média

## Prioridade

Média

## Status

Aberto (observação automatizada)

## Ambiente

- Aplicação Shopping List (`app/`)
- Qualquer navegador
- Estado inicial: três itens cadastrados

## Passos para reproduzir

1. Adicione três itens à lista.
2. Abra o DevTools e execute:

```js
document.querySelectorAll('#delete-item').length
```

3. Observe que o retorno é `3`.

## Resultado atual

Todos os botões de exclusão possuem `id="delete-item"`.

## Resultado esperado

- `id` deve ser único no documento.
- Recomenda-se trocar por classe (`.delete-item`) ou gerar um id único por item (`delete-${item.id}`).

## Evidência automatizada

Teste: `tests/accessibility/a11y.spec.ts`  
Caso: `botões de exclusão são focáveis via teclado`

```ts
const countWithSameId = await page.evaluate(
  () => document.querySelectorAll('#delete-item').length,
);
expect(countWithSameId).toBe(3);
```

## Impacto

- Viola a regra HTML de unicidade de `id`.
- Pode causar comportamentos imprevisíveis em consultas CSS/JS.
- Prejudica tecnologias assistivas e automações que dependem de seletores por id.

## Sugestão de correção

- Trocar `deleteItem.id = 'delete-item'` por `deleteItem.className = 'delete-item'`.
- Atualizar CSS e testes para usar a classe.
- Manter `aria-label` específico, por exemplo: `aria-label={`Excluir ${item.name}`}`.
