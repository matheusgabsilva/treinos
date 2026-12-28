# Planos gerados

O agente salva cada plano novo nesta pasta com um nome único e data. Não sobrescreva um arquivo anterior.

Antes de importar, valide:

```text
node scripts/validate-plan.mjs outputs/nome-do-arquivo.opengym-plan.json
```

Planos com `week: {}` são adicionados sem trocar a agenda existente. Se o plano incluir dias, ativar a opção de agenda na tela de importação substitui a semana inteira.
