# QA-005 — Indicador visual de foco é removido dos inputs e botões

## Severidade

Média

## Prioridade

Média

## Status

Aberto (observação de acessibilidade)

## Ambiente

- Aplicação Shopping List (`app/`)
- Navegação por teclado (Tab)

## Passos para reproduzir

1. Abra a aplicação.
2. Pressione `Tab` para navegar entre o campo de nome, campo de preço e botão de adicionar.
3. Observe o contorno de foco.

## Resultado atual

As regras CSS removem o outline:

```css
input:focus {
  outline: none;
}

#add:focus {
  outline: none;
  border-color: var(--green);
  background-color: var(--green);
}
```

Nos inputs, a remoção não é compensada por outro indicador claro de foco.

## Resultado esperado

Todo elemento focável deve apresentar um indicador visível, por exemplo:

```css
:focus-visible {
  outline: 2px solid var(--green);
  outline-offset: 2px;
}
```

## Impacto

Usuários que navegam por teclado podem não saber qual controle está ativo. Isso é uma barreira de acessibilidade.

## Evidência

- Observação manual de navegação por teclado.
- Teste axe não acusa automaticamente essa condição; por isso o registro manual é importante.

## Sugestão de correção

- Usar `:focus-visible` com contraste suficiente.
- Evitar `outline: none` sem substituto visual.
- Validar com Tab/Shift+Tab em todos os controles, incluindo botões de exclusão.

## Nota de QA

Este bug mostra um ponto importante: **teste automatizado de acessibilidade não substitui revisão manual**. axe encontra muitas violações, mas algumas só aparecem na interação real com teclado.
