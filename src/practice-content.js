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


// Spanish 4CP version: Intermediate Mid reading in #1, sentence frames in #2, English in #3, 4CP verbs in #4–#7.
const sent = (id, prompt, checks, model) => ({ id, prompt, checks, model });
const ws2 = {
  id: 'u2p1cp',
  course: 'Spanish 4CP',
  unit: 'Unidad 2',
  title: 'Ejercicios de práctica #1',
  subtitle: 'Vocabulario pp. 15–18 y pasado p. 33 y p. 35',
  activities: [
    {
      key: 'a1', type: 'match', title: 'Titulares y frases', pages: 'p. 9',
      directions: 'Read the headlines and the sentences. Match each headline with the sentences that probably appeared in that article.',
      options: [
        { id: 'a', text: 'Puerto Rico es una mezcla de culturas. Palabras como “hamaca” y “huracán” vienen de los taínos, y la música de tambores refleja la herencia africana de la isla.' },
        { id: 'b', text: 'Cuando era niño, mi abuelo trabajaba en el campo. Cada noche nos contaba historias de la colonización y de las tradiciones de su pueblo.' },
        { id: 'c', text: 'La familia se mudó a Nueva York a causa del trabajo. A diferencia de la isla, allí hace mucho frío en invierno, pero la familia mantiene viva su cultura porque celebra las mismas tradiciones.' },
        { id: 'd', text: 'Puerto Rico es un Estado Libre Asociado. Algunos estudiantes prefieren la estadidad porque los puertorriqueños tienen la ciudadanía estadounidense. Otros piensan que la independencia es importante para decidir su propio futuro.' },
        { id: 'e', text: 'Bad Bunny usa su plataforma para hablar de los problemas de Puerto Rico. Sus canciones tienen mensajes poderosos, y muchos jóvenes escuchan la letra con atención.' },
        { id: 'f', text: 'Hoy en día, muchos turistas alquilan apartamentos en la isla. Por un lado, el turismo trae dinero; por otro lado, las casas son muy caras para las familias boricuas.' }
      ],
      items: [
        { id: '1', prompt: 'Bad Bunny: un cantante influyente que da voz a su gente', answer: 'e' },
        { id: '2', prompt: 'La herencia taína, africana y española en la vida de hoy', answer: 'a' },
        { id: '3', prompt: 'El turismo masivo cambia los barrios de San Juan', answer: 'f' },
        { id: '4', prompt: 'Los abuelos recuerdan el pasado de la isla', answer: 'b' },
        { id: '5', prompt: 'Una familia boricua en la diáspora', answer: 'c' },
        { id: '6', prompt: 'Estudiantes debaten el futuro político de Puerto Rico', answer: 'd' }
      ]
    },
    {
      key: 'a2', type: 'open', title: 'Una sola oración', pages: 'pp. 9 y 24',
      directions: 'Termina cada oración. Usa el comienzo y la expresión de transición en una sola oración.',
      items: [
        sent('1', 'La música de Bad Bunny refleja… — a diferencia de',
          [{ label: 'refleja', any: ['refleja', 'reflejó', 'reflejaba'] }, { label: 'a diferencia de', any: ['a diferencia de'] }],
          'La música de Bad Bunny refleja el orgullo boricua; a diferencia de otros artistas, él canta solo en español.'),
        sent('2', 'Hoy en día Puerto Rico… — por un lado… por otro lado…',
          [{ label: 'hoy en día', any: ['hoy en día'] }, { label: 'por un lado', any: ['por un lado'] }, { label: 'por otro lado', any: ['por otro lado'] }],
          'Hoy en día Puerto Rico recibe muchos turistas; por un lado, el turismo trae dinero, por otro lado, las casas son más caras para las familias.'),
        sent('3', 'La familia se mudó… — a causa de',
          [{ label: 'se mudó', any: ['se mudó'] }, { label: 'a causa de', any: ['a causa de'] }],
          'La familia se mudó a Nueva York a causa de los problemas económicos de la isla.')
      ]
    },
    {
      key: 'a3', type: 'select', title: 'Preterite or imperfect?', pages: 'pp. 35–38',
      directions: 'Decide whether the preterite (P) or the imperfect (I) is the better choice.',
      options: [{ id: 'P', text: 'Preterite (P)' }, { id: 'I', text: 'Imperfect (I)' }],
      items: [
        { id: '1', prompt: 'completed actions', answer: 'P' },
        { id: '2', prompt: 'actions that happened over and over as a habit', answer: 'I' },
        { id: '3', prompt: 'descriptions and background circumstances', answer: 'I' },
        { id: '4', prompt: 'a series of actions, one after another, that are finished', answer: 'P' }
      ]
    },
    {
      key: 'a4', type: 'grid', title: 'Presente, pretérito, imperfecto', pages: 'presente pp. 29–33 · pretérito pp. 35–36 · imperfecto p. 38',
      directions: 'Rellena la tabla. Usa la misma persona (yo, tú, él, nosotros, ellos…) que la forma que ya está en la fila.',
      stripPronouns: true,
      columns: [
        { id: 'pres', label: 'Presente', sub: 'Do/Does' },
        { id: 'pret', label: 'Pretérito', sub: 'Did' },
        { id: 'imp', label: 'Imperfecto', sub: 'Used to do, was doing' }
      ],
      rows: [
        { id: 'r1', given: { pret: 'yo me mudé' }, answers: { pres: ['me mudo'], imp: ['me mudaba'] } },
        { id: 'r2', given: { pres: 'Bad Bunny canta' }, answers: { pret: ['cantó', 'bad bunny cantó'], imp: ['cantaba', 'bad bunny cantaba'] } },
        { id: 'r3', given: { pres: 'yo soy' }, answers: { pret: ['fui'], imp: ['era'] } },
        { id: 'r4', given: { imp: 'ella era' }, answers: { pres: ['es'], pret: ['fue'] } },
        { id: 'r5', given: { imp: 'yo tenía' }, answers: { pres: ['tengo'], pret: ['tuve'] } },
        { id: 'r6', given: { pres: 'hacemos' }, answers: { pret: ['hicimos'], imp: ['hacíamos'] } },
        { id: 'r7', given: { pres: 'vas' }, answers: { pret: ['fuiste'], imp: ['ibas'] } },
        { id: 'r8', given: { pres: 'pasan tiempo' }, answers: { pret: ['pasaron tiempo', 'pasaron'], imp: ['pasaban tiempo', 'pasaban'] } },
        { id: 'r9', given: { pret: 'ayudé' }, answers: { pres: ['ayudo'], imp: ['ayudaba'] } },
        { id: 'r10', given: { imp: 'yo aprendía' }, answers: { pres: ['aprendo'], pret: ['aprendí'] } },
        { id: 'r11', given: { pres: 'refleja' }, answers: { pret: ['reflejó'], imp: ['reflejaba'] } },
        { id: 'r12', given: { imp: 'representaban' }, answers: { pres: ['representan'], pret: ['representaron'] } }
      ]
    },
    {
      key: 'a5', type: 'grid', title: 'Yo: presente y pretérito', pages: 'presente pp. 29–33 · pretérito pp. 35–36',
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
        ['crecer', ['crezco'], ['grow', 'grow up'], ['crecí'], ['grew', 'grew up']],
        ['hablar', ['hablo'], ['speak', 'talk'], ['hablé'], ['spoke', 'talked']],
        ['ser', ['soy'], ['am', 'be'], ['fui'], ['was', 'were']],
        ['formar parte de', ['formo parte de', 'formo parte'], ['am part of', 'am a part of', 'form part of', 'belong to'], ['formé parte de', 'formé parte'], ['was part of', 'was a part of', 'formed part of', 'became part of', 'belonged to']],
        ['participar', ['participo'], ['participate', 'participate in', 'take part', 'take part in'], ['participé'], ['participated', 'participated in', 'took part', 'took part in']],
        ['lograr', ['logro'], ['achieve', 'accomplish', 'manage', 'manage to', 'succeed', 'attain', 'reach'], ['logré'], ['achieved', 'accomplished', 'managed', 'managed to', 'succeeded', 'attained', 'reached']],
        ['mejorar', ['mejoro'], ['improve', 'get better', 'make better'], ['mejoré'], ['improved', 'got better', 'made better']],
        ['decidir', ['decido'], ['decide'], ['decidí'], ['decided']],
        ['vivir', ['vivo'], ['live'], ['viví'], ['lived']],
        ['trabajar', ['trabajo'], ['work'], ['trabajé'], ['worked']]
      ].map(([inf, pres, enpres, pret, enpret]) => ({ id: inf.split(' ')[0], given: { inf }, answers: { pres, enpres, pret, enpret } }))
    },
    {
      key: 'a6', type: 'sentence', title: '¿Cómo se dice? — PRETÉRITO', pages: 'pp. 35–36',
      directions: '¿Cómo se dice en español? Usa el PRETÉRITO. Termina cada oración con tus propias ideas.',
      box: ['Hace + tiempo = (time) ago', 'ayer = yesterday', 'primero = first', 'luego / después = next, then', 'finalmente = finally'],
      items: [
        sent('1', 'Two years ago I moved (mudarse) to…',
          [{ label: 'two years ago', any: ['hace dos años'] }, { label: 'I moved', any: ['me mudé'], hint: 'mudarse is reflexive: me + yo pretérito' }],
          'Hace dos años me mudé a Boston.'),
        sent('2', 'Yesterday I participated in…',
          [{ label: 'yesterday', any: ['ayer'] }, { label: 'I participated', any: ['participé'] }],
          'Ayer participé en un partido de fútbol.'),
        sent('3', 'First I arrived at…',
          [{ label: 'first', any: ['primero'] }, { label: 'I arrived', any: ['llegué'], hint: 'llegar → yo llegué (g → gu)' }],
          'Primero llegué a la escuela a las siete.'),
        sent('4', 'Next I looked for…',
          [{ label: 'next', any: ['luego', 'después', 'entonces', 'más tarde'] }, { label: 'I looked for', any: ['busqué'], hint: 'buscar → yo busqué (c → qu); “for” is already inside buscar' }],
          'Luego busqué a mis amigos en la cafetería.'),
        sent('5', 'Then I met…',
          [{ label: 'then', any: ['luego', 'después', 'entonces', 'más tarde'] }, { label: 'I met', any: ['conocí', 'me encontré con', 'me reuní con'], hint: 'meeting someone for the first time: conocer → yo conocí' }],
          'Después conocí a la nueva profesora.'),
        sent('6', 'Finally I left at ___ (time) because…',
          [{ label: 'finally', any: ['finalmente', 'por fin', 'al final'] }, { label: 'I left', any: ['salí'] }, { label: 'at (time)', any: ['a la', 'a las'] }, { label: 'because', any: ['porque', 'ya que', 'a causa de'] }],
          'Finalmente salí a las tres porque tenía práctica de fútbol.')
      ]
    },
    {
      key: 'a7', type: 'sentence', title: '¿Cómo se dice? — IMPERFECTO', pages: 'p. 38',
      directions: '¿Cómo se dice en español? Usa el IMPERFECTO. Termina cada oración con tus propias ideas.',
      items: [
        sent('1', 'I used to have…', [{ label: 'I used to have', any: ['tenía'] }], 'Tenía un perro que se llamaba Coco.'),
        sent('2', 'I used to see/watch…', [{ label: 'I used to see/watch', any: ['veía', 'miraba'], hint: 'ver is irregular in the imperfect: yo veía' }], 'Veía la tele con mi familia los domingos.'),
        sent('3', 'I used to help…', [{ label: 'I used to help', any: ['ayudaba'] }], 'Ayudaba a mi abuela en la cocina.'),
        sent('4', 'I was able to…', [{ label: 'I was able to', any: ['podía'] }], 'Podía nadar muy rápido.'),
        sent('5', 'I wanted…', [{ label: 'I wanted', any: ['quería'] }], 'Quería ser astronauta.'),
        sent('6', 'I was trying to…', [{ label: 'I was trying to', any: ['intentaba', 'trataba de'] }], 'Intentaba aprender a tocar la guitarra.')
      ]
    }
  ]
};

export const WORKSHEETS = { [ws1.id]: ws1, [ws2.id]: ws2 };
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
      key: a.key, type: a.type, title: a.title, directions: a.directions, box: a.box, pages: a.pages,
      options: a.type === 'match' || a.type === 'select' ? a.options : undefined,
      items: a.items ? a.items.map(i => ({ id: i.id, prompt: i.prompt, checklist: a.type === 'open' ? i.checks.map(c => c.label) : undefined })) : undefined,
      columns: a.columns, rows: a.rows ? a.rows.map(r => ({ id: r.id, given: r.given })) : undefined
    }))
  };
}
