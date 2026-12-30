# Design system do Sanaka

O guia indica onde encontrar o padrão de interface, quem o mantém e quais telas
devem ser verificadas quando ele mudar. A
[auditoria de reutilização](style-reusability.md) preserva o histórico das
extrações. A [issue #113](https://github.com/brublurryface/sanaka/issues/113)
acompanha a evolução do sistema.

## Como encontrar e usar um padrão

Comece pelo papel do controle. Procure, por exemplo, um seletor de opções e seu
estado aberto, mesmo que o nome usado na tela seja categoria, gesto ou produto.
Localize a implementação no mapa abaixo e confira seus consumidores antes de
escolher uma classe, um mixin ou um componente. Defina o que a tela precisa
acrescentar e registre na PR o alcance da mudança e os estados verificados.

Os componentes de interface recebem dados e emitem intenções. A página, a
store ou o serviço decide o efeito da ação conforme sua responsabilidade. O
seletor desenha e anuncia uma escolha. Posts usa a escolha como filtro, Jogo
como jogada e Padaria como produto do pedido. As regras de dependência ficam em
[arquitetura e estado](../architecture-boundaries.md).

## Convenção de nomes

| Escopo                                 | Convenção                                                                                          | Exemplos em uso                                                                       |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Padrão público de interface do Angular | `sanaka-<papel>` para classes. Uma implementação identificável reúne a regra compartilhada.        | `sanaka-select`, `sanaka-select-panel`, `sanaka-editorial-label`                      |
| Família de funcionalidades             | O nome identifica o domínio e o papel. Para novos padrões dos estudos, use `matrix-study-<papel>`. | `matrix-study-tile-grid`, `matrix-study-host` e o componente `app-study-number-field` |
| Tela ou componente local               | O nome identifica o bloco. Use `__element` para partes e `--modifier` para variantes.              | `posts-header__title`, `contact-message__footer`, `newsletter__fields`                |

O cabeçalho de Posts usa `sanaka-editorial-label` sem espaçamento próprio.
A classe local `posts-header__title` limita a largura e equilibra as linhas
do título. O rótulo compartilhado usa os tokens `--sanaka-type-editorial-label-*` em
[`styles.scss`](../../src/styles.scss).

O site e o Storybook usam as mesmas fontes WOFF2. As famílias, os pesos e os
subconjuntos de caracteres são definidos em
[`_fonts.scss`](../../src/styles/_fonts.scss). Os binários e as licenças ficam em
[`public/fonts`](../../public/fonts), e os tamanhos e hashes originais em
[`font-assets.json`](../../testing/font-assets.json). A produção e o build
carregam essas fontes sem consultar o Google Fonts.

Os rótulos do explorador de código, dos nós da Matrix e da janela de óbolos
combinam a classe compartilhada com ajustes locais de tamanho ou
espaçamento entre letras. Em Sobre, as classes
`about-story__excerpt` e `about-destination__intro` identificam a prosa.

Ao criar uma variante, dê nome à diferença concreta, como `--compact` para uma
apresentação compacta. Para estados acessíveis, derive o estilo do atributo ou da
pseudoclasse disponível quando ele expressar o estado correto, como
`:focus-visible`, `[aria-expanded='true']` e `[aria-pressed='true']`. Um
destaque que representa papéis diferentes entre telas pode ter um nome visual,
com a semântica definida por cada consumidor.

Nomeie arquivos Sass pela regra que fornecem. Em
[`_focus-indicator.scss`](../../src/styles/_focus-indicator.scss), o namespace
`focus` e o mixin `field-ring` identificam o contorno de campo. Mantenha o Sass
local junto do componente responsável. Classes de integração do Angular
Material e do WordPress pertencem às respectivas superfícies. O prefixo
`app-` em tags Angular identifica a aplicação. Seu escopo de reuso se lê
pela localização do componente e pelos consumidores.

Para tokens, diferencie o nome de paleta, como `--sanaka-gold-soft`, do papel
visual. `--sanaka-color-focus` é um exemplo proposto de token semântico. Seu
valor poderia apontar para o dourado atual, preservando a possibilidade de
outro tema fornecer uma cor diferente.

## Mapa de padrões em uso

O mapa toma como referência o código integrado em `29701bd` pela
[PR #132](https://github.com/brublurryface/sanaka/pull/132). As referências
apontam para os arquivos que passam a manter os padrões.

| Padrão                           | Implementação responsável                                                                                              | Consumidores e contrato                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Paleta, tipografia e espaçamento | [Tokens em `styles.scss`](../../src/styles.scss) e [mixins editoriais](../../src/styles/_editorial-typography.scss)    | A aplicação consome `--sanaka-*`. Rótulos, títulos e introduções podem combinar o papel compartilhado com espaçamento próprio da tela.                                                                                                                                                                                                                                                                                                                                                                                               |
| Cabeçalho editorial              | [EditorialHero](../../src/app/shared/editorial-hero/editorial-hero.ts)                                                 | Posts, Sobre, Contato, Sanaka-loka, catálogo Matrix, Componentes, REST e quadro dos estudos.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Títulos e seção editorial        | [Classes públicas em `styles.scss`](../../src/styles.scss)                                                             | [Posts](../../src/app/pages/posts/posts.html), [Sobre](../../src/app/pages/about/about.html), [Contato](../../src/app/pages/contact/contact.html), [Matrix](../../src/app/pages/matrix/catalog/matrix-catalog.html) e [Sanaka-loka](../../src/app/pages/sanakaverse/sanakaverse.html) usam a família `sanaka-atmosphere-*` e rótulos editoriais. Sobre, Matrix e Sanaka-loka também usam a composição `sanaka-section-heading`.                                                                                                      |
| Foco de campo                    | [`focus.field-ring`](../../src/styles/_focus-indicator.scss)                                                           | [Busca de Posts e REST](../../src/styles/_search.scss), [Newsletter](../../src/app/pages/posts/newsletter-signup/newsletter-signup.scss), [Contato](../../src/app/pages/contact/contact.scss), [Matrix Componentes](../../src/app/pages/matrix/matrix.scss), [Portal REST](../../src/app/pages/matrix/rest-api/rest-api-portal.scss), [estudos](../../src/styles/_matrix-studies.scss) e [seletor](../../src/styles/_select.scss). O contorno sobrepõe a borda. Fundo, dimensões e validação seguem os contratos de cada consumidor. |
| Seletor de opções                | [Campo e painel em `_select.scss`](../../src/styles/_select.scss)                                                      | [Categoria e Subcategoria de Posts](../../src/app/pages/posts/posts.html), [dois gestos de Jogo](../../src/app/pages/matrix/studies/jogo/jogo-lab.html) e [Produto de Padaria](../../src/app/pages/matrix/studies/padaria/padaria-lab.html).                                                                                                                                                                                                                                                                                         |
| Campo numérico dos estudos       | [`StudyNumberField`](../../src/app/pages/matrix/studies/shared/study-number-field.ts)                                  | [Índice em Óbolos](../../src/app/pages/matrix/studies/obolos/obolos-lab.html) e [Quantidade em Padaria](../../src/app/pages/matrix/studies/padaria/padaria-lab.html). O componente fornece digitação e setas e emite o valor. A página decide quando consultar ou enviar.                                                                                                                                                                                                                                                            |
| Grade de itens dos estudos       | [`matrix-study-tile-grid` em `_matrix-studies.scss`](../../src/styles/_matrix-studies.scss)                            | [Inventário de Óbolos](../../src/app/pages/matrix/studies/obolos/obolos-lab.html) e [fila de Entregas](../../src/app/pages/matrix/studies/entregas/entregas-lab.html) compartilham a grade, a tipografia de apoio e o destaque visual. Óbolos anuncia a seleção com `aria-pressed`. Entregas identifica a próxima encomenda pelo texto.                                                                                                                                                                                              |
| Ocultação visual acessível       | [Classe `visually-hidden`](../../src/styles.scss) e [mixin de anúncio](../../src/styles/_accessible-announcement.scss) | A classe atende elementos de Posts, Newsletter e Óbolos. O mixin atende regiões de anúncio no Portal REST e no explorador da Matrix. Os dois contratos estão registrados na [auditoria de estilos](style-reusability.md).                                                                                                                                                                                                                                                                                                            |

Outros padrões com consumidores identificados:

- [Aviso de retentativa](../../src/app/shared/retry-notice/retry-notice.ts).
  Posts, artigo, Sobre, Sanaka-loka e Portal REST usam `sanakaRetryNotice`. A
  [folha de ações editoriais](../../src/styles/_editorial-actions.scss)
  define `sanaka-retry-message` e `sanaka-outlined-button`. A única variação
  do aviso é o alinhamento de texto e botão. Use o modificador
  `sanaka-retry-notice--centered` em Artigo e Sanaka-loka.
- [Campo e aviso de formulário](../../src/app/shared/form-field/form-field.ts).
  Contato e Newsletter usam `sanakaFormField` e as classes `sanaka-form-field__label`
  e `sanaka-form-field__control` do [Sass compartilhado](../../src/styles/_form-field.scss).
  O componente reserva a altura do aviso traduzido e fornece a descrição do
  controle. A Newsletter reaproveita o aviso no checkbox de consentimento e
  mantém a informação de privacidade na descrição do e-mail.
  A validação de e-mail usa [o contrato de entrada](shared-contracts.md#e-mail-de-contato-e-newsletter)
  em ambos os formulários e nos respectivos endpoints. O componente visual recebe
  a mensagem traduzida e o estado de erro de cada formulário.
- [Botão de envio](../../src/app/shared/form-field/form-submit.ts). Em Contato e Newsletter,
  use `button[sanakaFormSubmit]` com o texto traduzido e a propriedade `disabled`.
  O componente mantém o botão HTML, a seta decorativa e a classe `sanaka-form-submit`.
  O [Sass dos formulários](../../src/styles/_form-field.scss) reúne as medidas, a tipografia
  e os estados de interação de Contato. A grade da Newsletter posiciona o botão sem
  redefinir a aparência do campo ou da ação.
- [Campo antispam](../../src/app/shared/form-field/form-honeypot.ts). Use
  `div[sanakaFormHoneypot]` com `[control]="form.controls.website"` e o rótulo interno.
  O controle permanece no formulário, oculto e fora da ordem de foco. A decisão sobre
  o envio permanece no servidor.
- [Layout e símbolo editorial](../../src/styles/_editorial-layout.scss).
  Saṃvit e 404 usam `layout.encounter-shell`. O Hamsa do artigo e o cookie do
  rodapé usam `layout.editorial-symbol` em seus próprios componentes.
- [Indicador de carregamento](../../src/app/shared/loading-indicator/loading-indicator.ts).
  O [componente raiz](../../src/app/app.html) apresenta a arte de carregamento de
  página. Posts e Sanaka-loka também usam o indicador em ações locais. O
  [registro de carregamento](../../src/app/shared/loading-indicator/page-loading.ts)
  informa o estado da página que o componente raiz apresenta.
- [Explorador de código da Matrix](../../src/styles/_matrix-code-explorer.scss).
  [Componentes](../../src/app/pages/matrix/code-carousel/code-carousel.html) e
  [REST](../../src/app/pages/matrix/rest-api/code-explorer/rest-code-explorer.html)
  usam o mesmo quadro. O
  [visualizador dos estudos](../../src/app/pages/matrix/studies/shared/study-step-viewer.html)
  reutiliza o estilo da janela de código para exibir a passagem do histórico.

### Cabeçalho editorial

Use `sanakaEditorialHero` no próprio `header` ou `section`. A página associa
`aria-labelledby` ao título projetado e fornece `image` com URL, dimensões e
alternativa traduzida. O componente define o carregamento prioritário, o véu e a
fonte opcional para telas até 700 px. Quando `image` é omitido ou recebe `null`,
a constelação decorativa usa o mesmo enquadramento responsivo, véu e posição
do texto da arte personalizada. A opção `[compact]="true"` tem prioridade
sobre a imagem e exibe apenas o conteúdo. O Storybook demonstra cada composição
uma vez em **Editorial > Cabeçalho**.

O [estilo comum dos cabeçalhos](../../src/styles/_editorial-hero.scss) define a
tipografia e a margem do `h1` diretamente em `sanaka-atmosphere-shell`. O rótulo
usa `sanaka-editorial-label`. Em `sanaka-editorial-intro`, o texto começa a
1,25 rem do título, preserva as quebras da tradução e se adapta à tela.
O token `--sanaka-measure-hero-intro` limita a largura a 42 rem ou 48 rem
a partir de 1100 px. Componentes preserva a cor de introdução mais suave
com `--sanaka-hero-intro-color`.

Use `sanaka-editorial-back` para voltar ao catálogo da Matrix e
`sanaka-editorial-action` para a ação do cabeçalho de Posts, Componentes e REST.
A página define o destino, o fragmento e a abertura em nova aba. O link para
outro estudo no fim da página mantém sua apresentação local.

Sobre, Sanaka-loka e o Storybook usam [EditorialIntro](../../src/app/shared/editorial-hero/editorial-intro.ts).
O componente recebe o prefixo de tradução e o identificador do título. Ele
compartilha rótulo, título em marfim com destaque dourado e introdução projetada.
O texto sobre a arte herda as quatro camadas de `--sanaka-shadow-on-artwork`
de `sanaka-atmosphere-shell`, inclusive links e palavras com contorno. Não
substitua a sombra nos filhos. A Home usa `sanaka-atmosphere-copy-shadow` nos
textos sobre a cena. No artigo, os controles usam o mesmo token enquanto
estiverem sobre a capa. O título permite
quebras adicionais quando a largura disponível é insuficiente.

Só Componentes e REST usam [ExperimentIntro](../../src/app/pages/matrix/experiment-intro/experiment-intro.ts).
As páginas definem o prefixo de tradução, o identificador do título, a rota e o
fragmento. A introdução mantém os links nativos e as setas decorativas.
A variante `matrix-hero--compact` preserva apenas o contorno do título de REST. O catálogo
e os estudos mantêm conteúdo próprio.

### Textos secundários e estados

O [Sass compartilhado](../../src/styles/_secondary-typography.scss) define a
tipografia. A página mantém o alinhamento, a distância entre blocos, a tradução
e os anúncios. Aplique a classe ao texto que recebe o estilo. Evite selecionar
todo elemento com `role="status"`, pois os estudos também anunciam explicações.

| Papel                         | Classe                                           | Consumidores                                                                   |
| ----------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------ |
| Ausência de conteúdo          | `sanaka-empty-state`                             | Posts, artigo ausente, Sanaka-loka, Óbolos e Entregas                          |
| Contagem informativa          | `sanaka-counter`                                 | Livros, pagamentos, passagens e demonstração de retentativa                    |
| Instrução                     | `sanaka-supporting-text`                         | Contato, Newsletter, Jogo, Óbolos, Entregas e Padaria                          |
| Resumo de card                | `sanaka-description`                             | Posts e catálogo da Matrix                                                     |
| Retorno de envio              | `sanaka-feedback` com `--success` ou `--error`   | Contato e Newsletter                                                           |
| Informação complementar       | `sanaka-metadata`                                | Data e tempo do artigo, privacidade e consentimento                            |
| Informação em espaço reduzido | `sanaka-metadata` com `sanaka-metadata--compact` | Data do card, percentual de leitura, legenda dos Óbolos, caixas e total da API |

Preserve a hierarquia do número editorial de Óbolos e do indicador dourado
de trecho do explorador. Para a validação por campo, use `sanakaFormField`,
que reserva o espaço da mensagem mesmo enquanto ela está oculta.

Em **Tipografia e estados > Textos secundários**, a
[comparação](../../storybook/secondary-typography.stories.ts) usa as classes
da aplicação. Edite os textos em Controls. As duas variantes de metadados
recebem o mesmo conteúdo para facilitar a comparação.

## Exemplo de referência do seletor

O trecho a seguir vem do [filtro Categoria em Posts](../../src/app/pages/posts/posts.html).
Ele combina o rótulo acessível e o controle do formulário com as duas classes
do padrão. O painel do CDK é renderizado fora da árvore do campo e recebe
`sanaka-select-panel` por `panelClass`. `disableOptionCentering` é parte da
configuração usada pelos cinco controles auditados.

```html
<mat-select
  #categoryInput
  id="posts-category"
  class="sanaka-select"
  aria-labelledby="posts-category-label"
  panelClass="sanaka-select-panel"
  disableOptionCentering
  [formControl]="categoryControl"
>
  <mat-option value="">{{ 'posts.filters.allCategories' | transloco }}</mat-option>
  @for (category of rootCategories(); track category.id) {
  <mat-option [value]="category.slug">{{ category.name }}</mat-option>
  }
</mat-select>
```

O rótulo `posts-category-label` está no mesmo template. A página fornece as
opções e trata a escolha. Ao alterar o padrão, verifique o nome acessível,
teclado, foco, desabilitação quando aplicável e a largura e o contorno do
painel acima e abaixo do campo. Os testes em [Posts](../../e2e/posts-keyboard-focus.spec.ts)
e [Matrix](../../e2e/matrix-select.spec.ts) exercitam o resultado nos consumidores reais.

## Posts como referência de arquitetura

Siga uma falha em **Carregar mais**. O leitor precisa continuar vendo os
artigos já exibidos e recuperar a página que falhou com uma única ação.

1. O [template de Posts](../../src/app/pages/posts/posts.html) mantém os cartões
   e mostra o aviso quando `hasLoadMoreError()` é verdadeiro. O componente
   `sanakaRetryNotice` recebe `message` e `actionLabel` traduzidos, apresenta um
   `role="alert"` com botão nativo de tipo `button` e emite `retryRequested`.
   Trocar o idioma atualiza os dois textos sem disparar outra consulta.
2. A [página](../../src/app/pages/posts/posts.ts) encaminha a ação a
   `PostsStore.retry()`. Também conecta os controles à store, aplica 300 ms de
   espera à busca e lê modo, página, categoria e tag da rota. A
   [configuração de rotas](../../src/app/pages/posts/posts.routes.ts) fornece
   uma store comum à lista contínua, à paginada e ao artigo.
3. A [store](../../src/app/pages/posts/posts.store.ts) aplica as
   [regras de URL](../../src/app/pages/posts/post-query.ts) ao ativar a rota.
   Seus comandos mudam o estado exposto para leitura. Em uma retentativa,
   `hasLoadMoreError()` determina se a resposta será anexada ou substituirá
   a lista. `switchMap` cancela a assinatura anterior quando a consulta muda.
   Ao anexar os resultados, a store elimina duplicatas.
4. O [serviço de dados](../../src/app/pages/posts/data-access/wordpress-posts.service.ts)
   consulta o WordPress, aplica a política editorial, verifica a resposta e usa o
   [mapeador](../../src/app/pages/posts/data-access/wordpress-post-mapper.ts)
   para entregar modelos à aplicação. O aviso desconhece a URL, o formato da
   resposta e a paginação.

O padrão visual vem de Sanaka-loka. Mensagem e botão usam Inter de `1rem`
com entrelinha de `1.5`. O botão tem fundo escuro, borda dourada de 1 px e
espaço interno de `0.8rem 1rem`. A distância até a mensagem é de `2rem`.
O foco do botão usa o contorno marfim de 1 px com afastamento de 5 px.
A largura acompanha o texto traduzido. A tela pode posicionar o conjunto,
sem redefinir tipografia, moldura ou dimensões do botão.

| Consumidor                                                       | Alinhamento | Ação da tela                                                           |
| ---------------------------------------------------------------- | ----------- | ---------------------------------------------------------------------- |
| Posts, consulta inicial                                          | Esquerda    | Repetir a consulta atual.                                              |
| Posts, carregar mais                                             | Esquerda    | Recuperar a página pendente e preservar a lista.                       |
| Posts, categorias                                                | Esquerda    | Consultar as categorias e repetir a lista apenas se ela também falhou. |
| [Artigo](../../src/app/pages/posts/post-detail/post-detail.html) | Centro      | Consultar o artigo. Quando ele não existe, oferecer o link de retorno. |
| [Sobre](../../src/app/pages/about/about.html)                    | Esquerda    | Recarregar os ciclos do quebra-cabeça.                                 |
| [Sanaka-loka](../../src/app/pages/sanakaverse/sanakaverse.html)  | Centro      | Recarregar a coleção com a ação “Tentar reunir os volumes”.            |

Use o componente quando a falha de leitura pede um alerta com botão próprio.
As mesmas classes atendem estruturas que precisam manter seu contrato acessível.
A paginação de livros preserva o botão e `aria-controls`. A
[Newsletter](../../src/app/pages/posts/newsletter-signup/newsletter-signup.html)
anuncia a disponibilidade como estado. O
[portal REST](../../src/app/pages/matrix/rest-api/arcane-portal/arcane-portal.html)
mantém o anúncio próprio e a ação fora da área circular. A
[janela de óbolos](../../src/app/pages/posts/post-detail/sanaka-obolo-dialog/sanaka-obolo-dialog.html)
mantém a descrição do diálogo. Tentar novamente consulta o contador. Somente a
ação de oferta envia o óbolo.

O [teste visual compartilhado](../../testing/retry-appearance.ts) verifica o
padrão nos exemplos do Storybook e nos consumidores reais. Compare os avisos
entre si ao alterar o componente, inclusive em telas estreitas.

Confira a [recuperação e a troca de idioma](../../e2e/external-responses.spec.ts)
e o [foco na lista e na paginação](../../e2e/posts-keyboard-focus.spec.ts) ao
alterar esse contrato.

### Migração dos estilos de retentativa

| Regra anterior                                                                              | Regra vigente                                                                                                |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `RetryAppearance`, `appearance` e os seletores `data-appearance` da primeira versão         | `sanakaRetryNotice` aplica o padrão. Somente o alinhamento admite `sanaka-retry-notice--centered`.           |
| `surface-action` e estilos locais do botão de nova tentativa, incluindo `newsletter__retry` | `sanaka-outlined-button` usa o desenho original de Sanaka-loka. A mensagem usa `sanaka-retry-message`.       |
| `about-feedback--error` e `sanakaverse-feedback--error`                                     | O papel acessível `alert` identifica o aviso. O estado vazio continua com `status`.                          |
| `text-action` e `centered-action`                                                           | Limpar filtros e voltar à lista após um artigo ausente continuam locais. São ações distintas da retentativa. |

As classes de layout de cada página continuam responsáveis por largura, posição na
grade e espaço externo. Aplique o padrão ao controle de repetir a leitura.
Enviar uma inscrição, ofertar um óbolo e abrir uma nova busca mantêm seus
controles próprios.

## Catálogo interativo

Execute `npm run storybook` e acesse <http://localhost:6006>. Em **Controles >
Seletor**, há quatro exemplos com dados locais: Padrão, Com seleção, Painel
aberto e Desabilitado. A aba de documentação indica as classes e a configuração
do Angular Material usadas pelas telas.

Em **Controles > Campo de formulário**, o exemplo usa o componente real nos
estados padrão, com aviso e com aviso em duas linhas. Projete o controle nativo
com seu rótulo. Passe `errorId` único, o texto traduzido em `error` e a condição
de exibição em `invalid`. Ligue `aria-invalid` a `invalid()` e
`aria-describedby` a `describedBy()` da referência `sanakaFormField`.
`descriptionId` pode indicar uma descrição que precisa continuar associada
ao campo em ambos os estados. A tela mantém a validação e o envio.

Em **Controles > Botão de envio**, o [exemplo](../../storybook/form-submit.stories.ts)
mostra o botão disponível e durante o envio. Use Controls para variar o texto
e Tab para inspecionar o foco. O catálogo não faz requisições de formulário.

Em **Avisos > Retentativa**, os [dois exemplos](../../storybook/retry-notice.stories.ts)
mostram os alinhamentos **Padrão** e **Centralizado**. Edite `message` e
`actionLabel` em Controls. Use Tab para chegar ao botão e Enter ou Espaço
para acionar uma tentativa. O contador é um recurso de demonstração local.
Como informação de apoio, usa `--sanaka-type-interface-meta-size`, o mesmo
tamanho do indicador de trecho no explorador da Matrix. As páginas recebem
apenas a mensagem e a ação.

O [exemplo Angular](../../storybook/select.stories.ts) usa `MatSelect`,
`MatOption` e o [Sass da aplicação](../../src/styles.scss). O catálogo pode
ser usado sem subir o servidor do Sanaka ou acessar o WordPress. Ele tem um
build próprio em `dist/design-system`, gerado por `npm run build:storybook`.
`npm run test:storybook` exercita esse build no Chromium desktop e no
WebKit com perfil móvel. Para instalar os navegadores localmente, use
`npx playwright install chromium webkit`.

## Tokens de controles

Em **Fundamentos > Controles**, o [exemplo](../../storybook/control-tokens.stories.ts)
consulta as propriedades computadas de `:root` ao montar a página. A fonte dos
valores é [styles.scss](../../src/styles.scss). Ao mudar a identidade, preserve
os papéis das cores e revise o contraste em cada estado.

| Prefixo             | Responsabilidade                                                                             | Onde conferir                     |
| ------------------- | -------------------------------------------------------------------------------------------- | --------------------------------- |
| `--sanaka-control-` | Superfície e contorno comuns à busca e ao seletor em repouso, além da transição de controles | Posts, Jogo e Padaria             |
| `--sanaka-search-`  | Espaço, ação de limpeza, foco e variante com botão                                           | Posts e Portal REST               |
| `--sanaka-select-`  | Tipo e medidas do seletor, inclusive o texto das opções no painel                            | Posts, Jogo e Padaria             |
| `--sanaka-form-`    | Campos, avisos e envio                                                                       | Contato, Newsletter e tema Jardim |

O seletor recebe o contorno por dentro, enquanto a busca usa uma borda. A
composição com botão da Matrix usa superfície própria para a junção. Mantenha
a largura da área de limpeza dentro da reserva lateral do texto. Confira a
navegação com teclado, a preferência de movimento reduzido e a largura do painel.

## Evidências visuais e acessibilidade

O [teste de formulário](../../storybook/form-field.spec.ts) compara o recorte do
campo na mesma execução, com e sem aviso. A posição dos elementos vizinhos tem
verificação separada. A comparação detecta deformações entre estados. Uma
mudança comum a todos os estados ainda exige revisão contra a versão aprovada.

O [teste de padrões](../../storybook/patterns.spec.ts) executa axe-core na raiz
do exemplo após as transições. As regras automatizadas abrangem critérios de
nível A e AA das WCAG 2.0 e 2.1 nos exemplos registrados e nos estados simulados
do portal. Elementos fora da raiz, casos inconclusivos e a experiência de
leitura precisam de revisão manual. O painel do seletor, montado fora da raiz,
tem verificações próprias de teclado, contraste de estilos e alinhamento.

Ao repetir uma consulta no portal, o aviso compartilhado anuncia o erro.
A região de atualização do portal fica vazia nesse estado para evitar anúncio
duplicado. A página recupera a consulta enviada mesmo após editar o campo.

## Inventário e revisão

Execute `npm run design-system:inventory` antes de editar. Ele lista os componentes
compartilhados, seus exemplos ou testes de integração e os usos diretos encontrados nos
templates. Para conferir um padrão, procure também pelo elemento, papel e comportamento.
Bindings dinâmicos, aliases, seletores genéricos e efeitos da cascata exigem revisão no
navegador. Serviços, stores e contratos de dados continuam nos testes da aplicação.

| Exemplo no catálogo                      | Implementação e consumidores                                                                                                       | O que comparar                                                                                                                                               |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Controles / Busca                        | [SearchField](../../src/app/shared/search-field/search-field.ts) e [estilos](../../src/styles/_search.scss) em Posts e Portal REST | O campo recebe o foco após limpar. Posts controla a pesquisa pela rota. O portal mantém o botão unido com `sanaka-search--joined` e decide quando consultar. |
| Matrix / Experimentos guiados            | [Comparações](../../storybook/matrix-pieces.stories.ts)                                                                            | Compare duas respostas à mesma entrada. Siga o roteiro ou explore os controles livremente.                                                                   |
| Matrix / Páginas completas / Portal REST | [Portal](../../storybook/portal.stories.ts) com a introdução do experimento                                                        | Campo, botão, resposta vazia, espera, arte local e recuperação após 503. Veja o [contrato do Portal](../../storybook/portal.mdx).                            |
| Matrix / Páginas completas / Catálogo    | [Catálogo](../../storybook/catalog.stories.ts)                                                                                     | A ordem e os destinos correspondem aos estudos disponíveis. Os planejados ficam sem links.                                                                   |
| Matrix / Páginas completas / Componentes | [Componentes](../../storybook/components.stories.ts)                                                                               | Envie uma mensagem e confira a resposta do filho, o guia e o código.                                                                                         |
| Matrix / Páginas completas / Jogo        | [Jogo](../../storybook/jogo.stories.ts)                                                                                            | Compare os dois seletores, o foco pelo teclado, a entrada inválida e o resultado da rodada.                                                                  |
| Matrix / Páginas completas / Entregas    | [Entregas](../../storybook/entregas.stories.ts)                                                                                    | Verifique tamanho dos cartões, destaque da próxima encomenda e fila vazia.                                                                                   |
| Matrix / Páginas completas / Padaria     | [Padaria](../../storybook/padaria.stories.ts)                                                                                      | Selecione um produto, envie um pedido e confira o bloqueio até receber a resposta simulada.                                                                  |
| Matrix / Páginas completas / Óbolos      | [Óbolos](../../storybook/studies.stories.ts) com os componentes dos estudos                                                        | Quadro, grade, número, seleção, explicação, etapas, histórico e código devem acompanhar a interação.                                                         |
| Avisos / Cookies                         | [Consentimento](../../storybook/consent.stories.ts) da aplicação                                                                   | A decisão fica em memória no catálogo. Persistência pertence ao fluxo real.                                                                                  |
| Avisos / Carregamento                    | [Indicador](../../storybook/loading.stories.ts) da aplicação                                                                       | Escolha uma das cinco artes na galeria. Compare o indicador em uso e a preferência por movimento reduzido.                                                   |
| Fundamentos / Identidade                 | [Referências visuais](../../storybook/foundations.stories.ts)                                                                      | Confira as cores, a tipografia e as medidas a partir das propriedades de [estilos globais](../../src/styles.scss).                                           |

Comece em **Matrix → Experimentos guiados**. O [comparador do catálogo](../../storybook/comparison.ts)
organiza duas saídas e permite mudar da demonstração guiada para o uso livre.
O último passo oferece recomeçar. Os [exemplos](../../storybook/matrix) usam os controles e as regras do site.

| Experimento      | O que observar                                                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Óbolos e Padaria | O mesmo campo envia a posição de uma moeda e a quantidade de pães. Zero é uma posição válida. Cada pedido usa o estoque inicial. |
| Entregas         | Mude a quantidade e retire os pacotes para comparar fila e pilha.                                                                |
| Jogo             | Compare o mesmo gesto nas regras de três e cinco gestos.                                                                         |
| Componentes      | Edite o rascunho depois do envio. Veja qual mensagem o filho devolve e como o código acompanha o guia.                           |
| Portal REST      | Compare os parâmetros de texto e de identificador no inspetor. A resposta é simulada.                                            |

**Matrix → Páginas completas** monta os estudos com a [configuração compartilhada](../../storybook/matrix-page.ts).
Os cartões do catálogo selecionam o exemplo correspondente dentro do Storybook. Os links preservam os endereços da aplicação.
Para publicar um estudo de [MATRIX_EXPERIMENTS](../../src/app/pages/matrix/matrix-experiments.ts),
registre o exemplo `matrix-<id>--default` e cubra a interação principal.
Óbolos e Portal REST preservam os IDs anteriores. O teste compara o registro com os estudos
disponíveis, verifica o carregamento das artes e reaproveita as [interações da aplicação](../../testing/matrix-interactions.ts).

O [registro](../../storybook/patterns.json) liga cada ID de exemplo aos seletores
esperados. O [teste do catálogo](../../storybook/patterns.spec.ts) abre o build e
confere esses elementos. Acrescente uma interação ou medida para cada risco.
A presença de um seletor sozinha não demonstra equivalência visual.

`npm run design-system:check` integra `check:quick`. A [política](../../scripts/design-system/policy.mjs)
inspeciona componentes em diretórios `shared` de `src/app` ou com seletor de atributo
iniciado por `sanaka`. O registro de carregamento e o campo antispam têm exceções
com testes de integração. A verificação procura contratos ausentes em seletores,
buscas, e-mails e números dos estudos. Também sinaliza redefinições visuais locais
de classes `sanaka-*` e da grade de estudos nos estilos de componentes.
Corrija a origem compartilhada ou documente uma variante com seus consumidores.
Confira o catálogo compilado e as páginas nos mesmos estados antes de publicar.

## Portabilidade

Em [Fundamentos / Portabilidade](../../storybook/portability.stories.ts), alterne
entre Sanaka e Jardim das Águas. Valide um e-mail inválido e um válido. O tema
local redefine propriedades CSS e mantém os mesmos componentes, dimensões e
validação. Não há envio. A demonstração usa o ambiente Angular do projeto.
A extração para uma biblioteca depende de validar a API pública, fontes,
estilos e dependências em um consumidor externo.
