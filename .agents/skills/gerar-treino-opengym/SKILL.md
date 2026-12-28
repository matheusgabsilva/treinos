---
name: gerar-treino-opengym
description: Gera treinos pessoais e arquivos JSON de plano importáveis no openGym usando o perfil, plano semanal atual e IDs reais do catálogo. Use ao criar ou adaptar treinos, divisões semanais ou arquivos openGym. Não use para editar o treino dentro do app.
---

# Gerar treino openGym

## Antes de propor

Leia `data/perfil.json`, `data/plano_atual_resumo.json` e `docs/formato-plano-opengym.md`. Para confirmar nomes e IDs, execute `node scripts/search-exercises.mjs "termo"`; não carregue o catálogo inteiro no contexto. Se a intenção for atualizar o catálogo, execute `node scripts/sync-catalog.mjs --help` primeiro.

Identifique a data e os dias pedidos, o que já está agendado e a proximidade entre sessões. Não trate como dia de treino o que o plano atual marca como descanso sem o usuário pedir um treino extra. Observe a sobreposição muscular e os exercícios que apareceram em sessões próximas; não acrescente volume automaticamente só para preencher a rotina.

## Gerar

1. Resuma em português a divisão e os exercícios propostos, observando sobreposição com o plano atual.
2. Gere apenas as rotinas que o usuário pediu, no idioma e nas preferências do perfil.
3. Use catálogo e IDs exatos. Se não houver substituto adequado ou o movimento não estiver no catálogo, use exercício personalizado com `customEx` corretamente declarado ou pergunte antes de inventar uma opção.
4. Em exercícios de força, use 3 séries de 12 repetições por padrão. Para cardio, tempo ou mobilidade, escolha o modo e o alvo correspondente. Na rotina Full Body usual, a esteira abre a sessão por 15 minutos a 5 km/h.
5. Respeite as exclusões permanentes do perfil e não transforme uma preferência em diagnóstico.
6. Salve um arquivo novo com data e versão em `outputs/`; nunca sobrescreva planos anteriores.
7. Use `week: {}` por padrão. Isso evita que a importação substitua a agenda semanal que já está no openGym.
8. Rode `node scripts/validate-plan.mjs <arquivo-gerado.json>`. Corrija os erros até obter validação aprovada. Verifique que a contagem de rotinas e exercícios é maior que zero e que nenhum exercício foi omitido.

## Se pedirem agenda

Se o usuário pedir que o app também agende as novas rotinas, lembre que a chave “Use this weekly schedule” substitui a semana inteira. Gere a agenda completa com todos os dias que devem permanecer; caso não consiga preservar os dias existentes, entregue `week: {}` e explique que a rotina precisa ser atribuída manualmente. Não elimine rotinas anteriores.

## Entrega

Informe o nome e o link do JSON, divisão, agenda do arquivo, contagem validada e se o importador substituirá ou preservará a agenda. Inclua passos de importação claros. Nunca afirme que o arquivo foi importado no app.

Exemplos de pedidos: `prompts/exemplos.md`.
