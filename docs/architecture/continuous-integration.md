# Validação de pull requests

O workflow `Validate Sanaka` executa em toda PR, inclusive entre branches da pilha, e por acionamento manual. Usa Node 24.22.1, npm 11.12.1 (a versão declarada em `package.json`), instalação pelo lockfile, cache do npm e `npm run check`. As ações são fixadas pelos SHAs dos tags oficiais consultados em 04/11/2026.

O job tem permissão de leitura do repositório, não preserva credenciais no checkout e não recebe segredos de SMTP, Brevo, WordPress ou Render. Não há etapa de implantação. Execuções anteriores da mesma PR são canceladas quando surge um commit novo.

`npm run check` verifica, em sequência, as dependências, os exemplos didáticos sincronizados com o código, formatação, testes do servidor, cobertura da aplicação, duplicação e build de produção. A formatação de `docs/render-deployment.md`, já divergente na base, foi normalizada para permitir o comando agregado.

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
