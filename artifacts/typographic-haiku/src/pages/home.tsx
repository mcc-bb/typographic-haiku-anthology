import { type CSSProperties, type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  CornerDownLeft,
  LoaderCircle,
  RefreshCw,
  Send,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetHaikuStatsQueryKey,
  getListHaikusQueryKey,
  listOwnedHaikuIds,
  type Haiku,
  useCreateHaiku,
  useDeleteHaiku,
  useGetHaikuStats,
  useListHaikus,
} from '@workspace/api-client-react';

const PORTRAIT_CHARS = '@#$%&*+=-:.;,~^/\\|[]{}<>_!?()0123456789';
const POEM_SYMBOLS = ['@', '#', '%', '&', '*', '+', '=', ':', ';', '~', '^', '/', '\\', '|', '[', ']', '{', '}', '<', '>', '_', '!', '?', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const OWNER_TOKEN_KEY = 'typographic-haiku.owner-token.v1';
const OWNED_HAIKU_IDS_KEY = 'typographic-haiku.owned-haiku-ids.v1';

function getBrowserOwnerToken() {
  const existing = window.localStorage.getItem(OWNER_TOKEN_KEY);
  if (existing) return existing;
  const token = `${window.crypto.randomUUID()}${window.crypto.randomUUID()}`;
  window.localStorage.setItem(OWNER_TOKEN_KEY, token);
  return token;
}

function readOwnedHaikuIds() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(OWNED_HAIKU_IDS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((id): id is number => Number.isInteger(id)) : [];
  } catch {
    return [];
  }
}

function saveOwnedHaikuIds(ids: number[]) {
  window.localStorage.setItem(OWNED_HAIKU_IDS_KEY, JSON.stringify(ids));
}

type Motif =
  | 'rain'
  | 'moon'
  | 'sun'
  | 'cloud'
  | 'lightning'
  | 'fire'
  | 'water'
  | 'flower'
  | 'tree'
  | 'wind'
  | 'snow'
  | 'mountain'
  | 'house'
  | 'night'
  | 'bird'
  | 'cat'
  | 'fish'
  | 'butterfly'
  | 'heart'
  | 'eye'
  | 'boat'
  | 'clock'
  | 'key'
  | 'abstract';

const MOTIF_PATTERNS: Record<Motif, string[]> = {
  rain: [
    '      .      |       .      |      .  ',
    '   .  |   .  |   .   |   .  |   .     ',
    '      |      |       |      |         ',
    '  .   |  .   |  .    |  .   |   .     ',
    '      |      |       |      |         ',
    ' .  . | .  . | .  .  | .  . | .  .    ',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    ' ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ ',
    '   \\   \\   \\   \\   \\   \\   \\   \\      ',
    '______________________________________',
    '        rain / rain / rain             ',
  ],
  moon: [
    '                 ___                  ',
    '             .-       -.              ',
    '           .\'    .-.    `.            ',
    '          /    .\'   `.    \\           ',
    '         ;    /       \\    ;          ',
    '         |    |   @   |    |          ',
    '         ;    \\       /    ;          ',
    '          \\    `.___.\'    /           ',
    '           `.           .\'            ',
    '             `-._____.-\'              ',
    '                 .                    ',
  ],
  sun: [
    '                 \\ | /                ',
    '              `.  ___  .\'             ',
    '            --  /     \\  --           ',
    '               |   @   |               ',
    '            --  \\_____/  --           ',
    '              .\'  |  `.               ',
    '                 / \\                  ',
    '                                      ',
    '        .       .       .       .      ',
    '______________________________________',
    '          light / light / light        ',
  ],
  cloud: [
    '                                      ',
    '               .--.                   ',
    '            .-(    ).                 ',
    '           (___.__)__)                ',
    '        .-(          _).              ',
    '       (___.__________)__)            ',
    '                                      ',
    '          .       .       .           ',
    '                                      ',
    '______________________________________',
    '           held above / held           ',
  ],
  lightning: [
    '              .--------.              ',
    '           .-(          )-.           ',
    '          (________________)           ',
    '                  /                   ',
    '                 /                    ',
    '                /_____                ',
    '                     /                 ',
    '                    /                  ',
    '                   /                   ',
    '                  /                    ',
    '_________________/____________________',
  ],
  fire: [
    '                /\\                    ',
    '               /  \\                   ',
    '              / /\\ \\                  ',
    '             / /  \\ \\                 ',
    '            /_/    \\_\\                ',
    '              \\    /                  ',
    '               \\  /                   ',
    '                \\/                    ',
    '             .  /\\  .                 ',
    '          .  . /  \\ .  .              ',
    '        ==================            ',
  ],
  water: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '  ~~~~~~~~       ~~~~~~~~       ~~~~  ',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '     ~~~~~~~~       ~~~~~~~~          ',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '  ~~~~       ~~~~~~~~       ~~~~~~~~  ',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '      ~~~~~~~~       ~~~~~~~~         ',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '  ~~~~~~~~       ~~~~~~~~       ~~~~  ',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  flower: [
    '              .-._.-.                 ',
    '          .-.(   |   ).-.             ',
    '         (    \\  |  /    )            ',
    '          `-.  \\ | /  .-\'             ',
    '        .-----( @ )-----.             ',
    '          .-\' / | \\ `-.               ',
    '         (   /  |  \\   )              ',
    '          `-\'   |   `-\'               ',
    '                ||                    ',
    '           \\    ||    /               ',
    '____________\\___||___/_______________',
  ],
  tree: [
    '               .-^^-.                 ',
    '            .-(  **  )-.              ',
    '          .(   ******   ).            ',
    '         (  ************  )           ',
    '          `.(**********).\'            ',
    '              ||||||                  ',
    '              ||||||                  ',
    '              ||||||                  ',
    '              ||||||                  ',
    '          ____||||||____              ',
    '             /      \\                 ',
  ],
  wind: [
    '       ~~~~~~~>        ~~~~~~~>       ',
    '  ~~~~~~~~~~~~~~~>  ~~~~~~~~~~~~~>    ',
    '         ~~~~~~~>        ~~~~~~~>     ',
    '~~~~~~~>          ~~~~~~~>             ',
    '       ~~~~~~~>          ~~~~~~~>     ',
    '  ~~~~~~~~~~~~~~~>  ~~~~~~~~~~~~~>    ',
    '         ~~~~~~~>        ~~~~~~~>     ',
    '~~~~~~~>          ~~~~~~~>             ',
    '       ~~~~~~~>        ~~~~~~~>       ',
    '  ~~~~~~~~~~~~~~~>  ~~~~~~~~~~~~~>    ',
    '         ~~~~~~~>        ~~~~~~~>     ',
  ],
  snow: [
    '    *        .        *        .      ',
    '       .        *        .        *   ',
    '  *        .        *        .        ',
    '       .        *        .        *   ',
    '    *        .        *        .      ',
    '--------------------------------------',
    '       .        *        .        *   ',
    '  *        .        *        .        ',
    '       .        *        .        *   ',
    '    *        .        *        .      ',
    '______________________________________',
  ],
  mountain: [
    '             /\\        /\\            ',
    '            /  \\  /\\  /  \\           ',
    '           /    \\/  \\/    \\          ',
    '          /              __\\         ',
    '         /      /\\      /  \\         ',
    '        /      /  \\    /    \\        ',
    '_______/______/____\\__/______\\_______',
    '          .   .   .   .   .           ',
    '       .       .       .       .      ',
    '  .       .       .       .       .   ',
    '______________________________________',
  ],
  house: [
    '               /\\                     ',
    '              /  \\                    ',
    '             /____\\                   ',
    '             | [] |      .            ',
    '             |    |                   ',
    '         ____|____|____               ',
    '        |                |             ',
    '        |       __       |             ',
    '        |      |  |      |             ',
    '________|______|__|______|____________',
    '              ||||                    ',
  ],
  night: [
    ' *       .       *       .       *    ',
    '       .       .       .       .      ',
    '   *       .       *       .       *  ',
    '           .       .       .          ',
    '      *        .        *             ',
    '                 ___                  ',
    '             .-       -.              ',
    '           .\'           `.            ',
    '          /               \\           ',
    '_________/_________________\\__________',
    '       .       .       .       .      ',
  ],
  bird: [
    '                                      ',
    '          __             __           ',
    '       __/  \\___________/  \\__        ',
    '      /       _     _        \\        ',
    '     /       (o)   (o)        \\       ',
    '     \\           ^           /        ',
    '      `-.___           ___.-\'         ',
    '             \\_______/                ',
    '                / \\                   ',
    '          _____/   \\_____             ',
    '______________________________________',
  ],
  cat: [
    '                                      ',
    '             /\\_______/\\              ',
    '            /           \\             ',
    '           |   o     o   |             ',
    '           |      ^      |             ',
    '           |    \\___/    |             ',
    '            \\  --   --  /             ',
    '             `-._____.-\'              ',
    '               /     \\                ',
    '          ____/       \\____           ',
    '______________________________________',
  ],
  fish: [
    '                                      ',
    '             _.-~~~~-._      _        ',
    '         _.-\'          `-._ / \\       ',
    '       <\'     o            <   |       ',
    '         `-._          _.-\' \\_/       ',
    '             `-.___.-\'                ',
    '          ~~~           ~~~~~         ',
    '     ~~~~~       ~~~~          ~~~    ',
    '          ~~~~          ~~~~~         ',
    '______________________________________',
    '           below / below               ',
  ],
  butterfly: [
    '        .-.                 .-.        ',
    '       /   \\               /   \\       ',
    '      /     \\_____ _____ /     \\      ',
    '     |            V            |      ',
    '      \\          /|\\          /       ',
    '       `-._     / | \\     _.-\'        ',
    '           `---\'  |  `---\'            ',
    '                 ||                   ',
    '                 ||                   ',
    '                /  \\                  ',
    '______________________________________',
  ],
  heart: [
    '                                      ',
    '         .----.         .----.         ',
    '       .\'      `.     .\'      `.       ',
    '      /          \\___/          \\      ',
    '     |                         |       ',
    '      \\                       /        ',
    '       `.                   .\'         ',
    '         `.               .\'           ',
    '           `.           .\'             ',
    '             `-._____.-\'               ',
    '                 `-\'                  ',
  ],
  eye: [
    '                                      ',
    '          ________________            ',
    '       .-\'                `-.         ',
    '     .\'       .------.       `.       ',
    '    /        /   @@   \\        \\      ',
    '    \\        \\   @@   /        /      ',
    '     `.       `------\'       .\'       ',
    '       `-.________________.-\'          ',
    '                                      ',
    '       seen / seeing / unseen          ',
    '______________________________________',
  ],
  boat: [
    '                  |                   ',
    '                 /|                   ',
    '                / |                   ',
    '               /  |                   ',
    '              /___|                   ',
    '                  |                   ',
    '           _______|______             ',
    '            \\            /             ',
    '~~~~~~~~~~~~~\\__________/~~~~~~~~~~~~~',
    '   ~~~~~~~~       ~~~~~~~~       ~~~  ',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  clock: [
    '                                      ',
    '              .--------.              ',
    '           .-\'    12    `-.           ',
    '          /   11      1    \\          ',
    '         | 10      |      2 |         ',
    '         | 9       @---   3 |         ',
    '         | 8              4 |         ',
    '          \\    7   6   5   /          ',
    '           `-.          .-\'           ',
    '              `--------\'              ',
    '          tick / hold / return         ',
  ],
  key: [
    '                                      ',
    '         .--------.                   ',
    '       .\'    @@    `.                 ',
    '      /     @  @     \\                ',
    '      \\      @@      /                ',
    '       `-.________.-\'----.            ',
    '                       __|            ',
    '                      |__             ',
    '                         |__          ',
    '                            |         ',
    '______________________________________',
  ],
  abstract: [],
};

const MOTIF_KEYWORDS: Array<{ motif: Exclude<Motif, 'abstract'>; words: string[] }> = [
  { motif: 'rain', words: ['rain', 'rainy', 'storm', 'storms', 'drizzle', 'shower', 'showers', 'wet', 'puddle', 'puddles', 'umbrella', 'umbrellas'] },
  { motif: 'moon', words: ['moon', 'moons', 'lunar', 'crescent', 'crescents', 'orbit', 'silver'] },
  { motif: 'sun', words: ['sun', 'sunrise', 'sunset', 'sunlight', 'sunshine', 'daylight', 'bright', 'golden'] },
  { motif: 'cloud', words: ['cloud', 'clouds', 'cloudy', 'overcast', 'mist', 'fog', 'haze'] },
  { motif: 'fire', words: ['fire', 'fires', 'flame', 'flames', 'burn', 'burning', 'ember', 'embers', 'ash', 'heat', 'smoke', 'candle', 'candles'] },
  { motif: 'water', words: ['water', 'ocean', 'oceans', 'sea', 'seas', 'river', 'rivers', 'lake', 'lakes', 'wave', 'waves', 'tide', 'tides', 'splash', 'shore', 'shores'] },
  { motif: 'flower', words: ['flower', 'flowers', 'bloom', 'blooms', 'rose', 'roses', 'garden', 'gardens', 'petal', 'petals', 'seed', 'seeds', 'root', 'roots', 'blossom', 'blossoms'] },
  { motif: 'tree', words: ['tree', 'trees', 'forest', 'forests', 'wood', 'woods', 'branch', 'branches', 'leaf', 'leaves', 'pine', 'pines', 'oak', 'oaks'] },
  { motif: 'wind', words: ['wind', 'winds', 'breeze', 'breezes', 'air', 'gust', 'gusts', 'breath', 'drift', 'sway'] },
  { motif: 'snow', words: ['snow', 'snowflake', 'snowflakes', 'ice', 'frost', 'winter', 'cold', 'hail'] },
  { motif: 'mountain', words: ['mountain', 'mountains', 'hill', 'hills', 'peak', 'peaks', 'cliff', 'cliffs', 'valley', 'valleys', 'stone', 'stones', 'rock', 'rocks'] },
  { motif: 'house', words: ['house', 'houses', 'home', 'homes', 'room', 'rooms', 'door', 'doors', 'window', 'windows', 'roof', 'roofs', 'street', 'streets', 'city', 'cities'] },
  { motif: 'night', words: ['night', 'nights', 'dark', 'star', 'stars', 'sky', 'skies', 'dusk', 'midnight', 'shadow', 'shadows'] },
  { motif: 'lightning', words: ['lightning', 'thunder', 'thunderbolt', 'electric', 'electricity', 'flash', 'flashes'] },
  { motif: 'bird', words: ['bird', 'birds', 'wing', 'wings', 'feather', 'feathers', 'sparrow', 'crow', 'crows', 'flight', 'flying'] },
  { motif: 'cat', words: ['cat', 'cats', 'kitten', 'kittens', 'feline', 'whisker', 'whiskers', 'purr'] },
  { motif: 'fish', words: ['fish', 'fishes', 'swim', 'swimming', 'fin', 'fins', 'gill', 'gills', 'trout', 'salmon'] },
  { motif: 'butterfly', words: ['butterfly', 'butterflies', 'moth', 'moths', 'cocoon', 'cocoons', 'flutter', 'metamorphosis'] },
  { motif: 'heart', words: ['heart', 'hearts', 'love', 'loved', 'loving', 'pulse', 'heartbeat', 'beloved'] },
  { motif: 'eye', words: ['eye', 'eyes', 'gaze', 'gazing', 'look', 'looking', 'see', 'seeing', 'sight', 'vision'] },
  { motif: 'boat', words: ['boat', 'boats', 'ship', 'ships', 'sail', 'sailing', 'sailboat', 'vessel', 'harbor', 'harbour'] },
  { motif: 'clock', words: ['clock', 'clocks', 'time', 'hour', 'hours', 'minute', 'minutes', 'second', 'seconds', 'tick', 'ticking'] },
  { motif: 'key', words: ['key', 'keys', 'lock', 'locks', 'unlock', 'doorway', 'secret', 'secrets', 'password', 'code'] },
];

type Emotion = 'joy' | 'sadness' | 'anger' | 'fear' | 'calm' | 'loneliness' | 'excitement' | 'neutral';

const EMOTION_KEYWORDS: Array<{ emotion: Exclude<Emotion, 'neutral'>; words: string[] }> = [
  { emotion: 'joy', words: ['joy', 'joyful', 'happy', 'happiness', 'smile', 'smiling', 'laugh', 'laughing', 'delight', 'delighted'] },
  { emotion: 'sadness', words: ['sad', 'sadness', 'sorrow', 'cry', 'crying', 'cried', 'tear', 'tears', 'grief', 'grieving'] },
  { emotion: 'anger', words: ['anger', 'angry', 'mad', 'rage', 'furious', 'fury', 'hate', 'hating'] },
  { emotion: 'fear', words: ['fear', 'afraid', 'scared', 'frightened', 'terror', 'anxious', 'anxiety', 'panic'] },
  { emotion: 'calm', words: ['calm', 'quiet', 'peace', 'peaceful', 'still', 'stillness', 'serene', 'soft', 'gentle'] },
  { emotion: 'loneliness', words: ['lonely', 'alone', 'solitude', 'isolated', 'empty', 'absence', 'missing'] },
  { emotion: 'excitement', words: ['excited', 'excitement', 'thrill', 'thrilled', 'wow', 'energy', 'celebrate', 'celebration'] },
];

function emotionFor(haiku: Pick<Haiku, 'title' | 'lines'>): Emotion {
  const wordsIn = (text: string) => new Set(text.toLowerCase().match(/[a-z]+/g) ?? []);
  const titleWords = wordsIn(haiku.title);
  const lineWords = wordsIn(haiku.lines.join(' '));
  let selected: Emotion = 'neutral';
  let highestScore = 0;

  for (const { emotion, words } of EMOTION_KEYWORDS) {
    const score = words.reduce((total, word) => total + (titleWords.has(word) ? 3 : 0) + (lineWords.has(word) ? 1 : 0), 0);
    if (score > highestScore) {
      selected = emotion;
      highestScore = score;
    }
  }

  return selected;
}

function motifFor(haiku: Pick<Haiku, 'title' | 'lines'>): Motif {
  const wordsIn = (text: string) => new Set(text.toLowerCase().match(/[a-z]+/g) ?? []);
  const titleWords = wordsIn(haiku.title);
  const lineWords = wordsIn(haiku.lines.join(' '));
  const scoreWord = (word: string) => {
    if (titleWords.has(word)) {
      return 3;
    } else if (lineWords.has(word)) {
      return 1;
    } else {
      return 0;
    }
  };
  let selected: Motif = 'abstract';
  let highestScore = 0;

  for (const { motif, words } of MOTIF_KEYWORDS) {
    const score = words.reduce((total, word) => total + scoreWord(word), 0);
    if (score > highestScore) {
      selected = motif;
      highestScore = score;
    }
  }

  if (highestScore > 0) {
    return selected;
  } else {
    return 'abstract';
  }
}

type SystemVariables = {
  motif: Motif;
  emotion: Emotion;
  opacity: number;
  drift: number;
  rhythm: number;
  focus: number;
};

function hashText(text: string) {
  let hash = 2166136261;
  for (const character of text) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number) {
  let state = seed || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function systemVariablesFor(haiku: Pick<Haiku, 'title' | 'lines'>, lineFocus = -1): SystemVariables {
  const random = seededRandom(hashText(`${haiku.title} ${haiku.lines.join(' ')}`));
  const emotion = emotionFor(haiku);
  const opacitySeed = random();
  let opacity: number;
  let drift: number;
  let rhythm: number;

  if (emotion === 'sadness' || emotion === 'loneliness') {
    opacity = 0.54 + opacitySeed * 0.14;
    drift = Math.floor(random() * 2) - 1;
    rhythm = 0.68 + random() * 0.16;
  } else if (emotion === 'joy' || emotion === 'excitement') {
    opacity = 0.9 + opacitySeed * 0.1;
    drift = Math.floor(random() * 2);
    rhythm = 1.08 + random() * 0.17;
  } else if (emotion === 'anger' || emotion === 'fear') {
    opacity = 0.92 + opacitySeed * 0.08;
    drift = random() > 0.5 ? 1 : -1;
    rhythm = emotion === 'anger' ? 1.22 + random() * 0.12 : 0.7 + random() * 0.16;
  } else if (emotion === 'calm') {
    opacity = 0.66 + opacitySeed * 0.12;
    drift = 0;
    rhythm = 0.94 + random() * 0.1;
  } else {
    opacity = 0.72 + opacitySeed * 0.23;
    drift = Math.floor(random() * 3) - 1;
    rhythm = 0.8 + random() * 0.4;
  }

  return {
    motif: motifFor(haiku),
    emotion,
    opacity,
    drift,
    rhythm,
    focus: lineFocus < 0 ? 0 : lineFocus + 1,
  };
}

function portraitFor(haiku: Pick<Haiku, 'title' | 'lines'>, lineFocus = -1) {
  const source = `${haiku.title} ${haiku.lines.join(' ')}`;
  const rows = 11;
  const columns = 38;
  const variables = systemVariablesFor(haiku, lineFocus);
  const pattern = MOTIF_PATTERNS[variables.motif];
  const shiftRow = (row: string, amount: number) => {
    const fitted = row.slice(0, columns).padEnd(columns, ' ');
    if (amount > 0) {
      return `${' '.repeat(amount)}${fitted}`.slice(0, columns);
    } else if (amount < 0) {
      return fitted.slice(Math.abs(amount)).padEnd(columns, ' ');
    } else {
      return fitted;
    }
  };

  if (pattern.length > 0) {
    return pattern.map((row, rowIndex) => {
      const shift = rowIndex % 2 === 0 ? variables.drift + (variables.focus % 2) : variables.drift;
      return shiftRow(row, shift);
    });
  } else {
    const signalSource = source.trim() || 'untitled signal';
    const seed = hashText(signalSource);
    const centerColumn = Math.floor(columns / 2) + variables.drift + (lineFocus < 0 ? 0 : lineFocus - 1);
    const centerRow = Math.floor(rows / 2);
    const radius = 3.2 + (seed % 4) * 0.45;

    return Array.from({ length: rows }, (_, row) =>
      Array.from({ length: columns }, (_, column) => {
        const x = (column - centerColumn) / 2.15;
        const y = row - centerRow;
        const distance = Math.sqrt(x * x + y * y);
        const onRing = Math.abs(distance - radius) < 0.42;
        const onInnerRing = Math.abs(distance - radius * 0.48) < 0.3;
        const onAxis = (row === centerRow && Math.abs(column - centerColumn) < radius * 2.4)
          || (column === centerColumn && Math.abs(row - centerRow) < radius);
        const isSignalPoint = (seed + row * 37 + column * 17) % 41 === 0;

        if (onRing || onInnerRing || onAxis || isSignalPoint) {
          const sourceIndex = (row * columns + column + Math.max(lineFocus, 0) * 7) % signalSource.length;
          const code = signalSource.charCodeAt(sourceIndex) || 42;
          return PORTRAIT_CHARS[(code + row * 11 + column * 3) % PORTRAIT_CHARS.length];
        }

        return ' ';
      }).join(''),
    );
  }
}

function SymbolicLine({ line, active }: { line: string; active: boolean }) {
  return (
    <>
      {Array.from(line).map((character, index) => {
        if (character === ' ') return <span key={`${index}-space`}> </span>;
        const symbolIndex = (character.charCodeAt(0) + line.length * 3 + index * 11) % POEM_SYMBOLS.length;
        return (
          <span
            className={`haiku-glyph ${active ? 'is-active' : ''}`}
            style={{ '--glyph-index': index } as CSSProperties}
            key={`${index}-${character}`}
          >
            {active ? POEM_SYMBOLS[symbolIndex] : character}
          </span>
        );
      })}
    </>
  );
}

function formatDate(date: string | null | undefined) {
  if (!date) return 'not yet';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return 'recently';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(parsed);
}

function SymbolPortrait({ haiku, lineFocus = -1, compact = false }: { haiku: Pick<Haiku, 'title' | 'lines'>; lineFocus?: number; compact?: boolean }) {
  const rows = useMemo(() => portraitFor(haiku, lineFocus), [haiku, lineFocus]);
  const variables = useMemo(() => systemVariablesFor(haiku, lineFocus), [haiku, lineFocus]);
  return (
    <div
      className={`font-mono leading-[1.1] text-foreground/45 ${compact ? 'text-[8px]' : 'text-[10px]'}`}
      style={{ opacity: variables.opacity, letterSpacing: `${-0.14 * variables.rhythm}em` }}
      aria-label={`${variables.motif} portrait with a ${variables.emotion} emotional register, made from keyboard symbols`}
    >
      <div className="mb-2 flex gap-3 text-[8px] uppercase tracking-[0.14em] text-muted-foreground/80">
        <span>read as / {variables.motif}</span>
        <span>felt as / {variables.emotion}</span>
      </div>
      {rows.map((row, rowIndex) => (
        <div key={`${row}-${rowIndex}`} className={rowIndex % 2 === 0 ? 'translate-x-1' : ''}>
          {Array.from(row).map((character, characterIndex) => (
            <span className="portrait-char" key={`${characterIndex}-${character}`}>{character}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

type StudyHaiku = Pick<Haiku, 'title' | 'lines'> & { scale: number };

const SYSTEM_STUDIES: StudyHaiku[] = [
  { title: 'Rain Index', lines: ['water on the window', 'each drop keeps its small distance', 'the street becomes a line'], scale: 0.78 },
  { title: 'Moon Inventory', lines: ['the moon over roofs', 'one bright shape repeats in glass', 'night counts what remains'], scale: 0.86 },
  { title: 'Ember Notes', lines: ['a fire after rain', 'small heat under the black wood', 'ash learns how to rise'], scale: 0.94 },
  { title: 'Garden Signal', lines: ['three flowers open', 'their stems hold the quiet morning', 'roots make a dark map'], scale: 1.04 },
  { title: 'Wind Study', lines: ['wind crosses the field', 'grass leans into invisible code', 'then returns upright'], scale: 1.14 },
];

function SystemStudyCard({ study, index }: { study: StudyHaiku; index: number }) {
  const variables = useMemo(() => systemVariablesFor(study), [study]);
  return (
    <article className="border border-border bg-background/35 p-4 sm:p-5" data-testid={`system-outcome-${index + 1}`}>
      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
        <span>outcome / {String(index + 1).padStart(2, '0')}</span>
        <span>scale / {study.scale.toFixed(2)}x</span>
      </div>
      <h3 className="mt-6 font-serif text-lg">{study.title}</h3>
      <div className="mt-4 space-y-1 font-serif text-xs leading-relaxed text-foreground/65">
        {study.lines.map((line, lineIndex) => <p key={`${lineIndex}-${line}`}>{line}</p>)}
      </div>
      <div className="mt-6 h-[150px] overflow-hidden border-y border-border/70 py-3">
        <div style={{ transform: `scale(${study.scale})`, transformOrigin: 'top left' }}>
          <SymbolPortrait haiku={study} compact />
        </div>
      </div>
      <p className="mt-4 font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-muted-foreground">
        v1 motif / {variables.motif}<br />
        v2 emotion / {variables.emotion}<br />
        v3 opacity / {variables.opacity.toFixed(2)}<br />
        v4 drift / {variables.drift >= 0 ? '+' : ''}{variables.drift}<br />
        v5 rhythm / {variables.rhythm.toFixed(2)}
      </p>
    </article>
  );
}

function SystemNotebook() {
  const variables = [
    ['variable 01', 'motif', 'WHAT IS DRAWN', 'A whole-word subject cue selects one of 23 literal drawings. Example: “rain” selects falling bars and a waterline.'],
    ['variable 02', 'emotion', 'HOW IT FEELS', 'Emotional language selects joy, sadness, anger, fear, calm, loneliness, excitement, or neutral.'],
    ['variable 03', 'opacity', 'HOW VISIBLE IT IS', 'Emotion sets a visibility range; the poem seed chooses the exact value. Lower numbers fade and higher numbers darken.'],
    ['variable 04', 'drift', 'WHERE ROWS MOVE', 'A value of -1, 0, or +1 moves alternating rows left, keeps them centered, or moves them right.'],
    ['variable 05', 'rhythm', 'HOW SYMBOLS SPREAD', 'A decimal value changes letter spacing. Lower and higher values make the field feel more open or compressed.'],
  ];

  return (
    <section id="system" className="border-y border-border/80 bg-card/25">
      <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[.72fr_1.28fr] lg:gap-24">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.19em] text-muted-foreground">the system / five core variables</p>
            <h2 className="mt-5 max-w-md font-serif text-4xl leading-[.98] tracking-[-0.04em] sm:text-5xl">Rules behind the room.</h2>
            <p className="mt-7 max-w-sm font-serif leading-relaxed text-foreground/65">
              The website uses five core variables. Every generated portrait reports their values in the same order: motif, emotion, opacity, drift, and rhythm.
            </p>
          </div>
          <div>
            <div className="mb-5 flex items-center justify-between border-b border-border pb-3 font-mono text-[9px] uppercase tracking-[0.15em] text-muted-foreground">
              <span>required minimum / 05</span>
              <span>defined here / 05</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {variables.map(([number, label, role, description], index) => (
                <div className={`border border-border/70 bg-background/30 p-5 ${index === variables.length - 1 ? 'sm:col-span-2' : ''}`} key={number}>
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted-foreground">{number}</p>
                    <span className="font-mono text-[8px] uppercase tracking-[0.13em] text-foreground/55">{role}</span>
                  </div>
                  <h3 className="mt-6 font-serif text-2xl">{label}</h3>
                  <p className="mt-3 max-w-xl font-mono text-[10px] leading-relaxed text-muted-foreground">{description}</p>
                </div>
              ))}
              <div className="border border-border/70 bg-background/30 p-4 sm:col-span-2">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted-foreground">literal vocabulary / {MOTIF_KEYWORDS.length} reads</p>
                    <h3 className="mt-4 font-serif text-lg">available motifs</h3>
                  </div>
                  <div className="flex max-w-2xl flex-wrap gap-x-4 gap-y-2 font-mono text-[9px] uppercase tracking-[0.11em] text-muted-foreground sm:justify-end">
                    {MOTIF_KEYWORDS.map(({ motif }) => <span key={motif}>/ {motif}</span>)}
                  </div>
                </div>
                <div className="mt-5 flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-start sm:justify-between">
                  <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted-foreground">abstract feeling / {EMOTION_KEYWORDS.length + 1} registers</p>
                  <div className="flex max-w-2xl flex-wrap gap-x-4 gap-y-2 font-mono text-[9px] uppercase tracking-[0.11em] text-muted-foreground sm:justify-end">
                    {EMOTION_KEYWORDS.map(({ emotion }) => <span key={emotion}>/ {emotion}</span>)}
                    <span>/ neutral</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-3 border border-border/70 bg-card/45 p-5">
              <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted-foreground">separate from the five variables</p>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <h3 className="font-serif text-lg">scale / transformation</h3>
                  <p className="mt-2 font-mono text-[10px] leading-relaxed text-muted-foreground">The five study outcomes deliberately step from 0.78× to 1.14×.</p>
                </div>
                <div>
                  <h3 className="font-serif text-lg">focus / interaction</h3>
                  <p className="mt-2 font-mono text-[10px] leading-relaxed text-muted-foreground">Hover chooses one poem line, converts its letters to symbols, and temporarily shifts the portrait.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-8 border-t border-border pt-8 lg:grid-cols-[.85fr_1.15fr] lg:gap-20">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">plain-language rules</p>
            <ol className="mt-6 space-y-5 font-mono text-[10px] leading-relaxed text-foreground/70">
              <li><span className="text-foreground">if / else if</span> — if the poem contains rain words, draw falling bars and a waterline; else if it contains flower words, draw petals, centers, stems, and leaves; otherwise construct a seeded abstract signal from the poem itself. Every submission produces an image.</li>
              <li><span className="text-foreground">seeded randomness</span> — emotional language first constrains the opacity, drift, and rhythm ranges; the poem seed then selects repeatable values inside those limits. The same poem produces the same result after reload.</li>
              <li><span className="text-foreground">transformations</span> — each portrait is grouped into rows; rows shift horizontally, the selected line changes the frame, and each hovered letter translates, rotates, and waves on its own delay.</li>
              <li><span className="text-foreground">five core variables</span> — motif, emotion, opacity, drift, and rhythm are the values that define each portrait. Scale and hover are separate transformations, not extra items needed to reach the assignment minimum.</li>
              <li><span className="text-foreground">what changes</span> — the subject, emotional register, visibility, horizontal position, and spacing can vary. <span className="text-foreground">what stays</span> — three lines, one 38-column field, keyboard marks, and one visual result.</li>
              <li><span className="text-foreground">reveals / hides</span> — the picture reveals the poem’s dominant image and emotional register. It hides the exact sentence inside a symbol transformation, while the readable poem remains beside it as the key.</li>
            </ol>
          </div>
          <div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">five outcomes / same system</p>
                <p className="mt-3 max-w-md font-serif text-xl">Different messages, related language.</p>
              </div>
              <span className="hidden font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground sm:block">print / compare / pin up</span>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {SYSTEM_STUDIES.map((study, index) => <SystemStudyCard key={study.title} study={study} index={index} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HaikuCard({
  haiku,
  index,
  canDelete,
  isDeleting,
  deleteError,
  onDelete,
}: {
  haiku: Haiku;
  index: number;
  canDelete: boolean;
  isDeleting: boolean;
  deleteError: boolean;
  onDelete: (id: number) => void;
}) {
  const [lineFocus, setLineFocus] = useState(-1);
  const [copied, setCopied] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const shareHaiku = async () => {
    const text = `${haiku.lines.join('\n')}\n— ${haiku.authorName || 'anonymous'}`;
    if (navigator.share) {
      await navigator.share({ title: haiku.title, text }).catch(() => undefined);
    } else {
      await navigator.clipboard?.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <article
      className="group relative grid min-h-[310px] overflow-hidden border border-border/80 bg-card/55 p-5 transition-transform duration-500 hover:-translate-y-1 hover:border-foreground/45 hover:shadow-[0_18px_42px_rgba(38,38,33,.09)] sm:p-7"
      data-testid={`card-haiku-${haiku.id}`}
      onMouseLeave={() => setLineFocus(-1)}
    >
      <div className="relative z-10 flex flex-col">
        <div className="mb-10 flex items-start justify-between gap-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {String(index + 1).padStart(3, '0')} / field note
          </span>
          <div className="flex items-center gap-3">
            {canDelete && (
              confirmingDelete ? (
                <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em]" data-testid={`confirm-delete-haiku-${haiku.id}`}>
                  <span className="text-muted-foreground">delete?</span>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => onDelete(haiku.id)}
                    className="text-destructive underline underline-offset-4 disabled:opacity-50"
                    data-testid={`button-confirm-delete-haiku-${haiku.id}`}
                  >
                    {isDeleting ? 'removing' : 'yes'}
                  </button>
                  <button type="button" onClick={() => setConfirmingDelete(false)} className="text-muted-foreground underline underline-offset-4 hover:text-foreground">no</button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-destructive"
                  data-testid={`button-delete-haiku-${haiku.id}`}
                  aria-label={`Delete ${haiku.title}`}
                >
                  <Trash2 size={13} />
                  <span className="hidden sm:inline">delete</span>
                </button>
              )
            )}
            <button
              type="button"
              onClick={shareHaiku}
              className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
              data-testid={`button-share-haiku-${haiku.id}`}
              aria-label={`Share ${haiku.title}`}
            >
              {copied ? <Check size={13} /> : <Share2 size={13} />}
              <span className="hidden sm:inline">{copied ? 'copied' : 'share'}</span>
            </button>
          </div>
        </div>
        {deleteError && <p className="-mt-6 mb-6 font-mono text-[10px] text-destructive" data-testid={`status-delete-error-${haiku.id}`}>This browser could not remove the poem.</p>}
        <h3 className="font-serif text-xl leading-tight text-foreground">{haiku.title}</h3>
        <div className="mt-7 space-y-2 font-serif text-[15px] leading-relaxed sm:text-base">
          {haiku.lines.slice(0, 3).map((line, lineIndex) => (
            <p
              key={`${haiku.id}-${lineIndex}`}
              className={`w-fit cursor-crosshair transition-colors duration-300 ${lineFocus === lineIndex ? 'text-foreground' : 'text-foreground/75'}`}
              onMouseEnter={() => setLineFocus(lineIndex)}
              onFocus={() => setLineFocus(lineIndex)}
              tabIndex={0}
              data-testid={`text-haiku-line-${haiku.id}-${lineIndex}`}
            >
              <SymbolicLine line={line} active={lineFocus === lineIndex} />
            </p>
          ))}
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-8">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {haiku.authorName || 'anonymous'} · {formatDate(haiku.createdAt)}
          </span>
          <ArrowUpRight size={15} className="text-muted-foreground transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
        </div>
      </div>
      <div className="pointer-events-none absolute -right-3 top-20 opacity-0 transition-opacity duration-500 group-hover:opacity-100 sm:right-5" aria-hidden="true">
        <SymbolPortrait haiku={haiku} lineFocus={lineFocus} compact />
      </div>
      <div className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
    </article>
  );
}

function LoadingCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2" aria-label="Loading anthology">
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="min-h-[310px] animate-pulse border border-border/70 bg-card/40 p-7" data-testid={`skeleton-haiku-${item}`}>
          <div className="h-2 w-20 bg-muted-foreground/15" />
          <div className="mt-16 h-5 w-2/3 bg-muted-foreground/15" />
          <div className="mt-8 space-y-3">
            <div className="h-3 w-4/5 bg-muted-foreground/15" />
            <div className="h-3 w-3/5 bg-muted-foreground/15" />
            <div className="h-3 w-2/3 bg-muted-foreground/15" />
          </div>
        </div>
      ))}
    </div>
  );
}

function SubmitForm({ onSuccess }: { onSuccess: (haiku: Haiku) => void }) {
  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [lines, setLines] = useState(['', '', '']);
  const [validation, setValidation] = useState('');
  const createHaiku = useCreateHaiku();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanLines = lines.map((line) => line.trim());
    if (!title.trim() || cleanLines.some((line) => !line)) {
      setValidation('A title and three lines are required.');
      return;
    }
    if (title.trim().length > 120 || cleanLines.some((line) => line.length > 200) || authorName.trim().length > 80) {
      setValidation('One of the fields is longer than the room allows.');
      return;
    }
    setValidation('');
    createHaiku.mutate(
      { data: { title: title.trim(), authorName: authorName.trim() || null, lines: cleanLines, ownerToken: getBrowserOwnerToken() } },
      {
        onSuccess: (haiku) => {
          setTitle('');
          setAuthorName('');
          setLines(['', '', '']);
          onSuccess(haiku);
        },
      },
    );
  };

  return (
    <form className="relative border border-border bg-card/50 p-5 sm:p-8" onSubmit={submit} data-testid="form-submit-haiku">
      <div className="mb-8 flex items-center justify-between border-b border-border/70 pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">transmission / new</p>
          <h2 className="mt-3 font-serif text-2xl">Leave three lines here.</h2>
        </div>
        <CornerDownLeft size={22} className="text-muted-foreground" />
      </div>
      <div className="grid gap-7">
        <label className="grid gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">01 / title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            placeholder="A small name for the weather"
            className="border-b border-border bg-transparent px-0 py-3 font-serif text-lg outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-foreground"
            data-testid="input-haiku-title"
          />
        </label>
        <div className="grid gap-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">02 / the poem</span>
          {lines.map((line, index) => (
            <label className="group flex items-center gap-3 border-b border-border bg-transparent" key={index}>
              <span className="font-mono text-[10px] text-muted-foreground/60">{String(index + 1).padStart(2, '0')}</span>
              <input
                value={line}
                onChange={(event) => setLines((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))}
                maxLength={200}
                placeholder={['first line, unhurried', 'second line, noticing', 'third line, leave a door'][index]}
                className="min-w-0 flex-1 bg-transparent py-3 font-serif text-base outline-none placeholder:text-muted-foreground/55"
                data-testid={`input-haiku-line-${index}`}
              />
              <span className="font-mono text-[9px] text-muted-foreground/55">{line.length}/200</span>
            </label>
          ))}
        </div>
        <label className="grid gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">03 / byline <span className="normal-case tracking-normal">(optional)</span></span>
          <input
            value={authorName}
            onChange={(event) => setAuthorName(event.target.value)}
            maxLength={80}
            placeholder="leave blank for anonymous"
            className="border-b border-border bg-transparent px-0 py-3 font-mono text-sm outline-none transition-colors placeholder:text-muted-foreground/55 focus:border-foreground"
            data-testid="input-haiku-author"
          />
        </label>
      </div>
      {(validation || createHaiku.isError) && (
        <p className="mt-5 font-mono text-xs text-destructive" data-testid="status-submit-error">
          {validation || 'The room could not receive this poem. Please try again.'}
        </p>
      )}
      <div className="mt-8 flex flex-col items-start justify-between gap-5 border-t border-border/70 pt-5 sm:flex-row sm:items-center">
        <p className="max-w-xs font-mono text-[10px] leading-relaxed text-muted-foreground">Published poems are public. There is no edit trail; only the moment of arrival.</p>
        <button
          type="submit"
          disabled={createHaiku.isPending}
          className="inline-flex items-center gap-3 border border-foreground bg-foreground px-5 py-3 font-mono text-[10px] uppercase tracking-[0.15em] text-background transition-all hover:-translate-y-0.5 hover:bg-foreground/90 disabled:cursor-wait disabled:opacity-60"
          data-testid="button-publish-haiku"
        >
          {createHaiku.isPending ? <LoaderCircle size={14} className="animate-spin" /> : <Send size={14} />}
          {createHaiku.isPending ? 'sending' : 'publish poem'}
        </button>
      </div>
    </form>
  );
}

export default function Home() {
  const queryClient = useQueryClient();
  const [submittedHaiku, setSubmittedHaiku] = useState<Haiku | null>(null);
  const [ownedHaikuIds, setOwnedHaikuIds] = useState<number[]>(readOwnedHaikuIds);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteErrorId, setDeleteErrorId] = useState<number | null>(null);
  const deleteHaiku = useDeleteHaiku();
  const { data: haikus, isLoading, isError, refetch } = useListHaikus({ limit: 100 });
  const { data: stats, isLoading: statsLoading } = useGetHaikuStats();
  const orderedHaikus = useMemo(() => [...(haikus || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [haikus]);
  const featured = submittedHaiku || orderedHaikus[0];

  useEffect(() => {
    let active = true;

    listOwnedHaikuIds({ ownerToken: getBrowserOwnerToken() })
      .then((ids) => {
        if (!active) return;
        setOwnedHaikuIds(ids);
        saveOwnedHaikuIds(ids);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const handleSubmitSuccess = (haiku: Haiku) => {
    setSubmittedHaiku(haiku);
    setOwnedHaikuIds((current) => {
      const next = current.includes(haiku.id) ? current : [...current, haiku.id];
      saveOwnedHaikuIds(next);
      return next;
    });
    queryClient.invalidateQueries({ queryKey: getListHaikusQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetHaikuStatsQueryKey() });
    window.setTimeout(() => document.getElementById('anthology')?.scrollIntoView({ behavior: 'smooth' }), 250);
  };

  const handleDelete = (id: number) => {
    setDeletingId(id);
    setDeleteErrorId(null);
    deleteHaiku.mutate(
      { id, data: { ownerToken: getBrowserOwnerToken() } },
      {
        onSuccess: () => {
          setOwnedHaikuIds((current) => {
            const next = current.filter((ownedId) => ownedId !== id);
            saveOwnedHaikuIds(next);
            return next;
          });
          setSubmittedHaiku((current) => current?.id === id ? null : current);
          queryClient.setQueryData<Haiku[]>(getListHaikusQueryKey({ limit: 100 }), (current) => current?.filter((haiku) => haiku.id !== id));
          queryClient.invalidateQueries({ queryKey: getListHaikusQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetHaikuStatsQueryKey() });
          setDeletingId(null);
        },
        onError: () => {
          setDeleteErrorId(id);
          setDeletingId(null);
        },
      },
    );
  };

  return (
    <main className="paper-noise min-h-[100dvh] overflow-hidden">
      <header className="mx-auto flex w-full max-w-[1400px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12" data-testid="header-site">
        <a href="#top" className="group flex items-center gap-3" data-testid="link-home">
          <span className="flex h-7 w-7 items-center justify-center border border-foreground font-mono text-[10px]">HC</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground transition-colors group-hover:text-foreground">001 — creative cryptography</span>
        </a>
        <nav className="flex items-center gap-5 sm:gap-7" aria-label="Page sections">
          <a href="#system" className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground">
            system notes
          </a>
          <a href="#submit" className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground" data-testid="link-submit-top">
            add yours <ArrowDown size={13} />
          </a>
        </nav>
      </header>

      <section id="top" className="mx-auto max-w-[1400px] px-5 pb-20 pt-14 sm:px-8 sm:pb-28 sm:pt-20 lg:px-12 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.12fr)_minmax(380px,.88fr)] lg:items-end lg:gap-20">
          <div className="reveal-up">
            <p className="mb-8 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent animate-blink" /> public room / open archive
            </p>
            <h1 className="max-w-4xl font-serif text-[clamp(3.4rem,8.4vw,8.6rem)] leading-[.91] tracking-[-0.06em]">
              Small poems.<br />
              <span className="italic text-foreground/55">Strange portraits.</span>
            </h1>
            <div className="mt-10 grid max-w-xl gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
              <p className="font-serif text-lg leading-relaxed text-foreground/75">A living anthology of three-line signals. Type a haiku; we translate its weather into a portrait made of keyboard marks.</p>
              <span className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-muted-foreground">read / hover / submit<br />the room is yours</span>
            </div>
          </div>
          <div className="relative min-h-[280px] overflow-hidden border-y border-border py-7 reveal-up [animation-delay:120ms] sm:min-h-[330px] lg:mb-1">
            <div className="absolute inset-0 haiku-grid-bg opacity-60" />
            <div className="animate-drift absolute left-[-4%] top-[12%] font-mono text-[11px] tracking-[.35em] text-muted-foreground/60">./ /:: +-- &lt;&gt; [] {`{}`} _ _</div>
            <div className="animate-drift-delay absolute bottom-[9%] right-[-5%] font-mono text-[11px] tracking-[.35em] text-muted-foreground/50">::.. // &lt;&lt; =*= #-- \\\\</div>
            {featured ? (
              <div className="relative z-10 flex h-full flex-col justify-between px-2">
                <div className="flex items-start justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  <span>current signal</span>
                  <span>{statsLoading ? '---' : `${stats?.count ?? orderedHaikus.length} poems`}</span>
                </div>
                <div className="grid grid-cols-[1fr_auto] items-end gap-4">
                  <div>
                    <p className="mb-5 font-serif text-2xl italic">{featured.title}</p>
                    <div className="space-y-1 font-serif text-sm text-foreground/70">
                      {featured.lines.slice(0, 3).map((line, lineIndex) => <p key={`${lineIndex}-${line}`}>{line}</p>)}
                    </div>
                    <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.13em] text-muted-foreground">— {featured.authorName || 'anonymous'}</p>
                  </div>
                  <div className="hidden sm:block"><SymbolPortrait haiku={featured} /></div>
                </div>
              </div>
            ) : (
              <div className="relative z-10 flex h-full flex-col justify-end">
                <p className="font-serif text-2xl italic">The first signal is waiting.</p>
                <p className="mt-4 max-w-xs font-mono text-[10px] leading-relaxed text-muted-foreground">Your words will be the first marks in this room.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="anthology" className="border-y border-border/80 bg-card/25">
        <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.19em] text-muted-foreground">the anthology / all signals</p>
              <h2 className="mt-4 font-serif text-4xl tracking-[-0.04em] sm:text-5xl">Read the room.</h2>
            </div>
            <p className="max-w-xs font-mono text-[10px] uppercase leading-relaxed tracking-[0.12em] text-muted-foreground sm:text-right">Hover a line<br />letters become symbols<br />the portrait shifts</p>
          </div>
          {isLoading ? <LoadingCards /> : isError ? (
            <div className="border border-destructive/40 bg-destructive/5 p-8" data-testid="status-anthology-error">
              <p className="font-serif text-xl">The archive is out of range.</p>
              <p className="mt-2 font-mono text-xs text-muted-foreground">The room could not be reached just now.</p>
              <button type="button" onClick={() => refetch()} className="mt-6 inline-flex items-center gap-2 border border-foreground px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] hover:bg-foreground hover:text-background" data-testid="button-retry-anthology">
                <RefreshCw size={13} /> retry connection
              </button>
            </div>
          ) : orderedHaikus.length === 0 ? (
            <div className="haiku-grid-bg border border-dashed border-border p-10 sm:p-16" data-testid="status-anthology-empty">
              <p className="font-mono text-[10px] uppercase tracking-[0.17em] text-muted-foreground">signal count / 000</p>
              <p className="mt-8 max-w-md font-serif text-3xl leading-tight">No poems have arrived yet. The blank field is part of the composition.</p>
              <a href="#submit" className="mt-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] underline decoration-border underline-offset-4 hover:decoration-foreground" data-testid="link-submit-empty">place the first signal <ArrowDown size={13} /></a>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {orderedHaikus.map((haiku, index) => (
                <HaikuCard
                  haiku={haiku}
                  index={index}
                  canDelete={ownedHaikuIds.includes(haiku.id)}
                  isDeleting={deletingId === haiku.id}
                  deleteError={deleteErrorId === haiku.id}
                  onDelete={handleDelete}
                  key={haiku.id}
                />
              ))}
            </div>
          )}
          <div className="mt-12 grid gap-5 border-t border-border pt-5 font-mono text-[10px] uppercase tracking-[0.13em] text-muted-foreground sm:grid-cols-3">
            <p data-testid="text-stats-count">archive / {statsLoading ? '---' : String(stats?.count ?? orderedHaikus.length).padStart(3, '0')} poems</p>
            <p>latest arrival / {statsLoading ? '---' : formatDate(stats?.latestCreatedAt)}</p>
            <p className="sm:text-right">format / 3 lines, no noise</p>
          </div>
        </div>
      </section>

      <SystemNotebook />

      <section id="submit" className="mx-auto grid max-w-[1400px] gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[.7fr_1.3fr] lg:gap-24 lg:px-12">
        <div className="lg:pt-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.19em] text-muted-foreground">your turn / transmission</p>
          <h2 className="mt-5 max-w-md font-serif text-5xl leading-[.98] tracking-[-0.05em] sm:text-6xl">Make a mark that can be read twice.</h2>
          <p className="mt-7 max-w-sm font-serif leading-relaxed text-foreground/65">First as language. Then as a little machine-made weather system. Use the line breaks you mean.</p>
          <div className="mt-12 hidden items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground lg:flex">
            <Sparkles size={14} /> the portrait appears in the margin
          </div>
        </div>
        <div>
          {submittedHaiku ? (
            <div className="border border-foreground bg-card p-7 sm:p-10" data-testid="status-submit-success">
              <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em]"><Check size={14} /> received / thank you</div>
              <h3 className="mt-10 font-serif text-3xl italic">{submittedHaiku.title}</h3>
              <div className="mt-7 space-y-1 font-serif text-lg text-foreground/75">{submittedHaiku.lines.map((line, lineIndex) => <p key={`${lineIndex}-${line}`}>{line}</p>)}</div>
              <div className="mt-10 border-t border-border pt-5 font-mono text-[10px] leading-relaxed text-muted-foreground">Your poem is in the archive. Send the room to someone who notices things.</div>
              <button type="button" onClick={() => setSubmittedHaiku(null)} className="mt-7 font-mono text-[10px] uppercase tracking-[0.14em] underline underline-offset-4" data-testid="button-submit-another">write another</button>
            </div>
          ) : <SubmitForm onSuccess={handleSubmitSuccess} />}
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1400px] flex-col gap-4 border-t border-border px-5 py-7 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12" data-testid="footer-site">
        <span>HC / 001 — creative cryptography</span>
        <span className="flex items-center gap-3"><span className="h-1 w-1 rounded-full bg-accent" /> open to all careful typists</span>
      </footer>
    </main>
  );
}