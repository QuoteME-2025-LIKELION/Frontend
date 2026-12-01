import assert from 'node:assert/strict';
import test from 'node:test';
import { createSourceLoader } from './helpers/loadSource.mjs';

const { splitHomeQuote } = await import(
  await createSourceLoader()('utils/quote/splitHomeQuote.ts')
);

test('home quote cards normalize stored line breaks before splitting', () => {
  assert.deepEqual(splitHomeQuote('가\n나\n다'), ['가 나 다', '']);
  assert.deepEqual(
    splitHomeQuote('  오늘의 작은\r\n\r\n시작이 내일을 만든다  '),
    ['오늘의 작은', '시작이 내일을 만든다']
  );
});

test('home quote card line boundaries preserve a complete emoji code point', () => {
  assert.deepEqual(splitHomeQuote('가'.repeat(5) + '😀' + '나'.repeat(6)), [
    '가'.repeat(5) + '😀',
    '나'.repeat(6),
  ]);
});
