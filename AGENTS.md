# Regras do projeto

Este projeto cria treinos novos para Matheus e exporta planos importáveis no openGym.

- Responda em português do Brasil.
- Antes de gerar, leia `data/perfil.json`, `data/plano_atual_resumo.json` e a habilidade em `.agents/skills/gerar-treino-opengym/SKILL.md`.
- Use somente exercícios cujo ID e nome apareçam no catálogo; procure com `node scripts/search-exercises.mjs "termo"` e não leia o arquivo completo do catálogo no contexto.
- O formato oficial de cada rotina usa `ex` (não `exercises`). Valide cada arquivo novo com `node scripts/validate-plan.mjs <arquivo.json>`.
- Não substitua, renomeie nem apague planos existentes. Crie um arquivo novo e versionado em `outputs/`.
- Por padrão, exporte `week: {}` para o importador adicionar as novas rotinas sem substituir a agenda semanal atual.
- Não inclua uma rotina vazia ou chamada “Nova rotina”.
- Não importe arquivos nem altere a conta/app openGym. Entregue o JSON e explique a importação segura.
- Se faltar informação essencial sobre dor atual, restrição, equipamento disponível ou objetivo, faça uma pergunta curta antes de prescrever exercícios que dependam dela.
