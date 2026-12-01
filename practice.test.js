import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { WORKSHEETS, answerKey, cellIds } from '../src/practice-content.js';

let server, base;
const TPW = 'correct-horse-battery';
const WS = WORKSHEETS.u2p1;
const P = '/api/prac/u2p1';
function device() {
  const jar = {};
  return async function call(method, url, body) {
    const headers = { 'X-Requested-With': 'fetch', cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ') };
    if (body !== undefined) headers['content-type'] = 'application/json';
    const res = await fetch(base + url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    for (const c of res.headers.getSetCookie()) { const [kv] = c.split(';'); const [k, v] = kv.split('='); if (v) jar[k] = v; else delete jar[k]; }
    const data = res.headers.get('content-type')?.includes('json') ? await res.json() : await res.text();
    return { status: res.status, data };
  };
}
before(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prac-'));
  const { createApp } = await import('../src/server.js');
  const app = createApp({ dbFile: path.join(dir, 't.db'), secret: 'z'.repeat(32), teacherPassword: TPW, noSweep: true });
  await new Promise(r => { server = app.listen(0, '127.0.0.1', r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server?.close());

const act = k => WS.activities.find(a => a.key === k);
// A fully correct answer set for an activity.
function correct(a) {
  if (a.type === 'grid') return Object.fromEntries(cellIds(a).map(id => { const [r, c] = id.split('.'); return [id, a.rows.find(x => x.id === r).answers[c][0]]; }));
  return answerKey(a);
}

let stu, teacher, attemptId;

test('page and start', async () => {
  stu = device();
  assert.equal((await stu('GET', '/practica/u2p1')).status, 200);
  assert.equal((await stu('GET', '/practica/nope')).status, 404);
  assert.equal((await stu('GET', `${P}/me`)).status, 401);
  assert.equal((await stu('POST', `${P}/start`, { name: 'Ana', block: 'B' })).status, 400);
  const r = await stu('POST', `${P}/start`, { name: 'Ana Ruiz', block: 'block b' });
  assert.equal(r.status, 200); assert.equal(r.data.resumed, false);
  const me = await stu('GET', `${P}/me`);
  assert.equal(me.data.attempt.block, 'B');
  attemptId = me.data.attempt.id;
  // No answers leak to the student before submitting.
  assert.ok(!JSON.stringify(me.data.content).includes('"answer"'));
  assert.ok(!JSON.stringify(me.data.content).includes('quería'));
});

test('matching: try 1 marks without answers, try 2 keeps right answers and reveals key', async () => {
  const r1 = await stu('POST', `${P}/activity/a1`, { answers: { 1: 'c', 2: 'f', 3: 'a', 4: 'e', 5: 'd', 6: 'b' } });
  assert.equal(r1.data.try1.result.right, 4);
  assert.equal(r1.data.done, false); assert.equal(r1.data.key, null);
  // Try to change a right answer on try 2 — the server keeps the original.
  const r2 = await stu('POST', `${P}/activity/a1`, { answers: { 1: 'b', 2: 'f', 3: 'd', 4: 'e', 5: 'a', 6: 'b' } });
  assert.equal(r2.data.try2.answers['1'], 'c');
  assert.equal(r2.data.try2.result.right, 6);
  assert.equal(r2.data.done, true); assert.equal(r2.data.key['3'], 'd');
  // A third submission changes nothing.
  const r3 = await stu('POST', `${P}/activity/a1`, { answers: {} });
  assert.equal(r3.data.alreadySaved, true); assert.equal(r3.data.try2.result.right, 6);
});

test('grid: accents, pronouns and alternatives', async () => {
  const a = act('a4');
  const ans = correct(a);
  ans['r1.imp'] = 'queria';            // accent missing
  ans['r2.pres'] = 'Yo estoy';         // pronoun allowed
  ans['r12.pret'] = 'me di cuenta';    // alternative
  ans['r15.pret'] = 'ibamos';          // wrong
  const r = await stu('POST', `${P}/activity/a4`, { answers: ans });
  const it = r.data.try1.result.items;
  assert.equal(it['r1.imp'].status, 'accent');
  assert.equal(it['r2.pres'].status, 'right');
  assert.equal(it['r12.pret'].status, 'right');
  assert.equal(it['r15.pret'].status, 'wrong');
  assert.equal(r.data.try1.result.right, 28);
});

test('english meanings: listed ones right, others flagged for review', async () => {
  const a = act('a5'); const ans = correct(a);
  ans['decir.enpres'] = 'I say / I tell'; ans['hacer.enpret'] = 'I created';
  const r = await stu('POST', `${P}/activity/a5`, { answers: ans });
  assert.equal(r.data.try1.result.items['decir.enpres'].status, 'right');
  assert.equal(r.data.try1.result.items['hacer.enpret'].status, 'review');
});

test('sentences: phrase checks with hints', async () => {
  const r = await stu('POST', `${P}/activity/a6`, { answers: { 1: 'Hace dos años mudé a Boston', 2: 'La semana pasada me enfrente a un desafío', 3: 'Hace tres meses asistí a un partido', 4: correct(act('a6'))['4'], 5: correct(act('a6'))['5'], 6: correct(act('a6'))['6'] } });
  const it = r.data.try1.result.items;
  assert.equal(it['1'].status, 'wrong'); assert.ok(it['1'].checks.find(c => c.label === 'I moved').hint);
  assert.equal(it['2'].status, 'accent');
  assert.equal(it['3'].status, 'right');
  const r7 = await stu('POST', `${P}/activity/a7`, { answers: { 1: 'Manteníamos nuestras tradiciones', 2: 'Era triste', 3: 'Intentaba bailar', 4: 'Podía', 5: 'No quería', 6: 'Habían' } });
  assert.equal(r7.data.try1.result.items['2'].status, 'wrong');
  assert.equal(r7.data.try1.result.items['6'].status, 'wrong');
  assert.equal(r7.data.try1.result.right, 4);
});

test('open writing is finished after one submit, with models', async () => {
  const r = await stu('POST', `${P}/activity/a2`, { answers: { 1: 'Quería tener éxito; sin embargo, había un desafío.', 2: '', 3: '', 4: '' } });
  assert.equal(r.data.done, true); assert.ok(r.data.key['1']);
  assert.equal(r.data.try1.result.items['1'].status, 'right');
});

test('all right on try 1 finishes the activity; finishing everything completes the attempt', async () => {
  const r = await stu('POST', `${P}/activity/a3`, { answers: correct(act('a3')) });
  assert.equal(r.data.done, true); assert.equal(r.data.try2, null);
  for (const k of ['a4', 'a5', 'a6', 'a7']) await stu('POST', `${P}/activity/${k}`, { answers: correct(act(k)) });
  const me = await stu('GET', `${P}/me`);
  assert.ok(me.data.attempt.completedAt);
  assert.ok(Object.values(me.data.activities).every(x => x.done));
});

test('same name and block resumes on another device', async () => {
  const other = device();
  const r = await other('POST', `${P}/start`, { name: 'ana  ruiz', block: 'B' });
  assert.equal(r.data.resumed, true);
  assert.equal((await other('GET', `${P}/me`)).data.attempt.id, attemptId);
});

test('teacher views, export, close', async () => {
  teacher = device();
  assert.equal((await teacher('GET', '/api/teacher/prac/u2p1/rows')).status, 401);
  await teacher('POST', '/api/teacher/login', { password: TPW });
  const ws = await teacher('GET', '/api/teacher/prac/worksheets');
  assert.equal(ws.data.worksheets[0].students, 1);
  const rows = (await teacher('GET', '/api/teacher/prac/u2p1/rows')).data;
  assert.equal(rows.length, 1); assert.equal(rows[0].status, 'complete');
  assert.deepEqual([rows[0].activities.a1.first.right, rows[0].activities.a1.final.right], [4, 6]);
  const d = (await teacher('GET', `/api/teacher/prac/u2p1/detail/${attemptId}`)).data;
  assert.equal(d.tries.a1[1].answers['3'], 'a');
  const csv = (await teacher('GET', '/api/teacher/prac/u2p1/export.csv')).data;
  assert.match(csv, /Ana Ruiz/); assert.match(csv, /4\/6/);
  const html = (await teacher('GET', '/api/teacher/prac/u2p1/download')).data;
  assert.match(html, /Ana Ruiz/);
  await teacher('POST', '/api/teacher/prac/u2p1/open', { open: false });
  assert.equal((await device()('POST', `${P}/start`, { name: 'Bo Diaz', block: 'C' })).status, 403);
});

test('4CP worksheet has its own link, attempts and teacher view', async () => {
  const cp = device();
  assert.equal((await cp('GET', '/practica/u2p1cp')).status, 200);
  await teacher('POST', '/api/teacher/prac/u2p1cp/open', { open: true });
  const r = await cp('POST', '/api/prac/u2p1cp/start', { name: 'Ana Ruiz', block: 'B' });
  assert.equal(r.data.resumed, false); // separate from the 4H attempt with the same name
  const me = await cp('GET', '/api/prac/u2p1cp/me');
  assert.equal(me.data.attempt.course, 'Spanish 4CP');
  const WS2 = WORKSHEETS.u2p1cp;
  const a1 = await cp('POST', '/api/prac/u2p1cp/activity/a1', { answers: answerKey(WS2.activities[0]) });
  assert.equal(a1.data.done, true);
  const a6 = await cp('POST', '/api/prac/u2p1cp/activity/a6', { answers: { 6: 'Finalmente salí a las tres porque tenía práctica.' } });
  assert.equal(a6.data.try1.result.items['6'].status, 'right');
  const ws = (await teacher('GET', '/api/teacher/prac/worksheets')).data.worksheets;
  assert.deepEqual(ws.map(w => w.course), ['Spanish 4H', 'Spanish 4CP']);
  assert.equal((await teacher('GET', '/api/teacher/prac/u2p1cp/rows')).data.length, 1);
});
