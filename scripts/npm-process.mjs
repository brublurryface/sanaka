import { spawnSync } from 'node:child_process';

const commands = new Set(['npm --version', 'npm run check:quick', 'npm run check']);

/** Compartilha a execução npm dos hooks e da verificação de versões sem aceitar comandos externos. */
export function runNpm(command, options) {
  if (!commands.has(command)) {
    throw new Error('Comando npm não permitido pela validação do Sanaka.');
  }

  // O npm.cmd exige shell no Windows; argumentos separados com shell causam DEP0190.
  if (process.platform === 'win32') {
    return spawnSync(command, { ...options, shell: true });
  }

  const [executable, ...args] = command.split(' ');
  return spawnSync(executable, args, { ...options, shell: false });
}
