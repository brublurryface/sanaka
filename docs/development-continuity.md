# Continuidade do desenvolvimento do Sanaka

Última conferência: 27/11/2026, horário de São Paulo.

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

| Local da evidência      | Estado na última conferência                                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| GitHub                  | PR aberta em Draft, apontando para `e07120733831f153e80117915fb7d357611d12e7`.                                              |
| Implementação preparada | Commit local `f229349b32d8d0d9591a3fb0822dd2593f384033`, criado pelo Git com hooks ativos.                                  |
| Cópia da autora         | O terminal enviado em 27/11 confirma a importação de `f229349` por fast-forward e a instalação de 530 pacotes com `npm ci`. |
| Ambiente da autora      | Node `24.15.0`, npm `11.12.1`. O novo instalador dos hooks recusou a versão de Node, pois `.node-version` exige `24.22.1`.  |
| Extensão desta sessão   | Correção de `DEP0190` em `45174af`, seguida deste registro de continuidade. Ambos ainda dependem de publicação pelo Git.    |
| Produção                | Nenhum merge ou deploy desta entrega foi confirmado.                                                                        |

O pacote `sanaka-pr125-f229349.bundle` contém a implementação de `f229349`, com
pré-requisito `e071207`. Sua importação já foi concluída pela autora. Ele não inclui
a extensão documental nem a correção de Windows preparadas depois desse commit.

## Decisões aprovadas que afetam a retomada

- A autora conduz a criação e revisa o resultado. O desenvolvimento mantém o contexto,
  investiga os impedimentos e assume as decisões técnicas rotineiras.
- O fluxo revisto exige `npm run check` local antes do envio, com hooks ativos.
  Navegador e SSR também são obrigatórios para integrar, por meio do agregador
  `Validate Sanaka`. O protocolo completo está em CONTRIBUTING.md; a revisão foi
  aprovada pela autora após o bloqueio de execução local dos navegadores.
- Não voltar a usar commits pela API ou `--no-verify` para publicar código sem as
  validações exigidas. A PR permanece em Draft enquanto houver falhas ou pendências.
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
Esse resultado foi obtido em Linux; a execução Windows continua pendente.

Os três workflows remotos consultados continuam com falha no antigo `e071207`:
[Validate Sanaka](https://github.com/brublurryface/sanaka/actions/runs/45696822287),
[Browser critical flows](https://github.com/brublurryface/sanaka/actions/runs/45696822294)
e [Article SSR experiment](https://github.com/brublurryface/sanaka/actions/runs/45696822275).
A nova implementação ainda não possui resultados remotos.

O ambiente que preparou a correção não conseguiu executar os navegadores exigidos.
Continuam pendentes a regressão da Home no navegador, as verificações de fontes e
CSP, a comparação visual desktop/mobile e a hidratação SSR. Não registrar esses
itens como aprovados ou como zero falhas observadas.

## Impedimentos e próxima ação

1. Atualizar o Node da autora para `24.22.1`, conservando npm `11.12.1`, e reinstalar
   as dependências e os hooks conforme CONTRIBUTING.md. A importação de `f229349`
   já deu certo e não precisa ser repetida.
2. Publicar a revisão final pelo Git com hooks. A sessão de desenvolvimento não
   dispõe de autenticação do Git no terminal; o acesso do conector ao GitHub é
   separado. Não solicitar senhas ou tokens no chat.
3. Acompanhar os workflows no SHA efetivamente publicado. Investigar cada falha e
   warning antes de outra publicação, sem utilizar o CI como tentativa de compilação.
4. Conferir as evidências de navegador e SSR e manter a PR em Draft até a validação
   obrigatória concluir. A autora revisa e realiza o merge.

O aviso `DEP0190` do terminal foi reproduzido: os scripts passavam argumentos
separados junto de `shell: true`. A correção posterior a `f229349` centraliza a
execução dos comandos npm permitidos, preservando a chamada necessária no Windows.
Registrar a revisão validada e o resultado Windows antes de encerrar essa pendência.

## Como deixar a próxima retomada pronta

Ao concluir um marco ou encerrar uma sessão, revise neste arquivo: entrega ativa,
branch e revisões, decisões novas, validações e seu ambiente, impedimento concreto
e próxima ação. Registre explicitamente se algo ainda estiver apenas local.
Mantenha os resultados detalhados na PR e nos relatórios já existentes.

As issues #126 (progresso de leitura), #127 (contraste) e #128 (fontes da fixture)
têm destinos próprios. A parte de #128 que afeta esta PR participa da estabilização;
os demais achados não autorizam abrir frentes paralelas durante esta entrega.
