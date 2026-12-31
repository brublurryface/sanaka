# DS-01 · O que já existe e como revisar o catálogo

O [plano #148](https://github.com/brublurryface/sanaka/issues/148) controla a sequência de PRs.
Este registro da [DS-01](https://github.com/brublurryface/sanaka/issues/149) fixa a referência
para comparar entregas futuras. O [guia de implementação](design-system.md) descreve os padrões atuais.

## O teste de uso

Comece na abertura do Storybook, sem uma URL de história. Procure um seletor para um formulário novo.
Consegue alterar opções, testar o teclado, localizar os imports e montar uma escolha em outra tela
sem procurar o código de Posts? Registre a primeira dúvida e onde ela surgiu.
A aprovação do modelo depende de demonstrar esse quarto uso na DS-03.

## Base conferida

| Integração                                                           | Evidência                                                                                 | O que preservar                                                                        |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [#145](https://github.com/brublurryface/sanaka/pull/145) · `99ecb92` | Contato e Newsletter usam `sanakaFormField`, `sanakaFormSubmit` e validação compartilhada | Geometria e associação dos erros ao campo                                              |
| [#146](https://github.com/brublurryface/sanaka/pull/146) · `6194a6a` | 30 histórias, 7 páginas Docs e 18 exemplos registrados                                    | Busca de Posts e Portal REST, inventário e seis estudos completos                      |
| [#147](https://github.com/brublurryface/sanaka/pull/147) · `be13cb7` | 39 histórias, 8 páginas Docs e 24 exemplos registrados                                    | Comparações guiadas, galeria, tokens de controles, estados simulados e largura de Docs |

A árvore de `be13cb7` coincide com `c77d6a3` e `0f52f72`. O inventário encontrou
16 componentes nos dois últimos recortes. O [registro](../../storybook/patterns.json) relaciona
seletores a exemplos de referência. Todos os 24 IDs existem no índice do build. Essa checagem
não mede se alguém conseguiu reutilizar o exemplo.

| Seção em `be13cb7`   | Histórias | Docs | Revisão pendente                                                                   |
| -------------------- | --------: | ---: | ---------------------------------------------------------------------------------- |
| Fundamentos          |         4 |    0 | DS-04 · valores calculados, usos e limites. DS-12 · tema em aplicação independente |
| Controles            |        10 |    4 | DS-03 e DS-05 · contrato e código compilável em um uso novo                        |
| Avisos               |         6 |    1 | DS-06 · acompanhamento da espera até sucesso, erro e recuperação                   |
| Tipografia e estados |         1 |    1 | DS-04 · comparar textos reais, sombras e exceções                                  |
| Editorial            |         3 |    1 | DS-07 · comparar composições e personalizações dos títulos                         |
| Matrix               |        15 |    1 | DS-08 · destacar a peça pública, configuração e domínio em cada comparação         |

Na inspeção de largura em Chromium a 390 e 1280 px, as sete páginas Docs de
`6194a6a` excediam a largura de 390 px em 31 a 282 px. Em `be13cb7`, nenhuma
das 47 entradas excedeu a largura da página nas duas medidas. Tabelas podem rolar
localmente. A comparação histórica usou as dependências instaladas da #147.
Os resultados de largura não comprovam contraste, uso com leitor de tela ou aceite visual.

## Revisão da PR #161

A referência acima é histórica. A revisão agrupa 31 histórias em 18 famílias e mantém 7 páginas Docs.
Há 19 exemplos de referência no registro, incluindo a busca com botão. Os 17 componentes inventariados
incluem quatro integrações testadas na aplicação, o registro de carregamento, o antispam, a estrutura de estudo e seu adaptador de código.
O catálogo também demonstra classes CSS e componentes do Angular Material.

Use o menu e abra **Como reutilizar** em cada exemplo. Confira se a orientação identifica
o que experimentar, os consumidores, as dependências e o limite de cada responsabilidade.
Use **Copiar componente** e **Copiar uso** após alterar Controls. Verifique a classe Angular e os vínculos no segundo arquivo. Quando houver um componente compartilhado importado, expanda o caminho em **Como reutilizar** e use **Copiar arquivo** para obter sua fonte original.

O [teste de cópia](../../storybook/catalog.spec.ts) exercita as duas ações em cada história. O teste cria uma pasta temporária com `src`, sem o Storybook, grava os arquivos recebidos e executa o compilador Angular com os templates estritos. A verificação usa as dependências instaladas do Sanaka. O Chromium usa a área de transferência do navegador e o WebKit usa uma substituição local da API. A adaptação para um projeto independente requer validação própria.

| Família                                    | Ação e resultado para revisão                                                                                                     |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Identidade, controles e portabilidade      | Compare as amostras e variáveis calculadas. Simule erro e sucesso nos dois temas sem mudar o formulário.                          |
| Seletor, campo de formulário e envio       | Altere opções, selecione pelo teclado, corrija um e-mail e conclua o envio local. Confirme valor, foco e desbloqueio.             |
| Busca e campo numérico                     | Limpe a consulta, envie na variante com botão e compare o valor digitado com zero e com o campo vazio.                            |
| Carregamento, cookies e retentativa        | Selecione as cinco artes, revise uma preferência e acione a tentativa pelo teclado. Confira o indicador único e o contador local. |
| Textos secundários, cabeçalho e introdução | Edite o conteúdo, alterne a arte e teste a ação da introdução. Confira a quebra do texto e o foco.                                |
| Grade, histórico e explorador de código    | Selecione outra amostra, compare versões e pagine os trechos. Confira destaque único, estado anterior e realce sincronizado.      |
| Etapas                                     | Conclua e reinicie uma etapa. Confira o bloqueio do avanço.                                                                       |

### Migração das entradas da Matrix

| ID anterior (prefixo antes de `--`)  | Destino por comportamento                                                                |
| ------------------------------------ | ---------------------------------------------------------------------------------------- |
| `matrix-catalogo`                    | Navegação entre páginas em `/matrix`, verificada em E2E                                  |
| `matrix-components`, `matrix-portal` | `editorial-experimento`, `dados-codigo`, `controles-busca--joined`                       |
| `matrix-estudos`, `matrix-entregas`  | `dados-grade`, `controles-numero`, `dados-historico`, `dados-codigo`                     |
| `matrix-jogo`, `matrix-padaria`      | `controles-seletor`, `controles-numero`, `navegacao-etapas`                              |
| `matrix-pecas`                       | Busque o controle acima. Regras de negócio e simulações de rotas ficam nos consumidores. |

O aceite da autora e a validação técnica da PR permanecem separados. A DS-02 depende
da revisão desta entrega. O piloto posterior mede a adoção em um contexto novo.

## Como repetir a conferência técnica

1. No commit analisado, preparar o ambiente conforme o [AGENTS.md](../../AGENTS.md).
2. Rodar `npm run design-system:inventory` e `npm run build:storybook`.
3. Agrupar as entradas de `dist/design-system/index.json` por `type` e primeiro nível de `title`.
   Comparar os IDs com as chaves de `storybook/patterns.json`. Investigar diferenças antes de atualizar o registro.
4. Rodar `npm run test:storybook` com os navegadores instalados. Conferir também o menu real e
   cada entrada nas duas larguras, comparando `document.documentElement.scrollWidth` com
   `innerWidth` dentro da prévia e procurando imagens quebradas ou erros de página.
5. Registrar SHA, ambiente, resultado, limitações e decisão na issue da entrega.
