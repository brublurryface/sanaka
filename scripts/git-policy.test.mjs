import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { validCommitMessage, validatePush, validateStaged } from './git-policy.mjs';
import { runNpm } from './npm-process.mjs';

test('aceita os tipos de commit do Sanaka e mensagens geradas pelo Git', () => {
  for (const message of [
    'test(coverage): preserve baseline',
    'ci: isolate validation',
    'feat(home)!: change contract',
    'Merge branch main',
    'Revert "fix: previous behavior"',
    'fixup! test: add regression',
  ]) {
    assert.equal(validCommitMessage(message), true, message);
  }
});

test('rejeita mensagens sem tipo ou descrição', () => {
  for (const message of ['', 'update files', 'feature: change', 'test:', 'test: ']) {
    assert.equal(validCommitMessage(message), false, message);
  }
});

test('exige que o checkout validado corresponda ao conteúdo preparado', () => {
  assert.doesNotThrow(() => validateStaged('', ''));
  assert.throws(() => validateStaged('src/main.ts\n', ''), /mesmo conteúdo/u);
  assert.throws(() => validateStaged('', 'src/new-component.ts\n'), /mesmo conteúdo/u);
});

test('valida apenas envios de branches e exige a revisão limpa correspondente', () => {
  const push = 'refs/heads/work abc refs/heads/work def\n';
  assert.equal(validatePush(push, 'abc', false), true);
  assert.throws(() => validatePush(push, 'different', false), /checkout/u);
  assert.throws(() => validatePush(push, 'abc', true), /alterações/u);
});

test('não impede exclusões de refs ou envio exclusivo de tags', () => {
  assert.equal(validatePush('(delete) 000 refs/heads/old abc\n', 'abc', true), false);
  assert.equal(validatePush('refs/tags/v1 abc refs/tags/v1 000\n', 'abc', true), false);
});

test('não aceita um push de várias revisões com a validação de apenas uma', () => {
  const push = 'refs/heads/a abc refs/heads/a 000\nrefs/heads/b def refs/heads/b 000\n';
  assert.throws(() => validatePush(push, 'abc', false), /checkout/u);
});

test('consulta o npm exigido sem deprecações na execução real do processo', () => {
  const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const source = `
    import { runNpm } from ${JSON.stringify(new URL('./npm-process.mjs', import.meta.url).href)};
    const result = runNpm('npm --version', { encoding: 'utf8' });
    process.stdout.write(result.stdout);
    process.stderr.write(result.stderr);
    process.exitCode = result.status ?? 1;
  `;
  const result = spawnSync(
    process.execPath,
    ['--throw-deprecation', '--input-type=module', '-e', source],
    {
      encoding: 'utf8',
    },
  );

  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  assert.equal(result.stdout.trim(), manifest.packageManager.replace(/^npm@/u, ''));
});

test('rejeita comandos e argumentos fora dos três contratos npm permitidos', () => {
  for (const command of [
    'npm install',
    'npm --version; echo unexpected',
    'npm run check -- --extra',
  ]) {
    assert.throws(() => runNpm(command, { encoding: 'utf8' }), /não permitido/u);
  }
});
