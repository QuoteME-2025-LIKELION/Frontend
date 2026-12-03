import assert from 'node:assert/strict';
import test from 'node:test';
import { createSourceLoader } from './helpers/loadSource.mjs';

const url = (source) => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const mocks = {
  react: `
    export const useEffect = () => {};
    export const useState = (initial) => {
      const h = globalThis.__notificationRead;
      const i = h.next++;
      if (!(i in h.state)) h.state[i] = initial;
      return [h.state[i], value => { h.state[i] = value; }];
    };
    export const useRef = (current) => useState({ current })[0];
  `,
  'react-router-dom': `
    export const useLocation = () => ({ state: { backToPrevious: true } });
    export const useNavigate = () => (...args) => globalThis.__notificationRead.routes.push(args);
  `,
  '@tanstack/react-query': 'export const useQueryClient = () => ({});',
  '@/api/quoteApi': 'export const quoteApi = {};',
  '@/hooks/queries/useQuoteQueries': 'export const quoteQueryKeys = {};',
  '@/hooks/queries/useNotificationsQuery': `
    export const useNotificationsQuery = () => ({ data: [] });
    export const useUnreadNotificationCountQuery = () => ({});
    export const useMarkNotificationReadMutation = () => ({ mutateAsync: globalThis.__notificationRead.read });
  `,
  '@/stores/useNotificationStore': 'export default () => ({});',
  './Notification.styles': 'export const Container = "section", Message = "div";',
  './components/NotificationFilterTabs': 'export default "FilterTabs";',
  './components/NotificationList': 'export default "NotificationList";',
};
for (const name of ['Header', 'PageTitle', 'Spinner', 'ToastModal']) {
  mocks[`@/components/${name}/${name}`] = `export default "${name}";`;
}
const load = createSourceLoader((source) =>
  source.replace(/from "([^"]+)"/g, (statement, path) =>
    mocks[path] ? `from "${url(mocks[path])}"` : statement
  )
);
const { default: Notification } = await import(
  await load('pages/Notification/Notification.tsx')
);
const item = { id: 3, type: 'FRIEND_REQUEST', isRead: false };
function fixture(read) {
  const h = { state: [], next: 0, routes: [], read };
  globalThis.__notificationRead = h;
  function render() {
    h.next = 0;
    const [, toast, container] = Notification().props.children;
    const [header, , , list] = container.props.children;
    return { toast: toast.props, header: header.props, list: list.props };
  }
  return { h, render };
}

test('read failure keeps the notification list open and allows retry', async () => {
  const { h, render } = fixture(async () => { throw new Error('network'); });
  await render().list.onNotificationClick(item);
  assert.deepEqual(h.routes, []);
  assert.equal(render().toast.text, '알림을 읽음 처리하지 못했어요.');
  assert.equal(render().list.openingId, null);

  h.read = async () => {};
  await render().list.onNotificationClick(item);
  assert.equal(h.routes[0][0], '/friend-group/add');
});

test('one activation is processed at a time and closing cancels pending navigation', async () => {
  let finish;
  const calls = [];
  const { h, render } = fixture((id) => {
    calls.push(id);
    return new Promise((resolve) => { finish = resolve; });
  });
  const opening = render().list.onNotificationClick(item);
  await render().list.onNotificationClick({ ...item, id: 4 });
  assert.deepEqual(calls, [3]);
  assert.equal(render().list.openingId, 3);
  render().header.onClickXBtn();
  finish();
  await opening;
  assert.deepEqual(h.routes, [[-1]]);
});
