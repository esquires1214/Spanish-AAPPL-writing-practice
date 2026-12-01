/* global h, api, fmtTime */
// Teacher dashboard tab for practice worksheets (/practica/<id>).
(function () {
  const f = { block: '', status: '', student: '' };
  let wid = null;
  const qs = () => new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const frac = o => (o ? `${o.right}/${o.total}` : '—');
  const MARK = { right: '✓', accent: '✗ accent', wrong: '✗', blank: '— blank', review: '? meaning' };

  window.pracTab = async function pracTab(body) {
    const list = await api('GET', '/api/teacher/prac/worksheets');
    wid ||= list.default;
    const base = `/api/teacher/prac/${encodeURIComponent(wid)}`;
    const st = await api('GET', `${base}/status`);
    const link = `${location.origin}/practica/${wid}`;
    const sel = (key, label, options) => {
      const s = h('select', { id: 'p_' + key, onchange: () => { f[key] = s.value; pracTab(body); } }, h('option', { value: '' }, 'All'), options.map(([v, t]) => h('option', { value: v, selected: f[key] === v }, t)));
      return h('div', {}, h('label', { for: 'p_' + key }, label), s);
    };
    const search = h('input', { type: 'text', id: 'p_student', value: f.student, placeholder: 'Name…' });
    let tmr; search.oninput = () => { clearTimeout(tmr); tmr = setTimeout(() => { f.student = search.value; load(); }, 300); };
    const stats = h('div', { class: 'row', style: 'margin-top:1rem' });
    const table = h('div', {});
    const wsPicker = list.worksheets.length > 1 ? h('select', { 'aria-label': 'Class', style: 'width:auto;margin:0', onchange: e => { wid = e.target.value; pracTab(body); } },
      list.worksheets.map(w => h('option', { value: w.id, selected: w.id === wid }, `${w.course} · ${w.title}`))) : null;
    body.replaceChildren(
      h('div', { class: 'card' },
        h('div', { class: 'row' }, h('h2', { style: 'margin:0' }, `${st.title}`), h('span', { class: 'muted' }, `${st.course} · ${st.subtitle}`), h('span', { style: 'flex:1' }), wsPicker,
          h('span', { class: `status ${st.open ? 'feedback_ready' : ''}` }, st.open ? 'Open' : 'Closed'),
          h('button', { class: 'btn small', type: 'button', onclick: async () => { await api('POST', `${base}/open`, { open: !st.open }); pracTab(body); } }, st.open ? 'Close activity' : 'Reopen activity')),
        h('p', { style: 'margin:.6rem 0 0' }, 'Student link: ', h('a', { href: link, target: '_blank', rel: 'noopener' }, link),
          h('button', { class: 'btn small', type: 'button', style: 'margin-left:.5rem', onclick: e => { navigator.clipboard?.writeText(link); e.target.textContent = 'Copied'; } }, 'Copy')),
        h('p', { class: 'small muted', style: 'margin:.3rem 0 0' }, 'No class code: students enter their name and block (same name + block picks up where they left off). No AI. Checked activities get two tries — try 1 marks what to fix, try 2 shows the key. Activity #2 is not scored.')),
      h('div', { class: 'card' },
        h('div', { class: 'filters' },
          sel('block', 'Block', st.blocks.map(b => [b, 'Block ' + b])),
          sel('status', 'Completion', [['complete', 'Complete'], ['incomplete', 'Not finished']]),
          h('div', {}, h('label', { for: 'p_student' }, 'Student'), search)),
        h('div', { class: 'row', style: 'margin-top:.8rem' }, h('span', { style: 'flex:1' }),
          h('a', { class: 'btn small', href: `${base}/export.csv?${qs()}` }, 'Export CSV'),
          h('a', { class: 'btn small', href: `${base}/download?${qs()}` }, 'Download all responses'))),
      stats, table);
    load();

    async function load() {
      const rows = await api('GET', `${base}/rows?${qs()}`);
      const done = rows.filter(r => r.status === 'complete').length;
      stats.replaceChildren(
        h('span', { class: 'stat' }, h('b', {}, rows.length), 'students'),
        h('span', { class: 'stat' }, h('b', {}, done), 'complete'),
        h('span', { class: 'stat' }, h('b', {}, rows.length - done), 'not finished'));
      if (!rows.length) { table.replaceChildren(h('p', { class: 'muted', style: 'margin-top:1rem' }, 'No students yet.')); return; }
      const head = ['Student', 'Block', 'Status', ...st.activities.map(a => `#${a.key.slice(1)} ${a.title}`), 'Total (try 1 → final)', 'Last activity'];
      table.replaceChildren(h('div', { class: 'table-wrap' }, h('table', {},
        h('thead', {}, h('tr', {}, head.map(x => h('th', { scope: 'col' }, x)))),
        h('tbody', {}, rows.map(r => {
          const tot = k => st.activities.reduce((m, a) => { const o = r.activities[a.key][k]; if (o) { m.r += o.right; m.t += o.total; } return m; }, { r: 0, t: 0 });
          const t1 = tot('first'), tf = tot('final');
          return h('tr', { tabindex: 0, onclick: () => detail(r.id), onkeydown: e => e.key === 'Enter' && detail(r.id) },
            h('td', {}, h('b', {}, r.name)), h('td', {}, r.block),
            h('td', {}, h('span', { class: `status ${r.status === 'complete' ? 'revised' : r.done ? 'draft_saved' : ''}` }, r.status === 'complete' ? 'Complete' : `${r.done}/${r.total} done`)),
            st.activities.map(a => {
              const x = r.activities[a.key];
              if (x.open) return h('td', {}, x.done ? `✓ ${x.checklistOk}/${x.total} checklist` : '—');
              if (!x.first) return h('td', {}, '—');
              return h('td', {}, frac(x.first), x.second ? ` → ${frac(x.final)}` : x.done ? '' : h('div', { class: 'small muted' }, 'try 2 pending'));
            }),
            h('td', {}, t1.t ? `${t1.r}/${t1.t} → ${tf.r}/${tf.t}` : '—'),
            h('td', { class: 'ts' }, fmtTime(r.lastActivityAt)));
        })))));
    }

    async function detail(id) {
      const d = await api('GET', `${base}/detail/${id}`);
      const s = d.summary, c = d.content;
      const panel = h('div', { class: 'drawer-panel', role: 'dialog', 'aria-label': `${c.title} — ${s.name}` });
      const drawer = h('div', { class: 'drawer', onclick: e => { if (e.target === drawer) close(); } }, panel);
      function close() { drawer.remove(); document.removeEventListener('keydown', onEsc); }
      function onEsc(e) { if (e.key === 'Escape') close(); }
      document.addEventListener('keydown', onEsc);
      const card = (title, ...kids) => h('div', { class: 'card', style: 'margin-top:1rem' }, h('h2', {}, title), ...kids);
      const nd = () => h('p', { class: 'muted' }, 'Not done yet.');

      const actCard = act => {
        const x = d.tries[act.key] || {}, sum = s.activities[act.key], key = c.keys[act.key];
        const title = `#${act.key.slice(1)} ${act.title}` + (sum.open ? '' : sum.first ? ` — try 1: ${frac(sum.first)}${x[2] ? ` · try 2: ${frac(sum.final)}` : ''}` : '');
        if (!x[1]) return card(title, nd());
        const ans = (n, cid) => x[n] ? [x[n].answers[cid] || '—', ' ', h('span', { class: 'small muted' }, MARK[x[n].result.items[cid].status])] : null;
        const finalSt = cid => (x[2] || x[1]).result.items[cid].status;
        const fix = cid => x[2] && x[1].result.items[cid].status !== 'right' ? h('div', {}, '→ ', ans(2, cid)) : null;
        const keyL = (cid, pre = '') => finalSt(cid) !== 'right' ? h('div', { class: 'small', style: 'color:var(--green-ink)' }, pre, key[cid]) : null;
        if (act.type === 'grid') return card(title, h('div', { class: 'table-wrap' }, h('table', {},
          h('thead', {}, h('tr', {}, act.columns.map(col => h('th', {}, col.label)))),
          h('tbody', {}, act.rows.map(r => h('tr', {}, act.columns.map(col => {
            if (col.id in r.given) return h('td', {}, h('b', {}, r.given[col.id]));
            const cid = `${r.id}.${col.id}`;
            return h('td', { class: 'small' }, h('div', {}, ans(1, cid)), fix(cid), keyL(cid));
          })))))));
        return card(title, act.items.map(it => {
          const open = act.type === 'open';
          const checks = (x[2] || x[1]).result.items[it.id].checks;
          return h('div', { class: 'fb-item small' }, h('div', {}, h('b', {}, `${it.id}. `), h('i', {}, it.prompt)),
            h('div', { lang: 'es' }, open ? (x[1].answers[it.id] || '—') : ans(1, it.id)), open ? null : fix(it.id),
            checks ? h('div', { class: 'muted' }, checks.map(ch => `${ch.status === 'ok' ? '✓' : ch.status === 'accent' ? '~' : '✗'} ${ch.label}`).join(' · ')) : null,
            open || finalSt(it.id) !== 'right' ? h('div', { style: 'color:var(--green-ink)' }, open || act.type === 'sentence' ? 'Model: ' : 'Key: ', key[it.id]) : null);
        }));
      };
      panel.append(
        h('div', { class: 'row' }, h('h1', { style: 'margin:0' }, s.name), h('span', { style: 'flex:1' }), h('button', { class: 'btn small', type: 'button', onclick: close }, 'Close')),
        h('p', { class: 'muted' }, `${s.course} · Block ${s.block} · ${s.status === 'complete' ? 'Complete ' + fmtTime(s.completedAt) : `${s.done} of ${s.total} activities`} · started ${fmtTime(s.startedAt)}`),
        h('div', { class: 'row' },
          h('a', { class: 'btn small', href: `${base}/download?id=${encodeURIComponent(id)}` }, 'Download'),
          h('button', { class: 'btn small danger', type: 'button', onclick: async () => {
            if (prompt(`Type DELETE to permanently delete this attempt by ${s.name}. They could then start over.`) !== 'DELETE') return;
            await api('DELETE', `${base}/attempts/${id}`, { confirm: 'DELETE' }); close(); pracTab(body);
          } }, 'Delete attempt')),
        h('p', { class: 'small muted' }, 'Marks: ✓ right · ✗ wrong · “accent” = right except accents · “? meaning” = English not on the accepted list (check it yourself). “→” is the student’s second try.'),
        ...c.activities.map(actCard));
      document.body.append(drawer);
    }
  };
})();
