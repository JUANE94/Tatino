// La historia de Lía y los tres titanes: el Refugio, las tres prisiones, sus carceleros, los diálogos y la partida guardada.
const historia = (() => {
  const places = [
    {
      name: 'Los Hombros del Mundo', titan: 0, area: 0, trick: 'rocks', flavor: 0, hue: '#ffb066', w: 3600, tough: 1,
      art: '../arte/catacumbas.webp', tip: 'El techo se cae  •  Mira las marcas del suelo',
      look: { light: '#ffd9a0', deep: '#06141c', top: 'rgb(172,152,128)', side: 'rgb(112,104,100)', dark: '#121a24', leaf: 'rgb(70,150,130)', dry: 'rgb(120,200,176)', mist: '#6fb0a8', fire: 'fuego' },
      tiles: [
        [0, 590, 420], [560, 590, 300], [1010, 590, 330], [1500, 590, 300], [1960, 590, 380], [2400, 590, 1200],
        [330, 470, 150], [520, 350, 160], [740, 235, 170], [980, 118, 180], [1230, 0, 180], [1480, -118, 190], [1730, -236, 200], [2000, -118, 170], [2200, 5, 150], [1250, -236, 170], [1010, -352, 230],
        [700, 760, 240], [960, 900, 240], [1240, 1030, 260], [1540, 1160, 280, 'wind'], [820, 1160, 240], [1820, 900, 240, 'wind'], [560, 1290, 240],
      ],
      voices: [[1100, -352], [680, 1290], [2270, 5]], relic: [1680, 1160],
      foes: [[700, 590], [1170, 590], [1640, 590], [840, 90, 1], [1560, -240, 1], [1330, -236], [1090, 780, 1], [1340, 1030]],
    },
    {
      name: 'La Torre de las Horas', titan: 1, area: 1, trick: 'hours', flavor: 2, hue: '#c9a2ff', w: 3600, tough: 1,
      art: '../arte/oro.webp', tip: 'Las plataformas siguen al péndulo  •  Espera tu momento',
      look: { light: '#ffe6a8', deep: '#0c1216', top: 'rgb(206,176,126)', side: 'rgb(148,122,96)', dark: '#1a1622', leaf: 'rgb(118,96,168)', dry: 'rgb(214,176,110)', mist: '#d8bc80', fire: 'violeta' },
      tiles: [
        [0, 590, 400], [760, 590, 260], [1400, 590, 260], [2000, 590, 340], [2400, 590, 1200],
        [510, 560, 140, 'move', 90, 0], [1140, 560, 140, 'move', 90, 0], [1760, 560, 140, 'move', 80, 0],
        [300, 470, 150], [520, 352, 150, 'move', 70, 0], [760, 235, 170], [1010, 120, 150, 'move', 80, 0], [1260, 0, 180], [1510, -118, 150, 'move', 0, 50], [1760, -236, 220], [2030, -120, 160], [2230, 0, 150], [1500, -360, 170], [1240, -470, 200],
        [760, 760, 260], [1080, 900, 150, 'move', 80, 0], [1330, 1030, 260], [1640, 1160, 280, 'wind'], [900, 1160, 230], [600, 1290, 240], [1900, 880, 230, 'wind'],
      ],
      voices: [[1340, -470], [715, 1290], [2310, 0]], relic: [1780, 1160],
      foes: [[900, 590], [1530, 590], [2140, 590], [850, 90, 1], [1420, -150, 1], [1590, -360], [1000, 1010, 1], [1450, 1030]],
    },
    {
      name: 'La Roca del Fuego', titan: 2, area: 1, trick: 'fire', flavor: 2, hue: '#5ff2dc', w: 3600, tough: 1,
      art: '../arte/tartaro.webp', tip: 'El suelo se ilumina antes de arder  •  Muévete',
      look: { light: '#ff9d7a', deep: '#16050c', top: 'rgb(168,108,110)', side: 'rgb(116,66,76)', dark: '#1c0c16', leaf: 'rgb(140,48,58)', dry: 'rgb(226,120,84)', mist: '#a8485a', fire: 'cian' },
      tiles: [
        [0, 590, 380], [520, 590, 240], [900, 590, 240], [1280, 590, 260], [1680, 590, 250], [2060, 590, 280], [2400, 590, 1200],
        [700, 470, 140], [480, 352, 160], [240, 235, 170], [500, 118, 160], [760, 0, 170, 'wind'], [1030, -430, 220], [1330, -310, 180], [1590, -190, 170], [1840, -70, 180], [2080, 60, 150],
        [1000, 760, 240], [740, 900, 220], [480, 1030, 240], [760, 1160, 240], [1050, 1290, 260], [1380, 1160, 220], [1680, 1010, 260, 'wind'], [200, 1160, 200],
      ],
      voices: [[1140, -430], [300, 1160], [2150, 60]], relic: [1490, 1160],
      foes: [[640, 590], [1020, 590], [1410, 590], [2190, 590], [600, 0, 1], [1520, -420, 1], [1930, -70], [860, 780, 1], [600, 1030]],
    },
    {
      name: 'El Jardín de Piedra', titan: 3, area: 1, trick: 'gaze', flavor: 1, hue: '#7dff9a', w: 3600, tough: 1,
      art: '../arte/marmol.webp', tip: 'Cuando se abra el ojo, dale la espalda',
      look: { light: '#e2ffd6', deep: '#06150f', top: 'rgb(166,186,170)', side: 'rgb(104,126,118)', dark: '#13221f', leaf: 'rgb(74,150,96)', dry: 'rgb(190,214,150)', mist: '#8fc4a4', fire: 'cian' },
      tiles: [
        [0, 590, 440], [600, 590, 320], [1080, 590, 340], [1580, 590, 320], [2060, 590, 250], [2400, 590, 1200],
        [360, 470, 160], [600, 352, 170], [860, 235, 180], [1120, 118, 180], [1400, 0, 190], [1660, -118, 190], [1380, -236, 190], [1110, -352, 210], [1930, 0, 170], [2170, -118, 160],
        [760, 760, 230], [480, 900, 220], [760, 1030, 240], [1060, 1160, 260], [1380, 1040, 240], [1680, 900, 240, 'wind'], [1380, 1290, 240],
      ],
      voices: [[1215, -352], [1500, 1290], [2250, -118]], relic: [590, 900],
      foes: [[760, 590], [1250, 590], [1740, 590], [1000, 90, 1], [1500, -340, 1], [1480, -236], [1190, 1000, 1], [1490, 1040]],
    },
  ]
  const refuge = {
    name: 'El Refugio', refuge: true, area: 0, art: '../arte/refugio.webp', trick: 'home', flavor: 2, hue: '#ffd99a', w: 2400, tip: '',
    look: { light: '#ffe2b0', deep: '#120c20', top: 'rgb(196,166,146)', side: 'rgb(132,104,112)', dark: '#1a1226', leaf: 'rgb(120,120,84)', dry: 'rgb(220,164,96)', mist: '#e0a884', fire: 'fuego' },
    tiles: [[0, 590, 2400]], voices: [], foes: [],
  }
  for (const q of [...places, refuge]) biomas.add(q)
  const gates = [660, 1030, 1400, 2150]
  const who = {
    ...Object.fromEntries(vigias.chambers.map((q, i) => ['vigia' + i, [q.who, q.hue]])),
    0: ['Atlas', '#ffb066'], 1: ['Cronos', '#c9a2ff'], 2: ['Prometeo', '#5ff2dc'], 3: ['Medusa', '#7dff9a'],
    lia: ['Lía', '#a8ffff'], madre: ['Mnemósine', '#ffe9a8'], helios: ['Helios', '#ffd483'],
  }
  const jailers = [
    { name: 'Talos', hue: '#ff9a51', hp: 36, song: 2, voice: 'talos', x: 3260 },
    { name: 'Hidra', hue: '#63ffd9', hp: 44, song: 1, voice: 'hidra', x: 3180 },
    { name: 'Aelo', hue: '#e07bff', hp: 30, song: 0, voice: 'arpia', x: 3260 },
    { name: 'Medusa', hue: '#7dff9a', hp: 48, song: 1, voice: 'medusa', x: 3200 },
  ]
  // ---- What they say
  const first = [
    ['madre', 'Lía, has recuperado mi voz. En este servidor todavía quedan recuerdos de antes del Colapso.'],
    ['lia', 'Eres tú. Suenas como en casa.'],
    ['madre', 'El reloj regula el reactor solar. Helios ató un titán a cada aguja. Son mi hermano Cronos y mis sobrinos, Atlas y Prometeo.'],
    ['lia', 'Nunca me dijiste que tuviéramos familia.'],
    ['madre', 'Helios rastrea los nombres en la red. Si te los decía, también te encontraría a ti.'],
    ['madre', 'Suéltalos. Rompe los tres sellos de cada prisión y vence a su carcelero. Empieza por Atlas, que es quien está más cerca. No se acordarán de ti: tendrás que contárselo tú.'],
  ]
  const calls = [
    [[0, '¿Quién anda ahí abajo? No hagas ruido. Si pierdo la cuenta, se cae el cielo.'], ['lia', '¿Qué cuentas?'], [0, 'No lo sé. Eso es lo que me quitaron.']],
    [[1, 'Llegas tarde. O pronto. Aquí es lo mismo: esta torre la construí yo.'], ['lia', '¿Tú hiciste el reloj?'], [1, 'Lo hice para que nadie se perdiera una puesta de sol. Mira en qué lo ha convertido Helios.']],
    [[2, '¡Eh, la de la máscara! Si vienes a ver cómo me come el pájaro, el espectáculo es al amanecer.'], ['lia', 'Vengo a que hoy no haya función.'], [2, 'Me caes bien. Cuidado con el suelo: está vivo.']],
    [[3, 'Vete. Todo el que viene a salvarme acaba de adorno.'], ['lia', '¿Quién te hizo esto?'], [3, 'El mismo sol que buscas. Yo cantaba en el templo de tu madre, y él no soportaba que alguien más brillara.'], [3, 'Si sigues, dame la espalda cuando se abra el ojo. No sé cerrarlo sola.']],
  ]
  const thanks = [
    [
      [0, 'El cielo... no se ha caído. Lo solté y no se ha caído.'],
      ['lia', 'Contabas a los de casa. Cada noche, para que no faltara nadie. Mi madre me lo cantaba así: Atlas, Prometeo, Cronos.'],
      [0, 'Y la pequeña, que todavía no tenía nombre. Eras tú.'],
      [0, 'Llévate mi mazo. He cargado con el mundo; puedo cargar con ir detrás de ti.'],
    ],
    [
      [1, 'Cada diente de esa rueda lo limé yo. Cada recuerdo que quemó también pasó por mis manos, Lía.'],
      ['lia', 'Sabes mi nombre.'],
      [1, 'Se lo oí a tu madre el día en que naciste. Escondí esa hora entre dos segundos, donde Helios no mira.'],
      ['lia', 'Entonces ayúdame a parar lo que empezaste.'],
      [1, 'Toma mi guadaña. Siega horas, no personas. A mí me costó siglos aprender la diferencia.'],
    ],
    [
      [2, 'Un amanecer entero sin que me arranquen nada. No sé qué hacer con las manos.'],
      ['lia', '¿Por qué robaste el fuego?'],
      [2, 'Para que la gente se viera la cara de noche. Helios cogió esa misma chispa y encendió el reloj con ella.'],
      ['lia', 'Mi madre decía que un nombre dicho junto al fuego dura más.'],
      [2, 'Eso se lo enseñé yo. Coge la antorcha, prima. Vamos a decir unos cuantos.'],
    ],
    [
      [3, 'Está... oscuro. Se ha cerrado. ¿Has sido tú?'],
      ['lia', 'Has sido tú. Yo solo he dejado de tenerte miedo.'],
      [3, 'Llevaba tanto tiempo sin que nadie se quedara a escucharme que empecé a hablar con las estatuas.'],
      ['lia', 'En el Refugio hay un fuego torcido y tres que no se callan. Ven.'],
      [3, 'Entonces llévate mi Égida. A mí me encerraba dentro. A ti te guardará las espaldas.'],
    ],
  ]
  const chats = [
    [
      [[0, '¿Has comido? Tu madre me mataría si te dejo pelear con el estómago vacío.'], ['lia', 'Llevas siglos sin verla.'], [0, 'Hay cosas que se notan en los hombros.']],
      [[0, 'Cronos no me mira a los ojos.'], ['lia', 'Cree que lo culpas del reloj.'], [0, 'Lo culpo de no pedir ayuda. Díselo tú, que a mí me sale gritando.']],
      [[0, 'Estamos los cuatro. Es la primera noche que no tengo que contar.'], ['lia', 'Cuenta igual. Me gusta oírlo.'], [0, 'Atlas, Prometeo, Cronos... Lía.']],
    ],
    [
      [[1, 'Te mueves como ella. Un paso antes de que pase el golpe.'], ['lia', 'Yo no la recuerdo peleando.'], [1, 'Eso es que ganaba deprisa.']],
      [[1, 'Prometeo hace chistes cuando tiene miedo. Atlas ordena piedras. ¿Y tú?'], ['lia', 'Yo sigo andando.'], [1, 'Entonces eres la más sensata de la familia.']],
      [[1, 'Cuando el reloj se rompa habrá que decidir si vuelve a salir el sol. Eso no puedo hacerlo por ti.'], ['lia', '¿Qué harías tú?'], [1, 'Lo mismo que la otra vez. Por eso no debo elegir yo.']],
    ],
    [
      [[2, 'He encendido la hoguera con una sola mano. Lo menciono por si alguien quiere aplaudir.'], ['lia', 'Ha quedado torcida.'], [2, 'Es fuego, prima. Está torcido por naturaleza.']],
      [[2, 'A Atlas le he dicho que descanse. Me ha contestado que está descansando de pie.'], ['lia', 'Déjalo. Creo que es feliz.'], [2, 'Lo sé. Por eso no me callo.']],
      [[2, 'Si mañana no me acuerdo de ti, cuéntame un chiste malo. Me fiaré enseguida.'], ['lia', 'Mañana te vas a acordar.'], [2, 'Dilo otra vez, más cerca del fuego.']],
    ],
    [
      [[3, 'Me siento lejos, por si acaso.'], ['lia', 'Atlas te ha guardado sitio en la primera piedra.'], [3, 'Lo he visto. La ha limpiado con la manga.']],
      [[3, 'A las serpientes les gusta Prometeo. Dicen que está calentito.'], ['lia', '¿Las serpientes hablan?'], [3, 'Todo el rato. Tú les caes bien porque no gritas.']],
      [[3, 'He ido a ver a los del jardín. Uno ha movido un dedo.'], ['lia', 'Cuando se pare el reloj, volverán todos.'], [3, 'Pues les debo una disculpa a cuarenta y dos personas. Iré ensayando.']],
    ],
  ]
  const council = [
    [1, 'Las tres agujas están sueltas. Detrás de esa puerta solo queda él.'],
    [0, 'Yo aguanto el techo. Tú ve hacia delante.'],
    [2, 'Y si se apaga la luz, me llevo la culpa. Tengo práctica.'],
    ['lia', 'Mi madre os calló para guardaros. Hoy voy a transmitir vuestros nombres por toda la red.'],
    [1, 'Entonces entra, sobrina. Esta vez no llegas tarde.'],
  ]
  const farewell = [
    [
      [0, 'Escucha. En la plaza están gritando nombres.'],
      [2, 'Y el sol, parado. Va a hacer falta mucho fuego. Qué lástima, con lo poco que me gusta.'],
      ['lia', 'La semilla se ha abierto. Sus raíces han llegado a las líneas del metro.'],
      [1, 'Los sensores marcan oxígeno en la superficie. Lía, podemos salir.'],
      ['lia', 'Quiero ver el cielo. El de verdad.'],
    ],
    [
      [2, 'Prima. ¿Sabes quiénes somos?'],
      ['lia', 'No. Pero estoy cansada, y con vosotros no tengo miedo.'],
      [0, 'Atlas, Prometeo, Cronos y Lía. Yo te lo cuento cada noche, hasta que se te quede.'],
      [1, 'La red guarda una copia de tu voz. Podemos empezar por ahí.'],
      ['lia', 'Entonces decidme otra vez vuestros nombres. Por el camino.'],
    ],
  ]

  const freed = new Set(),
    told = new Set()
  let talk = null,
    prize = null,
    help = 0,
    rocks = [],
    shocks = [],
    visits = [0, 0, 0, 0],
    ghost = null,
    liaPage = null
  const images = {}
  for (const f of ['titanes', 'talos', 'hidra', 'sombras']) (images[f] = new Image()).src = { titanes: '../arte/titanes.webp', talos: '../arte/talos.webp', hidra: '../arte/hidra.webp', sombras: '../arte/sombras.webp' }[f]
  const level = () => (trial || biomas.at()?.titan === undefined ? null : biomas.at())
  // Titans already free; Medusa is not one of the three hands of the clock.
  const titans = (list = freed) => [0, 1, 2].filter((n) => (list.has ? list.has(n) : list.includes(n))).length
  const inRefuge = () => !trial && !!biomas.at()?.refuge

  // ---- Saved game
  const slotName = 'titanomaquia-ecos-partida'
  let memo
  function save() {
    if (trial) return
    memo = { v: 1, cueva: subsuelo.inside() ? p.camp : null, galeria: linea.current()?.rail ?? null, camara: vigias.current()?.chamber ?? null, bells, memories: [...memories], relics: [...relics], heard: [...biomas.heard], freed: [...freed], told: [...told], quests: [...encargos.done], visits, bag: arsenal.pack() }
    keep(slotName, JSON.stringify(memo))
  }
  function saved() {
    if (memo !== undefined) return memo
    memo = null
    try {
      const o = JSON.parse(stored(slotName))
      if (o?.v === 1 && [o.memories, o.relics, o.heard, o.freed, o.told, o.visits, o.bag?.got, o.bag?.arms, o.bag?.open].every(Array.isArray)) memo = o
    } catch {}
    return memo
  }
  function forget() {
    memo = null
    try {
      localStorage.removeItem(slotName)
    } catch {}
  }
  function reset() {
    encargos.reset()
    freed.clear()
    told.clear()
    visits = [0, 0, 0, 0]
    help = 0
    arsenal.reset()
  }
  function resume() {
    const o = saved()
    if (!o) return
    trial = null
    ascent = null
    reset()
    relics.clear()
    biomas.reset()
    memories.clear()
    cleared = false
    bells = clamp(floor(o.bells) || 0, 0, 2)
    for (const m of o.memories) if (whispers.some((q) => q[3] === m)) memories.add(m)
    for (const r of o.relics) relics.add(r)
    for (const h of o.heard) biomas.heard.add(h)
    for (const t of o.told) told.add(t)
    for (const q of encargos.list) if (o.quests?.includes?.(q.id)) encargos.done.add(q.id)
    for (const n of o.freed) if (places[n]) freed.add(n)
    visits = places.map((_, i) => floor(o.visits[i]) || 0)
    arsenal.unpack(o.bag)
    for (const n of freed) if (n < 3) arsenal.has.arms.add(n + 1)
    if (subsuelo.valid(o.cueva)) subsuelo.restore(o.cueva)
    else if (Number.isInteger(o.galeria) && linea.routes[o.galeria]) linea.enter(o.galeria, true)
    else vigias.resume(o)
    chime()
  }
  const summary = () => {
    const o = saved()
    if (subsuelo.valid(o.cueva)) return subsuelo.camps[o.cueva][1] + '   ·   ' + subsuelo.count(o.told) + ' / 3 semillas'
    if (linea.routes[o.galeria]) return linea.routes[o.galeria].name + '   ·   ' + o.told.filter(k => String(k).startsWith('resina')).length + ' / 9 engranajes'
    if (vigias.chambers[o.camara]) return vigias.chambers[o.camara].name + '   ·   ' + (o.told.includes('duelo' + o.camara) ? 'Sala del vigía' : o.told.includes('faro' + o.camara) ? 'Segundo tramo' : 'Entrada')
    return `${titans(o.freed)} / 3 titanes   ·   ${o.memories.length} recuerdos   ·   ${floor(o.bag.ecos) || 0} ecos`
  }
  const stats = () => [
    [arsenal.has.ecos, 'Ecos'],
    [memories.size + ' / 7', 'Recuerdos'],
    [titans() + ' / 3', 'Titanes'],
    [arsenal.has.got.size + ' / 12', 'Habilidades'],
    [arsenal.has.open.size + ' / ' + arsenal.chests.length, 'Cofres'],
    [encargos.done.size + ' / 6', 'Encargos'],
    [biomas.places.filter((q) => memories.has(q.tale[0])).length + ' / 4', 'Lugares ocultos'],
  ]
  function goal() {
    if (subsuelo.inside()) return subsuelo.goal()
    if (linea.current()) return linea.target(linea.current())
    const chamber = vigias.current()
    if (chamber) return chamber.name + '   ·   ' + (boss ? 'Vence a ' + chamber.who : vigias.target(chamber))
    if (bells === 2 && !vigias.has(2) && !biomas.at() && !area) return 'Entra en el Archivo por la esclusa de la ciudad.'
    if (encargos.active()) return encargos.now.quest.rule
    if (vigias.delivery()) return 'Entrega las cartas junto a la hoguera para despertar a Lumbre.'
    const q = level()
    if (q?.titan === 3) return freed.has(3) ? 'El jardín está en calma. Vuelve a la puerta cuando quieras.' : 'Rompe los tres sellos y enfréntate a Medusa. Cuando abra los ojos, dale la espalda.'
    if (q) return freed.has(q.titan) ? `${who[q.titan][0]} ya es libre. Vuelve a la puerta cuando quieras.` : `Rompe los tres sellos y vence a ${jailers[q.titan].name} para liberar a ${who[q.titan][0]}.`
    if (biomas.at() && !inRefuge()) return 'Reúne las tres voces perdidas para despertar un recuerdo.'
    if (area === 2) return cleared ? 'Decide el destino del reloj.' : 'Vence a Helios.'
    if (!bells) return 'Busca la campana del invernadero, al este. Dalia guarda el camino al vivero.'
    if (bells === 1) return 'Vuelve a la ciudad y cruza el abismo del oeste con el Velo.'
    return titans() < 3 ? 'Desde el Refugio, tras la esclusa de la ciudad, libera a los tres titanes.' : 'Los titanes son libres. Abre el reloj desde el Refugio.'
  }

  // ---- Dialogues
  function say(lines, then) {
    talk = { lines, i: 0, then, t: time }
    scene = 'charla'
    keys = {}
    pressed = {}
    note(440, 0.8)
  }
  function next(all) {
    if (!all && ++talk.i < talk.lines.length) {
      talk.t = time
      return note(494 + 40 * (talk.i % 3), 0.35, 0.07)
    }
    const { then } = talk
    talk = null
    scene = 'play'
    then?.()
  }
  function once(id, lines, then) {
    if (told.has(id)) return then?.()
    told.add(id)
    say(lines, then)
  }

  // ---- Doors and visits
  function enterRefuge(x = 330) {
    arsenal.gather()
    biomas.visit(refuge, x)
    save()
    once('refugio', first)
  }
  function enterLevel(n) {
    arsenal.gather()
    save()
    biomas.visit(places[n], 96)
    once('llamada' + n, calls[n])
  }
  function interact() {
    if (trial || !p.ground || p.y !== 590) return null
    const near = (x, r = 70) => abs(p.x - x) < r
    if (encargos.active()) return null
    if (level() && near(96)) return ['Volver al Refugio', () => enterRefuge(gates[level().titan])]
    if (!inRefuge()) return null
    if (near(110)) return ['Volver a la ciudad', () => (arsenal.gather(), room(0, 1050))]
    if (near(476, 66) && vigias.delivery()) return ['Entregar las cartas', vigias.deliver]
    if (near(330)) return ['Armas y habilidades', () => arsenal.open()]
    for (let n = 0; n < 3; n++) {
      if (near(gates[n])) return ['Entrar', () => enterLevel(n)]
      if (freed.has(n) && near(gates[n] + 150, 66)) return ['Hablar con ' + who[n][0], () => chat(n)]
    }
    if (near(gates[3])) return titans() ? ['Entrar', () => enterLevel(3)] : ['Mirar', () => say([['madre', 'Más allá solo hay estatuas. No vayas sola: libera antes a un titán.']])]
    if (freed.has(3) && near(gates[3] + 150, 66)) return ['Hablar con Medusa', () => chat(3)]
    if (near(1790, 90))
      return titans() === 3
        ? ['Abrir el reloj', () => once('consejo', council, () => (arsenal.gather(), save(), room(2, 170), viaje.present('Helios', 'El que quema la memoria del mundo', '#ffb35c'), viaje.open(3)))]
        : ['Leer el sello', () => say([['madre', `Tres agujas cierran esta puerta. Aún quedan cadenas: libera a ${[0, 1, 2].filter((n) => !freed.has(n)).map((n) => who[n][0]).join(' y a ').replace(/ y a (?=.* y a )/, ', a ')}.`]])]
  }
  function chat(n) {
    const k = clamp(visits[n], 0, freed.size - 1),
      quest = encargos.next(n)
    // What was already said is not repeated before a task.
    if (quest && told.has('charla' + n + k)) return encargos.offer(n)
    told.add('charla' + n + k)
    visits[n] = min(2, k + 1)
    say(chats[n][k], () => {
      save()
      encargos.offer(n)
    })
  }
  function target() {
    if (encargos.active()) return encargos.target()
    if (vigias.delivery()) return 'Correo   ·   Junto a la hoguera'
    if (inRefuge()) return titans() === 3 ? 'Abre el reloj  •  Este' : 'Siguiente prisión  •  ' + who[viaje.nextPrison()][0]
    const n = biomas.count(level())
    return freed.has(level().titan) ? (level().titan === 3 ? 'Jardín en calma' : 'Titán libre') + '  •  Vuelve a la puerta' : n < 3 ? 'Sellos rotos  •  ' + n + ' / 3' : boss ? '' : (level().titan === 3 ? 'Medusa' : 'El carcelero') + ' espera  •  Este'
  }
  const barred = () => level() && !freed.has(level().titan) && biomas.count(level()) < 3

  // ---- Every step
  function clear() {
    medusa.clear()
    rocks = []
    shocks = []
    ghost = prize = null
    encargos.stop()
  }
  function step() {
    if (trial) return
    if (ghost && !--ghost.t) ghost = null
    for (const s of shocks) {
      s.x += s.dir * 8.4
      s.t--
      if (s.t % 3 === 0) vida.puff(s.x, 590, 1, s.dir, 44)
      // The first steps do not hurt: there is time to jump next to the blow.
      if (s.t < 80 && abs(s.x - p.x) < 28 && p.y > 552 && p.y < 600) damage(s.x)
    }
    shocks = shocks.filter((s) => s.t > 0)
    for (const r of rocks) {
      if (++r.t < 56) continue
      if (r.t === 56) note(150, 0.4, 0.2, 'triangle', 0, 50)
      const y = r.y - 420 + (r.t - 56) * 30
      if (abs(p.x - r.x) < 38 && abs(p.y - 40 - y) < 52) damage(r.x)
      if (y >= r.y - 20) {
        r.gone = true
        shake = max(shake, 5)
        vida.rubble(r.x, r.y, 7)
        vida.puff(r.x, r.y, 3, 0, 60)
      }
    }
    rocks = rocks.filter((r) => !r.gone)
    helpers()
    const q = level()
    if (!q) return
    if (q.trick === 'rocks' && !boss && !encargos.active()?.arena && p.ground && clock % 165 === 120) for (const d of [0, p.dir * 170]) rocks.push({ x: p.x + d, y: p.y, t: 0 })
    if (q.trick === 'hours') swing(q)
    if (barred()) p.x = min(p.x, 2470)
    else if (!freed.has(q.titan) && !boss && !prize && p.x > 2580 && p.y > 480) wake(q.titan)
    if (boss) p.x = clamp(p.x, 2440, 3560)
  }
  // Platforms on a pendulum carry whoever stands on them.
  function swing(q) {
    for (const t of q.tiles) {
      if (t[3] !== 'move') continue
      t.home ||= [t[0], t[1]]
      const a = sin(clock * 0.021 + t.home[0]),
        x = t.home[0] + t[4] * a,
        y = t.home[1] + t[5] * a,
        on = p.ground && p.y === t[1] && p.x > t[0] - 8 && p.x < t[0] + t[2] + 8
      if (on) {
        p.x += x - t[0]
        p.y = y
      }
      t[0] = x
      t[1] = y
    }
  }
  // `part`: how much of its life it comes with
  function wake(n, part = 1) {
    const j = jailers[n],
      hp = Math.round(j.hp * part)
    boss = { ...j, hp, jailer: n, max: hp, y: n === 2 ? 330 : 590, dir: -1, hit: 0, stage: 'rest', t: 110, turn: 0, marks: [], awe: 60 }
    shots = []
    rocks = []
    shake = 10
    note(92, 1.3, 0.34, 'triangle', 0, 40)
    viaje.present(j.name, ['Carcelero de Atlas  •  Bronce que Helios puso a vigilar el cielo', 'Carcelera de Cronos  •  Cada cabeza muerde una hora', 'Carcelera de Prometeo  •  Vuelve con cada amanecer', 'La voz del templo  •  Cuando abra los ojos, dale la espalda'][n], n === 3 ? places[3].hue : who[n][1])
  }
  const wild = (b) => b.hp <= b.max / 2
  function strikeMarks(b, n, gap) {
    b.marks = []
    for (let i = 0; i < n; i++) {
      const x = clamp(p.x + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * gap, 2450, 3550)
      rocks.push({ x, y: 590, t: 0 })
    }
  }
  const quake = (x) => {
    for (const dir of [-1, 1]) shocks.push({ x: x + dir * 50, dir, t: 90 })
    shake = 9
    vida.rubble(x, 590, 9)
    note(110, 0.6, 0.34, 'triangle', 0, 36)
  }
  function guard(b) {
    if (b.hit) b.hit--
    if (wild(b) && !b.wild) {
      b.wild = true
      b.awe = 66
      b.stage = 'rest'
      b.t = 40
      b.tilt = 0
      if (b.jailer === 2) b.y = 330
      shots = []
      shake = 14
      freeze = 5
      note(370, 0.9, 0.12, 'triangle', 0.1, 92)
      guia.say(b.name + ' se desata', 90)
    }
    if (b.awe) return b.awe--
    b.t--
    const dx = p.x - b.x
    if (b.stage === 'rest' || b.stage === 'low') b.dir = dx < 0 ? -1 : 1
    ;[talos, hydra, aelo, medusa.fight][b.jailer](b, dx)
    const idle = b.stage === 'rest'
    if ((b.jailer === 2 ? b.stage === 'dive' : true) && abs(p.x - b.x) < 44 && abs(p.y - b.y) < 86) damage(b.x, false, idle)
  }
  const rest = (b, n) => {
    b.stage = 'rest'
    b.t = b.wild ? floor(n * 0.7) : n
  }
  function talos(b, dx) {
    if (b.stage === 'rest') {
      if (abs(dx) > 165) b.x += b.dir * (b.wild ? 2.6 : 1.8)
      if (b.t > 0) return
      b.stage = b.turn++ % 3 === 1 ? 'rain' : 'slam'
      b.t = b.stage === 'slam' ? 48 : 60
      if (b.stage === 'rain') strikeMarks(b, b.wild ? 6 : 4, 150)
      note(122, 0.8, 0.2, 'triangle', 0, 245)
    } else if (b.t <= 0) {
      if (b.stage === 'slam') {
        quake(b.x)
        if (abs(dx) < 150 && p.y > 500) damage(b.x)
        // Loose, it strikes twice.
        if (b.wild && !b.twice) {
          b.twice = true
          b.t = 40
          return
        }
        b.twice = false
      }
      rest(b, 84)
    }
  }
  function hydra(b, dx) {
    if (b.stage === 'rest') {
      b.x += clamp(dx * 0.004, -0.8, 0.8)
      if (b.t > 0) return
      b.stage = ['spit', 'bite', 'spit', 'rain'][b.turn++ % (b.wild ? 4 : 2)]
      b.t = { spit: 44, bite: 48, rain: 50 }[b.stage]
      if (b.stage === 'rain') strikeMarks(b, 5, 170)
      note(196, 0.7, 0.16, 'sine', 0, 330)
    } else if (b.stage === 'spit' && b.t <= 0) {
      const y = 460,
        a = Math.atan2(p.y - 42 - y, dx),
        n = b.wild ? 5 : 3
      for (let i = 0; i < n; i++) {
        const q = a + (i - (n - 1) / 2) * 0.24
        shots.push({ x: b.x + b.dir * 60, y, vx: cos(q) * 6, vy: sin(q) * 6, t: 170 })
      }
      note(516, 0.25, 0.12, 'sine', 0, 144)
      rest(b, 78)
    } else if (b.stage === 'bite' && b.t <= 0) {
      b.stage = 'lunge'
      b.t = 20
      shake = 6
      note(300, 0.4, 0.26, 'triangle', 0, 60)
    } else if (b.stage === 'lunge') {
      const far = 380 * sin((PI * (20 - b.t)) / 20)
      if (dx * b.dir > 0 && dx * b.dir < far + 40 && p.y > 505) damage(b.x)
      if (b.t <= 0) rest(b, 86)
    } else if (b.t <= 0) rest(b, 80)
  }
  function aelo(b, dx) {
    if (b.stage === 'rest') {
      b.x += clamp(p.x - b.dir * 250 - b.x, -4, 4)
      b.y += (330 + 24 * sin(clock * 0.06) - b.y) * 0.08
      b.x = clamp(b.x, 2470, 3530)
      if (b.t > 0) return
      b.stage = b.turn++ % 3 === 1 ? 'feathers' : 'aim'
      b.t = b.stage === 'aim' ? 42 : 40
      note(784, 0.5, 0.12, 'sawtooth', 0, 392)
    } else if (b.stage === 'aim') {
      if (b.t > 20) {
        b.tx = clamp(p.x, 2480, 3520)
        b.dir = b.tx < b.x ? -1 : 1
      }
      if (b.t > 0) return
      Object.assign(b, { stage: 'dive', t: 34, x0: b.x, y0: b.y })
    } else if (b.stage === 'dive') {
      const u = 1 - b.t / 34
      b.x = b.x0 + (b.tx - b.x0) * u
      b.y = b.y0 + (590 - b.y0) * u * u
      if (b.t > 0) return
      quake(b.x)
      if (b.wild && !b.twice) {
        b.twice = true
        b.stage = 'aim'
        b.t = 40
        b.y = 420
        return
      }
      b.twice = false
      b.stage = 'low'
      b.t = 125
    } else if (b.stage === 'low') {
      if (b.t <= 0) rest(b, 70)
    } else if (b.t <= 0) {
      const n = b.wild ? 7 : 4,
        a = Math.atan2(p.y - 42 - b.y, dx)
      for (let i = 0; i < n; i++) {
        const q = a + (i - (n - 1) / 2) * 0.22
        shots.push({ x: b.x, y: b.y - 40, vx: cos(q) * 6.4, vy: sin(q) * 6.4, t: 170 })
      }
      note(660, 0.25, 0.12, 'sine', 0, 220)
      rest(b, 60)
    }
  }
  function defeated(b) {
    const n = b.jailer
    boss = null
    shots = []
    rocks = []
    shocks = []
    freeze = 12
    p.inv = 200
    chime()
    if (encargos.active()) return encargos.felled(b)
    arsenal.scatter(b.x, b.y - 90, 60)
    vida.puff(b.x, b.y, 8, 0, 110)
    prize = { n, t: 110, x: b.x }
  }
  function finish() {
    if (!prize || prize.done || --prize.t > 0) return
    const { n } = prize
    prize.done = true
    say(thanks[n], () => {
      freed.add(n)
      arsenal.gather()
      if (n < 3) arsenal.give(n + 1)
      p.hp = life()
      save()
      scene = 'premio'
      prize = { n, t: 0, done: true, show: true }
      chime()
    })
  }
  function claim() {
    const { n } = prize
    prize = null
    enterRefuge(gates[n] + 40)
    viaje.bridge(n)
  }
  // Against Helios, unleashed, each titan comes once.
  function helpers() {
    if (area !== 2 || !boss || boss.jailer !== undefined || !boss.roused || titans() < 3) return
    if (boss.awe) return (help = 0)
    help++
    const at = { 30: 0, 330: 1, 630: 2 }[help]
    if (at === undefined) return
    ghost = { n: at, t: 120, x: clamp(p.x - p.dir * 120, 90, 1190) }
    if (at === 0) p.guard = min(3, p.guard + 2)
    if (at === 1) boss.held = 150
    if (at === 2) {
      p.hp = min(life(), p.hp + 3)
      p.energy = 100
    }
    guia.say(['Atlas: «Yo aguanto. Tú golpea.»', 'Cronos: «Te regalo un instante.»', 'Prometeo: «¡Arriba, prima!»'][at], 130)
    burst(ghost.x, 520, who[at][1], 40, 9)
    note(330 + at * 110, 1, 0.2, 'sine', 0, 880)
  }

  // ---- Drawing
  // k: height of the figure in units of the sheet
  function titan(n, x, y, k, dir = 1) {
    if (n === 3) return medusa.figure(x, y, k * 1.72, dir, { calm: 1 })
    if (!images.titanes.naturalWidth) return
    push(x, y + 1.5 * sin(time * 0.05 + n * 2), dir * k, k)
    c.drawImage(images.titanes, n * 450, 0, 450, 440, -225, -400, 450, 440)
    pop()
  }
  // Painted pieces of the champions of El asalto al Olimpo: x, y, w, h in the sheet, pivot and scale
  const rigs = {
    talos: { head: [367, 0, 156, 326, 81, 240, 0.4], torso: [527, 0, 317, 264, 159, 140, 0.38], arm: [0, 0, 143, 383, 72, 64, 0.32], leg: [147, 0, 216, 348, 69, 40, 0.222] },
    hidra: { head: [1015, 0, 328, 204, 129, 139, 0.3], open: [0, 0, 328, 273, 129, 139, 0.3], neck: [0, 277, 407, 98, 3, 49, 0.285], body: [332, 0, 679, 247, 470, 173, 0.303] },
    sombras: { harpy: [517, 0, 217, 306, 135, 192, 0.33], wing: [168, 0, 345, 274, 319, 62, 0.3] },
  }
  function part(sheet, name, px, py, turn, sx = 1, sy = 1) {
    const [x, y, w, h, u, v, k] = rigs[sheet][name]
    push(px, py, k * sx, k * sy, turn)
    c.drawImage(images[sheet], x, y, w, h, -u, -v, w, h)
    pop()
  }
  function neck(x0, y0, x1, y1, bend) {
    const n = 8,
      [nx, ny, nw, nh] = rigs.hidra.neck,
      at = (t) => [x0 + (x1 - x0) * t + bend * sin(PI * t), y0 + (y1 - y0) * t],
      slice = nw / n
    for (let i = 0; i < n; i++) {
      const [x, y] = at(i / n),
        [u, v] = at((i + 1) / n),
        long = hypot(u - x, v - y),
        w = 32 - i * 0.8
      push(x, y, 1, 1, Math.atan2(v - y, u - x))
      c.drawImage(images.hidra, nx + i * slice, ny, slice, nh, -2, -w / 2, long + 4, w)
      pop()
    }
  }
  function jailer(b) {
    if (b.jailer === 3) return medusa.draw(b)
    const file = ['talos', 'hidra', 'sombras'][b.jailer]
    push(b.x, b.y, b.dir * [1.55, 1.7, 2.3][b.jailer], [1.55, 1.7, 2.3][b.jailer])
    glow(0, -72, 130, b.wild ? rose : b.hue, 0.45)
    if (!images[file].naturalWidth) return pop()
    const aim = b.stage !== 'rest' && b.stage !== 'low'
    if (b.jailer === 0) {
      const lift = b.awe ? 0.8 : b.stage === 'slam' ? clamp((48 - b.t) / 20, 0, 1) * (b.t < 6 ? b.t / 6 : 1) : b.stage === 'rain' ? 0.75 : 0,
        walk = b.stage === 'rest' && !b.awe && !b.held ? sin(time * 0.13) * 12 : 0,
        arm = (x, turn) => {
          part('talos', 'arm', x, -108, turn)
        }
      arm(-48, 0.22 + 2.18 * lift + walk * 0.02)
      for (const d of [-1, 1]) part('talos', 'leg', d * 23 - 2, -66, -d * walk * 0.022)
      part('talos', 'head', 0, -140, 0.02 * sin(time * 0.04))
      part('talos', 'torso', 0, -92, 0)
      glow(1, -96, 44, aim ? '#ff5a3a' : '#ff9a51', 0.8)
      star(1, -96, 13)
      arm(50, -0.14 - 2.36 * lift - walk * 0.02)
    } else if (b.jailer === 1) {
      const t = time * (b.held ? 0 : 1),
        reach = b.stage === 'lunge' ? sin((PI * (20 - b.t)) / 20) : 0,
        up = b.stage === 'bite' || b.stage === 'spit' || b.awe ? 1 : 0
      part('hidra', 'body', 0, 0, 0)
      for (const j of [-1, 1, 0]) {
        const u = j * 56 - up * 14 + sin(t * 0.067 + j) * 9 + reach * (j ? 110 : 190),
          v = -146 + abs(j) * 42 + 9 * sin(t * 0.086 + j) - 16 * up + reach * (j ? 50 : 104)
        neck(9 + j * 13, -14, u - 8, v + 5, j * 22 - 20)
        if (up) glow(u + 36, v + 12, 44, '#63ffd9', 0.9)
        part('hidra', aim || b.awe ? 'open' : 'head', u, v, -up * 0.24 + reach * 0.3)
        glow(u + 17, v - 8, 18, aim ? rose : '#fff0a0', 0.8)
      }
      glow(11, 1, 40, '#63ffd9', 0.75)
      star(11, 1, 11)
    } else {
      const low = b.stage === 'low',
        dive = b.stage === 'dive',
        flap = low ? 0.2 : sin(time * (dive ? 0.5 : 0.24)) * (b.held ? 0 : 1),
        up = b.stage === 'aim' || b.stage === 'feathers' || b.awe ? 1 : 0
      push(0, low ? -30 : -44, 1, 1, dive ? 0.6 : 0.05 - 0.36 * up)
      part('sombras', 'wing', -2, -12, 0.85 + 0.5 * flap, 0.8, 0.8)
      part('sombras', 'harpy', 0, 0, 0)
      part('sombras', 'wing', -6, -4, 0.45 + 0.6 * flap)
      if (aim) glow(9, -29, 22, rose, 1)
      pop()
      if (low) for (let i = 0; i < 3; i++) star(26 * cos(time * 0.08 + i * 2.1), -88 + 6 * sin(time * 0.08 + i * 2.1), 7, gold)
    }
    pop()
  }
  function warnings(b) {
    if (b.jailer === 3) medusa.warnings(b)
    if (b.stage === 'bite') {
      const k = clamp((48 - b.t) / 48, 0, 1)
      for (let i = 0; i < 6; i++) {
        alpha(0.25 + 0.6 * ((k * 2 + 1 - i / 6) % 1))
        push(b.x + b.dir * (110 + i * 56), 545, b.dir * 2, 2)
        art('M-7 -14L9 0L-7 14L-1 0Z', rose, ink, 1.6)
        pop()
        pop()
      }
    }
    if (b.stage === 'aim' && b.tx) mark(b.tx, 590, clamp(1 - b.t / 42, 0, 1))
  }
  function mark(x, y, k) {
    push(x, y - 2, 1, 0.26)
    oval(0, 0, 50, 50, '#c4123a55', ink, 8)
    oval(0, 0, 50, 50, null, rose, 5)
    oval(0, 0, max(1, 50 * (1 - k)), max(1, 50 * (1 - k)), null, ivory, 5)
    pop()
  }
  function seal(x, y, i) {
    const v = y - 62 + 6 * sin(time * 0.05 + i),
      { hue } = biomas.at()
    glow(x, v, 100, hue, 0.8)
    push(x, v, 1, 1, time * 0.012)
    oval(0, 0, 34, 34, '#0c1026d8', ink, 9)
    oval(0, 0, 34, 34, null, hue, 4)
    for (let k = 0; k < 4; k++) {
      c.rotate(PI / 2)
      art('M27 -8L42 -5L45 0L42 5L27 8Z', '#6b7891', ink, 3)
    }
    pop()
    star(x, v, 21, ivory)
  }
  function world() {
    if (trial) return
    for (const r of rocks) {
      if (r.t < 56) mark(r.x, r.y, r.t / 56)
      else {
        push(r.x, r.y - 420 + (r.t - 56) * 30, 1, 1, r.t * 0.2)
        art('M-30 -8L-16 -30L12 -31L31 -10L28 17L6 31L-20 25Z', grad(0, -30, 0, 30, biomas.at()?.look.top || '#998', biomas.at()?.look.dark || '#223'), ink, 5)
        pop()
      }
    }
    for (const s of shocks) {
      glow(s.x, 575, 60, boss?.hue || gold, 0.8)
      push(s.x, 590, s.dir, 1)
      art('M-34 0Q-12 -8 -6 -46Q8 -30 6 -20Q18 -26 20 -34Q34 -14 26 0Z', boss?.hue || gold, ink, 4)
      art('M-14 0Q0 -8 2 -26Q12 -12 12 0Z', ivory)
      pop()
    }
    medusa.world()
    if (ghost) {
      alpha(min(1, ghost.t / 25, (121 - ghost.t) / 12) * 0.92)
      titan(ghost.n, ghost.x, 590, 0.46, boss && boss.x < ghost.x ? -1 : 1)
      pop()
    }
    const q = level()
    if (q) {
      biomas.gate(96, 590, refuge, true)
      q.voices.forEach(([x, y], i) => biomas.heard.has(q.n * 3 + i) || seal(x, y, i))
      if (barred() && cam > 1100) {
        rect(2492, 0, 44, 590, grad(2492, 0, 2536, 0, q.hue + '00', q.hue + 'b0', q.hue + '00'))
        for (let i = 0; i < 9; i++) star(2514 + 8 * sin(time * 0.05 + i), 590 - ((time * 1.4 + i * 66) % 590), 13, ivory)
      }
      if (q.titan < 3 && !freed.has(q.titan) && !prize?.show) {
        // The prisoner, in chains
        if (!boss || boss.jailer === undefined || boss.hp > 0) captive(q)
      }
    }
    if (inRefuge()) home()
  }
  function captive(q) {
    const x = 3440,
      loose = !!prize
    if (abs(x - cam - 640) > 900) return
    glow(x, 480, 190, q.hue, 0.5)
    if (!loose) for (const d of [-1, 1]) for (let i = 0; i < 15; i++) oval(x + d * (30 + i * 13), 470 - i * 34, 8, 13, null, i % 2 ? '#8b93ad' : '#5c637e', 5, d * -0.35)
    titan(q.titan, x, 590, 0.46, -1)
    if (!loose) for (const y of [470, 520]) oval(x, y, 52, 13, null, '#8b93ad', 7)
  }
  function home() {
    biomas.gate(110, 590, { area: 0, hue: ice, image: bg[0] }, false, 0.8)
    // The fire of Prometeo's hearth
    glow(330, 540, 260, gold, 0.6)
    for (const d of [-1, 1]) art(`M${330 + d * 52} 590L${330 - d * 40} 566L${330 - d * 44} 556L${330 + d * 58} 578Z`, '#4a3024', ink, 4)
    for (const d of [-24, 24, 0]) vida.fire(330 + d, 580, 120 - abs(d) * 1.6, 'fuego', 0, d)
    marco.say('Hoguera', 330, 404, 22, ivory)
    for (let n = 0; n < 3; n++) {
      biomas.gate(gates[n], 590, places[n], false, 1, freed.has(n))
      marco.say(places[n].name, gates[n], 330, 22, places[n].hue)
      if (n === viaje.nextPrison()) art(`M${gates[n] - 15} ${288 + 6 * sin(time * 0.1)}h30l-15 22Z`, '#ff5470', ink, 4)
      if (!freed.has(n)) continue
      titan(n, gates[n] + 150, 590, 0.42, p.x < gates[n] + 150 ? -1 : 1)
      encargos.sign(n, gates[n] + 150, 372)
    }
    biomas.gate(gates[3], 590, places[3], false, 1, freed.has(3))
    marco.say(places[3].name, gates[3], 330, 22, places[3].hue)
    if (freed.has(3)) titan(3, gates[3] + 150, 590, 0.42, p.x < gates[3] + 150 ? -1 : 1)
    monument(1790, false, titans() < 3)
    marco.say('El reloj', 1790, 262, 22, gold)
    for (let n = 0; n < 3; n++) star(1750 + n * 40, 300, 15, freed.has(n) ? who[n][1] : '#45516a')
  }
  // The titans already free stand by Lía on the title.
  function companions() {
    const list = saved()?.freed || []
    list.filter((n) => n < 3).forEach((n, i) => titan(n, 1012 + i * 104, 590, 0.46, -1))
  }
  function portrait(id, x, y, lit) {
    alpha(lit ? 1 : 0.42)
    if (id === 'lia') {
      glow(x, y - 170, 230, ice, 0.4)
      // On its own page, so that when it fades it does so as a single figure
      const screen = c
      c = (liaPage ||= Object.assign(document.createElement('canvas'), { width: 700, height: 560 }).getContext('2d'))
      try {
        c.clearRect(0, 0, 700, 560)
        lia(320, 520, 1, 3.1)
      } finally {
        c = screen
      }
      c.drawImage(liaPage.canvas, x - 320, y - 520)
    } else if (String(id).startsWith('vigia')) {
      vigias.portrait(Number(id.slice(5)), x, y)
    } else if (id === 'madre') {
      tierra.mother(x, y)
    } else if (id === 'helios') {
      glow(x, y - 180, 300, who[id][1], 0.9)
      push(x, y - 180, 1, 1, time * 0.004)
      for (const r of [96, 122]) oval(0, 0, r, r, null, who[id][1], 3)
      for (let i = 0; i < 12; i++) {
        c.rotate(PI / 6)
        star(0, 122, i % 3 ? 8 : 18, ivory)
      }
      pop()
      star(x, y - 180, 74 + 6 * sin(time * 0.05), ivory)
    } else {
      glow(x, y - 170, 260, who[id][1], 0.5)
      titan(id, x, y, 1.02, -1)
    }
    pop()
  }
  function talkScreen() {
    const [id, words] = talk.lines[talk.i],
      other = talk.lines.map(([k]) => k).filter((k) => k !== 'lia').sort((a, b) => (a === id ? -1 : b === id ? 1 : 0))[0],
      [name, hue] = who[id],
      k = clamp((time - talk.t) / 14, 0, 1)
    rect(0, 0, 1280, 720, grad(0, 0, 0, 720, '#060a1a8c', '#060a1af2'))
    portrait('lia', 220, 500, id === 'lia')
    if (other !== undefined) portrait(other, 1050, 500, id !== 'lia')
    marco.plate(640, 584, 1180, 200, false, hue)
    marco.plate(id === 'lia' ? 200 : 1080, 484, 250, 50, true, hue)
    marco.say(name, id === 'lia' ? 200 : 1080, 485, 27, hue, { room: 220 })
    alpha(k)
    const lines = wrap(words, 1060, 28)
    lines.forEach((l, i) => marco.say(l, 640, 584 + (i - (lines.length - 1) / 2) * 39, 28, ivory, { face: 'Georgia' }))
    pop()
    marco.say(touch ? 'Toca para continuar' : 'Intro   Continuar          Esc   Saltar', 640, 703, 19, '#c6cbe0', { face: 'Georgia' })
  }
  function wrap(words, wide, size) {
    push()
    c.font = `600 ${size}px Georgia, serif`
    const lines = ['']
    for (const w of words.split(' ')) {
      const line = lines[lines.length - 1]
      if (line && c.measureText(line + ' ' + w).width > wide) lines.push(w)
      else lines[lines.length - 1] = line + (line ? ' ' : '') + w
    }
    pop()
    return lines
  }
  function shieldArt(x, y, k) {
    push(x, y, k)
    oval(0, 0, 104, 104, grad(-80, -90, 80, 90, '#fffbd0', '#d9a04a', '#5d3a12'), ink, 9)
    oval(0, 0, 82, 82, grad(-60, -70, 60, 70, '#e2ffd6', '#3f9a68', '#0b2a22'), ink, 5)
    for (let i = 0; i < 16; i++) {
      c.rotate(PI / 8)
      oval(0, 93, 5, 5, ivory, '#7a4a18', 2)
    }
    art('M0 -62C34 -62 50 -34 46 -2C42 34 20 58 0 70C-20 58 -42 34 -46 -2C-50 -34 -34 -62 0 -62Z', '#06140f', ink, 5)
    for (const d of [-1, 1]) {
      art(`M${d * 8} 2Q${d * 22} -18 ${d * 38} -14Q${d * 32} 10 ${d * 14} 10Z`, '#7dff9a', '#d8ffc9', 2)
      glow(d * 23, -3, 26, '#7dff9a', 0.7)
      for (let i = 0; i < 3; i++) art(`M${d * (8 + i * 12)} -52Q${d * (20 + i * 20)} -84 ${d * (40 + i * 16)} ${-66 + i * 18}Q${d * (30 + i * 12)} ${-58 + i * 12} ${d * (22 + i * 9)} ${-44 + i * 8}Z`, i % 2 ? '#1f6b4b' : '#63c987', ink, 3)
    }
    pop()
  }
  function prizeScreen() {
    const { n } = prize,
      w = n < 3 ? arsenal.weapons[n + 1] : { name: 'La Égida', hue: '#7dff9a', line: 'El escudo de quien ya no tiene miedo', power: 'Reflejo', use: 'Golpea un disparo y volverá contra quien lo lanzó' }
    rect(0, 0, 1280, 720, '#060a1ae8')
    glow(640, 350, 420, w.hue, 0.6)
    push(640, 350, 1, 1, time * 0.003)
    for (const r of [170, 196]) oval(0, 0, r, r, null, w.hue + '99', 3)
    for (let i = 0; i < 24; i++) {
      c.rotate(PI / 12)
      star(0, 196, i % 4 ? 6 : 15, ivory)
    }
    pop()
    titan(n, 230, 560, 0.95)
    if (n === 3) shieldArt(640, 350, 1.25)
    else {
      push(570, 370, 2.9, 2.9, -0.42)
      arsenal.blade(n + 1)
      pop()
    }
    marco.say(who[n][0] + ' es libre', 640, 70, 26, w.hue, { track: 2 })
    marco.headline(w.name, 640, 130, 60)
    marco.say(w.line, 1040, 280, 25, ivory, { face: 'Georgia', room: 420 })
    marco.say('Poder: ' + w.power, 1040, 330, 27, w.hue, { room: 420 })
    marco.say(w.use, 1040, 372, 23, ivory, { face: 'Georgia', room: 420 })
    marco.say(n === 3 ? 'Siempre va contigo' : 'Tres habilidades nuevas en la hoguera', 1040, 432, 23, gold, { face: 'Georgia', room: 430 })
    marco.pill('Volver al Refugio', 640, 630, 420, 70, true)
  }
  // Seals, doors and the prisoner on the map
  function chart(dot) {
    if (inRefuge()) {
      gates.forEach((x, n) => dot(x, 590, places[n].hue, 1))
      return dot(1790, 590, gold, 1)
    }
    const q = level()
    if (encargos.active()) return encargos.chart(dot)
    dot(96, 590, ice, 1)
    q.voices.forEach(([x, y], i) => biomas.heard.has(q.n * 3 + i) || dot(x, y, q.hue, 1.2))
    if (!freed.has(q.titan)) dot(3440, 590, rose, 1.2)
  }
  function foe() {
    if (!boss) return null
    if (boss.vigia !== undefined) return boss
    return boss.jailer === undefined ? { name: 'Helios', hp: boss.hp, max: boss.max, hue: '#ffc65a' } : boss
  }
  function hud() {
    marco.marker({ top: life(), power: arsenal.has.arm || arsenal.knows('alba') ? (p.energy || 0) / 100 : null, chapter: viaje.chapter(), foe: foe() })
    arsenal.hud()
    encargos.hud()
  }
  // Storm of the tasks
  const drop = (x, y) => rocks.push({ x, y, t: 0 })
  const wave = (x, dir, t = 135) => shocks.push({ x, dir, t })
  function calm() {
    rocks = []
    shocks = []
  }
  return {
    places, refuge, gates, freed, told, council, danger: () => ({ rocks, shocks }), save, saved, forget, reset, resume, summary, wake, drop, wave, calm, stats, goal, say, next, interact, enterRefuge, enterLevel,
    target, step, clear, guard, defeated, finish, claim, jailer, warnings, world, companions, talkScreen, prizeScreen, chart, hud, farewell, wrap, level, inRefuge, titan, titans,
    get talk() {
      return talk
    },
    get prize() {
      return prize
    },
  }
})()
