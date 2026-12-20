# QA-006 — Pressionar Enter nos campos não adiciona o item

## Severidade

Baixa

## Prioridade

Baixa/Média

## Status

Aberto (observação de usabilidade)

## Ambiente

- Aplicação Shopping List (`app/`)
- Qualquer navegador

## Passos para reproduzir

1. Abra a aplicação.
2. Preencha nome e preço.
3. Com o cursor no campo de nome ou preço, pressione `Enter`.

## Resultado atual

Nada acontece. O item só é adicionado ao clicar no botão `+`.

## Resultado esperado

Em formulários, `Enter` normalmente envia a ação principal. A aplicação deveria adicionar o item ao pressionar `Enter`, desde que os valores sejam válidos.

## Impacto

Usuários acostumados com formulários podem tentar usar Enter e interpretar que a aplicação não respondeu.

## Causa provável

Os inputs não estão dentro de um `<form>` e não há handler de `keydown`/`submit`.

## Sugestão de correção

- Envolver os controles em `<form>` e tratar `submit`.
- Ou adicionar listener de `keydown` nos inputs para `Enter`.
- Manter o botão `+` com `type="submit"`.

## Observação

Não automatizamos este item como teste de caracterização porque ele é uma melhoria de usabilidade, não um risco funcional alto. Ainda assim, ele foi documentado para mostrar análise crítica além da automação.
