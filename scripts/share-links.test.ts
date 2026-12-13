import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createQrMatrix } from '../src/lib/qr-code';
import {
  buildShareLink,
  isSharedByFriend,
  keepSourceSearch,
} from '../src/lib/share-link';
import {
  buildSharedToolUrl,
  parseSharedToolHash,
  readSharedToolOption,
} from '../src/lib/shared-tool-link';

const origin = 'https://classgamify.com';
const lines = ['because', 'ice cream', 'Is it "A", B & C? #1', '练习'];
const url = buildSharedToolUrl({
  lines,
  origin,
  path: '/bingo-game-generator',
  settings: { grid: 3, seed: 12 },
});

describe('shared tool links', () => {
  it('opens the same list and settings', () => {
    const link = parseSharedToolHash(new URL(url).hash);

    assert.ok(link.status === 'ready');
    assert.deepEqual(link.lines, lines);
    assert.equal(readSharedToolOption(link.settings, 'grid', [3, 4, 5]), 3);
    assert.equal(readSharedToolOption(link.settings, 'seed', [3]), undefined);
  });

  it('keeps the list out of the request and in the tagged link', () => {
    const shared = new URL(buildShareLink(url, 'qr'));

    assert.equal(shared.search, '?utm_source=friend&utm_medium=qr');
    assert.equal(shared.hash, new URL(url).hash);
    assert.equal(isSharedByFriend(keepSourceSearch('friend')), true);
    assert.equal(isSharedByFriend('chatgpt.com'), false);
    assert.equal(keepSourceSearch('chatgpt.com'), 'chatgpt.com');
    assert.ok(createQrMatrix(shared.toString()));
  });

  it('ignores punctuation a chat app adds and notices a cut link', () => {
    const { hash } = new URL(url);

    for (const extra of ['.', ')', '...']) {
      assert.equal(parseSharedToolHash(hash + extra).status, 'ready');
    }
    for (let cut = 1; cut < hash.length; cut++) {
      const { status } = parseSharedToolHash(hash.slice(0, -cut));
      assert.notEqual(status, 'ready', `cut by ${cut}`);
    }
    assert.equal(parseSharedToolHash('').status, 'empty');
    assert.equal(parseSharedToolHash('#bingo-faq').status, 'empty');
  });
});
