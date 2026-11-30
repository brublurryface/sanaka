# Continuidade do desenvolvimento do Sanaka

Última conferência: 30/11/2026, horário de São Paulo.

Este é o ponto de retomada entre sessões. Atualize o estado da entrega sem acumular
transcrições de chats. Confirme as revisões e os resultados atuais antes de trabalhar:
este registro descreve a última conferência, não consulta o GitHub automaticamente.

## Onde estão os acordos

- [AGENTS.md](../AGENTS.md): documento único de orientação para colaboração,
  arquitetura, reutilização, comentários, ambiente, validação e publicação.
- [Estratégia de testes](testing-quality.md): contratos, evidências e limites das suítes.
- [Revisão arquitetural](architecture/sanaka-architecture-review-2026-11.md): escopo
  amplo da issue #113. A auditoria continua acompanhada ali, sem reiniciar a cada chat.

## Entrega ativa

Estabilizar a [PR #125](https://github.com/brublurryface/sanaka/pull/125), na branch
`refactor/style-reusability`, preservando as artes e animações aprovadas. A entrega
inclui a correção de tipagem da Home, a confiabilidade dos testes e das fixtures,
as proteções de desenvolvimento e a revisão do comportamento de loading da Nandinī.

| Local da evidência   | Estado na última conferência                                                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Publicação examinada | PR em Draft, com `97c98e87100c3a811b51e00426a956295c4a6883` publicado em 30/11, incluindo a correção das fixtures.                                    |
| Windows da autora    | Node `24.22.1`, npm `11.12.1`, hook de pre-push aprovado com 889 testes Angular, 368 de servidor e build. O aviso `DEP0190` não se repetiu no log.    |
| GitHub Actions       | `Validate Sanaka` aprovado em `97c98e8`: Linux, Windows, WordPress/Óbolos, navegador e SSR com resultado `success`.                                   |
| Revisão documental   | Consolidação das orientações em AGENTS.md e atualização bilíngue do README. Consultar a revisão mais recente da PR para os checks desta documentação. |
| Produção             | Nenhum merge ou deploy desta entrega foi confirmado.                                                                                                  |

A instalação pelo NVM resolveu a mistura de arquivos de Node e npm na pasta
da versão anterior. A transferência manual por bundle foi uma exceção e foi encerrada.
O envio das próximas correções cabe ao ambiente de desenvolvimento.
O estado da publicação e dos checks deve ser confirmado na PR, usando seu SHA
atual. As evidências abaixo identificam as revisões a que pertencem.

## Orientações para a retomada

- A autora conduz a criação e revisa o resultado. O desenvolvimento mantém o contexto,
  investiga os impedimentos e assume as decisões técnicas rotineiras.
- As verificações locais são proporcionais à alteração, conforme AGENTS.md.
  Código passa por `npm run check`. Documentação recebe conferência de formatação,
  links, comandos e configuração. Navegador e SSR são obrigatórios para integrar,
  por meio do agregador `Validate Sanaka`.
- A publicação segue AGENTS.md, com correspondência entre a árvore validada e a
  publicada. A PR permanece em Draft enquanto houver falhas ou validações obrigatórias pendentes.
- Os procedimentos técnicos foram propostos pelo desenvolvimento e são revisáveis.
  A autora definiu a excelência como objetivo e, em 30/11, pediu a revisão das
  rotinas que estavam impedindo a entrega.
- As instruções foram consolidadas no AGENTS.md, com referência no README.
  O registro de continuidade guarda o estado da entrega, e os relatórios guardam evidências.
- Preservar integralmente Nandinī, Saṃvit e os demais assets aprovados. A janela de
  150 ms para imagem já baixada permanece uma hipótese dependente da regressão real
  em navegador; os testes unitários não comprovam essa condição do Chromium mobile.
- Merge, deploy e exclusão de branches dependem de autorização da autora.

## Evidências conhecidas e seus limites

O [relatório de processo](architecture/development-process-audit-2026-11-25.md)
registra a investigação inicial, as causas e as métricas. Suas seções históricas
sobre preflight e proteção de branches antecedem o fluxo revisto acima.

Na implementação `f229349`, `npm run check` passou com Node `24.22.1` e npm
`11.12.1`: 889 testes Angular, 368 de servidor, análise estática, cobertura,
duplicação e build de produção. O commit e o pre-push foram exercitados com hooks.
Esses resultados locais não são resultados de GitHub Actions.

A extensão de continuidade e execução npm também passou `npm run check` em
27/11/2026, no mesmo conjunto de versões e com as mesmas contagens e cobertura
de aplicação e servidor. Os oito testes da política de Git incluem a consulta
real do npm com deprecações convertidas em erro e a rejeição de comandos extras.
Esse resultado foi obtido em Linux. Em 30/11, o log da autora confirmou também
a aprovação do pre-push em Windows para `4f23a11`.

O [workflow de `4f23a11`](https://github.com/brublurryface/sanaka/actions/runs/46456240869)
aprovou SSR, incluindo hidratação, e Óbolos. O navegador aprovou 173 de 175 cenários,
incluindo Nandinī nos três perfis configurados. Os dois casos reprovados registraram
CSP em Chromium no teste de Analytics ao voltar de um artigo indisponível para a
biblioteca. A comparação visual manual continua pendente.

O cenário de Analytics combinava um ID simulado com a CSP do servidor de prévia, que
desabilita Analytics. Foi preparado um servidor local com ID sintético que fornece
configuração e CSP coerentes. O script externo continua simulado e as asserções de
CSP continuam ativas.

Em Linux e Windows, o lint do código passou e três testes das regras falharam.
`CI=true` reproduziu a inferência do programa estático do TypeScript, que leu do
disco os arquivos usados como referência para amostras em memória. A instância
do ESLint usada pelas amostras foi configurada para processá-las em memória.
Os seis testes de qualidade passaram localmente com `CI=true`. Os relatórios de
cobertura remotos não existiam porque esses jobs pararam antes de executar a cobertura.

A correção local `78e788c` passou pelo pre-push completo com `CI=true`, em um
destino Git isolado. A autenticação do terminal parou por bloqueio da política
de rede durante a troca do token. O conector GitHub autenticado passa a ser o
meio de publicação desta entrega, com conferência da árvore e do SHA anterior da branch.

Em 30/11, o conteúdo local `cda43e8d9ae7aa20f3c52d391f709fbd97750969` foi
publicado como `97c98e87100c3a811b51e00426a956295c4a6883`. As duas revisões
possuem a árvore `93c42e78bc77ae160aeb7b8b18f225ac4d1d8787`. O comando
`CI=true npm run check` passou localmente. O
[workflow da publicação](https://github.com/brublurryface/sanaka/actions/runs/46486777529)
aprovou 889 testes Angular, 368 de servidor, 16 de segurança em Chromium,
175 cenários de navegador e dez verificações de hidratação SSR, além da integração WordPress.
Linux e Windows conservaram os mesmos contadores de cobertura. A regra ativa
`Protect main` foi consultada e exige o check agregador com a base atualizada.

Os navegadores continuam indisponíveis neste ambiente local: a instalação recebeu
HTTP 403 e o Chromium do sistema não tem executável funcional. A aprovação acima
foi obtida no GitHub Actions, sem alegar execução local dessas suítes. A revisão
visual manual em dispositivo físico continua pendente de avaliação da autora.

## Próxima ação

1. Conferir na PR a revisão mais recente da consolidação documental e seus checks.
   As evidências de `97c98e8` acima correspondem à última execução aqui registrada.
2. Investigar qualquer falha ou warning novo na revisão final. Manter a PR em Draft
   enquanto houver validação obrigatória pendente. A autora revisa e realiza o merge.
3. Após a estabilização desta entrega, retomar o escopo restante da issue #113 pela
   revisão arquitetural existente, sem reiniciar a auditoria ou atribuir uma nota sem evidência.

## Como deixar a próxima retomada pronta

Ao concluir um marco ou encerrar uma sessão, revise neste arquivo: entrega ativa,
branch e revisões, decisões novas, validações e seu ambiente, impedimento concreto
e próxima ação. Registre explicitamente se algo ainda estiver apenas local.
Mantenha os resultados detalhados na PR e nos relatórios já existentes.

As issues #126 (progresso de leitura), #127 (contraste) e #128 (fontes da fixture)
têm destinos próprios. A parte de #128 que afeta esta PR participa da estabilização;
os demais achados não autorizam abrir frentes paralelas durante esta entrega.
