// Practice worksheets (/practica/<id>). Each worksheet is a list of activities; answer keys stay on the server.
// Activity types:
//   match   — pick a letter for each item (options shared by all items)
//   select  — pick one option for each item
//   grid    — fill in table cells; `given` cells are shown, every other cell is checked (Spanish: accents matter;
//             columns with english:true accept any listed meaning and mark anything else "compare with the key")
//   sentence— write a sentence; each check is a phrase that must appear (accents matter)
//   open    — write freely; checks are only a checklist for the student, no score, models shown after submitting

const ws1 = {
  id: 'u2p1',
  course: 'Spanish 4H',
  unit: 'Unidad 2',
  title: 'Ejercicios de práctica #1',
  subtitle: 'Vocabulario pp. 15–18 y pasado p. 33 y p. 35',
  activities: [
    {
      key: 'a1', type: 'match', title: 'Titulares y frases',
      directions: 'Lee los titulares y las frases. Une cada titular con la frase que probablemente apareció en ese artículo.',
      options: [
        { id: 'a', text: 'Al principio le costaba adaptarse al ritmo de la vida en la diáspora, pero experimentar otra cultura le ayudó a comprender que la identidad no depende de un solo lugar.' },
        { id: 'b', text: 'Su propuesta logró obtener reconocimiento porque conectó la historia política de la isla, desde el Estado Libre Asociado hasta el debate sobre la estadidad, con un mensaje sobre el derecho a decidir su propio futuro.' },
        { id: 'c', text: 'Cuando empezó a cantar, muchos dudaban de su capacidad, pero hoy su música transmite el orgullo boricua e inspira a otros a seguir adelante a pesar de las dificultades.' },
        { id: 'd', text: 'Mientras el turismo masivo sube el precio de la vivienda, muchos residentes hacen frente a la incertidumbre buscando soluciones en lugar de rendirse.' },
        { id: 'e', text: 'Las historias que contaban los abuelos me enseñaron que el pasado no desaparece: da forma a las costumbres, los valores y la manera de entender el presente.' },
        { id: 'f', text: 'Aunque muchas tradiciones se perdieron con la colonización, las que sobreviven reflejan una mezcla de historia, valores y resistencia que forma parte esencial de la cultura de la isla.' }
      ],
      items: [
        { id: '1', prompt: 'Bad Bunny: un artista influyente que usa su plataforma para dar voz a su isla', answer: 'c' },
        { id: '2', prompt: 'La herencia taína: un legado que deja huella en la identidad puertorriqueña', answer: 'f' },
        { id: '3', prompt: 'Los jóvenes boricuas que intentan mantener la calma ante la gentrificación', answer: 'd' },
        { id: '4', prompt: 'Los recuerdos de los abuelos: cómo el pasado sigue presente en Puerto Rico', answer: 'e' },
        { id: '5', prompt: 'Mudarse a Nueva York cambió su manera de ver la identidad boricua', answer: 'a' },
        { id: '6', prompt: 'Una joven puertorriqueña obtiene una beca gracias a su proyecto sobre la soberanía', answer: 'b' }
      ]
    },
    {
      key: 'a2', type: 'open', title: 'Una sola oración',
      directions: 'Usa ambas palabras de vocabulario y la expresión de transición en una sola oración.',
      items: [
        { id: '1', prompt: 'tener éxito / un desafío — sin embargo',
          checks: [{ label: 'tener éxito', any: ['éxito'] }, { label: 'desafío', any: ['desafío', 'desafíos'] }, { label: 'sin embargo', any: ['sin embargo'] }],
          model: 'Mi primo quería tener éxito en su primer concierto; sin embargo, se enfrentó a un desafío enorme cuando perdió la voz.' },
        { id: '2', prompt: 'un recuerdo / dejar huella — por lo tanto',
          checks: [{ label: 'recuerdo', any: ['recuerdo', 'recuerdos'] }, { label: 'dejar huella', any: ['huella'] }, { label: 'por lo tanto', any: ['por lo tanto'] }],
          model: 'Las historias de mi abuela dejaron huella en mi familia; por lo tanto, cada recuerdo de ella es muy importante para nosotros.' },
        { id: '3', prompt: 'la gentrificación / desplazar — como resultado',
          checks: [{ label: 'gentrificación', any: ['gentrificación'] }, { label: 'desplazar', any: ['desplaz'], prefix: true }, { label: 'como resultado', any: ['como resultado'] }],
          model: 'La gentrificación subió el precio de las casas en San Juan; como resultado, desplazó a muchas familias del barrio.' },
        { id: '4', prompt: 'la meta / seguir adelante — ya que',
          checks: [{ label: 'meta', any: ['meta', 'metas'] }, { label: 'seguir adelante', any: ['adelante'] }, { label: 'ya que', any: ['ya que'] }],
          model: 'Decidí seguir adelante con el equipo ya que mi meta era ganar el campeonato.' }
      ]
    },
    {
      key: 'a3', type: 'select', title: '¿Pretérito o imperfecto?',
      directions: 'Decide si es más apropiado usar el pretérito (P) o el imperfecto (I).',
      options: [{ id: 'P', text: 'Pretérito (P)' }, { id: 'I', text: 'Imperfecto (I)' }],
      items: [
        { id: '1', prompt: 'acciones completas', answer: 'P' },
        { id: '2', prompt: 'acciones repetidas en forma habitual', answer: 'I' },
        { id: '3', prompt: 'descripciones y circunstancias', answer: 'I' },
        { id: '4', prompt: 'acciones sucesivas que se consideran terminadas', answer: 'P' }
      ]
    },
    {
      key: 'a4', type: 'grid', title: 'Presente, pretérito, imperfecto',
      directions: 'Rellena la tabla. Usa la misma persona (yo, tú, él, nosotros, ellos…) que la forma que ya está en la fila.',
      stripPronouns: true,
      columns: [
        { id: 'pres', label: 'Presente', sub: 'Do/Does' },
        { id: 'pret', label: 'Pretérito', sub: 'Did' },
        { id: 'imp', label: 'Imperfecto', sub: 'Used to do, was doing' }
      ],
      rows: [
        { id: 'r1', given: { pret: 'quise' }, answers: { pres: ['quiero'], imp: ['quería'] } },
        { id: 'r2', given: { imp: 'yo estaba' }, answers: { pres: ['estoy'], pret: ['estuve'] } },
        { id: 'r3', given: { pres: 'desplazan' }, answers: { pret: ['desplazaron'], imp: ['desplazaban'] } },
        { id: 'r4', given: { pres: 'transmite' }, answers: { pret: ['transmitió'], imp: ['transmitía'] } },
        { id: 'r5', given: { imp: 'yo experimentaba' }, answers: { pres: ['experimento'], pret: ['experimenté'] } },
        { id: 'r6', given: { pret: 'tuviste' }, answers: { pres: ['tienes'], imp: ['tenías'] } },
        { id: 'r7', given: { pres: 'mantenemos' }, answers: { pret: ['mantuvimos'], imp: ['manteníamos'] } },
        { id: 'r8', given: { pres: 'consigo' }, answers: { pret: ['conseguí'], imp: ['conseguía'] } },
        { id: 'r9', given: { pret: 'reflejó' }, answers: { pres: ['refleja'], imp: ['reflejaba'] } },
        { id: 'r10', given: { imp: 'convivían' }, answers: { pres: ['conviven'], pret: ['convivieron'] } },
        { id: 'r11', given: { pres: 'superas' }, answers: { pret: ['superaste'], imp: ['superabas'] } },
        { id: 'r12', given: { pres: 'me doy cuenta de que' }, answers: { pret: ['me di cuenta de que', 'me di cuenta'], imp: ['me daba cuenta de que', 'me daba cuenta'] } },
        { id: 'r13', given: { imp: 'fusionaban' }, answers: { pres: ['fusionan'], pret: ['fusionaron'] } },
        { id: 'r14', given: { pres: 'conozco' }, answers: { pret: ['conocí'], imp: ['conocía'] } },
        { id: 'r15', given: { imp: 'íbamos' }, answers: { pres: ['vamos'], pret: ['fuimos'] } }
      ]
    },
    {
      key: 'a5', type: 'grid', title: 'Yo: presente y pretérito',
      directions: 'Rellena la tabla con la forma de yo y su traducción al inglés.',
      stripPronouns: true,
      columns: [
        { id: 'inf', label: 'Infinitivo' },
        { id: 'pres', label: 'YO presente' },
        { id: 'enpres', label: 'Traducción al inglés', english: true },
        { id: 'pret', label: 'YO pretérito' },
        { id: 'enpret', label: 'Traducción al inglés', english: true }
      ],
      rows: [
        ['decir', 'digo', ['say', 'tell'], 'dije', ['said', 'told']],
        ['dar', 'doy', ['give'], 'di', ['gave']],
        ['ver', 'veo', ['see', 'watch'], 'vi', ['saw', 'watched']],
        ['obtener', 'obtengo', ['obtain', 'get', 'gain', 'receive', 'acquire'], 'obtuve', ['obtained', 'got', 'gained', 'received', 'acquired']],
        ['ir', 'voy', ['go', 'am going'], 'fui', ['went']],
        ['ser', 'soy', ['am', 'be'], 'fui', ['was', 'were']],
        ['poder', 'puedo', ['can', 'am able', 'am able to', 'be able', 'be able to'], 'pude', ['could', 'was able', 'was able to', 'managed', 'managed to', 'succeeded', 'succeeded in']],
        ['mantener', 'mantengo', ['maintain', 'keep', 'keep up', 'support', 'sustain'], 'mantuve', ['maintained', 'kept', 'kept up', 'supported', 'sustained']],
        ['hacer', 'hago', ['do', 'make'], 'hice', ['did', 'made']],
        ['tener', 'tengo', ['have', 'have got'], 'tuve', ['had', 'got', 'received']]
      ].map(([inf, pres, enpres, pret, enpret]) => ({ id: inf, given: { inf }, answers: { pres: [pres], enpres, pret: [pret], enpret } }))
    },
    {
      key: 'a6', type: 'sentence', title: '¿Cómo se dice? — PRETÉRITO',
      directions: '¿Cómo se dice en español? Usa el PRETÉRITO. Termina cada oración con tus propias ideas.',
      box: ['Hace + tiempo = (time) ago', 'la semana pasada = last week', 'el mes pasado = last month', 'el año pasado = last year'],
      items: [
        { id: '1', prompt: 'Two years ago I moved (mudarse) to…',
          checks: [{ label: 'two years ago', any: ['hace dos años'] }, { label: 'I moved', any: ['me mudé'], hint: 'mudarse is reflexive: me + yo pretérito' }],
          model: 'Hace dos años me mudé a Boston.' },
        { id: '2', prompt: 'Last week I faced (enfrentarse a) a challenge…',
          checks: [{ label: 'last week', any: ['la semana pasada'] }, { label: 'I faced', any: ['me enfrenté'], hint: 'enfrentarse is reflexive: me + yo pretérito' }, { label: 'a challenge', any: ['un desafío', 'un reto'] }],
          model: 'La semana pasada me enfrenté a un desafío en mi clase de química.' },
        { id: '3', prompt: 'Three months ago I attended…',
          checks: [{ label: 'three months ago', any: ['hace tres meses'] }, { label: 'I attended', any: ['asistí'] }],
          model: 'Hace tres meses asistí a un concierto de Bad Bunny.' },
        { id: '4', prompt: 'Three years ago I achieved (conseguir) a goal…',
          checks: [{ label: 'three years ago', any: ['hace tres años'] }, { label: 'I achieved', any: ['conseguí'] }, { label: 'a goal', any: ['una meta', 'mi meta', 'la meta'] }],
          model: 'Hace tres años conseguí una meta importante: aprendí a nadar.' },
        { id: '5', prompt: 'Last month I constructed…',
          checks: [{ label: 'last month', any: ['el mes pasado'] }, { label: 'I constructed', any: ['construí'] }],
          model: 'El mes pasado construí una casita para mi perro.' },
        { id: '6', prompt: 'Last week I overcame (superar) a fear',
          checks: [{ label: 'last week', any: ['la semana pasada'] }, { label: 'I overcame', any: ['superé'] }, { label: 'a fear', any: ['un miedo', 'mi miedo'] }],
          model: 'La semana pasada superé un miedo: hablé enfrente de toda la clase.' }
      ]
    },
    {
      key: 'a7', type: 'sentence', title: '¿Cómo se dice? — IMPERFECTO',
      directions: '¿Cómo se dice en español? Usa el IMPERFECTO.',
      items: [
        { id: '1', prompt: 'we used to keep (mantener) our traditions',
          checks: [{ label: 'we used to keep', any: ['manteníamos'] }, { label: 'our traditions', any: ['nuestras tradiciones'] }],
          model: 'Manteníamos nuestras tradiciones.' },
        { id: '2', prompt: 'I was sad',
          checks: [{ label: 'I was', any: ['estaba'], hint: 'feelings and conditions use estar' }, { label: 'sad', any: ['triste'] }],
          model: 'Estaba triste.' },
        { id: '3', prompt: 'I was trying (intentar) to…',
          checks: [{ label: 'I was trying', any: ['intentaba'] }],
          model: 'Intentaba aprender a bailar salsa.' },
        { id: '4', prompt: 'I was able',
          checks: [{ label: 'I was able', any: ['podía'] }],
          model: 'Podía…' },
        { id: '5', prompt: 'I didn’t want',
          checks: [{ label: 'I didn’t want', any: ['no quería'] }],
          model: 'No quería…' },
        { id: '6', prompt: 'There were',
          checks: [{ label: 'there were', any: ['había'], hint: '“there was/there were” is always singular in Spanish' }],
          model: 'Había…' }
      ]
    }
  ]
};

export const WORKSHEETS = { [ws1.id]: ws1 };
export const DEFAULT_WORKSHEET = ws1.id;

// ---------- checking ----------
const PRONOUNS = /^(yo|tú|tu|él|el|ella|usted|ud|nosotros|nosotras|vosotros|vosotras|ellos|ellas|ustedes|uds)\s+/;
const norm = s => String(s ?? '').normalize('NFC').toLowerCase().replace(/[.,;:!?¡¿"“”«»()…]/g, ' ').replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
const bare = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
const englishNorm = s => norm(s).replace(/^i\s+/, '').replace(/^to\s+/, '');

// Is `phrase` in `text` as whole words (or as a word prefix)?
function has(text, phrase, prefix) {
  const t = ` ${text} `, p = ` ${phrase}${prefix ? '' : ' '}`;
  return t.includes(p);
}

export function cellIds(act) {
  if (act.type !== 'grid') return act.items.map(i => i.id);
  return act.rows.flatMap(r => act.columns.filter(c => !(c.id in r.given)).map(c => `${r.id}.${c.id}`));
}

function gradeCell(act, id, value) {
  const [rid, cid] = id.split('.');
  const row = act.rows.find(r => r.id === rid), col = act.columns.find(c => c.id === cid);
  const accepted = row.answers[cid];
  if (!norm(value)) return { status: 'blank' };
  if (col.english) {
    const parts = norm(value).split(/\s*(?:\/|,|;|\bor\b)\s*/).map(englishNorm).filter(Boolean);
    return { status: parts.some(p => accepted.includes(p)) ? 'right' : 'review' };
  }
  let v = norm(value); if (act.stripPronouns) v = v.replace(PRONOUNS, '');
  if (accepted.some(a => norm(a) === v)) return { status: 'right' };
  if (accepted.some(a => bare(norm(a)) === bare(v))) return { status: 'accent' };
  return { status: 'wrong' };
}

function gradeChecks(item, value) {
  const text = norm(value);
  if (!text) return { status: 'blank', checks: item.checks.map(c => ({ label: c.label, status: 'missing' })) };
  const checks = item.checks.map(c => {
    if (c.any.some(a => has(text, norm(a), c.prefix))) return { label: c.label, status: 'ok' };
    if (c.any.some(a => has(bare(text), bare(norm(a)), c.prefix))) return { label: c.label, status: 'accent' };
    return { label: c.label, status: 'missing', hint: c.hint };
  });
  const status = checks.every(c => c.status === 'ok') ? 'right' : checks.some(c => c.status === 'missing') ? 'wrong' : 'accent';
  return { status, checks };
}

// Grade one submission. Returns { items: {id: {status, checks?}}, right, total, review, blank }.
export function grade(act, answers) {
  const items = {};
  for (const id of cellIds(act)) {
    const v = answers[id];
    if (act.type === 'grid') items[id] = gradeCell(act, id, v);
    else if (act.type === 'match' || act.type === 'select') {
      const item = act.items.find(i => i.id === id);
      items[id] = { status: !v ? 'blank' : v === item.answer ? 'right' : 'wrong' };
    } else items[id] = gradeChecks(act.items.find(i => i.id === id), v);
  }
  const vals = Object.values(items);
  return {
    items, total: vals.length,
    right: vals.filter(x => x.status === 'right').length,
    review: vals.filter(x => x.status === 'review').length,
    blank: vals.filter(x => x.status === 'blank').length
  };
}

// The answer key for an activity, for display after the final try.
export function answerKey(act) {
  if (act.type === 'grid') return Object.fromEntries(cellIds(act).map(id => { const [r, c] = id.split('.'); const a = act.rows.find(x => x.id === r).answers[c]; return [id, act.columns.find(x => x.id === c).english ? a.slice(0, 3).join(' / ') : a[0]]; }));
  if (act.type === 'match' || act.type === 'select') return Object.fromEntries(act.items.map(i => [i.id, i.answer]));
  return Object.fromEntries(act.items.map(i => [i.id, i.model]));
}

// What the student page may see before submitting (no answers, no checks).
export function publicContent(ws) {
  return {
    id: ws.id, title: ws.title, subtitle: ws.subtitle, course: ws.course, unit: ws.unit,
    activities: ws.activities.map(a => ({
      key: a.key, type: a.type, title: a.title, directions: a.directions, box: a.box,
      options: a.type === 'match' || a.type === 'select' ? a.options : undefined,
      items: a.items ? a.items.map(i => ({ id: i.id, prompt: i.prompt, checklist: a.type === 'open' ? i.checks.map(c => c.label) : undefined })) : undefined,
      columns: a.columns, rows: a.rows ? a.rows.map(r => ({ id: r.id, given: r.given })) : undefined
    }))
  };
}
