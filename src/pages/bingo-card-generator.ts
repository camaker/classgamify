export const BINGO_GRID_SIZES = [3, 4, 5] as const;
export const BINGO_CARD_COUNTS = [2, 4, 6, 8] as const;

export type BingoGridSize = (typeof BINGO_GRID_SIZES)[number];
export type BingoCardCount = (typeof BINGO_CARD_COUNTS)[number];

export type BingoCard = {
  cells: string[];
  id: string;
};

export type BingoGeneratorInvalid = {
  errors: string[];
  status: 'invalid';
  words: string[];
};

export type BingoGeneratorReady = {
  cardCount: BingoCardCount;
  cards: BingoCard[];
  freeSpace: boolean;
  gridSize: BingoGridSize;
  status: 'ready';
  words: string[];
};

export type BingoGeneratorResult = BingoGeneratorInvalid | BingoGeneratorReady;

export const BINGO_MAX_WORD_LENGTH = 40;
export const BINGO_MIN_WORDS = 6;

/** Split a pasted list on new lines, commas, or semicolons and drop repeats. */
export function parseBingoWords(input: string): string[] {
  const seen = new Set<string>();
  const words: string[] = [];

  for (const raw of input.split(/[\n,;]+/)) {
    const word = raw.trim();
    if (!word) continue;
    const key = word.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    words.push(word);
  }

  return words;
}

export function buildBingoCards({
  cardCount,
  freeSpace,
  gridSize,
  seed,
  wordsText,
}: {
  cardCount: BingoCardCount;
  freeSpace: boolean;
  gridSize: BingoGridSize;
  seed: number;
  wordsText: string;
}): BingoGeneratorResult {
  const words = parseBingoWords(wordsText);
  const errors: string[] = [];
  const hasFreeSpace = freeSpace && gridSize % 2 === 1;
  const requiredWords = gridSize * gridSize - (hasFreeSpace ? 1 : 0);

  if (!BINGO_GRID_SIZES.includes(gridSize)) {
    errors.push('Choose a 3x3, 4x4, or 5x5 grid.');
  }
  if (!BINGO_CARD_COUNTS.includes(cardCount)) {
    errors.push('Choose between 2 and 8 cards.');
  }
  if (words.length < BINGO_MIN_WORDS) {
    errors.push(`Add at least ${BINGO_MIN_WORDS} words.`);
  }
  if (words.length < requiredWords) {
    errors.push(
      `A ${gridSize}x${gridSize} card needs ${requiredWords} words${
        hasFreeSpace ? ' plus the free space' : ''
      }.`
    );
  }
  if (words.some((word) => word.length > BINGO_MAX_WORD_LENGTH)) {
    errors.push(
      `Keep each word or phrase under ${BINGO_MAX_WORD_LENGTH} characters so it fits the card.`
    );
  }

  if (errors.length > 0) {
    return { errors, status: 'invalid', words };
  }

  const cards = Array.from({ length: cardCount }, (_, cardIndex) => {
    const rng = createSeededRandom(seed + cardIndex * 104729);
    const picked = shuffle(words, rng).slice(0, requiredWords);
    const cells: string[] = [];
    let wordIndex = 0;

    for (let cellIndex = 0; cellIndex < gridSize * gridSize; cellIndex += 1) {
      if (hasFreeSpace && cellIndex === Math.floor((gridSize * gridSize) / 2)) {
        cells.push('FREE');
      } else {
        cells.push(picked[wordIndex] ?? '');
        wordIndex += 1;
      }
    }

    return { cells, id: `bingo-card-${cardIndex + 1}` };
  });

  return {
    cardCount,
    cards,
    freeSpace: hasFreeSpace,
    gridSize,
    status: 'ready',
    words,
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
