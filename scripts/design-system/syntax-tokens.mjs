import ts from 'typescript';

/** A análise acontece na geração: nenhum compilador/editor é enviado ao navegador. */
export function syntaxTokens(text) {
  const source = ts.createSourceFile('study.ts', text, ts.ScriptTarget.Latest, true);
  const tokens = [];
  const trivia = ts.createScanner(ts.ScriptTarget.Latest, false);
  let cursor = 0;

  // Agrupa trechos contíguos da mesma cor e conserva até os espaços/comentários originais.
  function append(start, end, className = '') {
    if (start === end) return;
    const previous = tokens.at(-1);
    if (previous?.end === start && previous.className === className) previous.end = end;
    else tokens.push({ start, end, className });
  }

  function appendTrivia(start, end) {
    trivia.setText(text, start, end - start);
    for (let kind = trivia.scan(); kind !== ts.SyntaxKind.EndOfFileToken; kind = trivia.scan()) {
      const comment =
        kind === ts.SyntaxKind.SingleLineCommentTrivia ||
        kind === ts.SyntaxKind.MultiLineCommentTrivia;
      append(trivia.getTokenPos(), trivia.getTextPos(), comment ? 'token-comment' : '');
    }
  }

  function className(token) {
    const kind = token.kind;
    if (
      kind === ts.SyntaxKind.StringLiteral ||
      kind === ts.SyntaxKind.RegularExpressionLiteral ||
      (kind >= ts.SyntaxKind.FirstTemplateToken && kind <= ts.SyntaxKind.LastTemplateToken)
    )
      return 'token-string';
    if (
      kind === ts.SyntaxKind.TrueKeyword ||
      kind === ts.SyntaxKind.FalseKeyword ||
      kind === ts.SyntaxKind.NullKeyword ||
      kind === ts.SyntaxKind.UndefinedKeyword
    )
      return 'token-boolean';
    if (kind === ts.SyntaxKind.NumericLiteral) return 'token-constant';
    if (
      kind === ts.SyntaxKind.StringKeyword ||
      kind === ts.SyntaxKind.NumberKeyword ||
      kind === ts.SyntaxKind.BooleanKeyword ||
      kind === ts.SyntaxKind.VoidKeyword ||
      kind === ts.SyntaxKind.UnknownKeyword ||
      kind === ts.SyntaxKind.NeverKeyword ||
      kind === ts.SyntaxKind.AnyKeyword
    )
      return 'token-type';
    if (kind >= ts.SyntaxKind.FirstKeyword && kind <= ts.SyntaxKind.LastKeyword)
      return 'token-keyword';
    if (ts.isIdentifier(token)) {
      const name = token.getText(source);
      if (/^[A-Z][A-Z_\d]+$/.test(name)) return 'token-constant';
      if (/^[A-Z]/.test(name)) return 'token-type';
      if (/^\s*\(/.test(text.slice(token.end))) return 'token-call';
    }
    return '';
  }

  function visit(node) {
    // O comentário inteiro será tratado como trivia, incluindo tags de documentação.
    if (node.kind >= ts.SyntaxKind.FirstJSDocNode && node.kind <= ts.SyntaxKind.LastJSDocNode)
      return;
    const children = node.getChildren(source);
    if (children.length) {
      children.forEach(visit);
    } else if (node.kind <= ts.SyntaxKind.LastToken && node.end > node.getStart(source)) {
      const start = node.getStart(source);
      appendTrivia(cursor, start);
      append(start, node.end, className(node));
      cursor = node.end;
    }
  }

  visit(source);
  appendTrivia(cursor, text.length);
  return tokens;
}
