import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

// Load only the generator's pure declarations, never the app or its browser hooks.
export function loadPortraitGenerator() {
  const source = fs.readFileSync('artifacts/typographic-haiku/src/pages/home.tsx', 'utf8');
  const additions = fs.readFileSync('artifacts/typographic-haiku/src/lib/portrait-library.ts', 'utf8');
  const context = vm.createContext({ exports: {} });
  const compile = text => ts.transpileModule(text, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  vm.runInContext(compile(additions), context);
  Object.assign(context, context.exports);
  const parsed = ts.createSourceFile('home.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const names = new Set(['PORTRAIT_CHARS', 'MOTIF_PATTERNS', 'MOTIF_KEYWORDS', 'EMOTION_KEYWORDS', 'SYSTEM_STUDIES', 'emotionFor', 'motifFor', 'hashText', 'seededRandom', 'systemVariablesFor', 'portraitFor']);
  const selected = parsed.statements.filter(node => {
    if (ts.isFunctionDeclaration(node)) return names.has(node.name?.text);
    if (ts.isVariableStatement(node)) return node.declarationList.declarations.some(d => names.has(d.name.getText(parsed)));
    return false;
  }).map(node => node.getText(parsed)).join('\n');
  vm.runInContext(compile(selected), context);
  const evaluate = expression => vm.runInContext(compile(expression), context);
  const api = evaluate('({MOTIF_PATTERNS, MOTIF_KEYWORDS, EMOTION_KEYWORDS, SYSTEM_STUDIES, emotionFor, motifFor, systemVariablesFor, portraitFor})');
  return { source, api, evaluate };
}
