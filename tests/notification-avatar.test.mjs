import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createSourceLoader } from './helpers/loadSource.mjs';

const load = createSourceLoader();
const { default: NotificationLog } = await import(await load('pages/Notification/NotificationLog/NotificationLog.tsx'));
const { createNotificationAvatar } = await import(await load('utils/notification/notificationAvatar.ts'));
const { default: theme } = await import(await load('styles/theme.ts'));
const getPhoto = createNotificationAvatar([
  { id: 1, nickname: '이든', profileImage: '/eden.jpg' },
  { id: 2, nickname: '윤슬', profileImage: '/yun.jpg' },
  { id: 3, nickname: '이든', profileImage: null },
  { id: 4, nickname: '기본', profileImage: '/favicons/favicon-96x96.png' },
]);
const render = (notification) => renderToStaticMarkup(createElement(NotificationLog, {
  notification: { message: '알림', ...notification }, photo: getPhoto(notification),
}));

test('uses member IDs for pokes and unique friend names for tags and invitations', () => {
  for (const type of ['POKE', 'FRIEND_ACCEPTED']) {
    assert.match(render({ type, targetId: 1, isRead: true }), /<img [^>]*src="\/eden.jpg"/);
  }
  for (const type of ['TAG', 'TAG_REQUEST', 'TAG_ACCEPTED', 'GROUP_INVITE']) {
    assert.match(render({ type, senderName: '윤슬', targetId: 1 }), /<img [^>]*src="\/yun.jpg"/);
    assert.doesNotMatch(render({ type, senderName: '이든', targetId: 2 }), /<img /);
  }
  assert.match(render({ type: 'GROUP_JOIN_REQUEST', targetId: 2, senderName: '윤슬' }), />G<\/span>/);
  assert.match(render({ type: 'GROUP_INVITE', targetId: 2, senderName: '비친구' }), />G<\/span>/);
  assert.doesNotMatch(render({ type: 'FRIEND_REQUEST', targetId: 9, senderName: '윤슬' }), /<img /);
  assert.doesNotMatch(render({ type: 'POKE', targetId: 4, isRead: true }), /<img /);
});

test('read state controls G and Q colors independently of category', () => {
  for (const [type, letter] of [
    ['FRIEND_REQUEST', 'Q'], ['TAG', 'Q'], ['QUOTE_REMINDER', 'Q'],
    ['GROUP_INVITE', 'G'], ['GROUP_JOIN_REQUEST', 'G'],
    ['GROUP_MOTTO', 'G'], ['GROUP_JOIN', 'G'], ['GROUP_ACCEPT', 'G'],
    ['GROUP_REJECT', 'G'], ['GROUP_LEAVE', 'G'],
  ]) {
    for (const isRead of [false, true]) {
      const html = render({ type, targetId: 99, isRead });
      assert.ok(html.includes('>' + letter + '</span>'));
      assert.ok(html.includes('background:' + (isRead ? theme.colors.white : theme.colors.primary) + ';'));
      assert.ok(html.includes(isRead ? '읽은 알림' : '읽지 않은 알림'));
    }
  }
});
