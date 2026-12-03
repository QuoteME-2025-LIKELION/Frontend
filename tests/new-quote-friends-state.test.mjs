import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const url = code => `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
const transpile = source => ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
}).outputText;
const utility = async file => url(transpile(await readFile(new URL(`../src/utils/quote/${file}.ts`, import.meta.url), 'utf8')));
globalThis.__quoteFriendsReact = React;
globalThis.__quoteFriendsButtons = [];
globalThis.__quoteFriendsState = {};
globalThis.__quoteRequestsState = {};
const source = await readFile(new URL('../src/pages/Main/components/NewQuote/NewQuote.tsx', import.meta.url), 'utf8');
const names = [...new Set([...source.matchAll(/\bS\.(\w+)/g)].map(match => match[1]))];
const styles = names.map(name => `export const ${name} = props => {
  ${['ActionButton', 'RetryButton'].includes(name) ? 'globalThis.__quoteFriendsButtons.push(props);' : ''}
  return globalThis.__quoteFriendsReact.createElement(${JSON.stringify(['ActionButton', 'RetryButton'].includes(name) ? 'button' : 'div')},
    {disabled: props.disabled, role: props.role, type: props.type}, props.children);
};`).join('\n');
const modules = {
  'react-router-dom': url('export const useNavigate=()=>()=>{};'),
  '@/demo/mode': url('export const isPortfolio = false;'),
  '@/components/Search/Search': url('export default ()=>null;'),
  '@/components/Spinner/Spinner': url('export default ({ label }) => globalThis.__quoteFriendsReact.createElement("span", { role: "status" }, label);'),
  '@/components/ToastModal/ToastModal': url('export default props=>props.errorMessage ? globalThis.__quoteFriendsReact.createElement("div", {role:"status"}, props.errorMessage) : null;'),
  '@/hooks/queries/useFriendQueries': url('export const useFriendsQuery=()=>globalThis.__quoteFriendsState;'),
  '@/hooks/queries/useProfileQueries': url('export const useMyProfileQuery=()=>({data:{id:1},isSuccess:true});'),
  '@/hooks/queries/useQuoteQueries': url(`export const useQuoteTagRequestsQuery=()=>globalThis.__quoteRequestsState;
    export const useCreateQuoteMutation=()=>({mutateAsync:async payload=>{globalThis.__quotePublishedPayload=payload;},isPending:false});
    export const useSaveQuoteTagsMutation=()=>({mutateAsync:payload=>globalThis.__saveQuoteTags?.(payload),isPending:false});`),
  '@/utils/quote/quoteInput': await utility('quoteInput'),
  '@/utils/quote/quoteTags': await utility('quoteTags'),
  './NewQuote.styles': url(styles),
};
for (const path of ['tag-checkbox-checked', 'tag-checkbox-unchecked']) {
  modules[`@/assets/icons/quote-feed/${path}.svg`] = url('export default "icon";');
}
const code = transpile(source).replace(/from "([^"]+)"/g, (_, spec) => `from "${modules[spec] ?? import.meta.resolve(spec)}"`);
const { default: NewQuote } = await import(url(code));
function render(friends, mode = 'create', requests = {}, quote = {}, props = {}) {
  globalThis.__quoteFriendsState = { isSuccess: false, isError: false, isFetching: false, refetch: async () => {}, ...friends };
  globalThis.__quoteRequestsState = { data: [], isSuccess: true, ...requests };
  globalThis.__quoteFriendsButtons = [];
  return renderToStaticMarkup(React.createElement(NewQuote, { mode, quote: { id: 1, content: '정상 명언', tags: [], ...quote }, ...props }));
}
const submit = () => globalThis.__quoteFriendsButtons.find(button => ['게시하기', '수정하기'].includes(button.children));

test('tag editing returns to the parent flow only after a successful save', async () => {
  const events = [];
  const onSaved = () => events.push('returned');
  render({ data: [], isSuccess: true }, 'fix', {}, {}, { onSaved });
  globalThis.__saveQuoteTags = async () => {
    events.push('failed');
    throw new Error('save failed');
  };
  await submit().onClick();
  assert.deepEqual(events, ['failed']);

  globalThis.__saveQuoteTags = async () => events.push('saved');
  await submit().onClick();
  assert.deepEqual(events, ['failed', 'saved', 'returned']);
});

test('tag editing blocks duplicate requests until the current save settles', async () => {
  let finish;
  let calls = 0;
  const states = [];
  globalThis.__saveQuoteTags = () => {
    calls++;
    return new Promise(resolve => { finish = resolve; });
  };
  render({ data: [], isSuccess: true }, 'fix', {}, {}, {
    onSubmittingChange: (pending) => states.push(pending),
  });
  const save = submit().onClick();
  await submit().onClick();
  assert.equal(calls, 1);
  assert.deepEqual(states, [true]);
  finish();
  await save;
  assert.deepEqual(states, [true, false]);
});

test('friend lookup failure announces a toast without exposing a retry button or a false empty state', () => {
  const html = render({ isError: true });
  assert.match(html, /role="status">태그 정보를 불러오지 못했어요/);
  assert.doesNotMatch(html, /태그할 수 있는 친구가 없어요|다시 불러오기|다시 시도/);
  assert.equal(submit().disabled, true);
});

test('loading does not look empty; successful empty refetch allows untagged publication', () => {
  const loading = render({ isFetching: true });
  assert.match(loading, /친구 목록을 불러오는 중/);
  assert.doesNotMatch(loading, /태그할 수 있는 친구가 없어요/);
  assert.equal(submit().disabled, true);
  const recovered = render({ data: [], isSuccess: true });
  assert.match(recovered, /태그할 수 있는 친구가 없어요/);
  assert.doesNotMatch(recovered, /친구 목록을 불러오지 못했어요/);
  assert.equal(submit().disabled, false);
});

test('tag editing also recovers friend errors and still waits for tag requests', () => {
  render({ isError: true }, 'fix');
  assert.equal(submit().disabled, true);
  const friends = { data: [{ id: 2, nickname: '일반 친구' }], isSuccess: true };
  const pending = render(friends, 'fix', { isSuccess: false });
  assert.match(pending, /친구 목록을 불러오는 중/);
  assert.doesNotMatch(pending, /일반 친구|태그할 수 있는 친구가 없어요/);
  assert.equal(submit().disabled, true);

  const failed = render(friends, 'fix', { isSuccess: false, isError: true });
  assert.match(failed, /태그 정보를 불러오지 못했어요/);
  assert.doesNotMatch(failed, /일반 친구|친구 목록을 불러오는 중/);
  assert.equal(submit().disabled, true);
  render({ data: [], isSuccess: true }, 'fix');
  assert.equal(submit().disabled, false);
});

test('tag editing starts with the request list and omits the tabs without requests', () => {
  const friends = {
    data: [
      { id: 2, nickname: '일반 친구' },
      { id: 3, nickname: '요청 친구', introduction: '요청 친구의 소개' },
    ],
    isSuccess: true,
  };
  const html = render(friends, 'fix', { data: [{ requesterId: 3 }] });
  assert.match(html, /role="group">.*>친구<.*>태그 요청</);
  assert.match(html, /요청 친구의 소개/);
  assert.doesNotMatch(html, /일반 친구|태그 요청을 보낸 분이에요/);
  const withoutRequests = render(friends, 'fix');
  assert.match(withoutRequests, /일반 친구/);
  assert.doesNotMatch(withoutRequests, /role="group"/);
});


test('publication forwards selected AI summary and original but direct writing has neither', async () => {
  const ai = { content: '선택한 명언', summary: '선택한 명언', originalContent: '오늘 하루를 돌아보며 충분히 긴 원문을 기록합니다' };
  for (const quote of [ai, { content: '직접 쓴 명언' }]) {
    render({ data: [], isSuccess: true }, 'create', {}, quote);
    await submit().onClick();
    assert.equal(globalThis.__quotePublishedPayload.content, quote.content);
    assert.equal(globalThis.__quotePublishedPayload.summary, quote.summary);
    assert.equal(globalThis.__quotePublishedPayload.originalContent, quote.originalContent);
  }
});
