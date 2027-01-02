# Renderização editorial e descoberta de conteúdo

Este contrato é proposto na PR #162 para orientar sua implementação e revisão.
Foi elaborado em 02/01/2027 sobre a base `be13cb7`, antes de alterar o código.
Os requisitos não representam testes executados nem resultados já obtidos.
Aplicam-se também o [AGENTS.md](../../AGENTS.md), os
[limites de arquitetura](../architecture-boundaries.md) e a
[qualidade dos testes](../testing-quality.md).

## Decisão editorial de acesso por IAs

Em 02/01/2027, a autora autorizou o acesso de IAs ao conteúdo editorial
público do Sanaka para pesquisa, leitura, citação e treinamento de modelos.
Isso não amplia a visibilidade de rascunhos, previews, dados privados,
publicações excluídas, áreas administrativas ou material de terceiros para
o qual não existam direitos suficientes. Permissão de rastreamento não
substitui licenciamento de conteúdo nem garante uso, citação ou indexação.

A entrega deve funcionar com a infraestrutura atual e sem assinatura,
API de IA paga ou aumento de plano. Se os orçamentos medidos não forem
atendidos, investigar otimizações e apresentar a limitação antes de
qualquer ampliação de custo.

## 1. Responsabilidades e reutilização

- WordPress continua sendo a fonte editorial de verdade. Angular mantém uma
  única implementação de páginas, componentes e estado, usada por servidor
  e navegador. Express integra HTTP, cache e operação; não implementa outro
  leitor, outro template HTML ou outra regra editorial.
- Inventariar os serviços, funções, stores e consumidores afetados antes de
  extrair código. Cada regra tem um responsável; extrair no menor escopo
  compartilhado apenas quando houver responsabilidade coesa e consumidores
  reais. Remover implementações substituídas e imports sem uso.
- Respeitar os limites de dependência: contratos puros de cliente e servidor
  em `src/shared` quando realmente usados nos dois runtimes; infraestrutura
  exclusiva do servidor fora do grafo do navegador; features independentes,
  sem imports cruzados ou barrels para contornar a arquitetura.
- Manter DTOs externos distintos dos modelos de domínio quando necessário,
  validar respostas desconhecidas na fronteira e expor estado somente para
  leitura. Preservar Signals, RxJS, injeção de dependências, cancelamento
  e tratamento de erros existentes. Sem abstrações ou dependências novas
  sem necessidade demonstrada.
- Reusar a
  [política editorial](../../src/app/core/wordpress/wordpress-content-policy.service.ts),
  a [validação de respostas](../../src/app/core/wordpress/wordpress-response.ts),
  a [conversão de texto](../../src/app/core/wordpress/wordpress-text.service.ts)
  e a sanitização existente do corpo de artigos. A regra de exclusão, inclusive
  ramos da taxonomia, deve ser idêntica na consulta, navegação, artigo e sitemap.
  O fato de uma publicação estar no status publish no CMS não é suficiente
  para incluí-la. Preservar as diferenças legítimas entre arquivo, ciclos,
  biblioteca e acesso direto a volumes.
- Reusar [SEO](../../src/app/core/navigation/sanaka-seo.service.ts),
  [estratégia de títulos](../../src/app/core/navigation/sanaka-title.strategy.ts),
  [documento de artigo](../../src/app/pages/posts/post-detail/post-document.ts)
  e [política HTTP](../../src/server/cache-policy.ts). Extrair somente contratos
  comuns de URL, visibilidade e resposta, sem duplicar metadados no Express.
  Conferir se paginação e filtros exigem canonical diferente do padrão atual.
- Reusar a [factory de rotas](../../src/app/server-route-config.server.ts)
  e as evidências do
  [experimento de SSR](../performance/post-ssr-validation-2026-11-18.md).
  Avaliar o que pode virar implementação de produção e manter testes
  experimentais somente enquanto cobrirem um contrato distinto.

## 2. Renderização, dados e hidratação

- Escolher o modo por rota: prerender para conteúdo estável, SSR para conteúdo
  editorial que exige atualização; CSR para interações quando pertinente.
  Não substituir o modo de todas as rotas indiscriminadamente. Servir o mesmo
  conteúdo editorial canônico a pessoas e rastreadores, sem detectar bots
  para gerar páginas paralelas ou conteúdo oculto.
- Carregar apenas dados essenciais para o HTML inicial. Separar complementos
  opcionais, com prazos coerentes e cancelamento. Preservar projeções
  `_fields`, paginação no CMS, validação dos totais e carregamento incremental.
  Não carregar toda a Biblioteca, toda a taxonomia ou todos os artigos para
  renderizar uma página.
- Com JavaScript desativado, o HTML deve conter conteúdo editorial significativo,
  headings semânticos e links reais para as páginas e publicações. Os nove
  fragmentos de Sobre precisam ser descobríveis; a paginação deve permitir
  descobrir conteúdo além da primeira página. Integrar links à navegação
  existente sem duplicar textos ou criar uma interface exclusiva para crawlers.
- Estado e dados de cada renderização devem ser isolados por request.
  Código dependente de DOM, armazenamento local, animações e analytics
  deve continuar separado do trabalho do servidor. Não executar escritas,
  inscrição em newsletter, óbolos ou efeitos de analytics no SSR.
- Reusar o
  [TransferCache público](../../src/app/core/wordpress/wordpress-transfer-cache.ts)
  para levar leituras essenciais do SSR à hidratação sem repetir requisições.
  Manter os cabeçalhos de paginação necessários. O TransferCache da hidratação
  não equivale a cache compartilhado entre requisições.
- Preservar a estrutura do DOM, idioma inicial, carregamentos, foco, navegação,
  retentativa, leitura, filtros e comportamento responsivo. Não desligar
  hidratação para mascarar divergências. Alteração visual, se necessária,
  segue o inventário e validação do design system.

## 3. Contrato de cache

Não escolher Redis, CDN, banco adicional, webhook ou outro serviço antes da
comparação técnica. Avaliar inicialmente o cache em memória na instância
existente; se não atender aos requisitos, justificar a alternativa, o custo
e a operação antes de ampliar a infraestrutura.

- Separar cache de dados editoriais entre requests, TransferCache por request
  e cache HTTP. Não cachear HTML personalizado ou estados de erro.
- Inventariar o cache já existente de taxonomias (TTL e deduplicação) e
  definir sua composição com o cache servidor. Não criar camadas sobrepostas
  que conservem dados expirados ou dupliquem a política de validade.
- Cache compartilhado somente para consultas públicas, à origem, endpoints
  e parâmetros explicitamente permitidos. Chave canônica considera método,
  identidade da consulta, filtros, paginação, projeções, versão da política
  e idioma quando afeta o dado. Não compartilhar por slug apenas. Cookies,
  Authorization, preview, conteúdo protegido e dados personalizados ficam
  fora. Não usar URLs provenientes livremente do visitante para buscar dados.
- Controlar TTL, quantidade de entradas, tamanho dos objetos, orçamento de
  memória, consultas simultâneas e tempo máximo; limitar também o número de
  chaves em voo. Deduplicar consultas equivalentes, não acumular rejeições e
  soltar recursos em falha ou cancelamento. Validar o conteúdo antes de
  admiti-lo como resposta utilizável do cache.
- Definir prazo de atualização editorial verificável e estratégia de
  invalidação para edição, publicação, exclusão, despublicação e mudança de
  taxonomia. Caso a solução seja apenas TTL, documentar o atraso máximo
  demonstrável e obter decisão sobre a janela residual de exposição de
  conteúdo removido; não prometer invalidação instantânea sem mecanismo.
- Se a política editorial estiver indisponível ou inválida, falhar de forma
  fechada. Não servir conteúdo despublicado ou excluído quando a retirada
  for conhecida; não servir snapshot vencido como fallback para a fronteira
  editorial. Respostas 4xx/5xx, erros de contrato e escritas não entram no
  cache compartilhado. Manter a recuperação explícita.

## 4. HTTP, descoberta e segurança

- Derivar a lista de rotas indexáveis da configuração compartilhável e do
  inventário de publicações permitido pela mesma regra editorial. Não manter
  uma segunda lista manual de slugs. Construir URLs a partir da origem
  canônica configurada, não de Host ou parâmetros recebidos.
- Sitemap XML válido e escapado; URLs absolutas, únicas, canônicas e
  publicamente acessíveis. Percorrer paginação com projeção mínima; usar
  `lastmod` somente quando representar alteração editorial real. Não listar
  conteúdo privado, excluído, duplicado, previews, páginas de erro ou
  combinações arbitrárias de filtros. Preservar a distinção de livros e
  publicações no domínio. Em falha intermediária, não declarar lista parcial
  como completa; definir política de validade e resposta temporária.
- Preservar `robots.txt`, `SITE_NOINDEX`, `X-Robots-Tag`, status HTTP,
  canonical, título, descrição, idioma e Open Graph. Um conteúdo inexistente
  ou excluído confirmado retorna 404/noindex; indisponibilidade obrigatória
  retorna 503, Retry-After e no-store, não um falso 404 ou 200 vazio.
  Definir URLs paginadas canônicas, filtros e idiomas conforme a implementação
  efetiva; não criar hreflang para traduções inexistentes.
- Integrar JSON-LD ao SEO existente, a partir de um modelo de metadados
  tipado e compartilhado: WebSite, páginas de coleção, perfil autoral,
  Article, Book e recursos de aprendizagem quando o conteúdo realmente
  corresponder ao tipo. Usar IDs canônicos consistentes, autoria pública
  confirmada, títulos, descrições, datas reais de publicação/modificação,
  imagens, idioma editorial independente da interface e relações verificáveis.
  Não criar autoria, traduções, licenças ou afirmações inexistentes.
  Serializar de forma segura no HTML inicial, remover metadados da rota
  anterior e não duplicar entidades após hidratação/navegação.
- Manter o acesso editorial público aberto a crawlers de pesquisa, agentes
  acionados por usuários e rastreadores de treinamento, sem bloqueios
  artificiais por user-agent. O wildcard atual do
  [robots.txt](../../src/server/robots.ts) já é permissivo; testar sua regra
  e o comportamento publicado, inclusive para OAI-SearchBot, ChatGPT-User e
  GPTBot, sem regras redundantes por fornecedor. Preservar SITE_NOINDEX,
  X-Robots-Tag, autenticação, limites de recursos e proteção de APIs;
  a política robots não é mecanismo de autorização ou segurança.
- A semântica deve refletir o universo editorial: distinguir projeto, autora,
  personagens, laboratório Matrix, Biblioteca, volumes e referências. Usar
  títulos, estrutura, links navegáveis e atributos de acessibilidade já
  aprovados; qualquer alteração no conteúdo autoral ou design depende da
  autora. Não criar páginas artificiais ou cópias otimizadas para robôs.
- Não relaxar CSP, validação, sanitização, regras de host, proteção de
  formulários ou permissões do WordPress. Testar HTML malicioso, query
  abusiva, tamanho e cardinalidade excessivos, cache poisoning e isolamento
  de dados. A origem permitida do CMS deve ser explícita inclusive em
  redirecionamentos e testes de servidor.
- Robustez e privacidade operacionais: reaproveitar a
  [observabilidade HTTP](http-error-observability.md), com métricas agregadas
  de acerto, erro, latência, memória, concorrência e chamadas ao CMS.
  Não registrar conteúdo privado, corpos, cookies, credenciais ou buscas
  individuais. Evitar rótulos com cardinalidade ilimitada.

## 5. Evidências necessárias para concluir

- Regressão que falha na base CSR e passa na nova configuração, verificando
  HTML bruto com conteúdo e links, incluindo primeira e próximas páginas,
  nove ciclos, livros e artigos diretamente acessados. Verificar canonical,
  sitemap, robots, JSON-LD válido e coerente com o conteúdo visível,
  proteção de preview e status sem executar JavaScript.
- Testes de contrato e unidade: política editorial compartilhada, dados
  malformados, paginação incompleta, chaves e limites de cache, TTL,
  concorrência, edição/retirada, timeout, recuperação e isolamento entre
  requests. Testar dados permitidos e negados, sem enfraquecer a cobertura.
- Hidratação e regressões de navegador em desktop e mobile: DOM reutilizado,
  GETs essenciais não duplicados, filtros, leitura, navegação e retentativa.
  Sem regressão de acessibilidade ou warnings. Testes de interface e
  Storybook quando houver mudança de padrões visuais.
- Testar capacidade com cache frio e quente, concorrência e CMS degradado,
  sob quotas de 0,5 CPU e 512 MiB. Comparar com a base pelas latências,
  p95/p99, CPU, pico de memória, volume de GETs e erros. Estabelecer orçamento
  e critérios de aprovação antes de alterar a ativação; distinguir fixture
  de latência real Render–Locaweb. Não justificar custo extra sem medição.
- Executar `npm run check`, incluindo lint, tipos, arquitetura, cobertura,
  duplicação e build; executar os fluxos pertinentes do `npm run preflight`,
  validar SSR e checks obrigatórios no SHA publicado. Não desabilitar
  gates, adicionar supressões ou alterar timeouts para esconder defeitos.
- Revisão de código por responsabilidade e consumidor: confirmar que
  regras não foram copiadas, nomes são claros e genéricos quando reutilizáveis,
  comentários explicam decisões, funções são coesas e código substituído
  foi removido. Registrar decisões e trade-offs, distinguir autorrevisão
  de revisão independente e manter a PR em Draft enquanto faltar evidência.
- Preparar estratégia de ativação e reversão de baixo risco sem eliminar
  proteções, sem dependência adicional não aprovada e sem mudar conteúdo.
  Após deploy autorizado, confirmar revisão publicada, HTML em produção,
  links, sitemap, acesso de crawlers e inspeção do Search Console.
  A indexação final é decisão de terceiros e não um resultado garantido.

## 6. Sequenciamento das entregas

A PR #162 reúne o núcleo comum: SSR editorial, cache, política de acesso,
sitemap, JSON-LD, semântica e testes de descoberta. Consultar gratuitamente
Google Search Console e Bing Webmaster Tools na validação externa, quando
houver acesso autorizado; registrar citações e descoberta como evidências,
não como promessas.

Depois de validado o contrato comum, avaliar uma entrega separada de
distribuição e atualização editorial: feed RSS/Atom válido e canônico e
IndexNow para mecanismos participantes. Ambos devem derivar do mesmo
inventário de publicações, respeitar a política editorial e evitar novas
consultas globais ou serviços pagos. Notificar somente URLs efetivamente
publicadas, alteradas ou retiradas, com deduplicação e tratamento de falhas.

Avaliar `llms.txt` como índice opcional gerado da mesma fonte, somente se
houver consumidor e benefício demonstrados. Não é requisito para indexação
ou treinamento; não duplicar uma Biblioteca completa em Markdown por
conveniência. Uma integração MCP ou API adicional para agentes interativos
é um eventual projeto separado, condicionado a uma necessidade concreta;
não é necessária para a leitura pública por IAs.

## Referências

- [Angular: estratégias de renderização](https://angular.dev/guide/routing/rendering-strategies)
- [Angular: hidratação](https://angular.dev/guide/hydration)
- [OpenAI: crawlers e agentes](https://developers.openai.com/api/docs/bots)
- [Google Search: dados estruturados de artigos](https://developers.google.com/search/docs/appearance/structured-data/article)
- [Google Search: otimização para IA generativa](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [IndexNow: documentação](https://www.indexnow.org/documentation)
- [Google Search: JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Google Search: renderização dinâmica](https://developers.google.com/search/docs/crawling-indexing/javascript/dynamic-rendering)
- [OWASP: prevenção de SSRF](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
