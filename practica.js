/* global h, api */
// Practice worksheets — student page (/practica/<id>).
// Every submission is saved on the server before feedback is shown. Checked activities get two tries:
// try 1 marks what needs another look, try 2 shows the answer key.
const WID = location.pathname.split('/').filter(Boolean)[1];
const API = `/api/prac/${encodeURIComponent(WID)}`;
const app = document.getElementById('app');
const stepsNav = document.getElementById('steps');
let me = null, info = null, lastInput = null;

window.addEventListener('hashchange', () => render());
document.getElementById('switchBtn').onclick = async () => {
  if (!(await confirmDialog('Not you?', 'This signs you out on this device. Your saved work stays saved.', 'Sign out'))) return;
  await api('POST', `${API}/logout`).catch(() => {}); me = null; location.hash = ''; boot();
};
document.addEventListener('focusin', e => { if (e.target.matches('input[type=text], textarea') && !e.target.readOnly) lastInput = e.target; });
boot();

async function boot() {
  info = await api('GET', `${API}/info`).catch(() => null);
  if (info) { document.title = `${info.title} · ${info.course}`; document.getElementById('brandTitle').textContent = info.title; }
  await loadMe();
  render();
}
async function loadMe() {
  try { me = await api('GET', `${API}/me`); } catch { me = null; }
  document.getElementById('who').textContent = me ? `${me.attempt.name} · Block ${me.attempt.block}` : '';
  document.getElementById('switchBtn').classList.toggle('hidden', !me);
  stepsNav.classList.toggle('hidden', !me);
}

// ---------- helpers ----------
const acts = () => me.content.activities;
const st = key => me.activities[key];
const num = key => key.replace(/\D/g, '');
function store(k, v) { try { localStorage.setItem(`prac:${me.attempt.id}:${k}`, JSON.stringify(v)); } catch {} }
function recall(k) { try { return JSON.parse(localStorage.getItem(`prac:${me.attempt.id}:${k}`)); } catch { return null; } }
function forget(k) { try { localStorage.removeItem(`prac:${me.attempt.id}:${k}`); } catch {} }
const kids = (...xs) => xs.flat(Infinity).filter(x => x != null && x !== false);
const errBox = () => h('div', { class: 'error', role: 'alert' });
const MK = { right: '✓ Correcto', accent: 'Revisa los acentos', wrong: 'Inténtalo otra vez', blank: 'En blanco', review: 'Compara el significado' };
const MK_FINAL = { right: '✓ Correcto', accent: '✗ Acentos', wrong: '✗ Incorrecto', blank: '✗ En blanco', review: 'Compara con la clave' };

function accentBar() {
  let upper = false;
  const chars = ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'];
  const btns = chars.map(c => h('button', { type: 'button', class: 'accent', 'data-c': c, onmousedown: e => e.preventDefault(), onclick: () => insert(c) }, c));
  const shift = h('button', { type: 'button', class: 'accent shift', 'aria-pressed': 'false', title: 'Capital letters', onmousedown: e => e.preventDefault(), onclick: () => {
    upper = !upper; shift.setAttribute('aria-pressed', String(upper)); btns.forEach(b => { b.textContent = upper ? b.dataset.c.toUpperCase() : b.dataset.c; });
  } }, '⇧');
  function insert(c) {
    const ta = lastInput; if (!ta || !document.contains(ta)) return;
    const ch = upper ? c.toUpperCase() : c, s = ta.selectionStart, e = ta.selectionEnd;
    ta.value = ta.value.slice(0, s) + ch + ta.value.slice(e); ta.selectionStart = ta.selectionEnd = s + ch.length; ta.focus(); ta.dispatchEvent(new Event('input', { bubbles: true }));
  }
  return h('div', { class: 'accent-dock' }, h('div', { class: 'editor-tools', 'aria-label': 'Accent marks — click a box, then a letter' }, btns, shift));
}

function confirmDialog(title, body, yes = 'Submit') {
  const d = document.getElementById('confirm');
  document.getElementById('confirmTitle').textContent = title; document.getElementById('confirmBody').textContent = body;
  document.getElementById('confirmYes').textContent = yes;
  return new Promise(res => {
    d.showModal();
    document.getElementById('confirmYes').onclick = () => { d.close(); res(true); };
    document.getElementById('confirmNo').onclick = () => { d.close(); res(false); };
    d.oncancel = () => res(false);
  });
}

// ---------- routing ----------
function render() {
  if (!me) return welcome();
  const m = location.hash.match(/^#\/a\/(\w+)$/);
  let i = m ? acts().findIndex(a => a.key === m[1]) : -1;
  if (location.hash === '#/resumen') { renderSteps(-1); return summaryView(); }
  if (i < 0) { i = acts().findIndex(a => !st(a.key).done); if (i < 0) { renderSteps(-1); return summaryView(); } }
  renderSteps(i);
  window.scrollTo(0, 0);
  activityView(acts()[i], i);
}
function renderSteps(cur) {
  stepsNav.replaceChildren(...acts().map((a, i) => h('button', { type: 'button', class: st(a.key).done ? 'done' : '', 'aria-current': i === cur ? 'step' : null,
    onclick: () => { location.hash = `#/a/${a.key}`; } }, h('span', { class: 'n' }, st(a.key).done ? '✓' : num(a.key)), h('span', { class: 'lbl' }, a.title))),
  h('button', { type: 'button', 'aria-current': cur === -1 ? 'step' : null, class: acts().every(a => st(a.key).done) ? 'done' : '', onclick: () => { location.hash = '#/resumen'; } },
    h('span', { class: 'n' }, '★'), h('span', { class: 'lbl' }, 'Resumen')));
}

// ---------- welcome ----------
function welcome() {
  stepsNav.classList.add('hidden');
  if (!info) { app.replaceChildren(h('div', { class: 'card narrow' }, h('h1', {}, 'Not found'), h('p', {}, 'Check the link with your teacher.'))); return; }
  const name = h('input', { type: 'text', id: 'name', autocomplete: 'name', placeholder: 'Nombre y apellido' });
  const block = h('input', { type: 'text', id: 'block', placeholder: 'e.g. B', maxlength: 20 });
  const err = errBox();
  const go = h('button', { class: 'btn primary', type: 'submit' }, 'Empezar');
  const form = h('form', { class: 'card narrow welcome', onsubmit: async e => {
    e.preventDefault(); err.textContent = ''; go.disabled = true;
    try { const r = await api('POST', `${API}/start`, { name: name.value, block: block.value }); await loadMe(); location.hash = ''; render(); if (r.resumed) flash('Welcome back! Your saved work is here.'); }
    catch (x) { err.textContent = x.message; go.disabled = false; }
  } },
  h('p', { class: 'lang-note' }, `${info.course} · ${info.unit}`),
  h('h1', {}, info.title), h('p', { class: 'lead-sub' }, info.subtitle), h('div', { class: 'wave' }),
  info.open ? [
    h('p', {}, 'Type your name and class block. Your answers are saved as you submit each activity, and your teacher can see them.'),
    h('p', { class: 'small muted' }, 'You get two tries on each activity: the first shows what to fix, the second shows the answers. Coming back later or on another device? Use the same name and block.'),
    h('label', { for: 'name' }, 'First and last name'), name,
    h('label', { for: 'block' }, 'Block'), block, err,
    h('div', { class: 'row', style: 'margin-top:1rem' }, go)
  ] : h('p', { class: 'notice warn' }, 'This activity is closed right now. Ask your teacher.'));
  app.replaceChildren(form); name.focus();
}
function flash(msg) { const n = h('p', { class: 'notice' }, msg); app.prepend(n); setTimeout(() => n.remove(), 5000); }

// ---------- activity ----------
function activityView(act, i) {
  const s = st(act.key);
  const phase = s.done ? 'done' : s.try1 ? 'try2' : 'try1';
  const last = s.try2 || s.try1;
  const draft = !s.done ? recall(`${act.key}:${phase}`) : null;
  const value = id => (draft && id in draft ? draft[id] : last?.answers[id] ?? '');
  const status = id => (phase === 'done' ? last?.result.items[id] : s.try1?.result.items[id]) || null;
  // In try 2 the answers that were right are locked. When done, everything is locked.
  const locked = id => phase === 'done' || (phase === 'try2' && status(id)?.status === 'right');
  const key = id => (phase === 'done' ? s.key?.[id] : null);
  const inputs = {};
  const save = () => store(`${act.key}:${phase}`, Object.fromEntries(Object.entries(inputs).map(([id, el]) => [id, el.value])));

  const head = h('div', { class: 'part-head' },
    h('div', { class: 'eyebrow' }, `Actividad #${num(act.key)}`), h('h1', {}, act.title), h('p', { class: 'directions' }, act.directions),
    act.pages ? h('p', { class: 'pages-ref' }, '📖 Libro de recursos: ', h('b', {}, act.pages)) : null);
  const bar = statusBar(act, s, phase);
  const body = h('div', {});
  const textual = ['grid', 'sentence', 'open'].includes(act.type);

  const mark = (id, el) => {
    const x = status(id); if (!x || phase === 'try1') return null;
    if (el) el.classList.add('st-' + x.status);
    const label = (phase === 'done' ? MK_FINAL : MK)[x.status];
    return h('span', { class: `mk ${x.status}` }, label);
  };
  const keyLine = (id, prefix = 'Respuesta: ') => { const k = key(id); return k && status(id)?.status !== 'right' ? h('span', { class: 'keyline' }, prefix, h('b', {}, k)) : null; };

  if (act.type === 'match') {
    body.append(...kids(h('h2', {}, 'Frases'), h('div', { class: 'frases' }, act.options.map(o => h('div', { class: 'frase' }, h('span', { class: 'let' }, o.id + '.'), h('span', {}, o.text)))),
      h('h2', {}, 'Titulares'),
      act.items.map(it => {
        const sel = h('select', { id: `m${it.id}`, disabled: locked(it.id), onchange: save }, h('option', { value: '' }, '—'), act.options.map(o => h('option', { value: o.id, selected: value(it.id) === o.id }, o.id)));
        inputs[it.id] = sel;
        return h('div', { class: 'q' }, h('div', { class: 'match-row' }, h('label', { for: `m${it.id}`, class: 'headline', style: 'margin:0;font-weight:400' }, h('span', { class: 'qnum' }, it.id + '.'), it.prompt), sel),
          mark(it.id, sel), keyLine(it.id, 'Frase: '));
      })));
  }
  if (act.type === 'select') {
    body.append(...act.items.map(it => {
      const group = 'g' + it.id;
      const radios = act.options.map(o => { const r = h('input', { type: 'radio', name: group, value: o.id, checked: value(it.id) === o.id, disabled: locked(it.id), onchange: () => { holder.value = o.id; save(); } }); return h('label', { class: 'chip' }, r, o.text); });
      const holder = { value: value(it.id) };
      inputs[it.id] = holder;
      const fs = h('fieldset', { class: 'q' }, h('legend', {}, h('span', { class: 'qnum' }, it.id + '.'), it.prompt), h('div', { class: 'conf-choices' }, radios), mark(it.id), keyLine(it.id));
      return fs;
    }));
  }
  if (act.type === 'grid') {
    const table = h('table', { class: 'ws' }, h('thead', {}, h('tr', {}, act.columns.map(c => h('th', { scope: 'col' }, c.label, c.sub ? h('small', {}, `(${c.sub})`) : null)))),
      h('tbody', {}, act.rows.map(r => h('tr', {}, act.columns.map(c => {
        if (c.id in r.given) return h('td', { class: 'given', lang: 'es' }, r.given[c.id]);
        const id = `${r.id}.${c.id}`;
        const inp = h('input', { type: 'text', value: value(id), readonly: locked(id), class: c.english ? 'en' : '', lang: c.english ? 'en' : 'es', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
          'aria-label': `${Object.values(r.given)[0]} — ${c.label}`, oninput: save });
        inputs[id] = inp;
        return h('td', {}, inp, mark(id, inp), keyLine(id, ''));
      })))));
    body.append(h('div', { class: 'grid-wrap' }, table));
    if (act.columns.some(c => c.english)) body.append(h('p', { class: 'small muted', style: 'margin-top:.5rem' }, 'English meanings: if yours isn’t on our list it’s marked “compara el significado” — check it against the key.'));
  }
  if (act.type === 'sentence' || act.type === 'open') {
    if (act.box) body.append(h('div', { class: 'ref-box' }, h('b', {}, 'Para ayudarte'), h('ul', {}, act.box.map(b => h('li', {}, b)))));
    body.append(...act.items.map(it => {
      const field = act.type === 'open'
        ? h('textarea', { id: `t${it.id}`, readonly: locked(it.id), lang: 'es', spellcheck: 'false', oninput: save })
        : h('input', { type: 'text', id: `t${it.id}`, value: value(it.id), readonly: locked(it.id), lang: 'es', autocomplete: 'off', spellcheck: 'false', oninput: save });
      if (act.type === 'open') field.value = value(it.id);
      inputs[it.id] = field;
      const x = status(it.id);
      const checks = (act.type === 'open' && phase !== 'try1' ? x?.checks : act.type === 'sentence' && phase !== 'try1' ? x?.checks : null);
      return h('div', { class: 'q' },
        h('label', { for: `t${it.id}`, class: 'qtext', style: 'margin-top:0' }, h('span', { class: 'qnum' }, it.id + '.'), it.prompt),
        act.type === 'open' && phase === 'try1' ? h('div', { class: 'checks' }, it.checklist.map(c => h('span', {}, c))) : null,
        field,
        checks ? h('div', { class: 'checks' }, checks.map(c => h('span', { class: c.status }, c.status === 'ok' ? '✓ ' : c.status === 'accent' ? '~ ' : '✗ ', c.label, c.status === 'accent' ? ' (acento)' : ''))) : null,
        checks && phase === 'try2' ? checks.filter(c => c.status === 'missing' && c.hint).map(c => h('div', { class: 'hint-line' }, 'Pista: ' + c.hint)) : null,
        act.type === 'sentence' ? mark(it.id, field) : null,
        phase === 'done' && s.key ? h('span', { class: 'keyline' }, act.type === 'open' ? 'Ejemplo: ' : 'Modelo: ', h('b', { lang: 'es' }, s.key[it.id])) : null);
    }));
  }

  const err = errBox();
  const submit = h('button', { class: 'btn primary', type: 'button' }, phase === 'try1' ? (act.type === 'open' ? 'Submit' : 'Check my answers') : 'Submit try 2 and see the answers');
  submit.onclick = async () => {
    err.textContent = '';
    const answers = Object.fromEntries(Object.entries(inputs).map(([id, el]) => [id, el.value || '']));
    const blanks = Object.values(answers).filter(v => !String(v).trim()).length;
    if (blanks && !(await confirmDialog(`${blanks} blank`, `You left ${blanks} answer${blanks > 1 ? 's' : ''} blank. Submit anyway?`))) return;
    if (phase === 'try2' && !(await confirmDialog('Last try', 'After this try you’ll see the answers, and this activity is finished.'))) return;
    submit.disabled = true;
    try {
      const r = await api('POST', `${API}/activity/${act.key}`, { answers });
      me.activities[act.key] = { try1: r.try1, try2: r.try2, done: r.done, key: r.key };
      if (r.completed) me.attempt.completedAt = new Date().toISOString();
      forget(`${act.key}:${phase}`);
      render();
    } catch (x) { err.textContent = x.message; submit.disabled = false; }
  };

  const prev = i > 0 ? h('a', { class: 'btn', href: `#/a/${acts()[i - 1].key}` }, '← Anterior') : h('span');
  const next = i < acts().length - 1 ? h('a', { class: 'btn' + (phase === 'done' ? ' primary' : ''), href: `#/a/${acts()[i + 1].key}` }, 'Siguiente →') : h('a', { class: 'btn' + (phase === 'done' ? ' primary' : ''), href: '#/resumen' }, 'Resumen →');
  app.replaceChildren(...kids(head, bar, textual && phase !== 'done' ? accentBar() : null, body, err,
    h('div', { class: 'nav-foot' }, prev, phase !== 'done' ? submit : h('span', { class: 'saved-tag' }, '✓ Guardado'), next)));
}

function statusBar(act, s, phase) {
  if (phase === 'try1') return h('div', { class: 'status-bar' }, act.type === 'open'
    ? 'Write your sentences, then submit. You’ll see a checklist and example sentences.'
    : 'Try 1 of 2: answer everything, then check. Nothing is shown as right or wrong until you check.');
  const r = (s.try2 || s.try1).result;
  if (act.type === 'open') return h('div', { class: 'status-bar done' }, h('span', {}, h('b', {}, '✓ Guardado'), ' Compare your sentences with the examples below. Your teacher will read them.'));
  const tally = h('b', {}, `${r.right} / ${r.total}`);
  if (phase === 'try2') return h('div', { class: 'status-bar try2' }, h('span', {}, tally, ' correct on try 1. Fix the boxes marked in red or yellow — the green ones are saved. Then submit try 2 to see the answers.'));
  return h('div', { class: 'status-bar done' }, h('span', {}, tally, ' ', s.try2 ? `correct (try 1: ${s.try1.result.right} / ${s.try1.result.total}). The answers are shown under anything that wasn’t right.` : '— all correct on the first try. ¡Excelente!'));
}

function summaryView() {
  const all = acts().every(a => st(a.key).done);
  app.replaceChildren(h('div', { class: 'card' },
    all ? h('div', { class: 'big-done' }, h('h1', {}, '¡Terminaste!'), h('p', {}, 'All your answers are saved. Your teacher can see them.')) : h('h1', {}, 'Resumen'),
    h('table', { class: 'summary-table' }, h('thead', {}, h('tr', {}, h('th', {}, 'Actividad'), h('th', {}, 'Try 1'), h('th', {}, 'Final'))),
      h('tbody', {}, acts().map(a => {
        const s = st(a.key);
        const f = o => o ? `${o.result.right} / ${o.result.total}` : '—';
        return h('tr', {}, h('td', {}, h('a', { href: `#/a/${a.key}` }, `#${num(a.key)} ${a.title}`)),
          a.type === 'open' ? h('td', { colspan: 2 }, s.done ? '✓ Written' : 'Not done yet') : [h('td', {}, f(s.try1)), h('td', {}, s.done ? f(s.try2 || s.try1) : s.try1 ? 'Try 2 to go' : 'Not done yet')]);
      })))));
}
