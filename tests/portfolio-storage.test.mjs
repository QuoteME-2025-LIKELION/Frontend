import assert from 'node:assert/strict';
import test from 'node:test';

import { setupServer } from 'msw/node';

import { createSourceLoader } from './helpers/loadSource.mjs';

test('portfolio publishes to the daily home and archive, and persists tags and bookmarks', async (t) => {
  globalThis.location = new URL("http://localhost");
  t.after(() => { delete globalThis.location; });
  const store = new Map();
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (key) => store.get(key), setItem: (key, value) => store.set(key, value) },
  });
  t.after(() => {
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage);
    else delete globalThis.localStorage;
  });

  const load = createSourceLoader((source) => source.replace('import.meta.env?.VITE_PORTFOLIO', '"true"'));
  const { handlers } = await import(await load('mocks/handlers.ts'));
  const { findDemoQuoteByDate, getDemoProfile, hasDemoSession, saveDemoProfile } = await import(await load('demo/storage.ts'));
  const { formatDateToYYYYMMDD } = await import(await load('utils/date/formatYYYYMMDD.ts'));
  const server = setupServer(...handlers);
  server.listen({ onUnhandledRequest: 'error' });
  t.after(() => server.close());

  const request = (path, method = 'GET', data) => fetch(`http://localhost/api/${path}`, {
    method,
    ...(data && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
  });
  const legacyKey = 'quoteme.portfolio.profile.v1';
  store.set(legacyKey, JSON.stringify({ nickname: '오후산책', introduction: '산책하듯 천천히 하루를 기록해요.' }));
  assert.equal((await (await request('profile')).json()).birthYear, 2001);
  store.set(legacyKey, JSON.stringify({ nickname: '오후산책', introduction: '직접 만든 프로필' }));
  assert.equal(getDemoProfile().birthYear, undefined);
  const legacyAccount = await (await request('profile/account')).json();
  assert.equal(legacyAccount.birthYear, null);
  const legacyUpdate = await request('profile/account', 'PUT', {
    email: legacyAccount.email, birthYear: '', gender: 'FEMALE',
  });
  assert.equal(legacyUpdate.status, 200);
  assert.equal(getDemoProfile().gender, 'FEMALE');

  saveDemoProfile({ nickname: '새벽연필', introduction: '한 줄씩 모아요.', birthYear: 2000 });
  const profile = await (await request('profile')).json();
  assert.equal(profile.nickname, '새벽연필');
  assert.equal(profile.profileImage, '/favicons/favicon-96x96.png');

  const today = formatDateToYYYYMMDD(new Date());
  assert.equal(findDemoQuoteByDate(today), undefined);

  const postQuote = () => request('quotes', 'POST', { content: '나의 첫 문장', taggedMemberIds: [2] });
  const responses = await Promise.all([postQuote(), postQuote()]);
  assert.deepEqual(responses.map(({ status }) => status).sort(), [201, 409]);
  const { id } = await responses.find((response) => response.status === 201).json();
  assert.equal(findDemoQuoteByDate(today).id, id);
  assert.equal(findDemoQuoteByDate('2000-01-01'), undefined);
  const todayFeed = await (await request(`quotes?date=${today}`)).json();
  assert.equal(todayFeed.myQuotes.length, 1);
  assert.equal(todayFeed.myQuotes[0].id, id);
  assert.equal(todayFeed.myQuotes[0].authorNickname, '새벽연필');
  assert.equal(todayFeed.myQuotes[0].birthYear, '2000');
  assert.ok(todayFeed.otherQuotes.some((quote) => quote.authorNickname === '윤슬'));
  assert.ok(todayFeed.otherQuotes.every((quote) => formatDateToYYYYMMDD(new Date(quote.createDate)) === today));
  assert.deepEqual(todayFeed.unwrittenMembers.map((member) => [member.nickname, member.introduction]),
    [['온유', '하루에 한 문장씩 남겨요.']]);
  const dailyGroup = await (await request(`quotes?date=${today}&groupId=2`)).json();
  assert.deepEqual(dailyGroup.unwrittenMembers.map((member) => member.nickname), ['지안']);
  const datedFeed = await (await request('quotes?date=2000-01-01')).json();
  assert.deepEqual(datedFeed.otherQuotes, []);
  assert.deepEqual(datedFeed.unwrittenMembers, []);
  assert.equal((await (await request('profile/2')).json()).nickname, '윤슬');
  const notices = await (await request('notices')).json();
  assert.equal(notices[0].title, 'QuoteMe 데모 이용 안내');
  assert.equal((await (await request('quotes?date=2000-01-01')).json()).myQuotes.length, 0);

  assert.equal((await request(`quotes/${id}/tags`, 'PATCH', { taggedMemberIds: [6] })).status, 200);
  assert.equal((await request(`quotes/${id}/bookmark`, 'POST')).status, 201);
  const saved = (await (await request('archives/me')).json())[0];
  assert.equal(saved.content, '나의 첫 문장');
  assert.equal(saved.authorBirthYear, 2000);
  assert.equal(saved.tags[0].memberId, 6);
  assert.equal(saved.isBookmarked, true);
  assert.equal((await (await request('archives/bookmarks')).json())[0].id, id);

  const get = async (path) => (await request(path)).json();
  const getMonthBookmarks = () => get(`archives/bookmarks?month=${today.slice(0, 7)}`);
  const homeSample = todayFeed.otherQuotes.find((quote) => quote.isBookmarked);
  assert.ok(homeSample);
  assert.equal((await getMonthBookmarks()).find((quote) => quote.id === homeSample.id)?.content, homeSample.content);
  assert.equal((await request(`quotes/${homeSample.id}/bookmark`, 'DELETE')).status, 200);
  assert.ok(!(await getMonthBookmarks()).some((quote) => quote.id === homeSample.id));
  const reloadedFeed = await get(`quotes/feed?date=${today}`);
  assert.equal(reloadedFeed.data.items.find((quote) => quote.id === homeSample.id).isBookmarked, false);
  assert.equal((await request(`quotes/${homeSample.id}/bookmark`, 'POST')).status, 201);
  assert.ok((await getMonthBookmarks()).some((quote) => quote.id === homeSample.id));

  const friendIds = new Set((await get('settings/friends-list')).map((friend) => friend.id));
  const [friendRequest] = await get('friends/requests');
  assert.ok(friendRequest && !friendIds.has(friendRequest.senderId));
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const recentDates = new Set([today, formatDateToYYYYMMDD(yesterdayDate)]);
  const notifications = await get('notifications');
  assert.ok(notifications.every((item) => recentDates.has(formatDateToYYYYMMDD(new Date(item.createDate)))));
  const friendNotification = notifications.find((item) => item.type === 'FRIEND_REQUEST');
  assert.equal(friendNotification.referenceId, friendRequest.requestId);
  assert.equal(friendNotification.senderName, friendRequest.senderNickname);
  const unreadBefore = (await get('notifications/unread-count')).count;
  assert.equal((await request(`notifications/${friendNotification.id}/read`, 'PATCH')).status, 200);
  assert.equal((await get('notifications/unread-count')).count, unreadBefore - 1);
  assert.ok((await get('notifications?category=FRIEND')).find((item) => item.id === friendNotification.id).isRead);
  assert.equal((await request(`friends/requests/${friendRequest.requestId}/accept`, 'POST')).status, 200);
  assert.ok((await get('settings/friends-list')).some((friend) => friend.id === friendRequest.senderId));
  assert.ok(!(await get('friends/requests')).some((item) => item.requestId === friendRequest.requestId));
  assert.ok(!(await get('notifications')).some((item) => item.id === friendNotification.id));

  const groups = await get('groups/me');
  const groupInvitations = await get('groups/invitations');
  assert.ok(groupInvitations.length >= 2);
  assert.ok(groupInvitations.every((invite) => groups.every(
    (group) => group.id !== invite.groupId && group.name !== invite.groupName,
  )));
  const groupNotifications = await get('notifications?category=GROUP');
  assert.deepEqual(groupNotifications.map((item) => item.targetId), groupInvitations.map((item) => item.groupId));
  assert.deepEqual(groupNotifications.map((item) => item.referenceId), groupInvitations.map((item) => item.requestId));
  const [accepted, rejected] = groupInvitations;
  assert.equal((await request(`groups/invitations/${accepted.requestId}/accept`, 'POST')).status, 200);
  assert.equal((await request(`groups/invitations/${rejected.requestId}/reject`, 'POST')).status, 200);
  assert.equal((await get('groups/invitations')).length, 0);
  assert.equal((await get('notifications?category=GROUP')).length, 0);
  const joined = await get(`groups/${accepted.groupId}`);
  assert.equal(joined.name, accepted.groupName);
  assert.equal(joined.memberCount, joined.members.length);
  assert.ok(joined.members.some((member) => member.id === 1));
  assert.ok(!(await get('groups/me')).some((group) => group.id === rejected.groupId));

  const account = await get('profile/account');
  assert.equal(account.birthYear, 2000);
  assert.equal(account.gender, 'ETC');
  const accountUpdate = await request('profile/account', 'PUT', {
    email: account.email, gender: 'MALE', birthYear: '1998',
  });
  assert.equal(accountUpdate.status, 200);
  assert.equal((await get('profile/account')).gender, 'MALE');
  assert.equal((await get('archives/me'))[0].authorBirthYear, 1998);

  const update = new FormData();
  update.append('data', new Blob([JSON.stringify({ nickname: '오후산책', introduction: '천천히 기록해요.' })], {
    type: 'application/json',
  }));
  const updated = await fetch('http://localhost/api/profile', { method: 'PUT', body: update });
  assert.equal(updated.status, 200);
  assert.equal((await (await request('profile')).json()).nickname, '오후산책');
  assert.equal((await (await request('archives/me')).json())[0].authorNickname, '오후산책');

  assert.equal(hasDemoSession(), true);
  assert.equal((await request('auth/logout', 'POST')).status, 200);
  assert.equal(hasDemoSession(), false);
  assert.equal(getDemoProfile().nickname, '오후산책');
  assert.equal(getDemoProfile().birthYear, 1998);
  assert.equal(getDemoProfile().gender, 'MALE');
  saveDemoProfile(getDemoProfile());
  assert.equal(hasDemoSession(), true);
  assert.equal((await (await request('archives/me')).json())[0].id, id);
});
