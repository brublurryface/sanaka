# Continuidade do desenvolvimento do Sanaka

Última conferência técnica: 01/12/2026, horário de São Paulo.

Este arquivo identifica a entrega e as evidências locais anteriores à publicação.
A descrição da PR registra os commits local e publicado, a árvore correspondente
e o workflow do SHA enviado. Confira a PR antes de retomar; um checkpoint anterior
não aprova automaticamente uma nova revisão.

## Orientação e estado

- [AGENTS.md](../AGENTS.md): orientações vigentes de colaboração e desenvolvimento.
- [Diagnóstico e plano](architecture/development-process-audit-2026-11-25.md#plano-de-acao):
  causas D01–D09, requisitos R01–R25 e ações A00–A12.
- [Qualidade dos testes](testing-quality.md): contratos e limites das suítes.
- A [PR #125](https://github.com/brublurryface/sanaka/pull/125) foi integrada em
  main, conferida em cade74eaf5da21440910e8a713fca6b787f7c345. A autora informou
  que realizou o deploy. Não houve nova inspeção de produção nesta entrega.

## Entrega ativa

[Issue #126](https://github.com/brublurryface/sanaka/issues/126) e
[PR #129](https://github.com/brublurryface/sanaka/pull/129), branch
fix/126-reading-progress. Corrige a disponibilidade e a geometria do progresso de
leitura em Posts, correspondente à ação A02. A #127 continua sendo a próxima
conferência de foco; as demais ações permanecem no plano da #113.

A versão de partida deixava o indicador sair do viewport. O teste de navegador
que exigia sua visibilidade falhou nessa versão pelo motivo esperado. Também
foram confirmadas lacunas na medição inicial e nas mudanças de geometria. Na
revisão da primeira versão em localhost, a autora identificou 0% durante a
rolagem e um fundo opaco sobre a capa. O cálculo só avançava depois que o início
do texto passava sob os controles e podia saltar de 0% a 100% em um artigo curto.

A correção mantém uma diretiva ReadingProgress e um signal para barra, número e
aria-valuenow. O avanço começa quando o corpo editorial entra na tela e chega a
100% quando o fim do texto fica visível. Desktop e mobile compartilham os controles
sticky abaixo do cabeçalho. O fundo é transparente sobre a capa e ganha contraste
depois dela. ResizeObserver acompanha conteúdo, capa e controles; Angular libera
a observação e os eventos na destruição.

## Evidências e limites de validação

O checkout foi preparado com Node 24.22.1, npm 11.12.1, npm ci e hooks instalados.
O aviso [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m)
passou a bloquear o audit. O lockfile atualiza somente cross-spawn, dependência de
desenvolvimento transitiva do ESLint, de 7.0.6 para 7.1.2.

A regressão antiga que conferia apenas 50% no DOM foi substituída pela suíte
[reading-progress.spec.ts](../e2e/reading-progress.spec.ts), que verifica indicador
visível, início/meio/fim, corpo curto, imagem tardia, resize e retorno pela navegação
real do navegador. Os testes acrescentados nesta revisão reprovam a faixa opaca
e o 0% quando um artigo curto já está parcialmente visível. A reprodução em
ng serve usou o HTML publicado de Nada mal, Com Fé ou sem Fé? e Verdes, com
respostas WordPress isoladas e capa local. Os três avançaram até 100% no Chromium
desktop e mobile. As fixtures automatizadas preservam contratos e fontes válidas.

O Chromium 159.0.8154.6 do Playwright bloqueado no download padrão foi obtido pela
origem oficial do Google e executou os testes locais. WebKit 27.2 foi baixado pela
origem alternativa oficial da Microsoft, mas faltam bibliotecas do sistema e o
ambiente não permite instalá-las. WebKit permanece como validação obrigatória no
CI; não remover o projeto nem enfraquecer seus checks.

As observações CSP conhecidas são handlers inline em report-only. A fixture reprova
violações novas ou bloqueantes e erros de fontes; a política publicada foi preservada.
Consultar a descrição da PR para os resultados finais de navegador, segurança,
hidratação SSR e CI, vinculados à árvore efetivamente publicada.

## Retomada e revisão

O contexto e os consumidores foram recuperados no repositório e a correção foi
isolada em worktree própria, sem bundles ou comandos operacionais delegados à autora.
Esta execução é desenvolvimento com autorrevisão; não equivale a uma revisão
independente nem comprova, sozinha, todo o ensaio A01.

Antes de integrar, conferir todos os checks no SHA atual e a revisão visual da
autora em artigo curto e longo, desktop e celular. Após aprovação, merge e deploy
continuam dependendo da autora. O desenvolvimento não realizou essas ações.

A #113 mantém os demais requisitos de excelência. Não foram executados nesta
entrega leitor de tela, iPhone físico, restauração de backup ou nova janela de logs.
A retomada deve continuar pela entrega delimitada, sem reabrir toda a auditoria.
