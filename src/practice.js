// Practice worksheets (/practica/<id>). Separate from the writing practice and from /antes: own tables, own
// student session, no AI. Every submission is saved before feedback is returned and can never be changed.
// Checked activities get two tries: try 1 shows which answers need another look (no answers shown);
// try 2 keeps the answers that were already right and then shows the answer key.
import express from 'express';
import crypto from 'node:crypto';
import { WORKSHEETS, DEFAULT_WORKSHEET, grade, answerKey, cellIds, publicContent } from './practice-content.js';

const MAX = 2000;

export function mountPractice(app, deps) {
  const { db, requireTeacher, limit, parseCookies, setCookie, clearCookie, hmac, cleanName, nameKey } = deps;
  db.exec(`
CREATE TABLE IF NOT EXISTS prac_attempts (
  id TEXT PRIMARY KEY,
  worksheet_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  name_key TEXT NOT NULL,
  course TEXT NOT NULL,
  block TEXT NOT NULL,
  started_at TEXT NOT NULL,
  last_activity_at TEXT NOT NULL,
  completed_at TEXT
);
CREATE INDEX IF NOT EXISTS prac_attempts_who ON prac_attempts(worksheet_id, name_key, block);
CREATE TABLE IF NOT EXISTS prac_entries (
  id TEXT PRIMARY KEY,
  attempt_id TEXT NOT NULL REFERENCES prac_attempts(id) ON DELETE CASCADE,
  activity TEXT NOT NULL,
  try_no INTEGER NOT NULL CHECK (try_no IN (1, 2)),
  data_json TEXT NOT NULL,
  result_json TEXT NOT NULL,
  saved_at TEXT NOT NULL,
  UNIQUE (attempt_id, activity, try_no)
);
CREATE TRIGGER IF NOT EXISTS prac_entries_immutable BEFORE UPDATE ON prac_entries
BEGIN SELECT RAISE(ABORT, 'saved responses are immutable'); END;
CREATE TABLE IF NOT EXISTS prac_sessions (
  token_hash TEXT PRIMARY KEY,
  attempt_id TEXT NOT NULL REFERENCES prac_attempts(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);`);

  const now = () => new Date().toISOString();
  const uid = () => crypto.randomUUID();
  const one = (sql, ...a) => db.prepare(sql).get(...a);
  const all = (sql, ...a) => db.prepare(sql).all(...a);
  const run = (sql, ...a) => db.prepare(sql).run(...a);
  const parse = s => (s ? JSON.parse(s) : null);
  const cleanBlock = s => String(s || '').replace(/\b(block|bloque)\b/ig, '').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 20);
  const isOpen = wid => (one('SELECT value FROM settings WHERE key=?', 'prac_open:' + wid)?.value ?? '1') === '1';
  const cookieName = wid => 'aw_p_' + wid;
  const wsOf = req => WORKSHEETS[req.params.wid] || null;
  const actOf = (ws, key) => ws.activities.find(a => a.key === key) || null;

  // An activity is finished after one try for open writing, after try 1 if everything was right, otherwise after try 2.
  const finishedAct = (act, tries) => !!tries[2] || (!!tries[1] && (act.type === 'open' || tries[1].result.right === tries[1].result.total));
  function triesOf(attemptId) {
    const out = {};
    for (const e of all('SELECT * FROM prac_entries WHERE attempt_id=? ORDER BY saved_at', attemptId))
      (out[e.activity] ||= {})[e.try_no] = { answers: parse(e.data_json).answers, result: parse(e.result_json), savedAt: e.saved_at };
    return out;
  }

  // ---------- student session ----------
  function getAttempt(req, ws) {
    const token = parseCookies(req)[cookieName(ws.id)]; if (!token) return null;
    const s = one('SELECT * FROM prac_sessions WHERE token_hash=?', hmac('p:' + token));
    if (!s || s.expires_at < now()) return null;
    const a = one('SELECT * FROM prac_attempts WHERE id=?', s.attempt_id);
    return a && a.worksheet_id === ws.id ? a : null;
  }
  const requireWs = (req, res, next) => { req.ws = wsOf(req); if (!req.ws) return res.status(404).json({ error: 'Not found' }); next(); };
  const requireAttempt = (req, res, next) => {
    const a = getAttempt(req, req.ws);
    if (!a) return res.status(401).json({ error: 'Please start again with your name.' });
    req.attempt = a; next();
  };

  function studentView(ws, a) {
    const tries = triesOf(a.id);
    const activities = {};
    for (const act of ws.activities) {
      const t = tries[act.key] || {};
      const done = finishedAct(act, t);
      activities[act.key] = { try1: t[1] || null, try2: t[2] || null, done, key: done ? answerKey(act) : null };
    }
    return { attempt: { id: a.id, name: a.display_name, course: a.course, block: a.block, startedAt: a.started_at, completedAt: a.completed_at }, activities };
  }

  // ---------- student routes ----------
  const r = express.Router({ mergeParams: true });
  r.use(requireWs);
  r.get('/info', (req, res) => res.json({ open: isOpen(req.ws.id), title: req.ws.title, subtitle: req.ws.subtitle, course: req.ws.course, unit: req.ws.unit }));

  r.post('/start', (req, res) => {
    const ws = req.ws;
    if (limit('pstart:' + req.ip, 80, 15 * 60e3)) return res.status(429).json({ error: 'Too many attempts. Wait a few minutes.' });
    if (!isOpen(ws.id)) return res.status(403).json({ error: 'This activity is closed right now. Ask your teacher.' });
    const name = cleanName(req.body.name), block = cleanBlock(req.body.block);
    if (name.length < 2 || !name.includes(' ')) return res.status(400).json({ error: 'Please enter your first and last name.' });
    if (!block) return res.status(400).json({ error: 'Enter your class block.' });
    // Same name + block on this worksheet picks up where the student left off (e.g. on another device).
    let a = one('SELECT * FROM prac_attempts WHERE worksheet_id=? AND name_key=? AND block=? ORDER BY started_at LIMIT 1', ws.id, nameKey(name), block);
    const resumed = !!a;
    if (!a) {
      const id = uid(), t = now();
      run('INSERT INTO prac_attempts (id, worksheet_id, display_name, name_key, course, block, started_at, last_activity_at) VALUES (?,?,?,?,?,?,?,?)',
        id, ws.id, name, nameKey(name), ws.course, block, t, t);
      a = { id };
    }
    const token = crypto.randomBytes(32).toString('base64url');
    run('INSERT INTO prac_sessions (token_hash, attempt_id, expires_at) VALUES (?,?,?)', hmac('p:' + token), a.id, new Date(Date.now() + 14 * 24 * 3600e3).toISOString());
    setCookie(res, cookieName(ws.id), token, 14 * 24);
    res.json({ ok: true, resumed });
  });

  r.post('/logout', (req, res) => {
    const name = cookieName(req.ws.id), token = parseCookies(req)[name];
    if (token) run('DELETE FROM prac_sessions WHERE token_hash=?', hmac('p:' + token));
    clearCookie(res, name); res.json({ ok: true });
  });

  r.get('/me', requireAttempt, (req, res) => res.json({ ...studentView(req.ws, req.attempt), content: publicContent(req.ws) }));

  r.post('/activity/:key', requireAttempt, (req, res) => {
    const ws = req.ws, a = req.attempt, act = actOf(ws, req.params.key);
    if (!act) return res.status(404).json({ error: 'Not found' });
    if (!isOpen(ws.id)) return res.status(403).json({ error: 'This activity is closed right now. Ask your teacher.' });
    const t = (triesOf(a.id)[act.key]) || {};
    if (finishedAct(act, t)) return res.json({ ok: true, alreadySaved: true, ...studentView(ws, a).activities[act.key] });
    const tryNo = t[1] ? 2 : 1;
    const raw = req.body?.answers && typeof req.body.answers === 'object' ? req.body.answers : {};
    const answers = {};
    for (const id of cellIds(act)) answers[id] = String(raw[id] ?? '').slice(0, MAX);
    // Answers that were right on try 1 stay exactly as they were.
    if (tryNo === 2) for (const [id, it] of Object.entries(t[1].result.items)) if (it.status === 'right') answers[id] = t[1].answers[id];
    const result = grade(act, answers);
    const ts = now();
    try {
      run('INSERT INTO prac_entries (id, attempt_id, activity, try_no, data_json, result_json, saved_at) VALUES (?,?,?,?,?,?,?)',
        uid(), a.id, act.key, tryNo, JSON.stringify({ answers }), JSON.stringify(result), ts);
    } catch {
      return res.json({ ok: true, alreadySaved: true, ...studentView(ws, a).activities[act.key] }); // simultaneous double-submit
    }
    const view = studentView(ws, a);
    const allDone = ws.activities.every(x => view.activities[x.key].done);
    run('UPDATE prac_attempts SET last_activity_at=?, completed_at=COALESCE(completed_at, ?) WHERE id=?', ts, allDone ? ts : null, a.id);
    res.json({ ok: true, savedAt: ts, ...view.activities[act.key], completed: allDone });
  });

  app.use('/api/prac/:wid', r);

  // ---------- teacher ----------
  const t = express.Router({ mergeParams: true });
  t.use(requireTeacher);

  const score = res => (res ? { right: res.right, total: res.total, review: res.review, blank: res.blank } : null);
  function summarize(ws, a, tries) {
    const acts = {};
    let done = 0;
    for (const act of ws.activities) {
      const x = tries[act.key] || {};
      const fin = finishedAct(act, x);
      if (fin) done++;
      acts[act.key] = act.type === 'open'
        ? { done: fin, open: true, checklistOk: x[1] ? Object.values(x[1].result.items).filter(i => i.status === 'right').length : null, total: act.items.length }
        : { done: fin, second: !!x[2], first: score(x[1]?.result), final: score((x[2] || (fin ? x[1] : null))?.result) };
    }
    return { id: a.id, name: a.display_name, course: a.course, block: a.block, startedAt: a.started_at, lastActivityAt: a.last_activity_at, completedAt: a.completed_at,
      status: a.completed_at ? 'complete' : done ? 'in_progress' : 'started', done, total: ws.activities.length, activities: acts };
  }
  function rows(ws, q) {
    const atts = all('SELECT * FROM prac_attempts WHERE worksheet_id=? ORDER BY block, display_name', ws.id);
    return atts.map(a => summarize(ws, a, triesOf(a.id))).filter(s =>
      (!q.block || s.block === q.block) &&
      (!q.status || (q.status === 'complete' ? s.status === 'complete' : s.status !== 'complete')) &&
      (!q.student || nameKey(s.name).includes(nameKey(q.student))));
  }
  // Full teacher content: questions plus the key.
  const teacherContent = ws => ({ ...publicContent(ws), keys: Object.fromEntries(ws.activities.map(a => [a.key, answerKey(a)])) });
  function detail(ws, id) {
    const a = one('SELECT * FROM prac_attempts WHERE id=? AND worksheet_id=?', id, ws.id); if (!a) return null;
    const tries = triesOf(a.id);
    return { summary: summarize(ws, a, tries), tries, content: teacherContent(ws) };
  }

  t.get('/worksheets', (req, res) => res.json({ default: DEFAULT_WORKSHEET,
    worksheets: Object.values(WORKSHEETS).map(w => ({ id: w.id, title: w.title, subtitle: w.subtitle, course: w.course, unit: w.unit, open: isOpen(w.id),
      students: one('SELECT COUNT(*) n FROM prac_attempts WHERE worksheet_id=?', w.id).n })) }));

  const tw = express.Router({ mergeParams: true });
  tw.use(requireWs);
  tw.get('/status', (req, res) => res.json({ open: isOpen(req.ws.id), title: req.ws.title, subtitle: req.ws.subtitle, course: req.ws.course,
    activities: req.ws.activities.map(a => ({ key: a.key, type: a.type, title: a.title })),
    blocks: all('SELECT DISTINCT block FROM prac_attempts WHERE worksheet_id=? ORDER BY block', req.ws.id).map(x => x.block) }));
  tw.post('/open', (req, res) => {
    run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', 'prac_open:' + req.ws.id, req.body.open ? '1' : '0');
    res.json({ open: isOpen(req.ws.id) });
  });
  tw.get('/rows', (req, res) => res.json(rows(req.ws, req.query)));
  tw.get('/detail/:id', (req, res) => { const d = detail(req.ws, req.params.id); d ? res.json(d) : res.status(404).json({ error: 'Not found' }); });
  tw.delete('/attempts/:id', (req, res) => {
    if (req.body?.confirm !== 'DELETE') return res.status(400).json({ error: 'Confirmation required.' });
    run('DELETE FROM prac_attempts WHERE id=? AND worksheet_id=?', req.params.id, req.ws.id); res.json({ ok: true });
  });

  const csvCell = v => { let s = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const frac = o => (o ? `${o.right}/${o.total}` : '');
  const finalAnswers = x => (x?.[2] || x?.[1])?.answers || {};
  tw.get('/export.csv', (req, res) => {
    const ws = req.ws;
    const checked = ws.activities.filter(a => a.type !== 'open');
    const writing = ws.activities.filter(a => a.type === 'open' || a.type === 'sentence');
    const head = ['Student', 'Block', 'Status', 'Activities done', 'Started', 'Completed',
      ...checked.flatMap(a => [`Act ${a.key.slice(1)} try 1`, `Act ${a.key.slice(1)} final`]),
      'Total try 1', 'Total final',
      ...writing.flatMap(a => a.items.map(i => `Act ${a.key.slice(1)}.${i.id}: ${i.prompt}`))];
    const lines = [head.map(csvCell).join(',')];
    for (const s of rows(ws, req.query)) {
      const tries = triesOf(s.id);
      const sum = k => checked.reduce((m, a) => { const o = s.activities[a.key][k]; if (o) { m.r += o.right; m.t += o.total; } return m; }, { r: 0, t: 0 });
      const t1 = sum('first'), tf = sum('final');
      lines.push([s.name, s.block, s.status, `${s.done}/${s.total}`, s.startedAt, s.completedAt,
        ...checked.flatMap(a => [frac(s.activities[a.key].first), frac(s.activities[a.key].final)]),
        t1.t ? `${t1.r}/${t1.t}` : '', tf.t ? `${tf.r}/${tf.t}` : '',
        ...writing.flatMap(a => a.items.map(i => finalAnswers(tries[a.key])[i.id] || ''))].map(csvCell).join(','));
    }
    res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${ws.id}-${new Date().toISOString().slice(0, 10)}.csv"` });
    res.send('﻿' + lines.join('\r\n'));
  });

  // Printable HTML of every answer, try by try, with the key.
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mark = st => ({ right: '✓', accent: '✗ accent', wrong: '✗', blank: '— blank', review: '? check meaning' }[st] || '');
  function detailHtml(ws, d) {
    const s = d.summary, keys = d.content.keys;
    const actHtml = act => {
      const x = d.tries[act.key] || {}, sum = s.activities[act.key], key = keys[act.key];
      const head = `<h2>Actividad #${act.key.slice(1)} · ${esc(act.title)}${sum.open ? '' : sum.first ? ` — try 1: ${frac(sum.first)}${x[2] ? ` · try 2: ${frac(sum.final)}` : ''}` : ''}</h2>`;
      if (!x[1]) return head + '<p class="m">Not done.</p>';
      const ans = (n, id) => x[n] ? `${esc(x[n].answers[id] || '—')} <span class="m">${mark(x[n].result.items[id].status)}</span>` : '';
      if (act.type === 'grid') {
        const cols = act.columns;
        return head + `<table><tr>${cols.map(c => `<th>${esc(c.label)}</th>`).join('')}</tr>${act.rows.map(r => `<tr>${cols.map(c => {
          if (c.id in r.given) return `<td><b>${esc(r.given[c.id])}</b></td>`;
          const id = `${r.id}.${c.id}`, st1 = x[1].result.items[id].status;
          return `<td>${ans(1, id)}${x[2] && st1 !== 'right' ? `<br>→ ${ans(2, id)}` : ''}${(x[2] ? x[2].result.items[id].status : st1) !== 'right' ? `<br><span class="k">${esc(key[id])}</span>` : ''}</td>`;
        }).join('')}</tr>`).join('')}</table>`;
      }
      const opt = id => act.options ? `${id}` : '';
      return head + `<ol>${act.items.map(i => {
        const st1 = x[1].result.items[i.id].status;
        const showKey = act.type === 'open' || (x[2] ? x[2].result.items[i.id].status : st1) !== 'right';
        return `<li><i>${esc(i.prompt)}</i><br>${act.type === 'open' ? esc(x[1].answers[i.id] || '—') : ans(1, i.id)}${x[2] && st1 !== 'right' ? `<br>→ ${ans(2, i.id)}` : ''}${showKey ? `<br><span class="k">${act.type === 'open' || act.type === 'sentence' ? 'Model: ' : 'Key: '}${esc(opt(key[i.id]) || key[i.id])}</span>` : ''}</li>`;
      }).join('')}</ol>`;
    };
    return `<section><h1>${esc(s.name)}</h1><p class="m">${esc(s.course)} · Block ${esc(s.block)} · ${s.status === 'complete' ? 'Complete' : `${s.done} of ${s.total} activities`} · started ${esc(s.startedAt)}</p>${ws.activities.map(actHtml).join('')}</section>`;
  }
  const page = (title, body) => `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>
    body{font-family:Georgia,serif;max-width:860px;margin:2rem auto;padding:0 1rem;color:#2b2a24}h1{font-size:1.4rem}h2{font-size:1.1rem;margin-top:1.4rem;border-top:1px solid #ddd;padding-top:.8rem}
    .m{color:#777;font-size:.85rem}.k{color:#1f6f68;font-size:.85rem}section{page-break-after:always}li{margin-bottom:.45rem}table{border-collapse:collapse;width:100%;font-size:.9rem}td,th{border:1px solid #ddd;padding:.3rem .45rem;vertical-align:top;text-align:left}</style></head><body>${body}</body></html>`;
  tw.get('/download', (req, res) => {
    const ws = req.ws;
    const ids = req.query.id ? [req.query.id] : rows(ws, req.query).map(x => x.id);
    const body = ids.map(id => detail(ws, id)).filter(Boolean).map(d => detailHtml(ws, d)).join('');
    res.set({ 'Content-Type': 'text/html; charset=utf-8', 'Content-Disposition': `attachment; filename="${ws.id}-${new Date().toISOString().slice(0, 10)}.html"` });
    res.send(page(ws.title, body || '<p>No work matches these filters.</p>'));
  });
  t.use('/:wid', tw);
  app.use('/api/teacher/prac', t);
}

export { DEFAULT_WORKSHEET, WORKSHEETS };
