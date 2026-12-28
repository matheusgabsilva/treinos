# Treinador de planos openGym

Projeto para criar treinos novos a partir do perfil e do plano atual, localizar exercícios pelo catálogo do openGym e exportar JSON validado.

## Como usar no Antigravity

1. Abra esta pasta como um projeto local no Antigravity.
2. Peça, por exemplo: “Crie um treino Full Body para segunda, quarta e sexta, usando meu plano atual como referência. Gere um novo JSON e valide.”
3. O agente deve seguir a habilidade `gerar-treino-opengym`, explicar a divisão proposta e gravar um arquivo novo em `outputs/`.
4. Antes de importar, confira o resumo do validador. Na tela do openGym, deixe desligada a opção de substituir a agenda semanal, a menos que você tenha pedido explicitamente uma substituição completa.

O projeto não importa o plano automaticamente. A importação permanece uma ação manual no openGym.

## Validar um arquivo

Com Node.js instalado, na pasta do projeto:

```text
node scripts/validate-plan.mjs outputs/nome-do-plano.opengym-plan.json
```

O validador confere a estrutura, IDs, exercícios personalizados, prescrições, agenda e as exclusões do perfil.

## Procurar um exercício

```text
node scripts/search-exercises.mjs "cadeira abdutora"
```

Os nomes do catálogo são os nomes oficiais em inglês; o openGym exibe suas traduções no app.

## Atualizar o catálogo

O catálogo incluído é uma fotografia local do repositório oficial, sem imagens ou vídeos. Para atualizá-lo a partir de um clone local do openGym:

```text
node scripts/sync-catalog.mjs "CAMINHO_PARA_O_CLONE_OPEN_GYM"
```

Sem argumento, o script tenta `../work/openGym`.

## Arquivos de referência

- `data/perfil.json`: preferências permanentes informadas pelo usuário.
- `data/plano_atual_resumo.json`: resumo não importável do plano fornecido em 03/12/2026.
- `data/catalogo_exercicios.json`: IDs e metadados da biblioteca de exercícios do openGym.
- `docs/formato-plano-opengym.md`: contrato observado no importador/exportador oficial.

O projeto não contém uma chave de API e não inicia treinos em segundo plano; o Antigravity gera um plano quando você pede.
