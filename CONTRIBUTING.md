# Contribuindo com Sanaka

As [instruções do repositório](.github/copilot-instructions.md) definem os limites arquiteturais,
as responsabilidades, a reutilização, os comentários e a validação. Este documento formaliza
a contribuição e a nomenclatura de branches e commits.

## Branches e commits

Crie uma branch a partir da `main` atualizada. Use nomes curtos, em inglês, com o prefixo que
representa a finalidade principal da entrega. Os prefixos são uma convenção do Sanaka,
inspirada em Conventional Commits; não são uma exigência do Git.

| Prefixo     | Finalidade                                           |
| ----------- | ---------------------------------------------------- |
| `feat/`     | Nova funcionalidade                                  |
| `fix/`      | Correção de defeito                                  |
| `refactor/` | Reestruturação sem mudança de comportamento          |
| `test/`     | Criação, correção ou melhoria de testes              |
| `perf/`     | Melhoria de desempenho                               |
| `docs/`     | Documentação                                         |
| `style/`    | Formatação de código, sem mudança de comportamento   |
| `ci/`       | Pipeline de integração contínua                      |
| `build/`    | Build, ferramentas de compilação e suas dependências |
| `chore/`    | Manutenção geral                                     |
| `revert/`   | Reversão de alteração                                |

Exemplos: `feat/nandini-home-loading`, `test/testing-excellence`,
`ci/playwright-environment`.

Nos commits, utilize `tipo(escopo): descrição` ou `tipo: descrição`, com descrição curta e
identificadores em inglês. Exemplo: `test(coverage): reject a coverage regression`.
Separe mudanças com responsabilidades independentes. Uma correção de funcionalidade que
inclui seu teste de regressão continua sendo uma entrega `fix/`.

## Validação e publicação

Use a versão de Node registrada em `.node-version` e a versão de npm de `package.json`.
Após `npm ci`, execute `npm run hooks:install` uma vez em cada clone local.

O pre-commit verifica a formatação do índice e executa `npm run check:quick`, que confere
versões, tipos, templates Angular, lint e limites de imports. Prepare ou guarde todas as
alterações antes dessa etapa. Como os compiladores leem o checkout, alterações parcialmente
preparadas impedem comprovar que o resultado corresponde ao índice.
O commit-msg verifica a convenção de mensagens. O pre-push exige checkout limpo,
executa `npm run check` e volta a conferir a revisão e o estado antes do envio.

O comando `npm run check` reutiliza as mesmas fases de formatação, análise estática,
auditoria, testes e build executadas no CI. Para corrigir a formatação, use
`npm exec -- prettier --write caminho/do/arquivo` e prepare novamente a alteração.

A publicação pode usar o conector GitHub autenticado ou o Git com os hooks ativos.
Execute `npm run check` sobre o conteúdo final antes de publicar e mantenha a PR em
Draft enquanto a validação obrigatória do GitHub Actions estiver pendente ou falhar.

Na publicação pelo conector, envie os arquivos do commit local validado e compare o
SHA da árvore Git criada no GitHub com o da árvore validada. Atualize a branch
conferindo seu SHA anterior, com avanço normal. Registre o commit local validado,
a árvore e o commit publicado na PR. O GitHub pode gerar outro SHA de commit por
causa dos metadados, por isso a correspondência dos arquivos é conferida pela árvore.
Consulte os workflows no SHA efetivamente publicado.

O desenvolvimento assume a preparação, a validação, a publicação e a investigação
dos impedimentos técnicos. Procedimentos propostos pelo desenvolvimento devem ser
revistos quando dificultarem a entrega. Uma limitação do terminal deve ser avaliada
junto dos conectores disponíveis para executar a ação já autorizada.
Se `npm run check` estiver bloqueado, preserve as alterações e registre a causa.

`npm run typecheck` examina os templates pelo Angular e os arquivos TypeScript de aplicação,
servidor, testes, fixtures e experimentos, sem gerar um build. `npm run lint` verifica
Promises, inscrições RxJS, contratos Angular e semântica de HTML, inclusive templates inline.
A verificação de imports existente continua responsável pelos limites arquiteturais.

Antes do commit, investigue, implemente e revise. Execute `npm run check` sobre o conteúdo
preparado e investigue avisos e erros. Em um ambiente com navegadores instalados,
`npm run preflight` também executa segurança em Chromium, E2E e hidratação SSR.

## Revisão e integração

- Use o [modelo de pull request](.github/pull_request_template.md) e descreva o comportamento,
  os consumidores afetados, as responsabilidades e as evidências de validação.
- Antes do merge, o check obrigatório `Validate Sanaka` precisa aprovar Linux, Windows,
  WordPress/Óbolos, segurança em Chromium, E2E em desktop e mobile e o experimento SSR.
  As falhas de formatação incluem o artefato `formatting-diagnostics`.
- Investigue warnings com a mesma prioridade dos errors, mesmo sem impacto funcional.
  Não silencie avisos nem aceite defeitos de implementação porque a aplicação funciona.
- Verifique todos os workflows no commit efetivamente revisado. Um check cancelado não é uma
  aprovação. Registre testes não executados e limitações de ambiente.
- Não reduza limites de cobertura, desabilite testes, introduza retentativas ou aumente
  timeouts apenas para obter um check verde. Justifique mudanças de escopo e de estratégia.
- Preserve os assets, os tokens visuais e o comportamento aprovado quando o objetivo for testar.
- A autora revisa e realiza o merge. A aprovação dos workflows não substitui a revisão.

Consulte a [estratégia de excelência em testes](docs/testing-quality.md) para conhecer os
critérios de qualidade, as evidências e as pendências.
