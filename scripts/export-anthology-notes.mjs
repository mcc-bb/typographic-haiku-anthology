import fs from 'node:fs';
import { loadPortraitGenerator } from './lib/portrait-generator.mjs';

// Read the original note content and use the real portrait generator for exports.
const { source, evaluate } = loadPortraitGenerator();
const notes = source.slice(source.indexOf('function SystemNotebook()'), source.indexOf('function HaikuCard('));
const variables = notes.match(/const variables = (\[[\s\S]*?\n  \]);/)[1];
const program = `const variables = ${variables};
JSON.stringify({variables, motifs: MOTIF_KEYWORDS.map(x=>x.motif), emotions:[...EMOTION_KEYWORDS.map(x=>x.emotion),'neutral'],
studies:SYSTEM_STUDIES.map(x=>({...x,rows:portraitFor(x),variables:systemVariablesFor(x)}))})`;
const data = JSON.parse(evaluate(program));
data.rules = [...notes.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => m[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim());
fs.mkdirSync('generated-artifacts/anthology-notes', {recursive:true});
fs.writeFileSync('generated-artifacts/anthology-notes/content.json', JSON.stringify(data, null, 2));
