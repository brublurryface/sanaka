# Continuidade do desenvolvimento do Sanaka

Última conferência: 30/11/2026, horário de São Paulo.

Este é o ponto de retomada entre sessões. Atualize o estado da entrega sem acumular
transcrições de chats. Confirme as revisões e os resultados atuais antes de trabalhar:
este registro descreve a última conferência, não consulta o GitHub automaticamente.

## Onde estão os acordos

- [AGENTS.md](../AGENTS.md): entrada para quem desenvolve no repositório.
- [Instruções do projeto](../.github/copilot-instructions.md): colaboração, arquitetura,
  reutilização, responsabilidades, comentários e limites de atuação.
- [CONTRIBUTING.md](../CONTRIBUTING.md): versões, hooks, validação e publicação.
- [Estratégia de testes](testing-quality.md): contratos, evidências e limites das suítes.
- [Revisão arquitetural](architecture/sanaka-architecture-review-2026-11.md): escopo
  amplo da issue #113. A auditoria continua acompanhada ali, sem reiniciar a cada chat.

## Entrega ativa

Estabilizar a [PR #125](https://github.com/brublurryface/sanaka/pull/125), na branch
`refactor/style-reusability`, preservando as artes e animações aprovadas. A entrega
inclui a correção de tipagem da Home, a confiabilidade dos testes e das fixtures,
as proteções de desenvolvimento e a revisão do comportamento de loading da Nandinī.

| Local da evidência   | Estado na última conferência                                                                                                                       |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Publicação examinada | PR em Draft, com `4f23a113a890074d399d2ef41d9c7ecee381173a` publicado em 30/11, antes da correção das fixtures.                                    |
| Windows da autora    | Node `24.22.1`, npm `11.12.1`, hook de pre-push aprovado com 889 testes Angular, 368 de servidor e build. O aviso `DEP0190` não se repetiu no log. |
| GitHub Actions       | `Validate Sanaka` reprovado em `4f23a11`; SSR e Óbolos aprovados.                                                                                  |
| Produção             | Nenhum merge ou deploy desta entrega foi confirmado.                                                                                               |

A instalação pelo NVM resolveu a mistura de arquivos de Node e npm na pasta
da versão anterior. A transferência manual por bundle foi uma exceção e foi encerrada.
O envio das próximas correções cabe ao ambiente de desenvolvimento.
O estado da publicação e dos checks deve ser confirmado na PR, usando seu SHA
atual. As evidências abaixo identificam as revisões a que pertencem.

## Decisões aprovadas que afetam a retomada

- A autora conduz a criação e revisa o resultado. O desenvolvimento mantém o contexto,
  investiga os impedimentos e assume as decisões técnicas rotineiras.
- O fluxo revisto exige `npm run check` local antes do envio.
  Navegador e SSR também são obrigatórios para integrar, por meio do agregador
  `Validate Sanaka`. O protocolo completo está em CONTRIBUTING.md.
- A publicação usa o conector GitHub autenticado ou o Git com hooks. O conteúdo
  enviado deve corresponder à árvore validada localmente. A PR permanece em Draft
  enquanto houver falhas ou pendências.
- Os procedimentos técnicos foram propostos pelo desenvolvimento e são revisáveis.
  A autora definiu a excelência como objetivo e, em 30/11, pediu a revisão das
  rotinas que estavam impedindo a entrega.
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

## Impedimentos e próxima ação

1. Publicar a correção das fixtures e do protocolo pelo conector GitHub, após validar
   o conteúdo final e conferir a igualdade das árvores local e remota.
2. Acompanhar os workflows no SHA efetivamente publicado. Investigar cada falha e
   warning antes de outra publicação, sem utilizar o CI como tentativa de compilação.
3. Conferir as evidências de navegador e SSR e manter a PR em Draft até a validação
   obrigatória concluir. A autora revisa e realiza o merge.

## Como deixar a próxima retomada pronta

Ao concluir um marco ou encerrar uma sessão, revise neste arquivo: entrega ativa,
branch e revisões, decisões novas, validações e seu ambiente, impedimento concreto
e próxima ação. Registre explicitamente se algo ainda estiver apenas local.
Mantenha os resultados detalhados na PR e nos relatórios já existentes.

As issues #126 (progresso de leitura), #127 (contraste) e #128 (fontes da fixture)
têm destinos próprios. A parte de #128 que afeta esta PR participa da estabilização;
os demais achados não autorizam abrir frentes paralelas durante esta entrega.
