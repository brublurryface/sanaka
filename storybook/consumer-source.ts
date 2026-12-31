import type { CodeSource, CodeToken } from '../src/app/shared/code/code-source';

// Só o modelo do consumidor muda no navegador. Limite o realce à sintaxe fixa
// desse modelo e aos literais JSON dos Controls, sem carregar o compilador TS.
export function consumerSource(text: string): CodeSource {
  const tokens: CodeToken[] = [];
  const parts =
    /"(?:\\.|[^"\\])*"|'[^']*'|\b(?:import|from|export|class|readonly|as|const)\b|\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b|\b[A-Z]\w*\b/g;
  let cursor = 0;
  for (const match of text.matchAll(parts)) {
    const start = match.index;
    const value = match[0];
    if (start > cursor) tokens.push({ start: cursor, end: start, className: '' });
    cursor = start + value.length;
    const className = /^['"]/.test(value)
      ? 'token-string'
      : /^[A-Z]/.test(value)
        ? 'token-type'
        : /^[-\d]/.test(value)
          ? 'token-constant'
          : ['true', 'false', 'null'].includes(value)
            ? 'token-boolean'
            : 'token-keyword';
    tokens.push({ start, end: cursor, className });
  }
  if (cursor < text.length) tokens.push({ start: cursor, end: text.length, className: '' });
  return { text, tokens };
}
