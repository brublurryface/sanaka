# Validação de pull requests

O workflow `Validate Sanaka` executa em toda PR e por acionamento manual. Usa o Node definido em `.node-version` e o npm de `packageManager` em `package.json`, com instalação pelo lockfile e cache do npm. O job Linux executa as fases de `npm run check` separadamente para localizar falhas. As ações são fixadas por SHA.

O job tem permissão de leitura do repositório, não preserva credenciais no checkout e não recebe segredos de SMTP, Brevo, WordPress ou Render. Não há etapa de implantação. Execuções anteriores da mesma PR são canceladas quando surge um commit novo.

`npm run check` executa formatação, análise estática, auditoria de dependências, testes de aplicação e servidor com cobertura, duplicação e build de produção. A análise estática inclui versões, tipos e templates, lint, fronteiras de imports, exemplos didáticos sincronizados e testes das próprias proteções. O [guia de desenvolvimento](../../AGENTS.md) distingue as verificações aplicáveis a código, fluxos de interface e documentação.

## Auditoria de dependências

`npm run audit:dependencies` executa `npm audit --audit-level=moderate` e faz parte
do mesmo comando usado localmente e no CI. A auditoria inclui as dependências de
produção e de desenvolvimento: as ferramentas de build também são executadas na
entrega. Alertas moderados, altos ou críticos interrompem a validação antes dos
testes e do build. A indisponibilidade do registro não é tratada como aprovação.

Para separar a análise das dependências classificadas como produção, executar
`npm audit --omit=dev`. Essa classificação não demonstra, por si só, que cada
falha está exposta por uma rota pública; isso exige conferir o uso e as condições
do aviso de segurança.

O resultado depende dos avisos conhecidos no momento da consulta. Um lockfile
inalterado pode passar a produzir alertas quando surgem novos avisos. Corrigir
versões compatíveis, revisar `package.json` e `package-lock.json` e repetir
`npm run check` antes de integrar a atualização.

## Proteção da main

A regra ativa `Protect main` exige PR e o check `Validate Sanaka` com a branch
atualizada em relação à base. Ela bloqueia exclusão e force push.
[Regra no GitHub](https://github.com/brublurryface/sanaka/rules/26705385)

O workflow obrigatório chama as suítes de navegador e SSR como workflows reutilizáveis
da mesma revisão. O job final roda mesmo se uma dependência falhar e só aprova quando
Linux, Windows, WordPress/Óbolos, navegador e SSR têm resultado `success`.
Navegador e SSR também podem ser executados individualmente para diagnóstico.
