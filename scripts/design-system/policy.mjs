import { parseTemplate, TmplAstElement } from '@angular/compiler';
import scss from 'postcss-scss';
import ts from 'typescript';

// Verifique estes seletores nos consumidores da aplicação.
const integrationTests = new Map([
  // A página depende do registro de estudos. Seu adaptador traduz o título do
  // trecho. O realce reutilizável code[sanakaCode] tem demonstração isolada.
  ['app-matrix-study-frame', 'e2e/obolos-controls.spec.ts'],
  ['app-study-source-code', 'e2e/obolos-controls.spec.ts'],
  // Hosts sem apresentação própria.
  ['app-page-loading', 'e2e/loading.spec.ts'],
  ['div[sanakaFormHoneypot]', 'e2e/form-appearance.spec.ts'],
]);

export function componentMetadata(file, source) {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const result = [];
  for (const node of tree.statements.filter(ts.isClassDeclaration)) {
    for (const decorator of ts.getDecorators(node) ?? []) {
      const call = decorator.expression;
      if (!ts.isCallExpression(call) || call.expression.getText(tree) !== 'Component') continue;
      const config = call.arguments[0];
      if (!config || !ts.isObjectLiteralExpression(config))
        throw new Error(file + ': metadados de componente não analisáveis');
      const values = {};
      for (const property of config.properties) {
        if (!ts.isPropertyAssignment(property)) continue;
        const key = property.name.getText(tree);
        const value = property.initializer;
        if (ts.isStringLiteralLike(value)) values[key] = value.text;
        if (key === 'styles' && ts.isArrayLiteralExpression(value))
          values.styles = value.elements
            .filter(ts.isStringLiteralLike)
            .map((x) => x.text)
            .join('\n');
      }
      if (values.template === undefined && !values.templateUrl)
        throw new Error(file + ': informe um template literal ou um templateUrl');
      result.push(values);
    }
  }
  return result;
}

export function catalogEntry(selector, patterns) {
  if (integrationTests.has(selector)) return integrationTests.get(selector);
  const names = selector?.split(/,\s*/);
  return Object.entries(patterns)
    .filter(([, items]) => items.some((item) => names?.includes(item)))
    .map(([id]) => id)
    .join(', ');
}

export function styleViolations(source) {
  const errors = [];
  const root = scss.parse(source);
  // Só a posição em relação aos vizinhos pertence ao consumidor do padrão.
  root.walkRules((rule) => {
    if (!/\.(?:sanaka-|matrix-study-tile-grid\b)/.test(rule.selector)) return;
    rule.walkDecls(({ prop, source }) => {
      if (
        !/^(?:margin(?:-|$)|grid-(?:area|row|column)|align-self$|justify-self$|order$)/.test(prop)
      ) {
        errors.push(`${source.start.line}: ${rule.selector} redefine ${prop}`);
      }
    });
    rule.walkAtRules('include', (include) =>
      errors.push(`${include.source.start.line}: ${rule.selector} inclui ${include.params}`),
    );
  });
  return errors;
}

export function inspectTemplate(text, file) {
  const { nodes, errors } = parseTemplate(text, file);
  if (errors?.length) throw Error(errors.join('\n'));
  const issues = [];
  const consumers = new Set();
  function walk(node, parents) {
    let next = parents;
    if (node instanceof TmplAstElement) {
      const attrs = new Map(node.attributes.map((attr) => [attr.name, attr.value]));
      const classes = (attrs.get('class') ?? '').split(/\s+/);
      consumers.add(node.name);
      for (const attr of attrs.keys()) consumers.add(node.name + '[' + attr + ']');
      for (const name of classes)
        if (name) {
          consumers.add('.' + name);
          consumers.add(node.name + '.' + name);
        }
      const report = (message) => issues.push(`${node.sourceSpan.start.line + 1}: ${message}`);
      if (
        node.name === 'select' ||
        (node.name === 'mat-select' &&
          (!classes.includes('sanaka-select') ||
            attrs.get('panelClass') !== 'sanaka-select-panel' ||
            !attrs.has('disableOptionCentering')))
      )
        report('use o seletor e o painel compartilhados');
      if (
        classes.includes('sanaka-retry-message') &&
        !file.endsWith('/retry-notice.ts') &&
        !attrs.has('role') &&
        !node.inputs.some((input) => input.name === 'role')
      )
        report(
          'use sanakaRetryNotice para repetir a leitura ou identifique o papel da mensagem independente',
        );
      if (node.name === 'input') {
        const type = attrs.get('type');
        if (
          type === 'email' &&
          (!parents.includes('sanakaFormField') || !classes.includes('sanaka-form-field__control'))
        )
          report('use sanakaFormField e sanaka-form-field__control');
        if (
          type === 'search' &&
          (!parents.includes('sanakaSearch') || !classes.includes('sanaka-search__input'))
        )
          report('use sanakaSearch e sanaka-search__input');
        if (
          type === 'number' &&
          file.includes('/matrix/studies/') &&
          !file.endsWith('/study-number-field.ts')
        )
          report('revise a reutilização do campo numérico dos estudos');
      }
      next = [...parents, ...attrs.keys()];
    }
    for (const child of [
      ...(node.children ?? []),
      ...(node.branches ?? []),
      ...(node.cases ?? []),
      node.empty,
      node.placeholder,
      node.loading,
      node.error,
    ])
      if (child) walk(child, next);
  }
  for (const node of nodes) walk(node, []);
  return { issues, consumers };
}
