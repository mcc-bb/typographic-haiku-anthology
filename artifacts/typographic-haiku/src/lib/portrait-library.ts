// Small, hand-drawn ASCII motifs. Keep every portrait inside an 11 × 38 field.
function field(drawing: string): string[] {
  const rows = drawing.replace(/^\n|\n$/g, '').split('\n');
  const width = Math.max(...rows.map(row => row.length));
  if (width > 38 || rows.length > 11) throw new Error('ASCII motif exceeds its portrait field');
  const indent = ' '.repeat(Math.floor((38 - width) / 2));
  const top = Math.floor((11 - rows.length) / 2);
  return Array.from({ length: 11 }, (_, index) =>
    (index >= top && index < top + rows.length ? indent + rows[index - top] : '').padEnd(38, ' '),
  );
}

export const ADDITIONAL_PATTERNS = {
  computer: field(String.raw`
 .--------------------.
 | >_                 |
 |   hello, world     |
 |                    |
 '--------------------'
          |  |
       ___|__|___
      '----------'
 .--------------------.
 '--------------------'
`),
  laptop: field(String.raw`
    .----------------.
    |                |
    |     >_         |
    |                |
    '----------------'
   / [] [] [] [] [] /|
  / [] [] [] [] [] / |
 /________________/ /
 '-----------------'
`),
  keyboard: field(String.raw`
            __
           /  \___
 .------------------------.
 | [] [] [] [] [] [] [] [] |
 |  [] [] [] [] [] [] []   |
 |   [] [] [] [] [] []     |
 | [__] [__________] [__]  |
 '------------------------'
`),
  mouse: field(String.raw`
             __
            /  \__
           /
       .--|--.
      /   |   \
     |    o    |
     |---------|
     |         |
      \       /
       '-----'
`),
  phone: field(String.raw`
      .----------.
      |   ---    |
      | .------. |
      | |      | |
      | | <3   | |
      | |      | |
      | '------' |
      |    o     |
      '----------'
`),
  robot: field(String.raw`
           o
           |
       .-------.
       | o   o |
       |  ---  |
    .--'-------'--.
   /  | [:::] |  \
  o   |_______|   o
        |   |
       _|   |_
`),
  disk: field(String.raw`
    .--------------.
    |  .--------.  |
    |  |    |[] |  |
    |  '--------'  |
    |              |
    |  .--------.  |
    |  |        |  |
    |  |________|  |
    '--------------'
`),
  controller: field(String.raw`
           __
          /  \__
     .---'------'---.
    /   _        o   \
   |  _| |_    o   o  |
   | |_   _|     o    |
    \  |_|  o  o     /
     \____/----\____/
`),
  dog: field(String.raw`
     / \__
    (    @\___
    /         O
   /   (_____/
  /_____/   U
 /         /      __
|         /______/ /
|   |    |--------'
|___|____|
  ||   ||
  oo   oo
`),
  rabbit: field(String.raw`
       /)/)
      ( . .)
      / >o<
    .'     '.
   /         \
  |   (   )   |
   \   \ /   /
  (_'-------'_)
`),
  fox: field(String.raw`
    /\       /\
   /  '.---.'  \
  /             \
 |   o       o   |
  \    \   /    /
   '.   \_/   .'
     '-.___.-'
      /     \     /\
     /_______\___/  \
     (___) (___)____/
`),
  owl: field(String.raw`
      /\_____ /\
     /         \
    |  (o) (o)  |
    |     v     |
   /|   / \    |\
  / |  /   \   | \
    \  '---'  /
     '-------'
      /|   |\
  ----'-----'----
`),
  frog: field(String.raw`
      _     _
     (o)---(o)
    /         \
   |  .-----.  |
    \ '-----' /
   / '-------' \
  /  /       \  \
 (_ /         \ _)
   /_\       /_\
`),
  turtle: field(String.raw`
       .-------.
     .'  / | \  '.
    /___/--|--\___\    __
   /   /   |   \   \__(o )
  |___/____|____\___|___/
    /  /       \  \
   (__/         \__)
`),
  snail: field(String.raw`
        .------.
      .' .----. '.
     /  / .--. \  \
    |  | (  @ ) |  |     o   o
     \  \ '--' /  /       \ /
      '._'----'_.'
   ____/ '----'  \________/  |
  /_________________________/
`),
  bee: field(String.raw`
       .--. .--.
      (    Y    )
       '--' '--'
    .--._______.--.
   ( o  | | | |   > ~
    '--'-------'--'
       /  |  \
`),
  whale: field(String.raw`
        .  |  .
         \ | /
       .-------.
     .'         '.
    /             \        /\
   |   o           \______/  \
   |    .                    /
    \    '---'     _________/
     '------------'
`),
  penguin: field(String.raw`
        .-----.
       / .---. \
      | (o   o) |
      |  \ v /  |
     /|   ' '   |\
    / |         | \
   /  |         |  \
      \         /
       '-------'
      _/  \ /  \_
`),
  duck: field(String.raw`
         __
       <(o )___
        ( ._> /
  ~ ~ ~  '---' ~ ~ ~
`),
  hedgehog: field(String.raw`
       .^.^.^.^.
     .^         ^.
    /             \__
   |                 '.
    \              o   >
     '---._________.--'
        / /     \ \
       ' '       ' '
`),
};

export type AdditionalMotif = keyof typeof ADDITIONAL_PATTERNS;

export const ADDITIONAL_MOTIF_KEYWORDS: Array<{ motif: AdditionalMotif; words: string[] }> = [
  { motif: 'computer', words: ['computer', 'computers', 'desktop', 'monitor', 'screen', 'screens', 'terminal', 'coding', 'code', 'programming', 'software', 'pixel', 'pixels', 'internet', 'digital', 'cyber', 'binary', 'algorithm'] },
  { motif: 'laptop', words: ['laptop', 'laptops', 'macbook', 'notebook', 'trackpad'] },
  { motif: 'keyboard', words: ['keyboard', 'keyboards', 'typing', 'typed', 'keystroke', 'keystrokes', 'qwerty'] },
  { motif: 'mouse', words: ['mouse', 'mice', 'click', 'clicking', 'cursor', 'scroll', 'scrolling'] },
  { motif: 'phone', words: ['phone', 'phones', 'smartphone', 'iphone', 'android', 'texting', 'notification', 'notifications'] },
  { motif: 'robot', words: ['robot', 'robots', 'robotic', 'androids', 'bot', 'bots', 'automation'] },
  { motif: 'disk', words: ['disk', 'disks', 'floppy', 'diskette', 'backup', 'backups', 'byte', 'bytes', 'file', 'files', 'download', 'upload'] },
  { motif: 'controller', words: ['controller', 'controllers', 'game', 'games', 'gaming', 'gamer', 'console', 'joystick', 'arcade', 'videogame'] },
  { motif: 'dog', words: ['dog', 'dogs', 'puppy', 'puppies', 'pup', 'pups', 'bark', 'barking', 'woof', 'canine'] },
  { motif: 'rabbit', words: ['rabbit', 'rabbits', 'bunny', 'bunnies', 'hare', 'hares', 'carrot', 'carrots'] },
  { motif: 'fox', words: ['fox', 'foxes', 'vixen', 'vixens'] },
  { motif: 'owl', words: ['owl', 'owls', 'hoot', 'hooting', 'owlet'] },
  { motif: 'frog', words: ['frog', 'frogs', 'toad', 'toads', 'tadpole', 'tadpoles', 'ribbit', 'croak'] },
  { motif: 'turtle', words: ['turtle', 'turtles', 'tortoise', 'tortoises'] },
  { motif: 'snail', words: ['snail', 'snails', 'slug', 'slugs'] },
  { motif: 'bee', words: ['bee', 'bees', 'bumblebee', 'honeybee', 'honey', 'buzz', 'buzzing', 'hive', 'pollen'] },
  { motif: 'whale', words: ['whale', 'whales', 'orca', 'orcas', 'humpback', 'whalebone'] },
  { motif: 'penguin', words: ['penguin', 'penguins', 'waddle', 'waddling'] },
  { motif: 'duck', words: ['duck', 'ducks', 'duckling', 'ducklings', 'quack'] },
  { motif: 'hedgehog', words: ['hedgehog', 'hedgehogs', 'porcupine', 'porcupines', 'quill', 'quills'] },
];

// Feelings modify the chosen subject's visibility, drift, and spacing, not its identity.
export const ADDITIONAL_EMOTION_KEYWORDS = [
  { emotion: 'hope', words: ['hope', 'hopeful', 'hoping', 'promise', 'possibility', 'optimistic', 'optimism'] },
  { emotion: 'nostalgia', words: ['nostalgia', 'nostalgic', 'remember', 'remembering', 'remembered', 'childhood', 'yesteryear', 'reminisce'] },
  { emotion: 'tenderness', words: ['tender', 'tenderness', 'fond', 'fondness', 'cuddle', 'cuddling', 'cherish', 'affection', 'affectionate'] },
  { emotion: 'curiosity', words: ['curious', 'curiosity', 'question', 'questions', 'explore', 'exploring', 'discover', 'discovery'] },
  { emotion: 'frustration', words: ['frustrated', 'frustration', 'stuck', 'annoyed', 'annoying', 'irritated', 'impatient', 'impatience'] },
  { emotion: 'shyness', words: ['shy', 'shyness', 'bashful', 'timid', 'blush', 'blushing', 'hesitant', 'hesitate'] },
  { emotion: 'pride', words: ['proud', 'pride', 'confident', 'confidence', 'accomplished', 'achievement', 'triumph'] },
  { emotion: 'wonder', words: ['wonder', 'wonderment', 'awe', 'amazed', 'amazing', 'astonished', 'marvel', 'marvelous', 'magical'] },
  { emotion: 'tiredness', words: ['tired', 'tiredness', 'sleepy', 'sleepiness', 'weary', 'exhausted', 'drowsy', 'yawn', 'yawning'] },
] as const;

export type AdditionalEmotion = (typeof ADDITIONAL_EMOTION_KEYWORDS)[number]['emotion'];
type FeelingProfile = { opacity: readonly [number, number]; drift: readonly number[]; rhythm: readonly [number, number] };

export const ADDITIONAL_EMOTION_PROFILES: Record<AdditionalEmotion, FeelingProfile> = {
  hope: { opacity: [0.86, 0.97], drift: [0, 1], rhythm: [1.02, 1.14] },
  nostalgia: { opacity: [0.76, 0.87], drift: [-1, 0], rhythm: [0.86, 0.98] },
  tenderness: { opacity: [0.83, 0.93], drift: [0], rhythm: [0.90, 1.02] },
  curiosity: { opacity: [0.88, 0.99], drift: [-1, 0, 1], rhythm: [1.04, 1.19] },
  frustration: { opacity: [0.94, 1], drift: [-1, 1], rhythm: [1.20, 1.34] },
  shyness: { opacity: [0.75, 0.85], drift: [-1, 0], rhythm: [0.70, 0.83] },
  pride: { opacity: [0.95, 1], drift: [0], rhythm: [1.12, 1.26] },
  wonder: { opacity: [0.91, 1], drift: [0, 1], rhythm: [1.15, 1.31] },
  tiredness: { opacity: [0.78, 0.88], drift: [-1, 0], rhythm: [0.80, 0.93] },
};
