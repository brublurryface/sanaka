import { readFileSync } from 'node:fs';

import { runNpm } from './npm-process.mjs';

const expectedNode = readFileSync(new URL('../.node-version', import.meta.url), 'utf8').trim();
const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const expectedNpm = manifest.packageManager.replace(/^npm@/u, '');
const npm = runNpm('npm --version', { encoding: 'utf8' });

if (
  process.versions.node !== expectedNode ||
  npm.status !== 0 ||
  npm.stdout.trim() !== expectedNpm
) {
  console.error(`Sanaka exige Node ${expectedNode} e npm ${expectedNpm}.`);
  console.error(
    `Ambiente atual: Node ${process.versions.node}, npm ${npm.stdout?.trim() || 'indisponível'}.`,
  );
  process.exitCode = 1;
} else {
  console.log(`Versões verificadas: Node ${expectedNode}, npm ${expectedNpm}.`);
}
