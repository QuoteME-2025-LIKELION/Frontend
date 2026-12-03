import assert from 'node:assert/strict';
import test from 'node:test';

import endpoint, { handleRecommendation } from '../api/recommend.ts';

test('portfolio AI rejects invalid input, fails closed, and consumes both quotas before generation', async (t) => {
  const keys = ['GEMINI_API_KEY', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'KV_REST_API_URL', 'KV_REST_API_TOKEN', 'KV_REST_API_READ_ONLY_TOKEN'];
  const previous = keys.map((key) => process.env[key]);
  t.after(() => {
    keys.forEach((key, index) => {
      if (previous[index] === undefined) delete process.env[key];
      else process.env[key] = previous[index];
    });
  });

  for (const key of keys) delete process.env[key];
  const request = (ip, body, local = false) => {
    const req = new Request('https://demo.example/api/recommend', {
    method: body === undefined ? 'GET' : 'POST',
    headers: { ...(ip && { 'x-vercel-forwarded-for': ip }), 'content-type': 'application/json' },
    ...(body !== undefined && { body: JSON.stringify(body) }),
    });
    return local ? handleRecommendation(req, process.env, true) : endpoint.fetch(req);
  };
  assert.equal((await (await request('192.0.2.1')).json()).enabled, false);
  assert.equal((await request('192.0.2.1', { content: '오늘 하루의 생각들을 한 문장으로 기록해요.' })).status, 503);

  process.env.GEMINI_API_KEY = 'fixture';
  const redisUrl = 'https://redis.example';
  process.env.UPSTASH_REDIS_REST_URL = redisUrl;
  process.env.UPSTASH_REDIS_REST_TOKEN = 'fixture';
  const counters = new Map();
  const totals = new Map();
  const totalReservations = () => [...totals.values()].reduce((sum, total) => sum + total, 0);
  let generations = 0;
  let redisDown = false;
  let geminiDown = false;
  let testingLocal = false;

  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url === redisUrl) {
      assert.equal(options.headers.Authorization, 'Bearer fixture');
      if (redisDown) return new Response(null, { status: 503 });
      const [command, , keyCount, key, ipHash, ipLimit, dailyLimit, mode] = JSON.parse(options.body);
      assert.equal(command, 'EVAL');
      assert.equal(keyCount, 1);
      const day = /^quoteme:portfolio:ai:\d{4}-\d{2}-\d{2}$/;
      const localDay = /^quoteme:portfolio:ai:local:\d{4}-\d{2}-\d{2}$/;
      assert.match(key, testingLocal ? localDay : day);
      assert.match(ipHash, /^[\da-f]{64}$/);
      assert.deepEqual([ipLimit, dailyLimit], [5, 50]);

      const total = totals.get(key) ?? 0;
      const used = counters.get(`${key}:${ipHash}`) ?? 0;
      const remaining = Math.min(ipLimit - used, dailyLimit - total);
      if (mode === 'read' || !remaining) return Response.json({ result: [used, remaining, 0] });
      counters.set(`${key}:${ipHash}`, used + 1);
      totals.set(key, total + 1);
      return Response.json({ result: [used + 1, remaining - 1, 1] });
    }
    assert.match(url, /^https:\/\/generativelanguage\.googleapis\.com\//);
    generations += 1;
    if (geminiDown) return new Response(null, { status: 502 });
    const text = JSON.stringify(['한 줄도 하루를 기록한다.', '오늘도 작은 발걸음.', '기록은 내일의 기억이다.']);
    return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
  });

  const submit = (ip) => request(ip, { content: '오늘 하루의 생각들을 한 문장으로 기록해요.' });
  assert.equal((await request('192.0.2.1', { content: '가'.repeat(51) })).status, 400);
  assert.equal((await request('192.0.2.1', { content: '너무 짧아요.' })).status, 400);
  assert.equal((await request('192.0.2.1', { content: '1234567890123456' })).status, 400);
  assert.equal(totalReservations(), 0);
  assert.equal((await submit('spoofed')).status, 503);
  redisDown = true;
  assert.equal((await submit('192.0.2.1')).status, 503);
  assert.equal(generations, 0);
  redisDown = false;
  geminiDown = true;
  assert.equal((await submit('192.0.2.1')).status, 502);
  geminiDown = false;
  const sameIp = await Promise.all(Array.from({ length: 6 }, () => submit('192.0.2.1')));
  assert.equal(sameIp.filter(({ status }) => status === 200).length, 4);
  assert.equal(sameIp.filter(({ status }) => status === 429).length, 2);
  const success = await sameIp.find(({ ok }) => ok).json();
  assert.equal(success.summaries.length, 3);

  const visitors = await Promise.all(Array.from({ length: 50 }, (_, index) => submit(`198.51.100.${index + 1}`)));
  assert.equal(visitors.filter(({ status }) => status === 200).length, 45);
  assert.equal(visitors.filter(({ status }) => status === 429).length, 5);
  assert.equal(generations, 50);
  assert.equal((await (await request('203.0.113.1')).json()).remainingCount, 0);
  assert.equal((await request(null)).status, 503);

  process.env.KV_REST_API_URL = redisUrl;
  process.env.KV_REST_API_READ_ONLY_TOKEN = 'read-only-fixture';
  delete process.env.KV_REST_API_TOKEN;
  delete process.env.UPSTASH_REDIS_REST_URL;
  assert.equal((await (await request('203.0.113.1')).json()).enabled, false);
  process.env.KV_REST_API_TOKEN = 'fixture';

  testingLocal = true;
  const localUsage = await (await request(null, undefined, true)).json();
  assert.equal(localUsage.remainingCount, 5);
  assert.equal((await request(null, { content: '오늘 하루의 생각들을 한 문장으로 기록해요.' }, true)).status, 200);
  assert.equal((await (await request(null, undefined, true)).json()).remainingCount, 4);

  testingLocal = false;
  assert.equal((await (await request('203.0.113.1')).json()).remainingCount, 0);
});
