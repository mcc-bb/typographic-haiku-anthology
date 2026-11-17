import fs from 'node:fs';
import { loadPortraitGenerator } from './lib/portrait-generator.mjs';

const { source, api } = loadPortraitGenerator();
const previous = JSON.parse(fs.readFileSync('generated-artifacts/rulebook/image-key.json','utf8'));
const dates = [24,22,21,19,18,15,14,9,9,8];
const artistSource = source.split("aria-label=\"a little artist in a beret")[1].split("].join('\\n')")[0];
const artistRows = [...artistSource.matchAll(/^\s*('(?:\\.|[^'\\])*'),?$/gm)]
  .map(match => Function(`return ${match[1]}`)());
if(artistRows.length !== 14) throw new Error('Could not read the original artist drawing');
const out='generated-artifacts/poster';
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(`${out}/content.json`,JSON.stringify({
  poems:previous.poems.map((poem,i)=>({...poem,rows:api.portraitFor(poem),day:dates[i],
    author:['tiny paws','a hello'].includes(poem.title)?'mccauley bair':'anonymous'})),
  artist:artistRows,
  butterfly:api.MOTIF_PATTERNS.butterfly,
  heart:api.MOTIF_PATTERNS.heart,
},null,2));
console.log('Exported ten poems and original website drawings for the poster.');
