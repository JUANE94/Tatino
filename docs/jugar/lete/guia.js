// Primeros pasos, ajustes, modo Relato y esquiva perfecta de Ecos del Olympo.
const slots = { story: 'titanomaquia-ecos-modo', learned: 'titanomaquia-ecos-guia', songs: 'titanomaquia-ecos-musica', detail: 'titanomaquia-calidad', musica: 'titanomaquia-volumen-musica', efectos: 'titanomaquia-volumen-efectos' }
function stored(slot) {
  try {
    return localStorage.getItem(slot)
  } catch {}
}
function keep(slot, value) {
  try {
    localStorage.setItem(slot, value)
  } catch {}
}
// Volumes go from 0 to 10 and are shared by both games. The selector sends them in the name of the frame.
const levels = (() => {
  const sent = window.name.match(/-v(\d+)\.(\d+)/),
    read = (name, i) => {
      const n = Number(sent?.[i] ?? stored(slots[name]) ?? 10)
      return n >= 0 && n <= 10 ? Math.round(n) : 10
    }
  return { musica: read('musica', 1), efectos: read('efectos', 2) }
})()
const loudness = (name) => (levels[name] / 10) ** 2
function setLevel(name, value) {
  levels[name] = clamp(value, 0, 10)
  keep(slots[name], levels[name])
  applyLevels()
  if (mandos.embedded) window.parent.postMessage(`titanomaquia:volumen:${levels.musica}:${levels.efectos}`, '*')
}
let relato = stored(slots.story) === 'relato', // more life, soft falls and two more chances
  songs = stored(slots.songs) !== 'no',
  learned = !!stored(slots.learned)
const extraLife = () => (relato ? (trial ? 4 : 3) : 0)
const full = () => (trial ? 8 + extraLife() : life())
function learn() {
  learned = true
  keep(slots.learned, 'si')
}
const guia = (() => {
  // ---- Perfect dodge and its answer
  let halos = [],
    notice = '',
    noticeTime = 0
  function say(text, ttl = 130) {
    notice = text
    noticeTime = ttl
  }
  function halo(x, y, col, size) {
    halos.push({ x, y, col, size, age: 0 })
  }
  // Called when the Velo begins: only one perfect dodge for each, and never while already safe.
  function dashed(safe) {
    p.keen = !safe
  }
  function perfect() {
    p.keen = false
    p.answer = 90
    p.inv = max(p.inv, 24)
    if (trial) p.energy = min(100, p.energy + 25)
    freeze = 8
    halo(p.x, p.y - 45, ice, 150)
    halo(p.x, p.y - 45, gold, 95)
    note(880, 0.6, 0.16, 'sine', 0, 1760)
    mandos.buzz(25, 0.5)
    if (trial?.lesson) trial.lesson.perfect = true
    else say('¡Esquiva perfecta!   Golpea ahora', 70)
  }
  // Extra damage of the first blow after a perfect dodge
  function answer(x, y) {
    if (!p.answer) return 0
    p.answer = 0
    halo(x, y, gold, 170)
    burst(x, y, gold, 24, 9)
    note(494, 0.4, 0.2, 'triangle', 0, 988)
    if (trial?.lesson) trial.lesson.countered = true
    return trial ? 4 : 2
  }
  // Relato: Lía gets up twice in each zone.
  function lift() {
    if (!relato || p.lifts >= 2) {
      falls++
      return false
    }
    p.lifts = (p.lifts || 0) + 1
    p.hp = Math.ceil(full() / 2)
    p.inv = 140
    halo(p.x, p.y - 45, ice, 230)
    note(330, 1.2, 0.2, 'sine', 0, 660)
    say(p.lifts === 1 ? 'Lía se levanta   ·   Puede hacerlo otra vez' : 'Lía se levanta por última vez')
    return true
  }
  // Where Lía was last, for whoever wants to send an opinion.
  let last = null
  function remember() {
    const s = floor(steps / 60)
    last = [
      trial?.lesson ? 'Estaba en los Primeros pasos' : `Parte: ${trial ? (ascent ? 'Ascenso' : 'Probar los poderes') : 'historia'}, ${trial ? arenas[trial.index] : zoneTitle()}`,
      `Tiempo jugado: ${floor(s / 60)}:${String(s % 60).padStart(2, '0')}, veces que cayó Lía: ${falls}`,
    ]
  }
  let steps = 0,
    falls = 0
  const opinable = () => ['pause', 'dead', 'victory', 'end'].includes(scene)
  function giveOpinion() {
    if ((scene === 'ajustes' ? back : scene) !== 'title' && p) remember()
    opinion.show(['Juego: Ecos del Olympo', ...(last || ['Todavía no he jugado']), `Modo: ${relato ? 'Relato' : 'normal'}, calidad ${detail}`])
  }
  function step() {
    if (steps++ % 30 === 0) remember()
    if (p.answer) p.answer--
    if (noticeTime) noticeTime--
    for (const h of halos) h.age++
    halos = halos.filter((h) => h.age < 26)
    if (trial?.lesson) lesson()
  }
  function clear() {
    halos = []
    noticeTime = 0
  }
  function world() {
    if (p.answer && scene === 'play') {
      const k = min(1, p.answer / 20)
      glow(p.x, p.y - 45, 105, gold, 0.55 * k)
      for (let i = 0; i < 4; i++) {
        const a = time * 0.11 + (i * PI) / 2
        star(p.x + cos(a) * 46, p.y - 45 + sin(a) * 52, 9 * k, gold)
      }
    }
    for (const h of halos) {
      const k = h.age / 26
      push()
      c.globalAlpha = 1 - k
      oval(h.x, h.y, h.size * Math.sqrt(k), h.size * Math.sqrt(k), null, h.col, 5 * (1 - k) + 1)
      pop()
    }
  }

  // ---- First steps: a quiet room where nothing can be lost
  const pads = { w: 'A', k: 'B', j: 'X', l: 'RB' },
    names = { w: 'Salto', k: 'Velo', j: 'Corte', l: 'Alba' },
    key = (k) => (mandos.device === 'mando' ? pads[k] : touch ? names[k] : teclas.name(k))
  const lessons = [
    ['Muévete', () => (mandos.device === 'mando' ? 'Usa la palanca izquierda' : touch ? 'Arrastra el pulgar por la izquierda' : `Usa ${teclas.name('a')} y ${teclas.name('d')}`), (l) => l.walked > 340],
    ['Abre las Alas', () => `Pulsa ${key('w')} y, en el aire, vuelve a pulsar`, () => p.wing > 0],
    ['Corta', () => `Pulsa ${key('j')} junto al centinela y encadena tres golpes`, () => trial.combo >= 3],
    ['Usa el Velo', () => `Pulsa ${key('k')} para cruzar los ataques sin daño`, () => p.dash > 0],
    ['Esquiva perfecta', () => `Espera a que ataque y pulsa ${key('k')} cuando se encienda la estrella`, (l) => l.perfect],
    ['Contraataca', () => `Mientras brillas, tu golpe hace más daño. Pulsa ${key('j')}`, (l) => l.countered],
    ['Devuelve el disparo', () => `Pulsa ${key('j')} cuando el proyectil llegue a ti`, () => trial.reflected > 0],
    ['Filo del Alba', () => `Cada golpe llena tu energía. Con la barra llena, pulsa ${key('l')}`, () => p.solar > 0],
  ]
  function begin(next) {
    if (learned || altar.next) return next()
    school(next)
  }
  function school(next) {
    ascent = null
    beginTrial(1)
    boss = null
    trial.immortal = trial.active = true
    trial.divine.count = 0
    document.body.classList.remove('blessed')
    trial.lesson = { at: 0, next, walked: 0, done: 0, wind: 0 }
    p.x = 420
    p.hp = full()
    const x = 880
    foes = [{ x, y: 590, ox: x, oy: 590, hp: 999, max: 999, fly: false, dir: -1, wind: 0, cool: 60, phase: 1, hit: 0 }]
  }
  function lesson() {
    const l = trial.lesson
    l.walked += abs(p.vx)
    if (l.done) {
      if (--l.done) return
      l.at++
      trial.combo = trial.reflected = 0
      l.perfect = l.countered = false
      shots = []
      if (foes[0]) foes[0].cool = 50
      if (l.at === lessons.length) return finish()
      return
    }
    // The answer waits for whoever is learning it.
    if (l.at === 5) p.answer = max(p.answer || 0, 30)
    if (l.at === 7) p.energy = max(p.energy, p.solar ? 0 : 100)
    if (lessons[l.at][2](l)) {
      l.done = 48
      halo(p.x, p.y - 45, gold, 130)
      note(659, 0.5, 0.14)
      note(988, 0.7, 0.12, 'sine', 0.09)
    }
  }
  function sentinel(e) {
    const l = trial.lesson,
      dx = p.x - e.x,
      at = l.done ? -1 : l.at
    e.hp = 999
    if (e.hit) e.hit--
    if (e.cool) e.cool--
    if (e.wind) {
      e.wind--
      if (e.wind < 14) e.x += e.dir * 9
      // Here it is enough to answer the star, wherever Lía goes.
      if (at === 4 && e.wind < 32 && p.keen && p.dash > 2) perfect()
      if (abs(p.x - e.x) < 52 && abs(p.y - e.y) < 60 && e.wind < 14) damage(e.x)
      if (!e.wind) e.cool = 75
    } else {
      e.dir = dx < 0 ? -1 : 1
      if (at === 4) {
        if (abs(dx) > 150) e.x += e.dir * 2.4
        else if (!e.cool) {
          e.wind = 58
          note(294, 0.3, 0.12, 'triangle', 0, 440)
        }
      } else if (at === 6) {
        if (!e.cool) {
          shots.push({ x: e.x, y: e.y - 44, vx: e.dir * 5, vy: 0, t: 190 })
          e.cool = 130
          note(516, 0.23, 0.09, 'sine', 0, 144)
        }
        if (abs(dx) < 330) e.x -= e.dir * 2.2
      }
    }
    e.x = clamp(e.x, 90, 1190)
  }
  function finish() {
    const next = trial.lesson.next
    learn()
    quitTrial()
    chime()
    read(
      [
        'Tus manos recuerdan',
        'En la historia, el Velo despierta con la campana del jardín y las Alas, con el primer recuerdo. En el Ascenso los llevas desde el principio.',
        'Si un combate se te resiste, el modo Relato te da más vida y dos oportunidades de levantarte. Lo encontrarás en Ajustes.',
      ],
      next,
    )
  }
  function skip() {
    const next = trial.lesson.next
    learn()
    quitTrial()
    next()
  }
  function lessonKey(k, ok) {
    if (scene === 'play') return ['i', 'r', 'q', 'g', '1', '2', '3', '4', '5', '6'].includes(k)
    if (k === 'r') skip()
    else if (k === 'q') quitTrial()
    else if (ok || k === 'escape') {
      scene = 'play'
      keys = {}
      pressed = {}
    }
    return true
  }
  const pauseRows = [
    ['Continuar', 'Intro', 'enter'],
    ['Saltar los primeros pasos', 'R', 'r'],
    ['Volver al título', 'Q', 'q'],
  ]
  function lessonMenu() {
    rect(0, 0, 1280, 720, '#030819b8')
    inset(640, 372, 720, 420, '#0b1a30f5', '#d7bd85a3', 16)
    text('Pausa', 640, 222, 42)
    rule(640, 264, 210)
    pauseRows.forEach(([name, k], i) => {
      inset(640, 334 + i * 78, 560, 60, '#10253d', i ? '#a9a9bb77' : gold, 28)
      text((touch ? '' : k + '   ·   ') + name, 640, 335 + i * 78, 23, i ? ivory : gold, 'Georgia')
    })
  }
  function lessonHud() {
    const l = trial.lesson,
      [name, line] = lessons[min(l.at, lessons.length - 1)],
      e = foes[0]
    rect(0, 0, 1280, 190, grad(0, 0, 0, 190, '#03081bef', '#03081984', '#03091c00'))
    inset(640, 92, 800, 118, '#071629ec', l.done ? gold : '#c7a86c99', 16)
    text(l.done ? '¡Bien!' : name, 640, 70, 32, l.done ? gold : ivory, 'Templo', 1.5)
    if (!l.done) text(line(), 640, 116, 23, ice, 'Georgia')
    lessons.forEach((_, i) => star(640 + (i - (lessons.length - 1) / 2) * 34, 174, i < l.at + (l.done ? 1 : 0) ? 13 : i === l.at ? 9 : 5, i < l.at + (l.done ? 1 : 0) ? gold : ice))
    rect(37, 47, 172, 11, ink)
    rect(38, 49, p.energy * 1.7, 7, grad(38, 0, 208, 0, '#e56a32', gold, ivory))
    text('Energía', 123, 78, 17, ivory, 'Georgia')
    inset(1160, 46, 130, 44, '#09162bc4', '#f3d9ae99', 22)
    text(touch ? 'Pausa' : teclas.name('escape') + ' · Pausa', 1160, 47, 17, ivory, 'Georgia')
    if (e?.wind && l.at === 4) {
      const now = e.wind < 34
      glow(e.x - cam, e.y - 118 - viewY, now ? 80 : 30, now ? gold : rose, 0.7)
      star(e.x - cam, e.y - 118 - viewY, now ? 32 : 13, now ? gold : rose)
    }
  }

  // ---- Settings
  let back = 'title',
    row = 0
  const qualities = ['auto', 'alta', 'media', 'baja']
  const rows = () =>
    [
      {
        name: 'Modo',
        value: relato ? 'Relato' : 'Normal',
        note: relato ? 'Más vida, las caídas no hieren y Lía se levanta dos veces en cada zona.' : 'La aventura tal como es. Cambia a Relato si quieres disfrutar de la historia.',
        turn() {
          relato = !relato
          keep(slots.story, relato ? 'relato' : 'normal')
          if (p && back !== 'dead') p.hp = min(p.hp, full())
        },
      },
      {
        name: 'Calidad',
        value: { auto: 'Automática', alta: 'Alta', media: 'Media', baja: 'Baja' }[detail],
        note: 'Si el juego va lento, baja la calidad. Vale para los dos juegos.',
        turn: (d) => setDetail(qualities[(qualities.indexOf(detail) + d + 4) % 4]),
      },
      {
        name: 'Música',
        level: songs ? levels.musica : 0,
        note: 'Vale para los dos juegos.',
        set(n) {
          songs = n > 0
          keep(slots.songs, songs ? 'si' : 'no')
          if (songs && muted) hush()
          setLevel('musica', n)
        },
      },
      {
        name: 'Voces y efectos',
        level: levels.efectos,
        note: 'Golpes, voces de criaturas y guardianes, y avisos. Vale para los dos juegos.',
        set(n) {
          if (n && muted) hush()
          setLevel('efectos', n)
        },
      },
      {
        name: 'Sonido',
        value: muted ? 'No' : 'Sí',
        note: 'Silencia todo el juego. También con la tecla M.',
        turn: hush,
      },
      !touch && { name: 'Teclas', value: '', note: 'Elige una tecla para cada acción.', only: true, turn: openKeys },
      mandos.canFill && { name: 'Pantalla completa', value: '', note: 'Entra o sal de la pantalla completa.', turn: () => mandos.fill() },
      back === 'title' && {
        name: 'Primeros pasos',
        value: '',
        note: 'Repite la sala donde se aprenden los controles.',
        only: true,
        turn: () => school(() => (scene = 'title')),
      },
      { name: 'Enviar opinión', value: '', note: 'Prepara un texto para contarle a alguien qué te ha parecido.', only: true, turn: giveOpinion },
      { name: 'Volver', value: '', note: '', only: true, turn: close },
    ].filter(Boolean)
  function open() {
    back = scene
    row = 0
    keysOpen = false
    scene = 'ajustes'
    keys = {}
    pressed = {}
  }
  function close() {
    scene = back
  }
  // ---- Keys
  let keysOpen = false,
    spot = 0
  function openKeys() {
    keysOpen = true
    spot = 0
  }
  const box = (i) => {
    const n = teclas.actions.length
    return i < n ? [440 + 400 * floor(i / 6), 196 + (i % 6) * 58, 384, 50] : [440 + 400 * (i - n), 562, 384, 50]
  }
  function pickKey(i) {
    spot = i
    const n = teclas.actions.length
    if (i < n) teclas.listen(teclas.actions[i][0])
    else if (i === n) teclas.reset()
    else keysOpen = false
  }
  function keysKey(k) {
    const n = teclas.actions.length
    if (teclas.waiting) return teclas.listen(null)
    if (k === 'escape' || k === 'o') keysOpen = false
    else if (k === 'w' || k === 's') {
      const col = spot < n ? floor(spot / 6) : spot - n,
        at = spot < n ? spot % 6 : 6,
        next = (at + (k === 's' ? 1 : 6)) % 7
      spot = next === 6 ? n + col : col * 6 + next
    } else if (k === 'a' || k === 'd') spot = spot < n ? (spot + 6) % 12 : n + 1 - (spot - n)
    else if (k === 'enter' || k === 'e' || k === 'j') pickKey(spot)
    else return
    note(587, 0.25, 0.07)
  }
  function keysPointer(x, y) {
    if (teclas.waiting) return teclas.listen(null)
    for (let i = 0; i < teclas.actions.length + 2; i++) {
      const [u, v, w, h] = box(i)
      if (abs(x - u) < w / 2 && abs(y - v) < h / 2) {
        pickKey(i)
        return note(587, 0.25, 0.07)
      }
    }
  }
  function keysScreen() {
    const n = teclas.actions.length
    text('Teclas', 640, 92, 40, ivory, 'Templo', 2)
    rule(640, 130, 230)
    for (let i = 0; i < n + 2; i++) {
      const [x, y, w, h] = box(i),
        on = i === spot
      inset(x, y, w, h, on ? '#21465f' : '#0d1930', on ? gold : '#a9a9bb55', 14)
      if (i >= n) {
        plain(i === n ? 'Restablecer teclas' : 'Volver', x, y + 1, 21, on ? gold : ivory)
        continue
      }
      const [a, name, pad] = teclas.actions[i]
      plain(name, x - 100, y + 1, 19, ivory)
      if (teclas.waiting === a) plain('Pulsa una tecla…', x + 88, y + 1, 18, ice)
      else {
        const list = teclas.keys(a).slice(0, 2).map(teclas.label)
        plain(list[0], x + (list[1] ? 40 : 76), y + 1, 20, gold)
        if (list[1]) plain(list[1], x + 112, y + 1, 17, '#c7dded')
      }
      if (mandos.device === 'mando') plain(pad, x + 165, y + 1, 15, ice)
    }
    plain(teclas.waiting ? 'Esc para dejarla como estaba' : 'Si la tecla ya se usa, las dos acciones se la intercambian. En los menús no cambian.', 640, 622, 18, ice)
    plain('Flechas  Elegir      Intro  Cambiar      Esc  Volver', 640, 652, 17, '#c7dded')
  }
  // Written as it is, without translating key names for the gamepad.
  function plain(str, x, y, size, color) {
    push()
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `600 ${size}px Georgia`
    c.fillStyle = color
    c.fillText(str, x, y)
    pop()
  }
  const isLevel = (r) => r.level !== undefined
  function settingsKey(k) {
    if (keysOpen) return keysKey(k)
    const list = rows()
    if (k === 'escape' || k === 'o') close()
    else if (k === 'w' || k === 's') row = (row + (k === 's' ? 1 : -1) + list.length) % list.length
    else if (isLevel(list[row])) {
      // Enter goes up and starts again from silence.
      const r = list[row]
      if (k === 'a' || k === 'd') r.set(clamp(r.level + (k === 'd' ? 1 : -1), 0, 10))
      else if (k === 'enter' || k === 'e' || k === 'j') r.set((r.level + 1) % 11)
      else return
    } else if ((k === 'a' || k === 'd') && list[row].value) list[row].turn(k === 'd' ? 1 : -1)
    else if (k === 'enter' || k === 'e' || k === 'j') list[row].turn(1)
    else return
    note(587, 0.25, 0.07)
  }
  const height = () => min(62, 434 / rows().length)
  function settingsPointer(x, y) {
    if (keysOpen) return keysPointer(x, y)
    const i = floor((y - 158) / height())
    if (x < 270 || x > 1010 || !rows()[i]) return
    row = i
    const r = rows()[i]
    if (isLevel(r)) {
      if (x > 640) r.set(clamp(Math.round((x - 690) / 22), 0, 10))
    } else r.turn(x < 640 && r.name === 'Calidad' ? -1 : 1)
    note(587, 0.25, 0.07)
  }
  function settings() {
    const list = rows(),
      h = height()
    row = min(row, list.length - 1)
    rect(0, 0, 1280, 720, '#030819b8')
    inset(640, 360, 860, 640, grad(0, 40, 0, 680, '#11243cfa', '#070d21fb'), '#c69759', 18)
    if (keysOpen) return keysScreen()
    text('Ajustes', 640, 92, 40, ivory, 'Templo', 2)
    rule(640, 130, 230)
    list.forEach((r, i) => {
      const y = 158 + h * (i + 0.5),
        on = i === row
      inset(640, y, 740, h - 10, on ? '#21465f' : '#0d1930', on ? gold : '#a9a9bb55', 14)
      if (isLevel(r)) {
        text(r.name, 430, y + 1, 23, ivory, 'Georgia')
        for (let n = 1; n <= 10; n++) rect(680 + n * 22 - 9, y - 4 - n * 0.6, 16, 8 + n * 1.2, n <= r.level ? (on ? gold : ice) : '#33415f')
        return text(r.level ? r.level * 10 + ' %' : 'No', 960, y + 1, 21, on ? gold : ice, 'Georgia')
      }
      if (!r.value) return text(r.name, 640, y + 1, 23, on ? gold : ivory, 'Georgia')
      text(r.name, 430, y + 1, 23, ivory, 'Georgia')
      text('‹   ' + r.value + '   ›', 836, y + 1, 23, on ? gold : ice, 'Georgia')
    })
    text(list[row].note, 640, 618, 20, ice, 'Georgia', 0, 400)
    text(touch ? 'Toca una opción para cambiarla' : '↑ ↓  Elegir      ← →  Cambiar      Esc  Volver', 640, 652, 17, '#c7dded', 'Georgia', 0, 400)
  }
  // The same button in every pause, always in the same corner.
  const offered = () => ['pause', 'dead', 'invitation'].includes(scene)
  const onButton = (x, y) => (scene === 'title' ? x > buttonX() - 105 && x < buttonX() + 105 && y < 80 : offered() && x > 100 && x < 324 && y > 54 && y < 114)
  const buttonX = () => (mandos.embedded ? 428 : 172)
  function button(selected) {
    if (scene === 'title') {
      inset(buttonX(), 44, 210, 48, '#071429e0', selected ? gold : ice, 24)
      return text((touch ? '' : 'O   ·   ') + 'Ajustes', buttonX(), 44, 20, ivory, 'Georgia')
    }
    if (!offered()) return
    inset(212, 84, 204, 46, '#071429f0', ice, 23)
    text((touch ? '' : mandos.device === 'mando' ? 'LB   ·   ' : 'O   ·   ') + 'Ajustes', 212, 85, 20, ivory, 'Georgia')
    if (scene === 'dead' && !relato) text('Prueba el modo Relato', 212, 122, 17, gold, 'Georgia')
  }
  function overlay() {
    if (opinable()) {
      inset(1068, 84, 204, 46, '#071429f0', gold, 23)
      text((touch || mandos.device === 'mando' ? '' : 'X   ·   ') + 'Enviar opinión', 1068, 85, touch ? 20 : 18, ivory, 'Georgia')
    }
    if (noticeTime && scene === 'play') {
      push()
      c.globalAlpha = min(1, noticeTime / 18)
      text(notice, 640, 232, 27, gold, 'Templo', 1.5)
      pop()
    }
    button()
  }
  return {
    begin, school, step, clear, world, overlay, button, onButton, buttonX, dashed, perfect, answer, lift,
    opinable, giveOpinion, sentinel, lessonKey, lessonMenu, lessonHud, open, settings, settingsKey, settingsPointer,
    pauseRows,
    get back() {
      return scene === 'ajustes' ? back : scene
    },
  }
})()
