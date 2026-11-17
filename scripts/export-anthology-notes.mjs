import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

// Read the original note content and use the real portrait generator for exports.
const source = fs.readFileSync('artifacts/typographic-haiku/src/pages/home.tsx', 'utf8');
const parsed = ts.createSourceFile('home.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const names = new Set(['PORTRAIT_CHARS', 'MOTIF_PATTERNS', 'MOTIF_KEYWORDS', 'EMOTION_KEYWORDS', 'SYSTEM_STUDIES', 'emotionFor', 'motifFor', 'hashText', 'seededRandom', 'systemVariablesFor', 'portraitFor']);
const selected = parsed.statements.filter(node => {
  if (ts.isFunctionDeclaration(node)) return names.has(node.name?.text);
  if (ts.isVariableStatement(node)) return node.declarationList.declarations.some(d => names.has(d.name.getText(parsed)));
  return false;
}).map(node => node.getText(parsed)).join('\n');
const notes = source.slice(source.indexOf('function SystemNotebook()'), source.indexOf('function HaikuCard('));
const variables = notes.match(/const variables = (\[[\s\S]*?\n  \]);/)[1];
const program = `${selected}\nconst variables = ${variables};
JSON.stringify({variables, motifs: MOTIF_KEYWORDS.map(x=>x.motif), emotions:[...EMOTION_KEYWORDS.map(x=>x.emotion),'neutral'],
studies:SYSTEM_STUDIES.map(x=>({...x,rows:portraitFor(x),variables:systemVariablesFor(x)}))})`;
const data = JSON.parse(vm.runInNewContext(ts.transpileModule(program, {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText));
data.rules = [...notes.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => m[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim());
fs.mkdirSync('generated-artifacts/anthology-notes', {recursive:true});
fs.writeFileSync('generated-artifacts/anthology-notes/content.json', JSON.stringify(data, null, 2));
