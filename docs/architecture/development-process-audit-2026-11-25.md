# Auditoria do processo de desenvolvimento do Sanaka

Data da revisão em 25/11/2026, horário de São Paulo.

Este relatório preserva as condições e os resultados da auditoria iniciada em 25/11.
As rotinas técnicas propostas pelo desenvolvimento foram revistas em 30/11, incluindo
a publicação pelo conector autenticado. As orientações vigentes estão no
[guia de desenvolvimento](../../AGENTS.md), e o estado da entrega está no
[registro de continuidade](../development-continuity.md).

## Estado durante a investigação inicial de 25/11

**Correções locais em revisão. Publicação bloqueada por validações obrigatórias de navegador.**
O trabalho está no checkout `sanaka-process-audit`, na branch `refactor/style-reusability`.
A base examinada é `e07120733831f153e80117915fb7d357611d12e7`, da PR #125.
A PR remota permanece em Draft e os resultados remotos correspondem a esse commit.
As alterações descritas neste relatório ainda precisam de commit e push após a aprovação do preflight.

O ambiente conseguiu acessar o registro npm. A instalação dos navegadores exigidos pelo
Playwright recebeu HTTP 403 no CDN. O Chromium já instalado também encerrou na inicialização.
Uma prova independente de criação de socket Unix retornou `EPERM`.
Esses impedimentos deixam segurança em navegador, E2E, comparação visual e hidratação sem aprovação local.

## Preparação e rastreabilidade

Foram lidos os documentos de orientação vigentes naquela revisão, a estratégia de testes,
os limites arquiteturais, a auditoria de arquitetura, a auditoria de estilos e a documentação CSP.
A branch foi buscada do GitHub e um worktree separado foi criado a partir do SHA da PR.

O ambiente inicial apresentava Node 24.22.3 e npm 11.19.1.
Foram obtidos os pacotes oficiais de Node 24.22.1 e npm 11.12.1,
com conferência de seus checksums. Essas versões foram usadas nos comandos de validação.
A primeira execução de `npm ci` instalou 435 pacotes.
Após a inclusão das ferramentas de análise, uma nova instalação pelo lockfile instalou 530 pacotes.
`npm run hooks:install` confirmou o caminho dos hooks e seus arquivos executáveis.

O novo verificador rejeitou, como esperado, a execução com as versões iniciais divergentes.
Os hooks foram examinados e executados diretamente para verificar o comportamento antes de qualquer commit.

## Causas confirmadas

### Tipagem da Home

A expressão condicional entre `timer()` e `animationFrames()` tinha o tipo
`Observable<number> | Observable<Frame>`.
Os métodos sobrecarregados de `pipe` e `subscribe` dessa união eram incompatíveis.
O TypeScript local reproduziu TS2554 e TS2349 nas mesmas linhas apontadas por Linux e Windows no CI.

A correção declara o gatilho como `Observable<unknown>`, pois seu valor não participa da decisão.
Ela conserva os valores emitidos e a operação de inscrição.
Não acrescenta coerção, supressão ou `any`.

### Testes que aguardavam um frame congelado

Após a correção de compilação, quatro casos de imagem já baixada falharam localmente por timeout de 5 segundos.
Eles substituíam `setInterval`, mas aguardavam um `requestAnimationFrame` tratado como real.
O JSDOM implementa esse frame usando o mesmo intervalo substituído.
O teste, portanto, aguardava uma fila que não avançava.

Os casos passaram a avançar explicitamente essa fila virtual.
Foram conservados sucesso, decodificação pendente, falha e destruição, com os mesmos timeouts.
A suíte focada passou de 9 aprovações e 4 timeouts para 14 aprovações, incluindo a falha de download e o evento load tardio.

### Falta de proteção antes da publicação

O pre-commit anterior verificava somente formatação.
O comando estático não compilava toda a aplicação nem seus templates.
A compilação era alcançada durante testes ou build, depois de outras fases.
O próprio protocolo anterior admitia publicação pela API com verificações pendentes.

Isso permitia que um commit chegasse ao GitHub sem a comprovação local do conteúdo que seria publicado.
A documentação e os hooks locais foram revisados para impedir essa sequência.

### Fontes da fixture

A fixture respondia com HTTP 200, `text/css` e corpo vazio tanto para
`fonts.googleapis.com` quanto para `fonts.gstatic.com`.
Os URLs de WOFF2 referenciados pelo CSS crítico recebiam uma resposta inválida para fontes.
A issue #128 registra 12 avisos históricos de decodificação nessa situação.

Foram obtidas as 22 fontes originais referenciadas no build local, com seus URLs,
hashes SHA-256, tamanhos e licenças. A fixture agora fornece os bytes com MIME `font/woff2`.
URLs de fontes sem entrada no inventário produzem falha explícita.
O CSS crítico conserva suas fontes originais.

Os 22 arquivos, totalizando 705.104 bytes, foram decodificados com FontTools e Brotli em uma
instalação temporária de diagnóstico. O inventário contém Roboto, Inter, Cormorant Garamond e Material Icons.
Esses recursos pertencem aos testes e ficam fora dos assets publicados.

## Correções locais e responsabilidades

| Área                | Implementação                                                                                       | Justificativa                                                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Compilação          | `typecheck`, `tsconfig.check.json` e `ngc --noEmit`                                                 | Conferir templates e TypeScript de aplicação, servidor, testes, fixtures e experimentos sem depender do build.                                        |
| Análise estática    | ESLint 10.15.0, typescript-eslint 8.74.0, Angular ESLint 22.8.0 e rxjs-x 1.0.7                      | Verificar Promises, assinaturas RxJS, contratos Angular e HTML externo e inline. Os peers instalados aceitam Angular 22, TypeScript 6.0.2 e RxJS 7.8. |
| Arquitetura         | Verificador de imports existente                                                                    | Conservar a fonte das regras entre camadas e do alcance de código de servidor pelo navegador.                                                         |
| Pre-commit          | Formatação do índice e `check:quick`                                                                | Validar o mesmo conteúdo preparado. Alterações parcialmente preparadas precisam ser adicionadas ou guardadas porque os compiladores leem o checkout.  |
| Pre-push            | `preflight` e nova conferência de HEAD e checkout                                                   | Impedir o envio de uma revisão diferente daquela validada, inclusive se o checkout mudar durante o comando.                                           |
| Versões             | `runtime:check`                                                                                     | Rejeitar uma ferramenta divergente antes das verificações rápidas e da instalação dos hooks.                                                          |
| Avisos de navegador | Fixtures binárias, asserção de falhas de fontes, inventário de eventos CSP e preservação do console | Tornar observações consultáveis também em testes aprovados e reprovar violações fora dos handlers inline inventariados.                               |
| Duplicação          | Limite completo de SCSS atualizado ao resultado medido                                              | Preservar o ganho efetivo por formato e impedir compensação por crescimento de outro formato.                                                         |

A regra de inscrições aninhadas expôs o fluxo de configuração do Analytics.
Ele foi transformado em uma única cadeia, com cancelamento depois de `switchMap`.
Foram adicionados testes de configuração, consentimento, navegação, deduplicação de page views e destruição.
A inscrição reentrante do teste de recuperação da política WordPress é intencional e continua exercitada.
A regra de inscrições aninhadas se aplica à produção, enquanto os demais checks RxJS continuam cobrindo os testes.

O evento `reset` do Flow Guide coincidia com um evento nativo do DOM.
O nome passou a `resetRequested`, com atualização do consumidor e do teste da interação.
A ação continua sob responsabilidade da página Matrix.

As regras de lint foram selecionadas pelas lacunas observadas.
Não foram acrescentadas regras de estilo que repitam o Prettier nem outra ferramenta para os limites de imports.
A análise não equivale à certificação de todas as regras possíveis de Angular, Node ou acessibilidade.

## Avaliação da janela de apresentação da Nandinī

A janela de 150 ms do commit anterior foi conservada nesta correção local.
Ela posterga a apresentação do indicador enquanto uma imagem já baixada confirma `decode()`.
A conclusão da imagem libera a página imediatamente e cancela o agendamento.

Os testes locais demonstram o cancelamento do agendamento no sucesso, na falha e na destruição,
bem como a apresentação do indicador se a decodificação continuar pendente.
Eles não demonstram que um navegador real sempre confirmará uma imagem pronta dentro dessa janela.
A hipótese de que ela resolve a ocorrência do Chromium mobile continua dependente do teste de navegador original,
que foi preservado. Nenhum novo prazo, retentativa ou duração mínima de loading foi introduzido.

A finalização da cadeia remove as inscrições de load/error e o agendamento do indicador.
Uma Promise de `decode()` já iniciada pertence ao navegador e continua até se resolver,
mas a destruição impede que seu resultado atualize o componente ou mantenha o loading global registrado.

## Evidências locais

| Verificação                                           | Resultado                                                                                                                                |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Node e npm exigidos, instalação pelo lockfile e hooks | Aprovados com Node 24.22.1 e npm 11.12.1.                                                                                                |
| Reprodução da compilação original                     | TS2554 e TS2349 confirmados antes da correção.                                                                                           |
| TypeScript e templates após a correção                | Aprovados.                                                                                                                               |
| ESLint                                                | Sem erros e sem warnings no escopo configurado.                                                                                          |
| Testes da Home                                        | 14 aprovados, incluindo os quatro casos que antes expiravam.                                                                             |
| Angular com cobertura                                 | 889 aprovados.                                                                                                                           |
| Servidor com cobertura                                | 368 aprovados.                                                                                                                           |
| Proteções adicionais                                  | Testes de Promise ignorada, subscribe async, HTML externo/inline, compilação negativa de template e integridade das 22 fontes aprovados. |
| Políticas de Git, imports, cobertura e duplicação     | Aprovadas.                                                                                                                               |
| Auditoria npm                                         | Zero vulnerabilidades informadas na execução local.                                                                                      |
| Duplicação e build de produção                        | Aprovados, com dez rotas pré-renderizadas.                                                                                               |
| Descoberta da suíte de Home                           | 24 casos encontrados, sem erro de carregamento de módulos.                                                                               |
| Instalação dos navegadores do lockfile                | Bloqueada por HTTP 403 no CDN do Playwright.                                                                                             |
| Teste de Home nos três perfis                         | Bloqueado antes da execução das asserções pela ausência dos executáveis exigidos.                                                        |
| Segurança em Chromium e preflight integral            | Sem aprovação, devido ao impedimento de navegador.                                                                                       |

A descoberta dos testes detectou uma incompatibilidade ESM/CommonJS na primeira versão da
fixture local. O inventário foi convertido para JSON e o diretório das fontes deriva do
diretório configurado dos testes, usando caminhos nativos. A nova descoberta passou.
Essa falha foi corrigida antes de qualquer publicação.

A sessão também injetava a opção npm inexistente `http-proxy` e uma combinação de
`NO_COLOR` com a cor forçada pelo Playwright.
As variáveis conflitantes foram retiradas apenas dos comandos locais de execução.
Os logs de diagnóstico anteriores foram conservados.

## Métricas comparáveis

A coluna anterior de cobertura usa a linha de base aprovada e protegida pela política do repositório.
O commit e071207 não produziu uma cobertura válida no CI porque não compilou.

| Métrica Angular | Linha de base protegida | Local após as correções |
| --------------- | ----------------------- | ----------------------- |
| Instruções      | 2452/2603 — 94,19%      | 2525/2602 — 97,04%      |
| Ramificações    | 1705/1839 — 92,71%      | 1744/1837 — 94,93%      |
| Funções         | 673/711 — 94,65%        | 692/714 — 96,91%        |
| Linhas          | 2050/2174 — 94,29%      | 2116/2174 — 97,33%      |

No servidor foram preservados 400/401 instruções, 368/373 ramificações, 67/67 funções e 370/371 linhas.
Nenhum limite de cobertura foi reduzido ou arquivo retirado da medição.

| Escopo de duplicação  | Teto anterior                     | Resultado local e teto revisado |
| --------------------- | --------------------------------- | ------------------------------- |
| SCSS completo em src  | 85 linhas, 562 tokens, 9 clones   | 72 linhas, 507 tokens, 8 clones |
| SCSS em src/app       | 72 linhas, 507 tokens, 8 clones   | Mesmos contadores               |
| TypeScript em src/app | 106 linhas, 936 tokens, 14 clones | Mesmos contadores               |
| HTML em src/app       | 11 linhas, 66 tokens, 1 clone     | Mesmos contadores               |

O relatório completo de SCSS examinou 38 arquivos e 9.244 linhas.
Os filtros de detecção foram preservados.
Os limites medem os contadores absolutos de cada formato.

O bundle inicial informado no build passou de 448,67 kB no resultado aprovado anterior
para 449,41 kB nesta implementação local. A estimativa de transferência local foi 117,12 kB.
As ferramentas de análise acrescentaram 95 pacotes de desenvolvimento.
As fontes de teste acrescentaram 705.104 bytes, além das licenças e do inventário.
Esses custos são explícitos e precisam ser considerados na revisão.

Os arquivos de Nandinī, Saṃvit e os demais assets em public não receberam alterações neste trabalho.

## GitHub e proteção da main

A consulta de leitura encontrou o ruleset ativo
[Protect main](https://github.com/brublurryface/sanaka/rules/26705385).
Ele exige PR, impede exclusão e force push, não tem atores de bypass
e exige `Validate Sanaka` com a revisão atualizada em relação à base.

O ruleset não exige `Production browser flows` nem
`Article HTML, hydration and constrained capacity`.
O agregador Validate Sanaka também não depende desses dois workflows independentes.
Portanto, ainda falta uma garantia administrativa de que navegador e SSR sejam aprovados para integrar.

A leitura do endpoint clássico de proteção retornou HTTP 403 para a integração.
O ruleset pôde ser consultado pelo endpoint próprio.
A integração disponível não oferece a alteração administrativa dessa regra. A conferência pública pelo navegador confirmou o único check obrigatório, mas a tela estava sem sessão autenticada para edição.
A proteção existente foi conservada e sua ampliação permanece pendente.

Os workflows do commit remoto e071207 continuam com falha de compilação.

- [Validate Sanaka](https://github.com/brublurryface/sanaka/actions/runs/45696822287)
- [Browser critical flows](https://github.com/brublurryface/sanaka/actions/runs/45696822294)
- [Article SSR experiment](https://github.com/brublurryface/sanaka/actions/runs/45696822275)

Esses resultados se referem ao código remoto.
Ainda não há workflow para as correções locais deste relatório.

## Segurança e warnings

A CSP de produção foi conservada.
Os handlers inline do HTML gerado continuam produzindo observações em report-only,
conforme a documentação de segurança existente.
A fixture passou a registrar os eventos com diretiva, disposição e origem,
e a reprovar ocorrências fora do conjunto inventariado de scripts inline em observação.

A implementação dessas asserções compilou, mas sua validação em Chromium e WebKit está pendente.
A ausência de uma execução local de navegador não permite afirmar zero novas violações
nem ausência de avisos de fontes no navegador.
A decodificação independente dos arquivos e a correção do MIME comprovam a integridade das respostas preparadas.

## Avaliação crítica e pendências

A entrega melhora a detecção local, mas ainda não cumpre o protocolo integral solicitado.
Seu estado deve continuar sendo de revisão, com a PR em Draft.

Faltam executar as asserções de navegador nos perfis exigidos,
comprovar a correção da disputa de apresentação no Chromium mobile,
conferir avisos CSP e fontes nos navegadores,
comparar visualmente os estilos aprovados em desktop/mobile,
executar a hidratação SSR e obter os resultados Windows da implementação final.

As versões e peers das novas ferramentas foram conferidos localmente.
Isso não prova a estabilidade de todas as regras possíveis de lint.
A configuração entregue tem um escopo explícito e testes que demonstram os defeitos que ela precisa detectar.

A rejeição de alterações parcialmente preparadas é uma decisão nova do protocolo local.
Ela evita que os compiladores validem um checkout diferente do índice.
Sua alternativa exigiria construir e validar um snapshot isolado do índice.
A solução atual evita esse segundo ambiente e torna a restrição visível na contribuição.

As fontes são vinculadas aos URLs usados pelo build examinado.
Uma mudança desses URLs exige revisão do inventário e dos bytes correspondentes.
A nova comparação visual usará as fontes originais, enquanto os resultados antigos usavam fallback.

Após resolver o impedimento de navegador e concluir o preflight sobre o checkout final,
será possível executar commit e push com hooks ativos e consultar o CI no novo SHA.
A autora continua responsável pela revisão e pelo merge.
A autenticação do envio pelo Git ainda precisa ser verificada após o preflight.
A CLI GitHub desta sessão estava sem login, e nenhum push foi tentado.
