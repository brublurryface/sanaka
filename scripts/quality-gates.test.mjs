import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ESLint } from 'eslint';
import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import fontAssets from '../testing/font-assets.json' with { type: 'json' };
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const eslint = new ESLint({
  // As amostras em memória substituem o texto do arquivo entre chamadas.
  // O programa estático inferido no CI lê o arquivo original do disco.
  overrideConfig: {
    languageOptions: { parserOptions: { disallowAutomaticSingleRunInference: true } },
  },
});

test('o compilador Angular rejeita uma propriedade inexistente no template', () => {
  const root = new URL('../', import.meta.url);
  const cache = new URL('.angular/', root);
  mkdirSync(cache, { recursive: true });
  const directory = mkdtempSync(fileURLToPath(new URL('template-gate-', cache)));
  const config = `${directory}/tsconfig.json`;
  const template = `${directory}/fixture.html`;
  try {
    writeFileSync(
      config,
      JSON.stringify({
        extends: fileURLToPath(new URL('tsconfig.json', root)),
        compilerOptions: { noEmit: true },
        files: ['./fixture.ts'],
        references: [],
      }),
    );
    writeFileSync(
      `${directory}/fixture.ts`,
      "import { Component } from '@angular/core'; @Component({ selector: 'app-fixture', templateUrl: './fixture.html' }) export class Fixture { readonly label = 'Fixture'; }",
    );
    const compile = () =>
      spawnSync(
        process.execPath,
        [
          fileURLToPath(new URL('node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js', root)),
          '--project',
          config,
        ],
        { encoding: 'utf8' },
      );
    writeFileSync(template, '<p>{{ label }}</p>');
    const valid = compile();
    assert.equal(valid.status, 0, valid.stdout + valid.stderr);
    writeFileSync(template, '<p>{{ unavailable }}</p>');
    const invalid = compile();
    assert.notEqual(invalid.status, 0);
    assert.match(invalid.stdout + invalid.stderr, /unavailable.*does not exist/u);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('fontes publicadas preservam os bytes originais e o cabeçalho WOFF2', async () => {
  const directory = new URL('../public/fonts/', import.meta.url);
  const files = (await readdir(directory)).filter((file) => file.endsWith('.woff2'));
  assert.deepEqual(files.sort(), fontAssets.map((font) => font.file).sort());
  for (const font of fontAssets) {
    const body = await readFile(new URL(font.file, directory));
    assert.equal(body.toString('ascii', 0, 4), 'wOF2', font.file);
    assert.equal(body.length, font.bytes, font.file);
    assert.equal(createHash('sha256').update(body).digest('hex'), font.sha256, font.file);
  }
});

test('lint tipado identifica uma Promise ignorada', async () => {
  const results = await eslint.lintText('Promise.resolve();', { filePath: 'src/main.ts' });
  assert.ok(
    results.some((result) =>
      result.messages.some((m) => m.ruleId === '@typescript-eslint/no-floating-promises'),
    ),
  );
});

test('lint RxJS identifica callback async em subscribe', async () => {
  const results = await eslint.lintText(
    "import { of } from 'rxjs'; of(1).subscribe(async () => {});",
    { filePath: 'src/main.ts' },
  );
  assert.ok(
    results.some((result) => result.messages.some((m) => m.ruleId === 'rxjs-x/no-async-subscribe')),
  );
});

test('lint verifica a posição de takeUntilDestroyed antes de operações que abrem outra inscrição', async () => {
  const results = await eslint.lintText(
    "import { takeUntilDestroyed } from '@angular/core/rxjs-interop'; import { of, switchMap } from 'rxjs'; of(1).pipe(takeUntilDestroyed(), switchMap(() => of(2))).subscribe();",
    { filePath: 'src/main.ts' },
  );
  assert.ok(
    results.some((result) =>
      result.messages.some((m) => m.ruleId === 'rxjs-x/no-unsafe-takeuntil'),
    ),
  );
});

test('lint examina semântica de templates externos e inline', async () => {
  const external = await eslint.lintText('<img src="/fixture.png">', {
    filePath: 'src/app/pages/home/home.html',
  });
  const inline = await eslint.lintText(
    "import { Component } from '@angular/core'; @Component({ template: '<img src=\"/fixture.png\">' }) export class Fixture {}",
    { filePath: 'src/app/pages/home/home.ts' },
  );
  for (const results of [external, inline]) {
    assert.ok(
      results.some((result) =>
        result.messages.some((m) => m.ruleId === '@angular-eslint/template/alt-text'),
      ),
    );
  }
});
