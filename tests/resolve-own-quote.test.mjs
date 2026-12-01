import assert from 'node:assert/strict';
import test from 'node:test';
import { createSourceLoader } from './helpers/loadSource.mjs';

const { resolveOwnQuote } = await import(
  await createSourceLoader()('utils/quote/resolveOwnQuote.ts')
);

test('tag editing uses the selected quote ID for the archive fallback', () => {
  const tags = [{ memberId: 7, nickname: '친구' }];
  const daily = [{ id: 3, content: '다른 명언' }];
  const archives = [
    { id: 3, content: '다른 명언' },
    { id: 8, content: '피드 ID로 찾을 명언' },
    { id: 9, quoteId: 5, content: '수정할 명언', authorName: '이전 이름', tags, isBookmarked: true },
  ];
  const result = resolveOwnQuote(daily, archives, 5);
  assert.equal(result.id, 5);
  assert.equal(result.authorNickname, '이전 이름');
  assert.deepEqual(result.tags, tags);
  assert.equal(result.isBookmarked, true);
  assert.equal(resolveOwnQuote(daily, archives, 9), null);
  assert.equal(resolveOwnQuote(daily, archives, 8).id, 8);
  assert.equal(resolveOwnQuote(daily, archives, 3), daily[0]);
});
