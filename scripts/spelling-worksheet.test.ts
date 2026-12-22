import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMissingLetters,
  buildSpellingWorksheet,
  parseSpellingWorksheetList,
  SPELLING_WORKSHEET_MAX_WORDS,
  SPELLING_WORKSHEET_PRESETS,
  SPELLING_WORKSHEET_SAMPLE,
  scrambleWord,
} from '@/pages/spelling-worksheet';

test('parseSpellingWorksheetList reads words, optional clues, and dedupes', () => {
  assert.deepEqual(
    parseSpellingWorksheetList(
      'night - when it is dark\nlight: what a lamp gives\nbright\tfull of light\nNight\nice  cream, cake; cake'
    ),
    [
      { word: 'night', clue: 'when it is dark' },
      { word: 'light', clue: 'what a lamp gives' },
      { word: 'bright', clue: 'full of light' },
      { word: 'ice cream' },
      { word: 'cake' },
    ]
  );
  assert.deepEqual(
    parseSpellingWorksheetList('well-known\nmother-in-law'),
    [{ word: 'well-known' }, { word: 'mother-in-law' }],
    'hyphenated words are not split into a word and a clue'
  );
});

test('parseSpellingWorksheetList caps the list and drops overlong words', () => {
  const many = Array.from({ length: 40 }, (_, index) => `word${index}`);
  assert.equal(
    parseSpellingWorksheetList(many.join('\n')).length,
    SPELLING_WORKSHEET_MAX_WORDS
  );
  assert.deepEqual(parseSpellingWorksheetList(`${'a'.repeat(25)}\nok`), [
    { word: 'ok' },
  ]);
});

test('buildMissingLetters blanks vowels and always leaves something to fill', () => {
  assert.equal(buildMissingLetters('because'), 'b _ c _ _ s _');
  assert.equal(buildMissingLetters('cat'), 'c _ t');
  assert.equal(buildMissingLetters('night'), 'n _ _ _ t');
  assert.equal(buildMissingLetters('bright'), 'b r _ _ _ t');
  assert.equal(buildMissingLetters('rhythm'), 'r h _ t h m');
  assert.equal(buildMissingLetters('psst'), 'p _ s _');
  assert.equal(buildMissingLetters('ice cream'), 'i c _   c r _ _ m');
});

test('scrambleWord keeps the letters and changes the order when it can', () => {
  let state = 0;
  const random = () => {
    state = (state + 0.37) % 1;
    return state;
  };
  const scrambled = scrambleWord('friend', random);
  assert.notEqual(scrambled.replaceAll(' ', ''), 'friend');
  assert.deepEqual(
    scrambled.replaceAll(' ', '').split('').sort(),
    'friend'.split('').sort()
  );
  assert.equal(scrambleWord('aa', random), 'a a');
});

test('buildSpellingWorksheet builds every section from the same list', () => {
  const result = buildSpellingWorksheet({
    seed: 7,
    text: SPELLING_WORKSHEET_SAMPLE,
  });
  assert.equal(result.status, 'ready');
  if (result.status !== 'ready') return;

  assert.equal(result.entries.length, 8);
  assert.equal(result.missingLetters.length, 8);
  assert.equal(result.unscramble.length, 8);
  assert.equal(result.lineMatch.mode, 'clue');
  assert.deepEqual(
    [...result.lineMatch.right].sort(),
    result.entries.map((entry) => entry.clue).sort()
  );
  const matchKey = result.answerKey.find(
    (section) => section.section === 'line-match'
  );
  for (const answer of matchKey?.answers ?? []) {
    const [word, letter] = answer.split(' - ');
    const clue: string | undefined =
      result.lineMatch.right[(letter ?? 'A').charCodeAt(0) - 65];
    assert.equal(
      result.entries.find((entry) => entry.word === word)?.clue,
      clue
    );
  }

  const again = buildSpellingWorksheet({
    seed: 7,
    text: SPELLING_WORKSHEET_SAMPLE,
  });
  assert.deepEqual(again, result, 'the same seed prints the same worksheet');
});

test('buildSpellingWorksheet matches upper case spellings when clues are missing', () => {
  const result = buildSpellingWorksheet({ seed: 1, text: 'cat\ndog\nfish' });
  assert.equal(result.status, 'ready');
  if (result.status !== 'ready') return;
  assert.equal(result.lineMatch.mode, 'case');
  assert.deepEqual([...result.lineMatch.right].sort(), ['CAT', 'DOG', 'FISH']);
});

test('buildSpellingWorksheet asks for more words when the list is too short', () => {
  const result = buildSpellingWorksheet({ seed: 1, text: 'cat\n\n' });
  assert.equal(result.status, 'invalid');
});

test('every grade preset builds a ready worksheet with unique ids', () => {
  const ids = new Set(SPELLING_WORKSHEET_PRESETS.map((preset) => preset.id));
  assert.equal(ids.size, SPELLING_WORKSHEET_PRESETS.length);
  for (const preset of SPELLING_WORKSHEET_PRESETS) {
    const result = buildSpellingWorksheet({ seed: 1, text: preset.words });
    assert.equal(result.status, 'ready', preset.id);
  }
});
