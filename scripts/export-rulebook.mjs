import fs from 'node:fs';
import { loadPortraitGenerator } from './lib/portrait-generator.mjs';

const { api, evaluate } = loadPortraitGenerator();
const reasons = {
  rain: 'vertical marks suggest falling drops; waves and a baseline suggest collected water.',
  moon: 'a round outline and a small inner mark suggest a moon with a crater.',
  sun: 'a central circle with outward rays suggests sunlight.',
  cloud: 'overlapping rounded outlines suggest a soft cloud bank.',
  fire: 'rising pointed marks suggest flames and heat.',
  water: 'repeated wave-like marks suggest a moving surface.',
  flower: 'petals around a center, a stem, and leaves suggest a bloom.',
  tree: 'a canopy above a trunk suggests a growing tree.',
  wind: 'sweeping repeated lines suggest moving air.',
  snow: 'scattered small marks suggest flakes spread through space.',
  mountain: 'angular peaks and slopes suggest a mountain range.',
  house: 'a roof and enclosed walls suggest shelter or home.',
  night: 'small celestial marks against open space suggest a night sky.',
  lightning: 'a sharp diagonal bolt below a cloud suggests an electrical flash.',
  bird: 'a beak, body, wings, and feet suggest a perched bird.',
  cat: 'pointed ears, whiskers, and a small face suggest a cat.',
  fish: 'a tapered body and tail suggest a swimming fish.',
  butterfly: 'paired wings around a narrow body suggest a butterfly or moth.',
  heart: 'two rounded lobes meeting at a point symbolize love and a heartbeat.',
  eye: 'an enclosing eye shape and central pupil suggest looking or seeing.',
  boat: 'a hull and sail suggest a vessel crossing water.',
  clock: 'a circular face and time markings suggest passing hours.',
  key: 'a small head, shaft, and teeth suggest opening a lock or keeping a secret.',
  computer: 'a monitor, terminal prompt, stand, and keyboard suggest a desktop computer.',
  laptop: 'a screen above an angled keyboard suggests a portable computer.',
  keyboard: 'rows of square keys and a space bar suggest typing.',
  mouse: 'a cord, divided buttons, and scroll wheel suggest a computer mouse, not an animal.',
  phone: 'a narrow screen, speaker, and home button suggest a handheld phone.',
  robot: 'an antenna, box-shaped head, and jointed body suggest a machine character.',
  disk: 'a square case with a label and shutter suggests a floppy disk used for saving files.',
  controller: 'a directional pad and round buttons suggest playing a video game.',
  dog: 'a long muzzle, hanging tongue, legs, and tail suggest a friendly dog.',
  rabbit: 'long upright ears, a small nose, and rounded body suggest a rabbit.',
  fox: 'pointed ears, a tapered muzzle, and a long tail suggest a fox.',
  owl: 'large round eyes, a small beak, and a perch suggest an owl.',
  frog: 'raised eyes, a wide mouth, and bent legs suggest a frog.',
  turtle: 'a patterned shell, short feet, and small head suggest a turtle.',
  snail: 'a spiral shell and two eye stalks suggest a snail.',
  bee: 'paired wings, a striped body, and a stinger suggest a bee.',
  whale: 'a broad curved body, tail fluke, and spout suggest a whale.',
  penguin: 'an upright body, belly outline, flippers, and feet suggest a penguin.',
  duck: 'a flat bill, rounded body, and water marks suggest a duck.',
  hedgehog: 'a spiky back and pointed nose suggest a hedgehog; related quill words share it.',
};

const outcomes = [
  {title:'little rain', lines:['rain against the glass','all the tiny drops race home','i am cheering, too'], box:[68,1100,712,1410]},
  {title:'a hello', lines:['butterfly comes by','nothing much to talk about','nice to see you, though'], box:[728,1100,1372,1410]},
  {title:'hello, daisy', lines:['daisy by the step','you are very small today','and still, here you are'], box:[728,1426,1372,1736]},
  {title:'tiny paws', lines:['cat upon my sleeve','you have somewhere else to sleep','but you picked my arm'], box:[68,1752,712,2062]},
  {title:'pocket moon', lines:['moon in my pocket','just a little borrowed glow','to walk you back home'], box:[68,2078,712,2388]},
].map(poem => ({...poem, variables:api.systemVariablesFor(poem)}));

const baseProfiles = {
  joy:{opacity:[.9,1],drift:[0,1],rhythm:[1.08,1.25]},
  sadness:{opacity:[.54,.68],drift:[-1,0],rhythm:[.68,.84]},
  anger:{opacity:[.92,1],drift:[-1,1],rhythm:[1.22,1.34]},
  fear:{opacity:[.92,1],drift:[-1,1],rhythm:[.7,.86]},
  calm:{opacity:[.66,.78],drift:[0],rhythm:[.94,1.04]},
  loneliness:{opacity:[.54,.68],drift:[-1,0],rhythm:[.68,.84]},
  excitement:{opacity:[.9,1],drift:[0,1],rhythm:[1.08,1.25]},
  neutral:{opacity:[.72,.95],drift:[-1,0,1],rhythm:[.8,1.2]},
};
const out = 'generated-artifacts/rulebook';
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(`${out}/rules.json`,JSON.stringify({
  motifs:api.MOTIF_KEYWORDS.map(rule=>({...rule,why:reasons[rule.motif]})),
  emotions:api.EMOTION_KEYWORDS,
  profiles:{...baseProfiles,...evaluate('ADDITIONAL_EMOTION_PROFILES')},
  outcomes,
},null,2));
if(api.MOTIF_KEYWORDS.some(rule=>!reasons[rule.motif])) throw Error('Missing mapping explanation');
console.log(`Exported ${api.MOTIF_KEYWORDS.length} mappings and ${outcomes.length} outcomes.`);
