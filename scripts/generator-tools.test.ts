import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildBingoCards,
  parseBingoWords,
  type BingoCardCount,
} from '@/pages/bingo-card-generator';
import {
  BOARD_GAME_MAX_SPACES,
  buildBoardGame,
  parseBoardGameSpaces,
} from '@/pages/board-game-maker';

const BINGO_WORDS = Array.from(
  { length: 30 },
  (_, index) => `word-${index + 1}`
);

test('bingo generator parses and de-duplicates a pasted word list', () => {
  assert.deepEqual(parseBingoWords('apple, bread\nMilk; apple\n\nmilk'), [
    'apple',
    'bread',
    'Milk',
  ]);
});

test('bingo generator builds unique shuffled cards with a free space', () => {
  const result = buildBingoCards({
    cardCount: 4 as BingoCardCount,
    freeSpace: true,
    gridSize: 5,
    seed: 123,
    wordsText: BINGO_WORDS.join('\n'),
  });

  assert.equal(result.status, 'ready');
  if (result.status !== 'ready') return;
  assert.equal(result.cards.length, 4);
  assert.equal(result.gridSize, 5);
  assert.equal(result.freeSpace, true);
  for (const card of result.cards) {
    assert.equal(card.cells.length, 25);
    assert.equal(card.cells[12], 'FREE');
    assert.equal(new Set(card.cells).size, 25);
  }
  assert.notDeepEqual(result.cards[0]?.cells, result.cards[1]?.cells);
});

test('bingo generator is deterministic for a seed and reports short lists', () => {
  const first = buildBingoCards({
    cardCount: 2,
    freeSpace: false,
    gridSize: 3,
    seed: 7,
    wordsText: BINGO_WORDS.join('\n'),
  });
  const second = buildBingoCards({
    cardCount: 2,
    freeSpace: false,
    gridSize: 3,
    seed: 7,
    wordsText: BINGO_WORDS.join('\n'),
  });
  assert.deepEqual(first, second);

  const short = buildBingoCards({
    cardCount: 2,
    freeSpace: true,
    gridSize: 3,
    seed: 7,
    wordsText: 'one\ntwo\nthree',
  });
  assert.equal(short.status, 'invalid');
  if (short.status === 'invalid') {
    assert.ok(short.errors.some((error) => error.includes('at least')));
  }
});

test('board game maker turns prompts into a start-to-finish board', () => {
  const result = buildBoardGame({
    columns: 4,
    spacesText:
      'Say hello\nSpell a word\nMove back 1\nRoll again\nName a colour\nFinish with a sentence',
    title: ' Review board ',
  });

  assert.equal(result.status, 'ready');
  if (result.status !== 'ready') return;
  assert.equal(result.title, 'Review board');
  assert.equal(result.columns, 4);
  assert.equal(result.spaces.length, 6);
  assert.equal(result.spaces[0]?.kind, 'start');
  assert.equal(result.spaces.at(-1)?.kind, 'finish');
});

test('board game maker validates the number of spaces and keeps commas in prompts', () => {
  assert.deepEqual(parseBoardGameSpaces('one, two\nthree'), [
    'one, two',
    'three',
  ]);
  assert.equal(
    buildBoardGame({ columns: 3, spacesText: 'one\ntwo', title: '' }).status,
    'invalid'
  );
  const tooMany = Array.from(
    { length: BOARD_GAME_MAX_SPACES + 1 },
    (_, index) => `space ${index + 1}`
  ).join('\n');
  assert.equal(
    buildBoardGame({ columns: 5, spacesText: tooMany, title: '' }).status,
    'invalid'
  );
});
