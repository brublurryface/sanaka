<div align="center">
  <img
    src="./public/images/samvit/presences/samvit-with-bhu-still.png"
    width="300"
    alt="Saṃvit acolhendo Bhū, personagens do projeto Sanaka"
  />

# Sanaka

**Entre devagar. Aqui, código também é linguagem.**<br>
**Enter slowly. Here, code is also a language.**

Um santuário digital onde textos, personagens e experimentos de programação compartilham o mesmo espaço.<br>
A digital sanctuary where writings, characters, and programming experiments share the same space.

![Angular 22](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vitest 4](https://img.shields.io/badge/Vitest-4-6E9F18?logo=vitest&logoColor=white)
![WordPress REST API](https://img.shields.io/badge/WordPress-REST_API-21759B?logo=wordpress&logoColor=white)
![Status](https://img.shields.io/badge/status-em_evolucao-D4A94D)

[Português](#português) · [English](#english)
</div>

---

<a id="português"></a>

## Português

### O que é este lugar?

O que acontece quando um arquivo deixa de ser apenas uma coleção de páginas e começa a responder a quem o atravessa?

Sanaka é a reconstrução técnica e editorial de um acervo mantido no WordPress. O conteúdo preserva sua história; o Angular lhe oferece uma nova forma, novas rotas e novas maneiras de ser explorado.

Por trás do santuário existe um experimento concreto: reunir identidade visual, conteúdo autoral e engenharia front-end em uma aplicação que também funciona como espaço de estudo.

Essa separação permite evoluir a interface sem perder o histórico já publicado e cria uma base para diferentes núcleos editoriais:

- **Sanaka:** pensamentos, estudos e conteúdos ligados ao santuário;
- **acervo de ficção:** contos, romances e personagens preservados da publicação anterior;
- **conteúdo compartilhado:** publicações que podem atravessar mais de um núcleo sem serem duplicadas no WordPress.

### O que já ganhou forma

- página inicial responsiva com identidade visual própria;
- interface disponível em português e inglês;
- publicações da WordPress REST API, com busca de 300 ms de debounce, filtros e paginação no CMS;
- leitura contínua, leitura paginada e artigos individuais com conteúdo sanitizado;
- Sobre com fragmentos em quebra-cabeça e Sanaka-loka com livros do acervo;
- loadings por contexto, estados de erro, nova tentativa e ausência de resultados;
- carregamento tardio das páginas, exceto a Home;
- Matrix Online com comunicação entre componentes, REST, Óbolos, entregas, jogo e padaria;
- portal REST interativo com busca de imagens do universo no acervo da NASA;
- renderização híbrida, combinando prerenderização e execução no navegador;
- contato por SMTP, Newsletter com confirmação por e-mail via Brevo e Analytics condicionado ao aceite;
- Óbolos com recibos idempotentes e painel administrativo no WordPress;
- tipos e templates estritos, lint, limites de imports, cobertura e controle de duplicação;
- testes unitários, de navegador em desktop e mobile e de integração WordPress no CI.

### Como uma publicação atravessa o sistema

```mermaid
flowchart LR
    UI[Interface Angular] --> Store[Estado das publicações]
    Store --> Service[Serviço HTTP]
    Service --> API[WordPress REST API]
    API --> Service --> Store --> UI
```

Quando uma publicação aparece na tela, ela já atravessou algumas camadas. Cada uma guarda uma responsabilidade:

- o **componente** recebe interações e apresenta o estado;
- a **store** concentra paginação, busca, carregamento, erro e transições de estado;
- o **service** monta as requisições HTTP e converte a resposta do WordPress para o modelo usado pela aplicação;
- a **WordPress REST API** fornece o conteúdo editorial.

### O que existe por trás do véu

#### Portas abertas somente quando visitadas — Angular standalone e lazy loading

Os componentes são standalone e as áreas de publicações, Matrix Online e Saṃvit usam imports dinâmicos. Com isso, o código dessas rotas fica em chunks separados e só é baixado quando a pessoa navega até elas, reduzindo o trabalho necessário no carregamento inicial.

#### Pulso e corrente — Signals e RxJS

Os **Signals** expõem o estado atual de forma síncrona e reativa para a interface: lista de posts, página atual, modo de leitura e indicadores de carregamento ou erro.

O **RxJS** organiza operações assíncronas, como requisições HTTP, busca com debounce e cancelamento de uma consulta anterior quando uma nova pesquisa começa. Signals e RxJS cumprem papéis complementares: um apresenta o estado atual; o outro coordena o fluxo de eventos no tempo.

#### Um arquivo sem a antiga moldura — WordPress como CMS headless

O WordPress administra posts, categorias e mídias, mas não controla a interface do projeto. O Angular consulta a API pública, normaliza os dados e decide como apresentá-los. Essa abordagem preserva o acervo e desacopla o conteúdo do antigo tema WordPress.

#### Entre servidor e navegador — renderização híbrida

O build padrão prerenderiza dez rotas: Home, contato, Saṃvit, catálogo Matrix e seus seis laboratórios. Publicações, artigos, Sobre e Sanaka-loka carregam seu conteúdo no navegador. O servidor também trata redirecionamentos legados e páginas desconhecidas.

O SSR editorial de artigos tem uma configuração experimental separada, com testes de HTML, hidratação e capacidade. Ele não está ativado no build padrão. O Express já atende contato, Newsletter, configuração de Analytics, relatórios CSP e health check; o conteúdo editorial continua vindo diretamente do WordPress.

#### A mesma casa, duas línguas — internacionalização

Os textos da interface usam Transloco e podem ser alternados entre português e inglês. O idioma da interface não modifica automaticamente o idioma do conteúdo editorial vindo do WordPress.

### Caminhos disponíveis

| Rota                 | Finalidade                                             |
| -------------------- | ------------------------------------------------------ |
| `/`                  | Entrada do santuário                                   |
| `/posts`             | Arquivo em leitura contínua                            |
| `/posts/paged`       | Primeira página do modo paginado                       |
| `/posts/paged/:page` | Página específica do arquivo                           |
| `/posts/:slug`       | Leitura de uma publicação                              |
| `/sobre`             | Apresentação e fragmentos em quebra-cabeça             |
| `/sanaka-loka`       | Biblioteca de livros                                   |
| `/contato`           | Formulário de contato                                  |
| `/matrix`            | Catálogo dos experimentos interativos da Matrix Online |
| `/matrix/components` | Experimento de comunicação entre componentes Angular   |
| `/matrix/rest-api`   | Experimento visual do ciclo de uma requisição REST     |
| `/matrix/obolos`     | Laboratório de ofertas                                 |
| `/matrix/entregas`   | Laboratório de entregas                                |
| `/matrix/jogo`       | Laboratório de jogo                                    |
| `/matrix/padaria`    | Laboratório de padaria                                 |
| `/samvit`            | Encontro com presenças e mensagens de Saṃvit           |

As rotas antigas `/maya` e `/sanakaverse` redirecionam para `/samvit` e `/sanaka-loka`.

### Ferramentas do santuário

As versões abaixo correspondem ao ambiente fixado e ao lockfile desta revisão.
Os intervalos de dependências ficam em `package.json`; `npm ci` instala as versões de `package-lock.json`.

| Tecnologia             | Versão  | Uso no projeto                                    |
| ---------------------- | ------- | ------------------------------------------------- |
| Node.js                | 24.22.1 | Ambiente local e CI, definido em `.node-version`  |
| npm                    | 11.12.1 | Gerenciador definido em `packageManager`          |
| Angular core           | 22.2.4  | Componentes, rotas, injeção e Signals             |
| Angular CLI / SSR      | 22.2.6  | Build, renderização no servidor e prerenderização |
| Angular Material / CDK | 22.2.6  | Componentes e recursos de interface               |
| TypeScript             | 6.0.3   | Tipagem da aplicação e do servidor                |
| RxJS                   | 7.8.2   | Fluxos assíncronos e requisições                  |
| Transloco              | 8.4.0   | Internacionalização da interface                  |
| Express                | 5.3.0   | Servidor HTTP e APIs próprias                     |
| Vitest                 | 4.1.12  | Testes de aplicação e servidor                    |
| Playwright             | 1.65.1  | Testes de navegador                               |
| ESLint                 | 10.15.0 | Análise estática de TypeScript e templates        |
| Prettier               | 3.9.10  | Formatação                                        |
| Sass                   | 1.104.1 | Compilação de SCSS                                |

O conteúdo editorial usa a WordPress REST API. O laboratório REST consulta a NASA Images API.

### Abrindo o santuário localmente

#### Pré-requisitos

Use Node.js **24.22.1** e npm **11.12.1**. A verificação de ambiente confere
`.node-version` e `package.json`. O procedimento completo está no
[guia de desenvolvimento do Sanaka](./AGENTS.md).

#### Instalação e desenvolvimento

```bash
git clone https://github.com/brublurryface/sanaka.git
cd sanaka
npm ci
npm run hooks:install
npm start
```

A aplicação ficará disponível em `http://localhost:4200/`.
As integrações de conteúdo e NASA dependem de acesso às respectivas APIs. Contato
e Newsletter precisam de configuração própria no servidor; consulte os guias abaixo.

#### Testes e build

| Comando               | Verificação                                                                          |
| --------------------- | ------------------------------------------------------------------------------------ |
| `npm run check:quick` | Ambiente, tipos, templates, lint, imports e fontes didáticas sincronizadas           |
| `npm run check`       | Formatação, análise estática, dependências, testes com cobertura, duplicação e build |
| `npm run test:e2e`    | Fluxos de navegador sobre o build de produção                                        |
| `npm run preflight`   | `check`, segurança em Chromium, fluxos de navegador e experimento de hidratação SSR  |

Para as suítes de navegador, instale Chromium e WebKit com `npm exec -- playwright install chromium webkit`
e as dependências de sistema exigidas pelo Playwright. `test:e2e` requer antes `npm run build`;
o preflight já inclui esse build. Os testes usam serviços e dados isolados.

O check obrigatório `Validate Sanaka` agrega Linux, Windows, WordPress/Óbolos,
navegador e SSR. Resultados e limitações ficam associados à revisão testada.

Os artefatos de produção são gerados em `dist/sanaka/`.

Para executar esses artefatos com Node, use `npm run serve:ssr:sanaka`. O preparo do Render,
as variáveis de ambiente e a conferência anterior à troca do domínio estão no
[guia de implantação](./docs/render-deployment.md).

### Orientação e continuidade

| Documento                                                                                                | Onde se localizar                                                                 |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| [AGENTS.md](./AGENTS.md)                                                                                 | Orientações de desenvolvimento, arquitetura, reutilização e publicação            |
| [Continuidade](./docs/development-continuity.md)                                                         | Entrega ativa, revisões, evidências e próxima ação entre sessões                  |
| [Revisão arquitetural](./docs/architecture/sanaka-architecture-review-2026-11.md)                        | Escopo da auditoria do Sanaka inteiro e critérios de conclusão                    |
| [Limites de arquitetura](./docs/architecture-boundaries.md)                                              | Propriedade do estado e dependências permitidas                                   |
| [Qualidade dos testes](./docs/testing-quality.md)                                                        | Cobertura, suítes, evidências e limitações                                        |
| [Diagnóstico e plano de ação](./docs/architecture/development-process-audit-2026-11-25.md#plano-de-acao) | Requisitos de excelência, evidências, cobertura do AGENTS.md e próximas correções |
| [Óbolos de Sanaka](./wordpress/README.md)                                                                | Plugin, painel, recibos e integração WordPress                                    |

Configuração das integrações: [contato](./docs/contact-form-deployment.md),
[Newsletter](./docs/newsletter-brevo.md) e [Google Analytics](./docs/google-analytics.md).

### Mapa do acervo

O repositório inclui uma auditoria reproduzível do conteúdo público do WordPress. Ela documenta categorias, destinos editoriais e uso de imagens destacadas sem modificar o CMS.

- [Conclusões da auditoria](./docs/wordpress-content-audit.md)
- [Script de auditoria](./scripts/audit-wordpress-content.ps1)
- [Dados gerados](./docs/data)

### O que ainda está germinando

- concluir as verificações de arquitetura, responsabilidades, reutilização e acessibilidade registradas na auditoria;
- avaliar a ativação do SSR editorial a partir das evidências de capacidade e operação;
- desenvolver Saṃvit como companheira com estado, memória e permissões controladas;
- ampliar a **Matrix Online** conforme os próximos estudos.

---

<a id="english"></a>

## English

### What is this place?

What happens when an archive stops being just a collection of pages and begins to respond to those who cross it?

Sanaka is the technical and editorial reconstruction of an archive maintained in WordPress. Its content preserves its history; Angular gives it a new form, new routes, and new ways to be explored.

Behind the sanctuary is a concrete experiment: bringing visual identity, original content, and front-end engineering into an application that also works as a place of study.

This separation makes it possible to evolve the interface without losing the published history and provides a foundation for different editorial collections:

- **Sanaka:** reflections, studies, and content connected to the sanctuary;
- **fiction archive:** short stories, novels, and characters preserved from the previous publication;
- **shared content:** publications that can cross more than one collection without being duplicated in WordPress.

### What has taken shape

- responsive home page with its own visual identity;
- user interface available in Portuguese and English;
- WordPress REST API publications with a 300 ms search debounce, filters, and CMS pagination;
- continuous reading, paginated reading, and individual articles with sanitized content;
- About with puzzle fragments and Sanaka-loka with books from the archive;
- context-specific loading artwork, error, retry, and empty states;
- lazy-loaded pages except for Home;
- Matrix Online with component communication, REST, Óbolos, delivery, game, and bakery labs;
- interactive REST portal powered by images of the universe from NASA's collection;
- hybrid rendering combining prerendering and client-side execution;
- SMTP contact, email-confirmed Newsletter through Brevo, and consent-based Analytics;
- Óbolos with idempotent receipts and a WordPress administration panel;
- strict types and templates, lint, import boundaries, coverage, and duplication checks;
- unit, desktop and mobile browser, and WordPress integration tests in CI.

### How a publication crosses the system

```mermaid
flowchart LR
    UI[Angular interface] --> Store[Publication state]
    Store --> Service[HTTP service]
    Service --> API[WordPress REST API]
    API --> Service --> Store --> UI
```

By the time a publication reaches the screen, it has already crossed several layers. Each one guards a distinct responsibility:

- the **component** receives interactions and presents state;
- the **store** centralizes pagination, search, loading, errors, and state transitions;
- the **service** builds HTTP requests and maps WordPress responses to the application's model;
- the **WordPress REST API** provides the editorial content.

### Behind the veil

#### Doors opened only when visited — standalone Angular and lazy loading

The project uses standalone components, while the publication, Matrix Online, and Saṃvit areas use dynamic imports. Their code is emitted into separate chunks and downloaded only when someone navigates to the corresponding route, reducing the work required during the initial load.

#### Pulse and current — Signals and RxJS

**Signals** expose the current state synchronously and reactively to the interface, including the post list, current page, reading mode, and loading or error indicators.

**RxJS** coordinates asynchronous operations such as HTTP requests, debounced search, and cancellation of a previous query when a new search begins. Signals and RxJS have complementary roles: one exposes current state, while the other coordinates events over time.

#### An archive without its former frame — WordPress as a headless CMS

WordPress manages posts, categories, and media without controlling the project's interface. Angular queries the public API, normalizes the data, and decides how to present it. This approach preserves the archive while decoupling its content from the former WordPress theme.

#### Between server and browser — hybrid rendering

The default build prerenders ten routes: Home, contact, Saṃvit, the Matrix catalog, and its six labs. Publications, individual articles, About, and Sanaka-loka load their content in the browser. The server also handles legacy redirects and unknown pages.

Editorial article SSR has a separate experimental configuration with HTML, hydration, and capacity tests. It is not enabled in the default build. Express already serves contact, Newsletter, Analytics configuration, CSP reports, and health checks; editorial content continues to come directly from WordPress.

#### One home, two interface languages — internationalization

Interface text is managed with Transloco and can be switched between Portuguese and English. Changing the interface language does not automatically translate editorial content received from WordPress.

### Available paths

| Route                | Purpose                                            |
| -------------------- | -------------------------------------------------- |
| `/`                  | Sanctuary entrance                                 |
| `/posts`             | Archive in continuous reading mode                 |
| `/posts/paged`       | First page in paginated mode                       |
| `/posts/paged/:page` | Specific archive page                              |
| `/posts/:slug`       | Individual publication                             |
| `/sobre`             | About and puzzle fragments                         |
| `/sanaka-loka`       | Book library                                       |
| `/contato`           | Contact form                                       |
| `/matrix`            | Catalog of Matrix Online interactive experiments   |
| `/matrix/components` | Angular component communication experiment         |
| `/matrix/rest-api`   | Visual experiment showing a REST request lifecycle |
| `/matrix/obolos`     | Offering lab                                       |
| `/matrix/entregas`   | Delivery lab                                       |
| `/matrix/jogo`       | Game lab                                           |
| `/matrix/padaria`    | Bakery lab                                         |
| `/samvit`            | Encounters with Saṃvit's presences and messages    |

The former `/maya` and `/sanakaverse` routes redirect to `/samvit` and `/sanaka-loka`.

### Tools behind the sanctuary

Versions below reflect the pinned environment and lockfile of this revision.
Dependency ranges live in `package.json`; `npm ci` installs the versions in `package-lock.json`.

| Technology             | Version | Role in the project                              |
| ---------------------- | ------- | ------------------------------------------------ |
| Node.js                | 24.22.1 | Local and CI runtime, defined in `.node-version` |
| npm                    | 11.12.1 | Package manager defined in `packageManager`      |
| Angular core           | 22.2.4  | Components, routing, injection, and Signals      |
| Angular CLI / SSR      | 22.2.6  | Builds, server rendering, and prerendering       |
| Angular Material / CDK | 22.2.6  | Interface components and utilities               |
| TypeScript             | 6.0.3   | Application and server types                     |
| RxJS                   | 7.8.2   | Asynchronous flows and requests                  |
| Transloco              | 8.4.0   | Interface internationalization                   |
| Express                | 5.3.0   | HTTP server and application APIs                 |
| Vitest                 | 4.1.12  | Application and server tests                     |
| Playwright             | 1.65.1  | Browser tests                                    |
| ESLint                 | 10.15.0 | TypeScript and template static analysis          |
| Prettier               | 3.9.10  | Formatting                                       |
| Sass                   | 1.104.1 | SCSS compilation                                 |

Editorial content uses the WordPress REST API. The REST lab queries the NASA Images API.

### Opening the sanctuary locally

#### Requirements

Use Node.js **24.22.1** and npm **11.12.1**. The runtime check reads
`.node-version` and `package.json`. The complete procedure is documented in the
[Sanaka development guide](./AGENTS.md).

#### Installation and development

```bash
git clone https://github.com/brublurryface/sanaka.git
cd sanaka
npm ci
npm run hooks:install
npm start
```

The application will be available at `http://localhost:4200/`.
Content and NASA integrations require access to their respective APIs. Contact
and Newsletter require server configuration; see the integration guides below.

#### Tests and production build

| Command               | Verification                                                                      |
| --------------------- | --------------------------------------------------------------------------------- |
| `npm run check:quick` | Runtime, types, templates, lint, imports, and synchronized study sources          |
| `npm run check`       | Formatting, static analysis, dependencies, coverage tests, duplication, and build |
| `npm run test:e2e`    | Browser flows against the production build                                        |
| `npm run preflight`   | `check`, Chromium security, browser flows, and the SSR hydration experiment       |

For browser suites, install Chromium and WebKit with `npm exec -- playwright install chromium webkit`
and the system dependencies required by Playwright. Run `npm run build` before `test:e2e`;
preflight already includes this build. Tests use isolated services and data.

The required `Validate Sanaka` check aggregates Linux, Windows, WordPress/Óbolos,
browser, and SSR. Results and limitations are associated with the tested revision.

Production artifacts are generated in `dist/sanaka/`.

Run these artifacts with Node using `npm run serve:ssr:sanaka`. See the
[Render deployment guide (Portuguese)](./docs/render-deployment.md) for configuration,
environment variables, and the checks required before switching the public domain.

### Guidance and continuity

| Document                                                                                                | What to find                                                            |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [AGENTS.md](./AGENTS.md)                                                                                | Development, architecture, reuse, and publication guidance              |
| [Continuity](./docs/development-continuity.md)                                                          | Active delivery, revisions, evidence, and next action across sessions   |
| [Architecture review](./docs/architecture/sanaka-architecture-review-2026-11.md)                        | Application-wide audit scope and completion criteria                    |
| [Architecture boundaries](./docs/architecture-boundaries.md)                                            | State ownership and permitted dependencies                              |
| [Test quality](./docs/testing-quality.md)                                                               | Coverage, suites, evidence, and limitations                             |
| [Assessment and action plan](./docs/architecture/development-process-audit-2026-11-25.md#plano-de-acao) | Excellence criteria, evidence, AGENTS.md coverage, and next corrections |
| [Óbolos de Sanaka](./wordpress/README.md)                                                               | WordPress plugin, panel, receipts, and integration                      |

Integration configuration: [contact](./docs/contact-form-deployment.md),
[Newsletter](./docs/newsletter-brevo.md), and [Google Analytics](./docs/google-analytics.md).
Technical guides are written in Portuguese, except where indicated by their content.

### Archive map

The repository includes a reproducible audit of the public WordPress content. It documents categories, editorial destinations, and featured-media usage without modifying the CMS.

- [Audit findings](./docs/wordpress-content-audit.md)
- [Audit script](./scripts/audit-wordpress-content.ps1)
- [Generated data](./docs/data)

### What is still taking shape

- complete the architecture, responsibility, reuse, and accessibility checks recorded in the audit;
- assess editorial SSR activation using capacity and operational evidence;
- develop Saṃvit as a companion with state, memory, and controlled permissions;
- expand **Matrix Online** through future studies.

---

## Autoria · Author

Concebido e desenvolvido por / Conceived and developed by [Bruna Lourenço](https://github.com/brublurryface).
