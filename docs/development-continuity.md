# Continuidade do desenvolvimento do Sanaka

Última conferência técnica: 30/11/2026, horário de São Paulo.

Este arquivo é o ponto de retomada, com revisões e limites explícitos. A PR e seus
checks são a fonte do estado atual de publicação e revisão. As revisões abaixo
identificam a evidência examinada; não são uma previsão do SHA do commit que
publicará esta documentação. Confira a PR antes de retomar.

## Orientação, estado e evidência

- [AGENTS.md](../AGENTS.md): orientação vigente de colaboração e desenvolvimento.
- [Diagnóstico e plano de ação](architecture/development-process-audit-2026-11-25.md#plano-de-acao):
  causas D01–D09, requisitos R01–R25 e ações A00–A12.
- [Revisão arquitetural](architecture/sanaka-architecture-review-2026-11.md):
  inventário histórico, consumidores e escopo amplo da issue #113.
- [Qualidade dos testes](testing-quality.md): contratos e limites das suítes.

## Entrega ativa

[PR #125](https://github.com/brublurryface/sanaka/pull/125), branch
refactor/style-reusability. A correção de código e a consolidação inicial da
documentação foram publicadas. A autora solicitou agora aprofundar o diagnóstico,
explicitar a régua de avaliação com agentes e registrar o plano nesta mesma PR.

Esta extensão corresponde a A00. Modifica documentação e o template de PR.
As ações A01–A12 têm destinos e aceites no plano; suas correções de produto e
verificações operacionais não foram executadas como parte desta revisão documental.

| Evidência                                     | Revisão examinada e alcance                                                                                                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Código e documentação anteriores a este plano | 3d00958d85129468cdd6dd5108bf00ea0a9443d1, publicado em 30/11.                                                                                                                                     |
| Validação remota dessa base                   | [Validate Sanaka](https://github.com/brublurryface/sanaka/actions/runs/46490324987): Linux, Windows, WordPress/Óbolos, navegador e SSR aprovados.                                                 |
| Contagens dessa execução                      | 889 testes Angular, 368 de servidor, 16 de segurança em Chromium, 175 cenários de navegador e dez verificações de hidratação SSR.                                                                 |
| Conteúdo local antes desta extensão           | f66a23e0473f2b6b3fc175fe8c1c5ae8f42c4dcb e publicação 3d00958 têm a mesma árvore 29b49710e9cc69940d5de38da653fa16c2068e86.                                                                        |
| Publicação desta extensão documental          | Consultar na descrição da PR o commit local, a árvore correspondente, o commit publicado e o resultado dos checks desse SHA. O resultado da base acima não aprova automaticamente a nova revisão. |
| Estado da PR                                  | Foi recolocada em Draft para esta ampliação. O estado corrente, após as validações e o acompanhamento, deve ser consultado na PR.                                                                 |
| Produção                                      | Nenhum merge ou deploy da #125 foi realizado pelo desenvolvimento. Não houve nova inspeção de produção nesta avaliação.                                                                           |

## Causas já corrigidas e limites atuais

A correção de tipagem da Home, o controle dos timers nos testes, a configuração
das amostras de ESLint com CI=true e a coerência entre Analytics e CSP foram
validados na base acima. As fixtures de fontes agora usam bytes, MIME, hashes e
licenças próprios. A janela existente de 150 ms para a imagem já baixada passou
nos cenários de navegador; isso não certifica todos os dispositivos e condições.

O ambiente local executou a validação completa de código com Node 24.22.1 e npm
11.12.1. O navegador local ficou impedido por HTTP 403 no download e por ausência
de executável funcional. As evidências de navegador e hidratação acima são do CI.
A comparação visual manual do conjunto da PR permanece identificada como pendente.

A publicação pelo conector autenticado já foi comprovada com igualdade da árvore
local e remota e conferência do SHA anterior da branch. O problema de autenticação
do terminal não exige retomar a transferência por bundles. As versões vigentes e
os procedimentos aplicáveis continuam definidos em AGENTS.md.

## Próxima ação delimitada

1. Conferir na PR a publicação e os checks da extensão A00. Investigar qualquer
   falha nova antes de considerar esta ampliação pronta para revisão.
2. Após a revisão desta entrega, usar a #126 como próxima correção de experiência
   e como caso do ensaio de retomada A01. A #127 detalha a conferência de foco.
3. Retomar as demais ações pelo plano da #113, conforme risco e dependências.
   Não reabrir toda a auditoria nem declarar as ações futuras implementadas.

A #128 está ligada à correção das fontes incluída na #125; consultar o estado
real da issue e do merge antes de encerrá-la. A #113 continua com escopo mais amplo
que esta PR. As normas permanecem no AGENTS.md; este registro não cria outra política.

## Lacunas que não podem virar aprovações presumidas

Não foram realizados nesta avaliação ensaio de outra sessão, revisão independente,
uso de leitor de tela, conferência em iPhone físico, restauração de backup ou nova
janela de logs de produção. Cada execução futura registra revisão, ambiente,
resultado e limites na ação correspondente, mantendo este resumo curto e atual.
