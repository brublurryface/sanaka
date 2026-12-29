## Comportamento e consumidores

Descreva o problema, o comportamento resultante e os consumidores afetados.
Indique o critério de aceite observável e os riscos relevantes da mudança.

## Reutilização e responsabilidades

- Implementações equivalentes examinadas, com caminhos dos arquivos.
- Fonte compartilhada dos estados e regras, incluindo desktop e mobile quando afetados.
- Responsabilidades adicionadas ou movidas e cópias substituídas. Se a relação entre componentes mudou, indique quem fornece os dados e quem trata a ação da pessoa.
- Para interface, indique o exemplo do Storybook, os consumidores do inventário e os estados comparados. Justifique exceções e identifique os testes que as cobrem.
- Comentários e contratos revisados conforme o padrão Sanaka.

## Validação

Informe os comandos e resultados no commit revisado. Para mudanças de interface, identifique as apresentações, os estados, os contratos de acessibilidade e os navegadores conferidos. Registre as verificações pendentes e o motivo.

Explique como a regressão caracteriza a falha relatada e quais contratos as fixtures
representam. Diferencie autorrevisão de revisão independente, warnings esperados de
regressões e falta de evidência de ausência de falhas. Pendências fora do escopo devem
ter destino e critério de conclusão na issue ou no plano existente.

Quando a mudança afetar CI/CD, siga a seção “Revisão de CI/CD” do `AGENTS.md`.
Justifique os gatilhos e o custo. Identifique a fonte das configurações compartilhadas
e mostre como uma falha externa afeta cada job e o resultado obrigatório. Em caso de
reexecução, registre a hipótese, o SHA e o resultado.
