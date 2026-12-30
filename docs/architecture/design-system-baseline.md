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

## Roteiro para a autora

Use `npm run storybook`. Em cada caso, registrar **consegui**, **precisei de ajuda** ou
**bloqueado**, com etapa, resultado observado e captura quando útil. Uma página completa
ajuda a verificar a integração. Para ensinar a reutilizar, o exemplo precisa revelar qual
parte é comum e qual decisão cabe ao consumidor.

| Onde começar                    | Ação                                                          | Resultado observável                                    | Pergunta de revisão                                        |
| ------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------- |
| Abertura                        | Encontrar seletor, carregamento e Matrix pelo menu            | Os três destinos são identificáveis                     | Os nomes orientam a escolha sem explicação externa?        |
| Controles → Seletor             | Abrir pelo teclado, selecionar e reabrir                      | Foco, valor e painel permanecem coerentes               | O que muda entre Posts, Jogo e Padaria?                    |
| Controles → Campo de formulário | Alternar aviso curto e longo                                  | O campo e o texto de ajuda mantêm posição               | É possível reproduzir o comportamento em outro formulário? |
| Avisos → Carregamento           | Escolher as cinco miniaturas e repetir com movimento reduzido | Um indicador de cada vez, associado à página correta    | Dá para distinguir carregamento parcial e inicial?         |
| Matrix → Experimentos guiados   | Testar 0, 1, 3 e 9 em Óbolos e Padaria, editar e reiniciar    | O mesmo número produz respostas de posição e quantidade | Onde termina o campo e começa a regra de negócio?          |
| Entregas e Jogo                 | Retirar pacotes e depois comparar Spock nas duas versões      | A ordem muda e só uma versão aceita o gesto             | A comparação explica a causa das diferenças?               |
| Componentes e Portal REST       | Editar sem reenviar e alternar texto e identificador          | O filho conserva o envio e o inspetor muda de parâmetro | Qual entrada gera cada saída e o que é simulado?           |
| Editorial → Cabeçalho           | Trocar arte e comparar com Sobre e Posts                      | Texto legível, sombra e hierarquia preservadas          | Quais partes podem ser personalizadas?                     |

## Lacunas e decisão

- **Ainda ausentes** — orientação inicial com a marca do projeto (DS-02), demonstração
  dos contratos de arquitetura (DS-09), referências visuais aprovadas para o catálogo
  (DS-10) e consumidor Angular independente (DS-12).
- **Integrados, com revisão pendente** — controles, artes, páginas e experimentos acima.
  A DS-11 amplia as verificações de contribuição, manutenção e migração já existentes.
- **Divergência histórica corrigida** — largura de Docs. Manter o teste de retentativa e
  ampliar a cobertura do menu, painéis externos e demais páginas na DS-10.

Desenvolvimento registra evidências e reproduz defeitos. A autora valida a experiência.
Se o exemplo apenas abrir uma rota ou exigir instruções pelo chat, registrar a lacuna
na etapa correspondente. A DS-01 termina com o inventário e o roteiro revisados.
Identidade, implementação do piloto e aprovação das referências têm entregas próprias.

## Como repetir a conferência técnica

1. No commit analisado, preparar o ambiente conforme o [AGENTS.md](../../AGENTS.md).
2. Rodar `npm run design-system:inventory` e `npm run build:storybook`.
3. Agrupar as entradas de `dist/design-system/index.json` por `type` e primeiro nível de `title`.
   Comparar os IDs com as chaves de `storybook/patterns.json`. Investigar diferenças antes de atualizar o registro.
4. Rodar `npm run test:storybook` com os navegadores instalados. Conferir também o menu real e
   cada entrada nas duas larguras, comparando `document.documentElement.scrollWidth` com
   `innerWidth` dentro da prévia e procurando imagens quebradas ou erros de página.
5. Registrar SHA, ambiente, resultado, limitações e decisão na issue da entrega.
