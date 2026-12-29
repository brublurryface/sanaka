import { globSync, readFileSync, existsSync } from 'node:fs';
import { posix } from 'node:path';
import { catalogEntry, componentMetadata, inspectTemplate, styleViolations } from './policy.mjs';
import patterns from '../../storybook/patterns.json' with { type: 'json' };

const read = (file) => readFileSync(file, 'utf8');
const files = globSync('src/app/**/*.{scss,ts}')
  .map((file) => file.replaceAll('\\', '/'))
  .sort();
const errors = [];
const components = [];
const uses = new Map();
const verbose = process.argv.includes('--inventory');
for (const file of files) {
  const checkStyle = (source) =>
    errors.push(...styleViolations(source).map((error) => file + ':' + error));
  if (file.endsWith('.scss')) {
    checkStyle(read(file));
    continue;
  }
  if (file.endsWith('.spec.ts') || file.endsWith('.generated.ts')) continue;
  for (const meta of componentMetadata(file, read(file))) {
    const template = meta.templateUrl ? posix.join(posix.dirname(file), meta.templateUrl) : file;
    if (meta.styles) checkStyle(meta.styles);
    const { issues, consumers } = inspectTemplate(meta.template ?? read(template), template);
    errors.push(...issues.map((error) => template + ':' + error));
    for (const key of consumers) {
      if (!uses.has(key)) uses.set(key, new Set());
      uses.get(key).add(template);
    }
    if (file.includes('/shared/') || meta.selector?.includes('[sanaka')) {
      const entry = catalogEntry(meta.selector, patterns);
      if (!entry || (entry.endsWith('.ts') && !existsSync(entry)))
        errors.push(
          file + ': registre o componente em storybook/patterns.json com exemplo e teste',
        );
      components.push([meta.selector, entry, file]);
    }
  }
}
if (verbose) {
  for (const [selector, entry, file] of components) console.log(selector, '→', entry, '\n ', file);
  for (const [key, paths] of [...uses].sort())
    if (/^(?:app-[\w-]+$|\.sanaka-|\.matrix-study-|\w+\[sanaka)/.test(key))
      console.log(key, '→', [...paths].join(', '));
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    `Design system: ${components.length} componentes compartilhados, ${Object.keys(patterns).length} exemplos de referência.`,
  );
