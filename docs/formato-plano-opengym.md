# Formato de plano openGym (v1)

Baseado no exportador e importador `frontend/src/lib/plan-share.js` do repositório oficial [DuarteSantos8/openGym](https://github.com/DuarteSantos8/openGym), conferido no commit `e4a68a94c42a3c17cbd560d66ce2e46a7048ab99` em 03/12/2026.

## Estrutura principal

- `opengym_plan`: número `1`.
- `exported`: data ISO `YYYY-MM-DD`.
- `name`: nome do plano.
- `unit`: `kg` ou `lb`.
- `week`: objeto com dias numéricos em texto e arrays de IDs de rotinas (`0` domingo, `1` segunda, ..., `6` sábado).
- `routines`: array de `{ id, name, ex }`. O campo obrigatório das linhas é `ex`; `exercises` não é lido pelo parser.
- `customEx`: array de exercícios personalizados usados pelas rotinas. Cada registro usa `id`, `n` (nome) e `bp` (parte do corpo); campos como `eq`, `tg`, `primaries` e `secondaries` podem registrar os metadados.

## Linhas de exercício

Cada linha usa `id` como string e `sets` como número. Exercício de repetições: `reps`; opcionalmente `repsMin`/`repsMax` se o usuário pedir uma faixa. Descanso usa `restSec`.

- Cardio: `{ "id": "2259", "sets": 1, "mode": "cardio", "min": 15, "speed": 5 }`.
- Tempo: `{ "id": "...", "sets": 2, "mode": "time", "sec": 30 }`.
- Distância, quando pertinente: `{ "id": "...", "sets": 3, "mode": "distance", "m": 20 }`.

Todo ID embutido deve existir no catálogo atual. IDs personalizados precisam estar declarados em `customEx` e ser usados por pelo menos uma linha. O importador elimina IDs que não resolvem.

## Agenda e importação segura

O importador adiciona as rotinas com IDs novos. Se `week` tiver dias, a tela oferece “Use this weekly schedule”; ativar essa opção **substitui toda a agenda de segunda a domingo**, inclusive dias omitidos. Portanto, planos novos devem usar `week: {}` por padrão. Só exporte agenda não vazia quando o usuário pedir explicitamente uma troca da semana inteira e o JSON preservar todos os dias que devem continuar ativos.

Rotinas vazias são tecnicamente ignoradas pelo parser e não devem ser exportadas.
