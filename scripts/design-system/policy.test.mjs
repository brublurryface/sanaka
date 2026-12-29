import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogEntry, componentMetadata, inspectTemplate, styleViolations } from './policy.mjs';

test('requires a catalog entry for a new shared component and accepts selector alternatives', () => {
  const [meta] = componentMetadata(
    'field.ts',
    `@Component({selector:'div[newField], section[newField]',template:'<p />'}) export class Field {}`,
  );
  assert.equal(catalogEntry(meta.selector, {}), '');
  assert.equal(catalogEntry(meta.selector, { example: ['section[newField]'] }), 'example');
});
test('detects the former newsletter override, nesting, media queries and mixins', () => {
  assert.equal(
    styleViolations(
      '.newsletter__email .sanaka-form-field__control { min-height:3rem; padding-block:0.625rem; }',
    ).length,
    2,
  );
  assert.equal(
    styleViolations(
      '@media (width < 25rem) { .panel { .sanaka-form-field { &__control { color: red; } } } }',
    ).length,
    1,
  );
  assert.equal(styleViolations('.sanaka-form-submit { @include custom; }').length, 1);
  assert.deepEqual(
    styleViolations(
      '// .sanaka-label { font: inherit }\n.box .sanaka-retry-message { margin-top: 1rem; }',
    ),
    [],
  );
});
test('reports missing field contracts through Angular control flow', () => {
  const text =
    '@if (ready) {<input type="email"> <input type="search"> <select></select> <mat-select></mat-select>}';
  assert.equal(inspectTemplate(text, 'example.html').issues.length, 4);
  assert.deepEqual(
    inspectTemplate(
      '<div sanakaSearch><input class="sanaka-search__input" type="search"></div>',
      'example.html',
    ).issues,
    [],
  );
});

test('keeps numeric study controls scoped to Matrix studies', () => {
  const input = '<input type="number">';
  assert.equal(inspectTemplate(input, 'src/app/pages/matrix/studies/new.html').issues.length, 1);
  assert.deepEqual(inspectTemplate(input, 'src/app/pages/other.html').issues, []);
  assert.deepEqual(
    inspectTemplate(input, 'src/app/pages/matrix/studies/shared/study-number-field.ts').issues,
    [],
  );
});

test('flags the old portal retry markup and preserves standalone alerts', () => {
  const message = '<p class="sanaka-retry-message">Falhou</p>';
  assert.equal(
    inspectTemplate(
      message + '<button class="sanaka-outlined-button">Repetir</button>',
      'portal.html',
    ).issues.length,
    1,
  );
  assert.deepEqual(
    inspectTemplate(message.replace('<p ', '<p role="alert" '), 'more.html').issues,
    [],
  );
});
