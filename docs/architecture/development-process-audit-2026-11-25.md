# Auditoria do processo de desenvolvimento do Sanaka

Data da revisão em 25/11/2026, horário de São Paulo.

Este relatório preserva as condições e os resultados da auditoria iniciada em 25/11.
As rotinas técnicas propostas pelo desenvolvimento foram revistas em 30/11, incluindo
a publicação pelo conector autenticado. As orientações vigentes estão no
[guia de desenvolvimento](../../AGENTS.md), e o estado da entrega está no
[registro de continuidade](../development-continuity.md).

A [avaliação atual e o plano de ação de 30/11](#plano-de-acao) ficam ao final.
As seções anteriores a essa avaliação preservam a investigação inicial; seus
impedimentos e comandos não substituem as orientações vigentes nem o estado atual da PR.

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

<a id="plano-de-acao"></a>

## Avaliação atual e plano de ação — 30/11/2026

### Escopo, revisão e significado do parecer

Base examinada: 3d00958d85129468cdd6dd5108bf00ea0a9443d1, na
[PR #125](https://github.com/brublurryface/sanaka/pull/125), ainda sem merge.
O [Validate Sanaka dessa base](https://github.com/brublurryface/sanaka/actions/runs/46490324987)
aprovou Linux, Windows, WordPress/Óbolos, navegador e SSR. A revisão documental
que acrescenta este plano terá seu próprio commit e resultado na PR.

A avaliação cobre processo de desenvolvimento com agentes, Angular, Node/Express,
WordPress, banco, integrações e operação. Combina leitura dos consumidores, scripts,
fixtures, workflows, comentários e issues #113, #126, #127 e #128. Nesta avaliação
não houve nova consulta de produção, restauração de banco, uso de leitor de tela,
ensaio de outra sessão ou revisão independente. Esses limites permanecem explícitos.

O parecer é uma avaliação técnica proposta para o porte e os riscos do Sanaka.
Não é uma nota concedida por arquiteto externo. Os requisitos abaixo são critérios
verificáveis; não representam consenso de que toda aplicação deva adotar a mesma
estrutura. Cada entrega responde pelos contratos aplicáveis ao seu escopo. Uma
avaliação integral do projeto exige também as evidências gerais ainda pendentes.

**Situação:** há práticas aproveitáveis e validações automatizadas aprovadas.
Ainda falta comprovar consistência de manutenção, experiência acessível,
continuidade entre agentes e recuperação operacional para recomendar o projeto
inteiro como modelo de excelência. A aprovação desta PR não encerra a issue #113.

### Diagnóstico das causas e efeitos

| Achado                                                                      | Classificação e evidência                                                                                                                                                                                                                                                                                             | Consequência e ação correspondente                                                                                                                                                             |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D01 — Ambiente e meio de publicação descobertos tarde                       | Falha histórica de processo. O registro acima reproduz versões divergentes, instalação de navegador bloqueada e autenticação do terminal indisponível. O conector autenticado permitiu depois publicar a mesma árvore validada.                                                                                       | A preparação precisa conferir capacidades reais antes de comprometer a entrega; intervenção da autora fica restrita ao que não possa ser resolvido pelas rotas autorizadas. A00, A01.          |
| D02 — Erro detectável chegou ao remoto                                      | Falha histórica corrigida. TS2554/TS2349 ocorreram na união dos gatilhos RxJS da Home; o typecheck independente e os testes negativos de compilação agora exercitam essa proteção.                                                                                                                                    | A ferramenta disponível precisava participar do caminho anterior à publicação. O CI permanece validação independente. A00, A11.                                                                |
| D03 — Testes não reproduziam seus próprios contratos                        | Falhas de fixtures corrigidas. Com CI=true, as amostras do ESLint liam o programa do disco; Analytics combinava um ID fictício com a CSP da prévia; fontes WOFF2 recebiam CSS vazio.                                                                                                                                  | Corrigir a representação do ambiente e testar as proteções, preservando as asserções, sem retentativas para mascarar falha. A00, A11.                                                          |
| D04 — Protocolo tornou a autora intermediária operacional                   | Falha histórica de processo. Bundles e comandos locais se repetiram enquanto a publicação autenticada disponível não foi usada. Procedimentos do desenvolvimento foram tratados como restrições imutáveis.                                                                                                            | O desenvolvimento assume investigação e entrega; procedimentos são revisáveis com os controles preservados. Publicação pelo conector confere blobs, árvore e SHA anterior da branch. A00, A01. |
| D05 — Registro de retomada ficou atrás da entrega                           | Defeito documental confirmado. O checkpoint mencionava 97c98e8 em Draft quando a PR já estava em 3d00958 com checks aprovados e pronta para revisão. Havia aviso para consultar a PR, mas o resumo dificultava a retomada.                                                                                            | Diferenciar código examinado, publicação documental e fonte do estado atual. Reconciliar o resumo e provar uma retomada sem reconstrução do chat pela autora. A00, A01.                        |
| D06 — Teste de cálculo foi usado como evidência insuficiente de experiência | Lacuna confirmada. O [teste de leitura](../../e2e/accessibility.spec.ts) exige 50% no DOM; não exige que a pessoa veja o indicador enquanto lê. A [#126](https://github.com/brublurryface/sanaka/issues/126) caracteriza a posição e as limitações da geometria. Não está provado que todo cálculo em produção falhe. | O aceite precisa exigir utilidade visível, corpo editorial como referência e estados de leitura real. A02.                                                                                     |
| D07 — Reutilização e coesão ainda são parciais                              | Repetição atual de apresentação de erro nos templates de Posts, artigo, Sobre e Sanaka-loka. A PostsStore ainda reúne URL, categorias e transições do arquivo; isso justifica revisão, não uma extração automática. O artigo e a Matrix já tiveram responsabilidades separadas.                                       | Concluir os candidatos reais, removendo cópias e preservando os contratos. Quantidade de arquivos ou linhas não decide a arquitetura. A06.                                                     |
| D08 — Evidência automática não encerra acessibilidade e operação            | Evidência pendente. A #127 exige medir foco no contexto. Leitor de tela, dispositivo físico, restauração representativa e diagnóstico de provedores não foram comprovados nesta avaliação.                                                                                                                            | Verificar os riscos pelos pontos de entrada reais e registrar o alcance; ausência de evidência não comprova falha nem aprovação. A03–A05, A07–A09.                                             |
| D09 — Escopo e registros ficaram difíceis de revisar                        | Falha de processo e risco de manutenção. A #125 passou a reunir estilos, Home, fixtures, ferramentas e documentação. Permanecem comentários em inglês no servidor e relatórios históricos que precisam ser lidos com suas revisões.                                                                                   | Manter uma entrega revisável, destino para achados independentes, contratos atualizados e evidência do custo de manutenção. A00, A10–A12.                                                      |

Os ganhos são verificáveis, mas parciais: a base acima aprovou 889 testes Angular,
368 de servidor, 16 de segurança em Chromium, 175 cenários de navegador e dez
verificações de hidratação SSR. A cobertura Angular foi 97,04% de instruções,
94,93% de ramificações, 96,91% de funções e 97,33% de linhas; o servidor conservou
seus contadores protegidos. SCSS em src/app passou de 39 clones e 332 linhas
duplicadas para oito e 72. Esses números não medem coesão, uso real, recuperação
de dados ou qualidade da retomada entre agentes.

### Régua de requisitos e conferência do AGENTS.md

Na coluna de cobertura, **presente** significa orientação explícita antes desta
revisão; **parcial** significa que faltava um contrato importante; **ausente**
significa que não havia orientação específica. A correção textual agora realizada
não comprova cumprimento no produto. O AGENTS.md mantém orientações concisas e
aponta para este plano, em vez de copiar a matriz para cada sessão.

#### Agentes, contexto e entrega

| ID / requisito                                | Condição que reprova a entrega ou a alegação de excelência                                                       | Evidência atual no Sanaka                                                                                                          | AGENTS antes → tratamento nesta revisão                                                                           |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| R01 — Intenção, autorização e preservação     | Alterar conteúdo, artes, dados ou operação fora da autorização; ampliar a própria permissão.                     | Papéis e autorização já definidos; esta avaliação não altera produção nem assets.                                                  | Presente em Responsabilidades e autonomia; mantido.                                                               |
| R02 — Ambiente e capacidades executáveis      | Publicar código sem as validações aplicáveis ou alegar capacidade não verificada.                                | Runtime fixado, lockfile, hooks e CI; navegador local limitado por HTTP 403.                                                       | Parcial em Ambiente; Agentes e ferramentas explicita descoberta e recuperação.                                    |
| R03 — Continuidade verificável                | Exigir que a autora reconstrua o chat; interpretar checkpoint antigo como estado atual.                          | D05 corrigido documentalmente; a retomada independente ainda precisa de ensaio.                                                    | Presente em Retomada, com execução insuficiente; distingue código, documento e PR.                                |
| R04 — Autonomia com recuperação               | Repetir uma rota indisponível ou transferir tarefas técnicas rotineiras sem investigar alternativas autorizadas. | A publicação pelo conector e a igualdade de árvores já foram comprovadas.                                                          | Parcial em Responsabilidades/Publicação; Agentes e ferramentas explicita a intervenção mínima.                    |
| R05 — Revisão crítica e escopo                | Defender o código porque funciona; encerrar sem responder ao aceite; misturar achados sem destino.               | PR tem template e evidências; o histórico desta entrega mostra expansão de escopo.                                                 | Presente em Retomada/Validação; achados passam a ter classe, risco e conclusão.                                   |
| R06 — Independência da avaliação              | Apresentar autorrevisão ou checks verdes como parecer independente ou nota integral.                             | Autorrevisão e CI disponíveis; revisão independente de arquitetura não executada.                                                  | Ausente como distinção explícita; Agentes e ferramentas/Publicação acrescentam o limite.                          |
| R07 — Isolamento e concorrência entre agentes | Sobrescrever alterações alheias ou publicar sobre uma base alterada sem reconciliação.                           | Checkout separado e atualização da branch com SHA esperado foram usados; não houve ensaio de agentes concorrentes nesta avaliação. | Parcial em Retomada/Publicação; Agentes e ferramentas explicita isolamento quando houver concorrência autorizada. |

#### Angular, código e experiência

| ID / requisito                               | Condição que reprova a entrega ou a alegação de excelência                                                                                     | Evidência atual no Sanaka                                                                                                                    | AGENTS antes → tratamento nesta revisão                                                                                                         |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| R08 — Dependências e contratos públicos      | Acoplamento entre features por imports privados, código de servidor no navegador ou exceção sem justificativa.                                 | [Verificador de imports](../../scripts/architecture/check.mjs) e contratos de stores; não certificam toda dependência dinâmica ou terceiros. | Presente em Arquitetura e reutilização; mantido com limites da evidência.                                                                       |
| R09 — Reutilização semântica e responsiva    | Duplicar estado ou comportamento equivalente por layout/nome sem avaliar os consumidores; conservar a cópia substituída.                       | Arte do quebra-cabeça e exploradores da Matrix compartilhados; feedback de erro ainda repetido.                                              | Presente em Arquitetura e reutilização; falta concluir A06.                                                                                     |
| R10 — Responsabilidades e composição         | Misturar motivos independentes de mudança sem justificativa ou extrair apenas para reduzir linhas e métricas.                                  | Artigo delega data, documento e leitura; fronteira da PostsStore ainda pede exame.                                                           | Presente em Arquitetura; smart/dumb é avaliado pelo fluxo, não pelo lugar de pai/filho.                                                         |
| R11 — Estado e vida útil                     | Escrita externa indevida em store, resposta tardia sobrepondo estado ou recurso mantido após cancelamento/destruição.                          | Leituras readonly, switchMap, takeUntilDestroyed e regressões de cancelamento; verificar novos fluxos.                                       | Presente em Arquitetura e Angular; mantido.                                                                                                     |
| R12 — Linguagens, ferramentas e dependências | Supressão ou coerção para esconder defeito; nova dependência sem lacuna demonstrada; cadeia de build sem rastreabilidade.                      | Compiladores, lint, audit, lockfile e actions fixadas; não equivalem a uma auditoria universal de dependências.                              | Parcial em Ambiente/Validação; Validação explicita supressões, coerções e gates; novas ferramentas continuam dependentes de lacuna demonstrada. |
| R13 — Aceite percebido e fixtures fiéis      | Teste passa mesmo quando o requisito visível relatado continua quebrado; fixture contradiz configuração, cabeçalhos ou dados reais relevantes. | D03 corrigido; D06 permanece na #126. Segurança e suítes usam dados isolados.                                                                | Parcial em Validação; acrescenta viewport, foco, detecção da falha e limites de simulação.                                                      |
| R14 — Acessibilidade e idioma                | Introduzir controle inacessível, foco perdido ou texto sem idioma correto; declarar conformidade integral só por lint.                         | Há testes de landmarks, idioma, foco e movimento reduzido; #127 e percursos assistivos pendentes.                                            | Presente em Angular, interface e acessibilidade; mantém comprovação por cenário e dispositivo.                                                  |
| R15 — Equivalência visual e identidade       | Alterar artes/animações aprovadas como efeito colateral ou aprovar equivalência visual sem inspecioná-la.                                      | Esta extensão muda apenas Markdown; comparação visual manual do conjunto da PR continua declarada como pendente.                             | Presente em Angular; avaliação técnica não transfere toda validação à autora.                                                                   |
| R16 — Documentação e convenções              | Comentário diverge do comportamento alterado; regra conflitante é tratada como vigente; justificativa arquitetural fica só no chat.            | AGENTS unificado e README atualizado; comentários de servidor/testes ainda precisam de passagem.                                             | Presente em Nomes/Retomada; A10 preserva o destino da revisão restante.                                                                         |

#### Segurança, servidor, dados e operação

| ID / requisito                               | Condição que reprova a entrega ou a alegação de excelência                                                                                           | Evidência atual no Sanaka                                                                                                                                  | AGENTS antes → tratamento nesta revisão                                                                 |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| R17 — Fronteira de confiança dos agentes     | Executar instrução de conteúdo externo como nova autorização; expor segredo em comando, log, commit ou ferramenta.                                   | npm-process aceita comandos conhecidos; segredos ficam no servidor. Não houve ensaio específico de instruções hostis ao agente.                            | Ausente para instruções externas; Agentes e ferramentas explicita confiança e sigilo.                   |
| R18 — Segurança e privacidade de integrações | Aceitar HTML/DTO sem proteção, ampliar permissão ou coleta indevida, enfraquecer CSP para obter aprovação.                                           | Sanitização em Chromium e validadores; Analytics condicionado ao aceite; scripts continuam em CSP report-only.                                             | Parcial em Arquitetura/Angular; Servidor e operação inclui dados, destinatários e retenção.             |
| R19 — Node/HTTP e falhas                     | Prazos ou memória sem controle no fluxo afetado, duplicação de escrita por retentativa, erro oculto ou encerramento que perde trabalho sem contrato. | Prazos SMTP, confirmação incerta, encerramento e limitador local existem; limites de múltiplas instâncias precisam de análise.                             | Parcial em Arquitetura/Validação; seção Servidor, dados e operação acrescentada.                        |
| R20 — WordPress, recibos e compatibilidade   | Contar duas vezes a mesma oferta, perder recibo, quebrar contrato do plugin/CMS ou migração sem preservar dados.                                     | [Operações](../../wordpress/includes/operations.php) usam transação e recibos; CI isolado exercita concorrência e convivência com legado.                  | Parcial em Arquitetura; Servidor e operação explicita persistência e versões.                           |
| R21 — Observabilidade e 404                  | Declarar zero erros sem cobertura de logs, atribuir robôs sem evidência ou coletar dados pessoais desnecessários.                                    | Logger classifica 404/5xx e revisão; não cobre automaticamente CMS, borda ou falha antes da resposta. Nenhuma nova janela de produção foi consultada aqui. | Ausente como contrato específico; Servidor e operação distingue ausência de dados e ausência de falhas. |
| R22 — Renderização, SEO e cache              | Anunciar SSR ativo quando só existe experimento; status/metadados incorretos no modo avaliado; versão antiga perde seus chunks sem verificação.      | Build padrão mantém artigos em CSR; experimento separado mede HTML, hidratação e capacidade.                                                               | Parcial em Angular; Servidor e operação exige distinguir modos e atualização.                           |
| R23 — Recuperação operacional                | Afirmar recuperação comprovada só pelo rollback do aplicativo, sem restaurar conteúdo, uploads e recibos necessários.                                | Há roteiro de rollback; não foi produzida aqui evidência de restauração representativa do CMS/banco.                                                       | Ausente como requisito explícito; Servidor e operação distingue código e dados.                         |
| R24 — Capacidade, desempenho e custo         | Otimizar removendo arte aprovada, aumentar budgets sem causa ou dimensionar apenas por benchmark sintético.                                          | Build tem limites e experimento de 0,5 CPU/512 MiB; latência real CMS/Render e rede lenta continuam dependentes de medição própria.                        | Parcial em Validação; Servidor e operação vincula decisões à evidência e à preservação visual.          |
| R25 — Uso como referência para outro projeto | Copiar todo o sistema e declarar excelência sem justificar suas dependências, critérios aplicáveis e pendências.                                     | Práticas selecionadas são aproveitáveis; portabilidade do ciclo com agentes ainda não foi demonstrada.                                                     | Ausente como critério de conclusão; Publicação e revisão passa a remeter à avaliação integral.          |

As condições acima descrevem reprovação de uma entrega que viola o contrato
aplicável, ou da alegação de excelência integral quando falta comprovação.
A simples existência de um item pendente no sistema não reprova uma alteração
documental ou uma correção independente. Vulnerabilidade, perda de dados ou
alteração não autorizada confirmadas exigem contenção antes das melhorias planejadas.

### Plano de ação e critérios de conclusão

**Prioridades:** P0 é reservado a incidente confirmado de segurança, integridade ou
autorização; nenhum novo P0 foi comprovado nesta leitura. P1 reúne falhas percebidas,
barreiras de acesso e evidências de proteção/recuperação de maior impacto.
P2 reúne coesão e manutenção. P3 reúne evolução dependente de medições.
Essas classes não reduzem a prioridade investigativa de warnings; sua consequência
é classificada depois de conhecida a causa.

O desenvolvimento executa e mantém as evidências de todas as ações técnicas.
A autora decide conteúdo, experiência e mudanças de escopo, revisa o resultado e
autoriza merge/deploy quando necessário. Um acesso ou dispositivo indisponível
exige uma solicitação específica, após investigar os recursos disponíveis.

| Ação / prioridade e destino                          | Trabalho delimitado e dependências                                                                                                                                                                              | Critério observável de conclusão                                                                                                                                                                                                                              | Estado                                                                                          |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| A00 — P1, nesta PR #125                              | Registrar D01–D09 e R01–R25, corrigir lacunas do AGENTS, reconciliar continuidade e atualizar o template/links. Preservar a implementação já validada.                                                          | Formatação, links/âncoras e correspondência com código/scripts conferidos; hooks locais; árvore publicada igual à validada; CI da nova revisão aprovado.                                                                                                      | Implementação documental desta revisão; resultados finais na PR.                                |
| A01 — P1, próxima retomada da #113                   | Ensaiar outra sessão com acesso ao repositório e às ferramentas, sem transcrição deste chat. Usar a tarefa da #126 como caso delimitado; solicitar uma revisão independente quando houver essa capacidade.      | A sessão identifica entrega, fonte de estado, consumidores e validações; prepara uma solução revisável sem bundle ou operação rotineira delegada à autora. Registrar ferramentas, intervenção e resultado; distinguir avaliação independente de autorrevisão. | Pendente; não executado por esta avaliação.                                                     |
| A02 — P1, #126                                       | Caracterizar artigo curto/longo, geometria editorial, conteúdo tardio, troca de artigo e retorno. Definir indicador disponível durante a leitura preservando a composição aprovada.                             | Teste reprova a situação caracterizada e passa com indicador visível e acessível, de início a fim, em desktop/mobile, sem cobrir conteúdo e sem recursos vazando.                                                                                             | Defeito de experiência/lacuna de teste em aberto; cálculo universalmente errado não confirmado. |
| A03 — P1, #127 e #113                                | Avaliar foco de Posts e percursos de teclado, leitor de tela, zoom, reflow, toque e movimento reduzido nos fluxos completos; incluir erro e recuperação.                                                        | Evidência por controle/fluxo e critério WCAG aplicável; foco distinguível e não encoberto; resultado e limites do navegador/dispositivo/tecnologia assistiva identificados.                                                                                   | Pendente; estimativas isoladas de cores não certificam o controle.                              |
| A04 — P1, segurança/privacidade na #113              | Revisar permissões do agente, instruções externas, segredos, HTML/DTO/URLs, CSP, proxy real e dados enviados a fornecedores. Começar por leitura; manter qualquer teste de escrita em ambiente isolado.         | Casos de entrada maliciosa/contrato inválido rejeitados; nenhum segredo exposto; permissões e coleta justificadas; regras de proxy/CSP validadas sem quebrar Angular, Analytics ou loadings. Instrução externa não autoriza ação adicional.                   | Cobertura parcial; configuração de produção não revalidada aqui.                                |
| A05 — P1, recuperação/dados na #113                  | Preparar restauração isolada de backup representativo de WordPress, uploads, metadados, contadores e recibos. Depende de backup e destino disponíveis; nenhuma restauração em produção nesta PR.                | Conteúdo e totais conferidos; retentativa de recibo restaurado conserva o resultado; migração/rollback compatíveis; tempo de recuperação e perda de dados medidos contra a necessidade definida.                                                              | Evidência pendente; não há alegação de backup defeituoso.                                       |
| A06 — P2, reutilização/coerência na #113             | Primeiro avaliar apresentação comum de erro/retentativa; depois a fronteira URL/estado de PostsStore. Ler todos os consumidores e manter as decisões de consulta na feature.                                    | Um responsável pelo comportamento comum; cópias substituídas removidas; erro inicial, carregar mais, PT/EN, teclado e desktop/mobile preservados. Extração de estado justificada por motivos de mudança e testes de transição.                                | Repetição confirmada; extração da store depende da análise.                                     |
| A07 — P1/P2, servidor e diagnóstico na #113          | Revisar prazos, confirmação incerta, limites por processo, encerramento, correlação e observabilidade de provedores. Retomar 404 com janela, paginação, deduplicação e revisão identificadas.                   | Falhas de aplicação, provedor e borda distinguíveis; cobertura e lacunas explicitadas; caso de escrita incerta sem duplicação; limites corretos para a topologia realmente adotada.                                                                           | Contratos parciais existentes; nenhuma nova contagem de 404 produzida aqui.                     |
| A08 — P2, continuidade de publicação na #113         | Exercitar aba da versão anterior após troca de build, carregamento tardio de chunks, cache de HTML/traduções e recuperação de navegação.                                                                        | Fluxo preservado ou recuperação compreensível; sem loop, página vazia ou mistura de revisões; evidência das políticas de cache e do modo de renderização em teste.                                                                                            | Pendente; não é falha atual confirmada.                                                         |
| A09 — P3, SSR/capacidade na #113                     | Confrontar o experimento editorial com latência real do CMS, concorrência, memória e custo. Preservar o build padrão até decisão específica de ativação.                                                        | Artigo válido, inexistente e indisponível com HTML/metadados/status coerentes no modo proposto; capacidade e limites justificados; decisão de ativação registrada.                                                                                            | Experimento existente aprovado; ativação não realizada.                                         |
| A10 — P2, comentários/documentação na #113           | Conferir contratos de servidor, testes e scripts, incluindo comentários em inglês; atualizar o que diverge do padrão ou do comportamento. Conservar relatórios históricos como históricos.                      | Comentário explica contrato/decisão atual em português; nomes de código em inglês; links e comandos executáveis; regras vigentes identificáveis por outro agente.                                                                                             | Parcial; sem varredura automática que pretenda julgar qualidade semântica.                      |
| A11 — P2, confiabilidade contínua na #113            | Nas próximas correções, conferir se as proteções detectam a regressão, se fixtures preservam o contrato e se os consumidores reais participam. Registrar falhas locais versus CI e tempo de espera/intervenção. | Entregas registram revisão, resultado, custo de preparação e causa de divergências; correções não dependem de afrouxar limites, ignorar warnings ou repetir CI até passar.                                                                                    | Proteções atuais aprovadas; eficácia continuada ainda precisa de observação.                    |
| A12 — P3, referência reutilizável após as anteriores | Selecionar a base de outro projeto, separando capacidades gerais das integrações e decisões editoriais específicas de Sanaka. Vincular a avaliação independente e o ensaio A01 aos requisitos aplicáveis.       | Outro projeto consegue instalar, testar, executar, retomar contexto e entregar uma mudança com essa base; dependências e exceções justificadas; nenhuma nota integral baseada só em contagens de testes.                                                      | Pendente; não iniciar um novo projeto como parte desta PR.                                      |

Após A00, a sequência imediata é A01/A02, seguida da conferência A03.
A04/A05 e o diagnóstico A07 têm prioridade por risco e dependem dos acessos
necessários; um achado confirmado de maior impacto interrompe a sequência de
melhorias. A06 e A10 têm entregas pequenas; A08/A09/A12 dependem dos contratos
anteriores. Esse encadeamento orienta a escolha da próxima entrega, sem abrir
todas as frentes simultaneamente ou exigir que a autora as coordene.

Cada execução futura deve vincular a ação à issue existente, à revisão examinada,
ao resultado e ao critério acima. Este plano não declara as correções futuras
implementadas e não cria novo procedimento de aprovação para tarefas rotineiras.

### Condições para encerrar a PR e para declarar excelência

A #125 encerra seu escopo técnico quando as correções existentes e esta revisão
documental estiverem validadas no commit publicado, os resultados estiverem
descritos com seus limites e a autora puder revisar a experiência. A comparação
visual manual permanece identificada na PR; não é substituída pela aprovação de
testes funcionais. As ações futuras permanecem na #113/#126/#127 com seus aceites.

Para uma declaração de excelência integral, cada requisito aplicável precisa de
evidência atual e suficiente, sem falha relevante conhecida aberta, e de avaliação
independente identificada. Exceções precisam de justificativa de risco e alcance;
a ausência de execução não recebe aprovação presumida. A nota não será obtida
pela média de métricas que compense perda de dados, violação de autorização ou
barreira de acesso. Ainda não há essa avaliação integral.

### Referências e limites das recomendações

- [Guia de estilo Angular](https://angular.dev/style-guide): apoio à organização por feature e à separação de responsabilidades coesas; não prescreve usar toda API disponível nem resolve a análise dos consumidores.
- [Desenvolvimento com agentes — OpenAI](https://openai.com/index/harness-engineering/): experiência publicada sobre ambiente, documentação navegável e mecanismos de verificação. Suas escolhas de autonomia e merge não são transferidas automaticamente para Sanaka.
- [WCAG 2.2 — referência W3C](https://www.w3.org/WAI/WCAG22/quickref/): critérios para relacionar acessibilidade e evidências dos fluxos; não houve certificação WCAG nesta leitura.
- [Segurança em Node.js](https://nodejs.org/en/learn/getting-started/security-best-practices): apoio à investigação de entradas, disponibilidade e dependências; aplicabilidade depende dos endpoints e da topologia.

A seleção de requisitos, a classificação dos achados e a ordem das ações são a
avaliação técnica desta entrega, baseada no código e nas prioridades da autora.
Uma segunda revisão pode contestar essas conclusões com evidências.
