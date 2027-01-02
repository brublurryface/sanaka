# Continuidade do desenvolvimento do Sanaka

Última conferência técnica: 29/12/2026, horário de São Paulo.

As orientações vigentes estão no [AGENTS.md](../AGENTS.md). A descrição da PR
da entrega registra a árvore validada, os commits e o CI. Confira o estado
publicado antes de retomar, pois este arquivo é um registro de validação local.

## Entrega editorial: SSR e descoberta de conteúdo

A solicitação de 02/01/2027 retoma a renderização editorial e a descoberta de
publicações. A branch `feat/editorial-ssr-and-discovery` parte de `be13cb7`,
independente da PR #161 do Storybook. A abertura é documental: nenhum modo de
renderização, cache ou sitemap foi alterado ainda.

### Evidências e diagnóstico

- A ferramenta de pesquisa não conseguiu ler as páginas públicas. No navegador,
  `/sobre` apresentou os nove fragmentos e `/posts` apresentou a lista de
  publicações após a inicialização do Angular.
- [Configuração das rotas](../src/app/server-route-config.server.ts): Home e
  Matrix usam prerender; Sobre, Posts, artigos e Sanaka-loka permanecem em CSR.
  A configuração explica a dependência de JavaScript, sem provar por si só a
  causa de toda recusa da ferramenta de pesquisa.
- [Experimento de artigos](performance/post-ssr-validation-2026-11-18.md):
  com 0,5 CPU e 512 MiB, o p95 do HTML com concorrência 20 foi de 59,3 ms
  em CSR e 2.493,6 ms em SSR. A fixture não mede a latência do CMS real.
- O [sitemap atual](../public/sitemap.xml) contém rotas fixas, mas não os
  endereços individuais dos artigos. A indexação no Google Search Console
  ainda não foi conferida.

### Escopo e critérios de aceite

1. Reaproveitar o SSR de artigos experimental, com a política editorial existente,
   o TransferCache e os contratos de status e metadados. Medir a latência real
   Render–Locaweb antes de ativar o modo em produção.
2. Projetar cache somente de leituras públicas, limitado em memória, com
   expiração, deduplicação de consultas concorrentes, limites de tempo e
   atualização/invalidação diante de publicação, edição e retirada. Excluir
   dados privados, contadores, escritas e falhas; não usar o cache para
   contornar a política editorial. Validar recuperação e alterações no CMS.
3. Entregar no HTML inicial de Sobre, Posts (incluindo a navegação paginada),
   artigos e Sanaka-loka o conteúdo editorial público e links navegáveis,
   sem depender de JavaScript, preservando filtros, hidratação, estados
   interativos, artes, animações e as rotas já pré-renderizadas.
4. Gerar o sitemap a partir das rotas públicas e dos artigos publicados,
   respeitando a política editorial, canonical, paginação e indisponibilidade
   da fonte. Conferir `robots.txt`, `X-Robots-Tag`, idioma, metadados, 404 real
   para conteúdo inexistente e 503 temporário quando a fonte impedir a leitura.
5. Cobrir HTML bruto, links e sitemap em testes de regressão; confirmar
   hidratação sem requisições essenciais duplicadas, fluxos de navegador e
   capacidade com quotas do plano atual. Avaliar custo e latência antes de
   propor infraestrutura adicional. Após deploy autorizado, conferir o site
   diretamente e no Search Console, sem prometer indexação por terceiros.

A implementação e a revisão devem cumprir o
[contrato de renderização editorial](architecture/editorial-rendering.md),
que detalha responsabilidades, reutilização, cache, segurança e evidências.
A revisão documental após a abertura não altera a aplicação.

### Estado da abertura

A conferência do repositório foi feita pelo conector GitHub. O clone local
não foi possível devido à cadeia de certificados não confiável; a validação
do código e a publicação em produção permanecem pendentes. A PR deve
permanecer em Draft até os testes e os critérios de aceite aplicáveis serem
comprovados. Merge e deploy dependem da autora.

Próxima ação: recuperar um checkout validável, reproduzir o HTML entregue
e definir o contrato de cache antes de ligar as rotas SSR.

## Revisão das demonstrações no Storybook

Na PR #147, a revisão de `55709fb` mostrou que isolar peças ainda deixava o
fluxo por conta de quem revisa. Em Matrix → Experimentos guiados, cinco comparações
cobrem os seis estudos. A pessoa pode avançar, reiniciar ou operar os controles.
Os nomes dos exemplos ficam literais nas exportações para que o índice do Storybook
exiba os nomes em português. O tema das prévias em Docs usa o fundo da aplicação.
As tabelas longas têm rolagem local para evitar deslocar toda a documentação.
O clique no cartão antes alterava o endereço da prévia. Agora o roteador usa histórico
em memória e seleciona a história do estudo. O teste cobre o clique pelo menu real.
A ordem do menu fica em `storySorts` na configuração principal, que gera o índice.
Em Avisos → Carregamento, a galeria exibe cinco miniaturas e monta um indicador por vez.
Veja o [roteiro de revisão](architecture/design-system.md).

## Primeira revisão do design system

A branch `feat/design-system-foundations` parte de `05c7324` da PR #146.
Verifique a base no GitHub antes de integrar. A revisão encontrou contraste de
4,36 para 1 nas instruções inativas de Componentes em Chromium. A correção usa
a cor secundária da paleta. O Portal REST agora compartilha o aviso de erro.
O teste de Jogo recebeu texto vazio no Storybook antes da primeira interação.
O catálogo agora carrega o dicionário ativo antes de montar componentes traduzidos.
Site e catálogo verificam Pedra, Tesoura e Pão antes de alterar os seletores.
Veja [tokens e evidências de revisão](architecture/design-system.md#tokens-de-controles).

### Sequência de revisão com a autora

1. Conferir Fundamentos, busca e seletor, contraste das etapas e estados do Portal REST em desktop e mobile. Registrar variações intencionais e ajustes.
2. Completar o inventário de valores recorrentes de tipografia, sombra, movimento e espaço. Extrair somente papéis reutilizados. Revisar os sete candidatos da #113.
3. Revisar a grade, a navegação por etapas e o histórico da Matrix. Separar controles genéricos dos que dependem das regras dos estudos.
4. Documentar contratos, consumidores, estados e limites dos demais componentes. Usar Controls para diferenças de conteúdo.
5. Definir com a autora as referências visuais estáveis. Comparar capturas em ambiente reproduzível e revisar mudanças antes de atualizar as referências.
6. Ampliar a análise de acessibilidade para painéis externos, zoom, teclado e leitor de tela. Registrar o que a automação não cobre.
7. Estender as regras de reutilização com exemplos reais de regressão e casos legítimos antes de bloquear novos padrões.
8. Revisar a identidade do gerenciador do Storybook com a autora. O catálogo já inicia em Fundamentos.
9. Validar a portabilidade com um consumidor Angular independente antes de decidir sobre publicação de biblioteca.

## Catálogo e reutilização

A branch `feat/design-system-governance` parte de `d189c2d` da PR #145.
Confira a base antes do merge. Use `npm run design-system:inventory` e o
[guia do catálogo](architecture/design-system.md#inventário-e-revisão) para revisar
os consumidores. Posts e Portal REST compartilham a busca. O portal mantém a ação
anexada e limita as faíscas à página em telas estreitas. A revisão local comparou
as duas composições no Chromium. **Fundamentos > Portabilidade** demonstra o tema
fictício com o formulário compartilhado. As pendências de paginação e estilos
continuam separadas.

Na [PR #146](https://github.com/brublurryface/sanaka/pull/146), a revisão após
`f1e8a0c` completa a seção Matrix com o catálogo e os seis estudos disponíveis.
Use o menu do Storybook para alternar entre as páginas. Jogo, Padaria e Entregas
executam as mesmas verificações de interação no catálogo e na aplicação.
Signals, Observables e Lifecycle permanecem planejados.

## Contratos de formulário em revisão

Na [PR #145](https://github.com/brublurryface/sanaka/pull/145), a revisão após
`6aac060` adota Contato como referência para os campos e botões da Newsletter.
O [mapa do design system](architecture/design-system.md) registra o botão de envio
e o campo antispam compartilhados. O teste `e2e/form-appearance.spec.ts` compara
as duas páginas em desktop e mobile. Confira no Storybook **Controles > Botão de envio**.

A [PR #144](https://github.com/brublurryface/sanaka/pull/144) entrou em `main` em
`9afd33b`. A branch `fix/shared-form-validation` parte dessa revisão. Contato e
Newsletter aplicam [o contrato de e-mail](architecture/shared-contracts.md#e-mail-de-contato-e-newsletter)
no Angular e no servidor. Nome e Mensagem rejeitam espaços em branco antes do envio.
Os testes locais cobrem os limites de 254 e 255 caracteres e o comportamento dos
avisos nos dois idiomas. Confira a PR da branch para a revisão publicada e o CI.

## Histórico da tipografia secundária

Na [PR #144](https://github.com/brublurryface/sanaka/pull/144), a revisão após
`6682164` substitui a arte de `/matrix/components` pela v4 aprovada pela autora.
O WebP preserva os pixels do PNG de 1942 × 809, o endereço e o enquadramento.
A descrição da PR registra as verificações da revisão publicada.

A [PR #141](https://github.com/brublurryface/sanaka/pull/141) entrou em
`main` em `cc7e7ed`. A branch `refactor/shared-secondary-typography` parte
desse commit. O [mapa](architecture/design-system.md#textos-secundários-e-estados)
registra os consumidores e a comparação no Storybook. A revisão local inclui
listas vazias, cartões, artigos, estudos e formulários. O lockfile atualiza
somente parse5 para 8.1.1 após o alerta de auditoria. A PR registra a árvore
validada e os checks remotos. A revisão visual da autora precede o merge.

## Revisão de CI/CD de 18/12/2026

A [PR #142](https://github.com/brublurryface/sanaka/pull/142) entrou em `main`
em `3b383db`. Contratos, hidratação e capacidade agora têm execuções independentes.
A [validação da PR #141](https://github.com/brublurryface/sanaka/actions/runs/50200350025)
passou em `c8caa75` após a atualização da branch. A entrega de documentação
`docs/ci-review-guidelines` registra os critérios de revisão no AGENTS.md e no
modelo de PR. Consulte as PRs antes de retomar as entregas.

## Última entrega integrada

A [PR #140](https://github.com/brublurryface/sanaka/pull/140) foi integrada em
`dc498a8`. O cabeçalho editorial atende onze rotas.

A [PR #139](https://github.com/brublurryface/sanaka/pull/139) foi integrada em
`4a0d07a`. Os avisos de retentativa usam o mesmo componente e dois alinhamentos.

A [PR #138](https://github.com/brublurryface/sanaka/pull/138) foi integrada em
`dc10129`. O rótulo `sanaka-editorial-label` reúne a tipografia editorial da
[#113](https://github.com/brublurryface/sanaka/issues/113). Site e Storybook
usam os mesmos WOFF2 versionados, com os pesos e subconjuntos originais.
O navegador verifica o carregamento das fontes na origem do site.

A [PR #137](https://github.com/brublurryface/sanaka/pull/137) foi integrada em
`3943937`. Óbolos e Entregas compartilham `matrix-study-tile-grid`. Os
cenários de navegador cobrem seleção, avanço da fila, dimensões e estado vazio.

A [PR #136](https://github.com/brublurryface/sanaka/pull/136) foi integrada em
`2dafae5`. Contato e Newsletter compartilham campos e avisos. No Storybook,
rótulo, ajuda e caixa mantêm a posição ao alternar os estados do exemplo. A
autora confirmou a correção no localhost.

A [PR #133](https://github.com/brublurryface/sanaka/pull/133) foi integrada em
`7b614b2`. O [guia do design system](architecture/design-system.md) reúne a
convenção de nomes, as fontes de implementação e os consumidores. O AGENTS.md
orienta onde consultar esses padrões antes de alterar a interface.

A [PR #132](https://github.com/brublurryface/sanaka/pull/132) foi integrada em
`29701bd`. Ela reuniu os seletores compartilhados de Posts, Jogo e Padaria,
os campos numéricos dos estudos e a sincronização da consulta de Óbolos.
A descrição da PR vincula as verificações do navegador ao commit `1ba2736`.

A [PR #129](https://github.com/brublurryface/sanaka/pull/129), da
[issue #126](https://github.com/brublurryface/sanaka/issues/126), foi integrada
em `86a435c`. A autora confirmou no localhost que o progresso de leitura acompanha
a rolagem nos dois sentidos e que a capa aparece atrás dos controles. Ela informou
ter realizado o deploy. A descrição da PR vincula os testes ao commit `52e7531`.

## Entrega ativa

A branch `feat/editorial-hero-fallback` parte de `dc498a8`. O cabeçalho usa
a constelação aprovada quando falta arte própria. As duas artes
compartilham o mesmo fundo com véu e texto sobreposto. O Storybook reutiliza
a introdução de Sobre, compartilhada com Sanaka-loka. A versão compacta é explícita.
A sombra compartilhada cobre as palavras e links dos onze cabeçalhos com arte,
os textos sobre a cena da Home e os controles sobre a capa de leitura.
A revisão após `1972c92` centraliza a largura, a quebra de linha e as margens
dos onze cabeçalhos, além dos links de retorno e ação. A arte e os tratamentos
próprios dos títulos permanecem nas páginas.
Após a alteração de altura do cabeçalho em `02c9f5e`, a busca de Posts ficou
parcialmente fora da tela ao voltar da categoria pelo teclado. O campo e a
ação de limpar reservam margem de rolagem para a indicação de foco.
Confira os três estados em **Editorial > Cabeçalho**, inclusive a documentação
com um exemplo de cada. Os estudos delegam a escolha ao componente compartilhado.

## Histórico do cabeçalho

A branch `refactor/editorial-hero` parte de `4a0d07a`. O cabeçalho editorial
compartilha arte, prioridade e véu em sete páginas e no quadro de quatro
estudos. Componentes e REST compartilham a introdução e a navegação.
Na entrega inicial havia dois estados em **Editorial > Cabeçalho** no Storybook.
O teste `e2e/editorial-hero.spec.ts` percorre as onze rotas.

## Próximas entregas

Revisar em entregas separadas, nesta ordem:

1. Validação da paginação do WordPress.
2. Sete estilos candidatos a remoção, confirmando usos dinâmicos e responsivos.

## Histórico dos avisos

A branch `refactor/shared-retry-notice` parte de `dc10129`. O componente
`sanakaRetryNotice` reúne seis avisos de Posts, artigo, Sobre e Sanaka-loka.
Cada tela mantém a decisão de qual leitura repetir. O
[guia de arquitetura de Posts](architecture/design-system.md#posts-como-referência-de-arquitetura)
liga essas decisões à página, à store de rota e ao serviço de dados.
O Storybook demonstra os dois alinhamentos em **Avisos > Retentativa**.
A revisão de `07f39b5` eliminou quatro exemplos que variavam só no conteúdo.
Os seis fluxos permanecem nos testes da aplicação. O AGENTS.md registra
a revisão de reutilização antes da implementação e da publicação.

Na [PR #139](https://github.com/brublurryface/sanaka/pull/139), a revisão
de `5ee11d2` identificou cinco apresentações para a mesma ação. A comparação
anterior verificou cada tela com sua versão antiga e preservou a inconsistência.
A autora escolheu o visual de Sanaka-loka para todos os avisos. Apenas Artigo e
Sanaka-loka centralizam a mensagem e o botão. O teste verifica a mesma regra
no catálogo e nas páginas. Em 320 e 1440 px, os seis avisos usam Inter de
16 px e botões com cerca de 52 px de altura. A PR registra a árvore e o CI.
A conferência de consumidores encontrou candidatos anteriores à PR sem
referência direta nos templates ou scripts. Na próxima revisão de estilos da
#113, conferir `sanaka-atmosphere-hero--compact`, `--sanaka-atmosphere-image-opacity`,
`token-template` e os tokens de paleta `--sanaka-fire-deep`, `--sanaka-jewel-blue`,
`--sanaka-jewel-purple` e `--sanaka-samvit-mustard`. Antes de remover qualquer um,
verificar geração dinâmica, consumidores externos e o contrato da paleta.

## Histórico dos controles

A [issue #127](https://github.com/brublurryface/sanaka/issues/127) delimita a
visibilidade do foco no arquivo Posts. O dourado sólido `--sanaka-gold-soft`
foi [aprovado pela autora](https://github.com/brublurryface/sanaka/issues/127#issuecomment-7172850571).
O restante do [plano da #113](architecture/development-process-audit-2026-11-25.md#plano-de-acao)
permanece no registro da auditoria.

No build de `86a435c`, Tab parava no botão de limpar a busca vazia porque
`opacity: 0` e `pointer-events: none` não o retiravam da navegação por teclado.
O contorno das opções de visualização e da retentativa também renderizava
dourado com alfa 0,16. A opção selecionada podia compartilhar as mesmas cores
de borda e texto da opção em foco.

O arquivo de estilos reutiliza o mixin `ring` do Design System. O contorno
sólido identifica o foco da busca, da visualização, da paginação e da
retentativa. O botão de limpar fica fora da sequência de Tab enquanto a busca
está vazia com `visibility: hidden`, seguindo o estado do próprio campo.
Quando recebe foco, mantém o contorno interno e chega à opacidade completa.
Na primeira revisão publicada, o CI mostrou que o contorno externo de
Limpar filtros podia ultrapassar a borda inferior da janela a 320 px.
A execução completa em WebKit encontrou o mesmo recorte ao retirar um filtro.
No layout estreito, o contorno dos controles fica dentro da caixa, pois a
rolagem de foco do navegador considera o limite do próprio controle.

## Evidências e retomada

A [suíte de foco](../e2e/posts-keyboard-focus.spec.ts) percorre Tab, Shift+Tab
e Enter. Cobre busca vazia e preenchida, retorno à busca depois de limpar,
filtros, hover, visualização selecionada, página atual, botão Anterior
desabilitado, carregar mais e retentativa após falhas de carregamento inicial
e de paginação. As fixtures simulam respostas e cabeçalhos do WordPress.
A verificação geométrica considera a janela e o cabeçalho fixo.

Os oito cenários reprovaram a base em Chromium desktop e mobile. A correção
passou nesses cenários e em WebKit com perfil móvel, incluindo a paginação a
320 px CSS, largura equivalente a 1280 px com zoom de 400%.
Os casos da borda inferior alinham os botões de limpar e retirar filtros ao
limite da janela antes do Tab. As capturas e os traces identificaram a falha
nas duas revisões intermediárias.
Na amostragem das capturas desktop da primeira correção, o menor contraste do contorno frente aos
pixels adjacentes foi de 1,27:1 na busca, 2,91:1 no botão de limpar e 1,39:1
na visualização selecionada e na retentativa. Os quatro passaram para
11,72:1, 11,02:1, 11,92:1 e 11,92:1, respectivamente.
A inspeção com leitor de tela e em dispositivo físico integra a avaliação A03.

Na revisão visual no Windows, a autora mostrou o menu nativo azul e recuado
dos filtros e a moldura dupla da busca. Categoria e Subcategoria usam agora
o MatSelect, com as opções do formulário atual e o painel alinhado ao
campo. Os estilos do painel se limitam à classe de Posts no overlay do CDK.
Busca e seletores desenham o foco de 2 px sobre a borda, em vez de abrir
um espaço entre as duas linhas.
O painel aberto usa o mesmo traço de 2 px nas bordas externas. No encontro
entre campo e painel, o traço do campo é a única linha, inclusive quando
o CDK posiciona o painel acima.
A espessura vem do mesmo token Sass de Posts. O clique no rótulo devolve
o foco ao filtro habilitado. Posts importa diretamente MatSelect e MatOption.

O foco interno dos campos vem de um mixin compartilhado por Posts, Contato,
Newsletter, Portal REST, mensagem da Matrix e campos dos seus estudos.
Em Contato, Nome e E-mail ocupam linhas próprias com a largura do formulário.
Nome, E-mail e Mensagem reservam o espaço da mensagem de validação, inclusive
quando ela quebra linha. Exibir o erro mantém as posições dos campos e do
botão. A mensagem visível descreve o campo sem entrar em seu nome acessível.
A caixa desabilitada de Saṃvit fica fora do Tab. Os checkboxes têm tratamento
próprio de foco.

A inspeção de CSS encontrou borda com contorno externo nos campos de Contato
e dos estudos da Matrix. O campo da Newsletter e a entrada do Portal REST
já usam contorno sobre a borda. Na PR #130, Jogo e Padaria ainda usavam
seletores nativos. O teste da revisão em Posts mede a largura e a posição do
painel e exerce seleção, habilitação da subcategoria e Escape.

Em seguida, a autora apontou a seleção azul em Jogo. A busca pelos controles
de seleção na aplicação encontrou dois gestos em Jogo e um produto em Padaria
com a mesma implementação nativa. Os três agora usam o mesmo MatSelect e a
mesma folha de estilo do seletor e painel de Posts. A lógica de cada estudo segue
na própria página. A suíte `matrix-select` verifica a geometria, as cores, a
seleção por teclado, a situação de gesto inválido e o pedido de Padaria.

A retomada recuperou a ordem das entregas, a decisão visual e o critério de
aceite nas issues e no repositório. A implementação e suas verificações foram
feitas pela mesma sessão e registradas como autorrevisão. O ensaio independente
da A01 continua pendente.

## Controles de Óbolos e Padaria

No inventário de Óbolos, a borda selecionada passava de 1 px a 2 px e o aviso
de inspeção mudava as dimensões do item. A borda continua com 1 px nos estados
do inventário. A inspeção muda o fundo e fornece a descrição acessível sem
deslocar os demais itens. O campo de índice e o de quantidade em Padaria
compartilham o controle numérico com setas do tema e preservam a edição e os
passos do campo nativo. O teste `obolos-controls` mede os itens e percorre as
duas formas de ajustar o valor.

A revisão da autora identificou larguras diferentes e a consulta presa ao
último clique. Óbolos e Entregas compartilham uma grade com dimensões iguais
mesmo quando um identificador ou rótulo precisa de mais de uma linha.
Na etapa de consulta, mudar
o índice por clique, digitação ou setas atualiza o destaque e o resultado
na mesma ação. Na organização da caixa, o índice destaca a posição para a
próxima ação. O destaque dos algoritmos continua acompanhando as passagens.

O botão Consultar posição leva a página e o foco até “O que aconteceu?”,
inclusive quando o índice já está atualizado. Repetir a mesma consulta
mantém uma única entrada no histórico. A digitação e as setas atualizam o
resultado enquanto o foco permanece no campo.

## Validação de artigos em 17/12/2026

A branch `fix/isolate-ssr-validation` parte de `dc498a8`. Após o bloqueio
do Docker Hub na [execução da PR #141](https://github.com/brublurryface/sanaka/actions/runs/49896322375),
o [workflow de artigos](../.github/workflows/article-ssr.yml) separa contratos,
hidratação e capacidade. As três verificações continuam obrigatórias. Os builds
repetidos permitem que cada uma termine mesmo se as outras falharem.

Em Linux, execute `npm run build` e `npm run build:ssr:experiment`. Rode os
comandos abaixo em sequência, pois usam as mesmas portas locais.

```sh
node experiments/ssr/benchmark.mjs /tmp/article-contracts.json --contracts-only
npm run test:ssr:hydration
node --test experiments/ssr/runtime.test.mjs
node experiments/ssr/benchmark.mjs /tmp/article-capacity.json --constrained
```

A hidratação requer Chromium do Playwright. Só o último comando exige Docker.
O teste importa o Node do executor e suas bibliotecas locais em uma imagem
temporária. O relatório registra o ID local em `capacityImage` em vez de
digests do registro. Considere a mudança do ambiente ao comparar com medições
históricas. Confira no CI a execução com 0,5 CPU, 512 MiB, swap desabilitado
e a publicação do relatório. A configuração de produção continua inalterada.
