// Fails when a text of the apps mixes spellings or quote marks (docs/adr/0168). The apps are written
// in British English with curly quotes. "Practise", the verb, is right but reads as a slip beside
// the noun "practice", so the app texts say it another way.
//   node tooling/wording/check.mjs
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import ts from 'typescript';

export const TEXT_FILES = ['apps/mobile/src/strings.ts', 'apps/web/src/strings.ts'];

const RULES = [
  [/\bpractis(?:e[sd]?|ing)\b/i, 'say it without the verb "practise"'],
  [
    /\b(?:cent(?:er|ers|ered)|colors?|favorites?|gray|math|(?:kilo|centi|milli)?meters?|liters?|(?:organi|recogni|reali|memori|customi|summari|factori|minimi|maximi|apologi)z\w+|analyz\w+|labeled|canceled|canceling|traveled|traveling|judgment|catalog)\b/i,
    'American spelling',
  ],
  [/\b([a-z]{2,}) \1\b/i, 'a word twice'],
  [/ {2,}\S/, 'two spaces'],
  [/"|\p{L}'\p{L}|^'s\b/u, 'a straight quote mark: use ’ or “ ”'],
];

/** The texts of a strings file, with the line each one starts on. Comments are not texts. */
export function textsOf(name, source) {
  const file = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true);
  const texts = [];
  const visit = (node) => {
    if (ts.isImportDeclaration(node) || ts.isLiteralTypeNode(node)) return;
    if (
      ts.isStringLiteralLike(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddleOrTemplateTail(node)
    ) {
      const { line } = file.getLineAndCharacterOfPosition(node.getStart());
      texts.push({ line: line + 1, text: node.text });
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return texts;
}

export function problemsIn(name, source) {
  return textsOf(name, source).flatMap(({ line, text }) =>
    RULES.filter(([rule]) => rule.test(text)).map(
      ([, why]) => `${name}:${line}: ${why}: ${text.trim()}`,
    ),
  );
}

if (import.meta.filename === resolve(process.argv[1] ?? '')) {
  const root = resolve(import.meta.dirname, '../..');
  const problems = TEXT_FILES.flatMap((name) =>
    problemsIn(name, readFileSync(join(root, name), 'utf8')),
  );
  for (const problem of problems) console.error(problem);
  if (problems.length > 0) process.exit(1);
  console.log('Wording: the app texts keep one spelling and one kind of quote mark.');
}
