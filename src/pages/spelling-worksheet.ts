/**
 * Pure helpers for the printable spelling worksheet on
 * /spelling-worksheet-generator. Nothing is stored or sent anywhere; the page
 * builds the worksheet in memory from the pasted list.
 */
export const SPELLING_WORKSHEET_MAX_WORDS = 20;
export const SPELLING_WORKSHEET_MIN_WORDS = 3;
const SPELLING_WORKSHEET_MAX_WORD_LENGTH = 24;
const SPELLING_WORKSHEET_MAX_CLUE_LENGTH = 60;

export const SPELLING_WORKSHEET_SECTIONS = [
  'missing-letters',
  'unscramble',
  'line-match',
  'write-three',
] as const;

export type SpellingWorksheetSection =
  (typeof SPELLING_WORKSHEET_SECTIONS)[number];

export const SPELLING_WORKSHEET_SECTION_LABELS: Record<
  SpellingWorksheetSection,
  string
> = {
  'missing-letters': 'Fill in the missing letters',
  unscramble: 'Unscramble the letters',
  'line-match': 'Draw a line to match',
  'write-three': 'Look, cover, write',
};

export const SPELLING_WORKSHEET_SAMPLE = [
  'night - the time when it is dark',
  'light - what the sun and a lamp give',
  'bright - full of light',
  'right - correct, or the opposite of left',
  'flight - a trip on a plane',
  'sight - the sense you use to see',
  'might - may, or great strength',
  'fright - a sudden feeling of fear',
].join('\n');

export type SpellingWorksheetPreset = {
  grade: string;
  id: string;
  label: string;
  title: string;
  words: string;
};

/**
 * Starter lists by grade band and spelling pattern. They load into the
 * generator so a teacher can print straight away or edit the words first.
 */
export const SPELLING_WORKSHEET_PRESETS: SpellingWorksheetPreset[] = [
  {
    grade: 'Kindergarten',
    id: 'k-short-a',
    label: 'Short a words',
    title: 'Spelling words: short a',
    words: ['cat', 'hat', 'map', 'bag', 'fan', 'jam'].join('\n'),
  },
  {
    grade: 'Grade 1',
    id: 'g1-digraphs',
    label: 'sh, ch and th',
    title: 'Spelling words: sh, ch and th',
    words: [
      'ship',
      'shop',
      'chin',
      'chop',
      'that',
      'with',
      'fish',
      'much',
    ].join('\n'),
  },
  {
    grade: 'Grade 2',
    id: 'g2-igh',
    label: 'The igh sound',
    title: 'Spelling words: the igh sound',
    words: SPELLING_WORKSHEET_SAMPLE,
  },
  {
    grade: 'Grade 3',
    id: 'g3-silent',
    label: 'Silent letters',
    title: 'Spelling words: silent letters',
    words: [
      'knee - the joint in the middle of your leg',
      'knife - a tool for cutting',
      'write - put words on paper',
      'wrong - not correct',
      'lamb - a young sheep',
      'thumb - the short thick finger',
      'climb - go up using hands and feet',
      'listen - pay attention to a sound',
    ].join('\n'),
  },
  {
    grade: 'Grade 4',
    id: 'g4-suffix',
    label: 'Adding -ing',
    title: 'Spelling words: adding -ing',
    words: [
      'hoping',
      'making',
      'riding',
      'running',
      'swimming',
      'stopping',
      'playing',
      'reading',
      'writing',
      'shopping',
    ].join('\n'),
  },
  {
    grade: 'Grade 5',
    id: 'g5-tricky',
    label: 'Commonly misspelled words',
    title: 'Spelling words: tricky words',
    words: [
      'because',
      'friend',
      'believe',
      'separate',
      'necessary',
      'definitely',
      'environment',
      'government',
      'library',
      'February',
    ].join('\n'),
  },
];

export type SpellingWorksheetEntry = {
  clue?: string;
  word: string;
};

export type SpellingWorksheet = {
  answerKey: { section: SpellingWorksheetSection; answers: string[] }[];
  entries: SpellingWorksheetEntry[];
  lineMatch: {
    left: string[];
    mode: 'clue' | 'case';
    right: string[];
  };
  missingLetters: string[];
  unscramble: string[];
};

type SpellingWorksheetResult =
  | { errors: string[]; status: 'invalid'; entries: SpellingWorksheetEntry[] }
  | ({ status: 'ready' } & SpellingWorksheet);

/**
 * One entry per line. A line may carry a clue after " - ", ":" or a tab, e.g.
 * "night - the time when it is dark". Commas and semicolons also split plain
 * word lists. Repeats and overlong words are dropped; the list is capped.
 */
export function parseSpellingWorksheetList(
  text: string
): SpellingWorksheetEntry[] {
  const seen = new Set<string>();
  const entries: SpellingWorksheetEntry[] = [];

  for (const line of text.split(/\n+/)) {
    const clueMatch = line.match(/^\s*([^\t:]+?)\s*(?:\t|\s-\s|:)\s*(.+)$/);
    const parts = clueMatch
      ? [{ word: clueMatch[1] ?? '', clue: clueMatch[2] }]
      : line.split(/[,;]+/).map((word) => ({ word, clue: undefined }));

    for (const part of parts) {
      const word = part.word.trim().replace(/\s+/g, ' ');
      if (!word || word.length > SPELLING_WORKSHEET_MAX_WORD_LENGTH) continue;
      const key = word.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const clue = part.clue
        ?.trim()
        .replace(/\s+/g, ' ')
        .slice(0, SPELLING_WORKSHEET_MAX_CLUE_LENGTH);
      entries.push(clue ? { word, clue } : { word });
      if (entries.length >= SPELLING_WORKSHEET_MAX_WORDS) return entries;
    }
  }

  return entries;
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

function isLetter(char: string) {
  return char.toLowerCase() !== char.toUpperCase();
}

/**
 * Blanks the vowel sounds so students recall the tricky part of the word:
 * every vowel after the first letter, a y that acts as a vowel, and a silent
 * gh (night, bright, caught). The first letter always stays as a hint. Words
 * with nothing to blank fall back to every other letter. Spaces and hyphens
 * stay visible.
 */
export function buildMissingLetters(word: string): string {
  const chars = Array.from(word);
  const lower = word.toLowerCase();
  const blankAt = new Set<number>();

  chars.forEach((char, index) => {
    if (index === 0) return;
    const letter = char.toLowerCase();
    const isSilentGh =
      (letter === 'g' && lower[index + 1] === 'h') ||
      (letter === 'h' && lower[index - 1] === 'g' && index > 1);
    if (VOWELS.has(letter) || letter === 'y' || isSilentGh) {
      blankAt.add(index);
    }
  });

  if (blankAt.size === 0) {
    chars.forEach((_, index) => {
      if (index % 2 === 1) blankAt.add(index);
    });
  }

  return chars
    .map((char, index) => (blankAt.has(index) && isLetter(char) ? '_' : char))
    .join(' ');
}

/**
 * Shuffles the letters of a word with a seeded source. Tries a few times to
 * avoid returning the word unchanged; words with one repeated letter (or one
 * letter) cannot be scrambled and come back as they are.
 */
export function scrambleWord(word: string, random: () => number): string {
  const letters = Array.from(word.toLowerCase()).filter(
    (char) => char !== ' ' && char !== '-'
  );
  const original = letters.join('');
  let result = original;

  for (let attempt = 0; attempt < 8 && result === original; attempt += 1) {
    result = shuffle(letters, random).join('');
  }

  return result.split('').join(' ');
}

export function buildSpellingWorksheet({
  seed,
  text,
}: {
  seed: number;
  text: string;
}): SpellingWorksheetResult {
  const entries = parseSpellingWorksheetList(text);

  if (entries.length < SPELLING_WORKSHEET_MIN_WORDS) {
    return {
      entries,
      errors: [
        `Add at least ${SPELLING_WORKSHEET_MIN_WORDS} spelling words, one per line.`,
      ],
      status: 'invalid',
    };
  }

  const random = createSeededRandom(seed);
  const words = entries.map((entry) => entry.word);
  const order = shuffle(words, random);
  const hasAllClues = entries.every((entry) => entry.clue);
  const clueByWord = new Map(
    entries.map((entry) => [entry.word, entry.clue ?? ''])
  );
  const matchRight = shuffle(order, random);
  const right = hasAllClues
    ? matchRight.map((word) => clueByWord.get(word) ?? '')
    : matchRight.map((word) => word.toUpperCase());

  const unscramble = order.map((word) => scrambleWord(word, random));

  return {
    answerKey: [
      { section: 'missing-letters', answers: words },
      { section: 'unscramble', answers: order },
      {
        section: 'line-match',
        answers: words.map((word) => {
          const target = hasAllClues
            ? (clueByWord.get(word) ?? '')
            : word.toUpperCase();
          const letter = String.fromCharCode(65 + right.indexOf(target));
          return `${word} - ${letter}`;
        }),
      },
    ],
    entries,
    lineMatch: { left: words, mode: hasAllClues ? 'clue' : 'case', right },
    missingLetters: words.map(buildMissingLetters),
    status: 'ready',
    unscramble,
  };
}

function createSeededRandom(seed: number) {
  let state = seed >>> 0;

  return () => {
    state += 0x6d2b79f5;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const current = shuffled[index];
    shuffled[index] = shuffled[swapIndex] as T;
    shuffled[swapIndex] = current as T;
  }

  return shuffled;
}
