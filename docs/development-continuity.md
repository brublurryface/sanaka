# Continuidade do desenvolvimento do Sanaka

Última conferência técnica: 30/11/2026, horário de São Paulo.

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

[Issue #126](https://github.com/brublurryface/sanaka/issues/126), branch
fix/126-reading-progress. Corrige a disponibilidade e a geometria do progresso de
leitura em Posts, correspondente à ação A02. A #127 continua sendo a próxima
conferência de foco; as demais ações permanecem no plano da #113.

A versão de partida deixava o indicador sair do viewport. O teste de navegador
que exigia sua visibilidade falhou nessa versão pelo motivo esperado. Também
foram confirmadas lacunas na medição inicial, nas mudanças de geometria e na
conclusão de um artigo curto com coordenadas fracionárias no mobile.

A correção mantém uma diretiva ReadingProgress e um signal para barra, número e
aria-valuenow. Mede apenas o corpo editorial pela área disponível abaixo dos
controles. A mesma estrutura usa CSS sticky e o token existente do cabeçalho em
desktop e mobile. ResizeObserver acompanha conteúdo e controles; o efeito Angular
encerra a observação e os eventos de host são liberados na destruição.
Não foram alterados assets, animações, dependências ou políticas de segurança.

## Evidências e limites de validação

O checkout foi preparado com Node 24.22.1, npm 11.12.1, npm ci e hooks instalados.
O npm run check passou: formatação, tipos e templates, lint, arquitetura, políticas,
auditoria, cobertura, duplicação e build de produção. Foram 899 testes Angular e
368 de servidor, sem diminuir os limites vigentes. A quantidade de duplicações
permanece em 189 linhas/1.509 tokens na aplicação e 72 linhas/507 tokens nos estilos.

A regressão antiga que conferia apenas 50% no DOM foi substituída pela suíte
[reading-progress.spec.ts](../e2e/reading-progress.spec.ts), que verifica indicador
visível, início/meio/fim, corpo curto, imagem tardia, resize e retorno pela navegação
real do navegador. As fixtures usam o contrato WordPress existente e fontes
binárias válidas; as integrações externas permanecem isoladas.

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
