import assert from 'node:assert/strict';
import { loadPortraitGenerator } from './lib/portrait-generator.mjs';

const { api, evaluate } = loadPortraitGenerator();
const additionalMotifs = evaluate('ADDITIONAL_PATTERNS');
const poem = (title, lines = ['', '', '']) => ({ title, lines });
let checkedWords = 0;

// Exercise the actual generator used by every card, not copies of the algorithm.
for (const { motif, words } of api.MOTIF_KEYWORDS) {
  const pattern = api.MOTIF_PATTERNS[motif];
  assert.ok(pattern?.some(row => row.trim()), `${motif} has visible art`);
  assert.ok(pattern.length <= 11, `${motif} fits vertically`);
  if (motif in additionalMotifs) {
    assert.ok(pattern.every(row => row.length <= 38), `${motif} fits horizontally`);
  }
  for (const word of words) {
    assert.equal(api.motifFor(poem(word)), motif, `recognize subject "${word}"`);
    checkedWords++;
  }
  const input = poem(motif);
  const rows = api.portraitFor(input);
  assert.ok(rows.some(row => row.trim()), `${motif} renders nonblank`);
  assert.ok(rows.every(row => row.length === 38), `${motif} preserves field width`);
  assert.equal(JSON.stringify(rows), JSON.stringify(api.portraitFor(input)), `${motif} stays repeatable`);
}

for (const { emotion, words } of api.EMOTION_KEYWORDS) {
  for (const word of words) {
    assert.equal(api.emotionFor(poem(word)), emotion, `recognize feeling "${word}"`);
    checkedWords++;
  }
  for (const motif of api.MOTIF_KEYWORDS.map(x => x.motif)) {
    // Explicitly title the subject so the emotional words only modify its style.
    const input = poem(motif, [words[0], '', '']);
    const variables = api.systemVariablesFor(input);
    assert.equal(variables.motif, motif);
    assert.equal(variables.emotion, emotion);
    assert.ok(variables.opacity >= 0.5 && variables.opacity <= 1);
    assert.ok([-1, 0, 1].includes(variables.drift));
    assert.ok(Number.isFinite(variables.rhythm));
    assert.ok(api.portraitFor(input).some(row => row.trim()), `${motif}/${emotion} stays visible`);
  }
}

assert.equal(api.motifFor(poem('my laptop', ['rain outside', '', ''])), 'laptop', 'title outweighs background words');
assert.equal(api.motifFor(poem('a keyboard', ['i tap the keys', '', ''])), 'keyboard');
assert.equal(api.motifFor(poem('code')), 'computer', 'computer code does not select a physical key');
assert.equal(api.motifFor(poem('daisy')), 'flower');
assert.equal(api.motifFor(poem('bobcat')), 'abstract', 'do not match partial words');
assert.equal(api.motifFor(poem('ALL CAPS ROBOT')), 'robot');
assert.equal(api.emotionFor(poem('hopefully')), 'neutral', 'do not match partial feelings');
for (const title of ['', 'unfurling syllables', '你好', '12345 !?']) {
  assert.ok(api.portraitFor(poem(title)).some(row => row.trim()), 'unmatched language always gets a portrait');
}
const additional = evaluate('ADDITIONAL_EMOTION_KEYWORDS');
const styles = new Set(additional.map(({ words }) => {
  const { opacity, drift, rhythm } = api.systemVariablesFor(poem('computer', [words[0], '', '']));
  return JSON.stringify({ opacity, drift, rhythm });
}));
assert.equal(styles.size, additional.length, 'every new feeling has a distinct visual treatment');
console.log(`Passed: ${api.MOTIF_KEYWORDS.length} motifs, ${api.EMOTION_KEYWORDS.length + 1} emotional registers, ${checkedWords} keyword checks, ${api.MOTIF_KEYWORDS.length * api.EMOTION_KEYWORDS.length} subject/feeling combinations, and abstract fallbacks.`);
