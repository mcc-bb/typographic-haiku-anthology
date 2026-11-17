import fs from 'node:fs';
import { loadPortraitGenerator } from './lib/portrait-generator.mjs';

const { api } = loadPortraitGenerator();
const out = 'generated-artifacts/rulebook';
const key = api.MOTIF_KEYWORDS.map(rule => ({
  ...rule,
  rows: api.portraitFor({title:rule.motif,lines:['','','']}),
}));
const poems = [
  ['little rain',['rain against the glass','all the tiny drops race home','i am cheering, too']],
  ['a hello',['butterfly comes by','nothing much to talk about','nice to see you, though']],
  ['warm enough',['sun across the floor','just enough room for a cat','and my chilly toes']],
  ['hello, daisy',['daisy by the step','you are very small today','and still, here you are']],
  ['tiny paws',['cat upon my sleeve','you have somewhere else to sleep','but you picked my arm']],
  ['sleepy cloud',['cloud above the house','nowhere you have got to be','stay a little while']],
  ['pocket moon',['moon in my pocket','just a little borrowed glow','to walk you back home']],
  ['for you',['a heart on the page','i drew it a little wrong','it is yours anyway']],
  ['soft landing',['bird upon the fence','one small hop and then another','now you live here, too']],
  ['slow morning',['snug beneath a tree','i forgot what time it was','the leaves did not mind']],
].map(([title,lines]) => ({title,lines,variables:api.systemVariablesFor({title,lines})}));
fs.writeFileSync(`${out}/image-key.json`, JSON.stringify({key,poems,
  fallback:api.portraitFor({title:'untitled',lines:['','','']})
},null,2));
console.log(`Exported ${key.length} image mappings and ${poems.length} anthology outcomes.`);
