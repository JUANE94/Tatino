// El viaje de Ecos de la Tierra: el prólogo, los capítulos, el mapa de la ciudad al reactor y la entrada de los jefes.
const viaje = (() => {
  const red = '#ff5470',
    amber = '#ffd483',
    chapters = [
      ['La ciudad sumergida', 'La semilla de mi máscara ha echado raíces. Por ella oí a mi madre después de siete años de silencio.'],
      ['El invernadero', 'Entre las flores hay una campana de cristal. Mi madre dejó allí la primera de dos señales.'],
      ['La voz de mi madre', 'Dalia me ha confiado su Velo. Con él puedo cruzar el abismo hasta la segunda campana.'],
      ['Las tres agujas', 'Tres titanes mantienen en marcha el reloj del reactor. Uno de ellos es mi tío.'],
      ['El reactor solar', 'Atlas, Cronos y Prometeo son libres. Dentro del reactor, Helios sigue quemando nuestros recuerdos.'],
      ['La primera raíz', 'El árbol ha echado raíces en las torres de la ciudad. Esta noche, por primera vez, huele a tierra mojada.'],
    ]

  // ---- Prologue
  const pages = [
    ['La noche duró siete generaciones.', 'Tras el Colapso, el mar se tragó las ciudades. En los túneles, los últimos humanos aprendieron a cultivar luz.'],
    ['Un hechizo encendió el reactor.', 'Los ingenieros le dieron a Helios un reloj. Los magos le dieron un sol. Cada amanecer costaba un recuerdo.'],
    ['Tres titanes intentaron detenerlo.', 'Eran los guardianes de la red. Helios los encadenó a las agujas del reloj y encerró sus nombres en tres cámaras.'],
    ['Mi madre encontró otra fuente de luz.', 'Mnemósine grabó un conjuro en una semilla y guardó su voz en dos campanas. Helios la buscó en vano.'],
    ['Hoy la lechuza me habló.', 'La semilla de mi máscara oyó una señal. Al otro lado de la ciudad, una campana me llamó por mi nombre. Lía.'],
  ]
  let page = 0,
    since = 0,
    told = false // the prologue has just been seen
  let memory = false
  function begin(replay = false) {
    memory = replay
    trial = ascent = null
    document.body.classList.remove('trial', 'blessed')
    for (const q of historia.places) biomas.load(q.n)
    page = 0
    since = time
    scene = 'prologo'
    keys = {}
    chime()
  }
  function turn(all) {
    since = time
    note(392 + 50 * page, 0.9, 0.12)
    if (!all && ++page < pages.length) return
    if (memory) {
      memory = false
      scene = 'play'
      keys = {}
      pressed = {}
      return
    }
    told = true
    start()
  }
  const opened = () => told && !(told = false)
  // The upper scene of memoria.webp ends at row 561. The lower scene is the river.
  function skyClock(x, y, size, burn = false) {
    push(x, y, size)
    if (vida.usable('memoria')) c.drawImage(vida.images.memoria, 0, 0, 1254, 560, -627, -280, 1254, 560)
    else oval(0, 0, 255, 255, ink, gold, 8)
    if (burn) {
      rect(-627, -280, 1254, 560, '#54132266')
      glow(0, 0, 370, '#ff7518', 0.8)
    }
    for (const [phase, speed, length] of [[-1.08, 0.001, 0.86], [0.88, 0.004, 1], [2.1, 0.006, 0.65]]) {
      push(0, 0, 1, length, phase + (time - since) * speed)
      art('M0 56L-10 34L-4 18L-5 -161L-14 -180L0 -233L14 -180L5 -161L4 18L10 34Z', grad(-9, 0, 9, 0, '#9d4b18', ivory, gold, '#b06526'), ink, 3)
      art('M0 -169L-6 -182L0 -209L6 -182Z', burn ? red : ice, ink)
      pop()
    }
    oval(0, 0, 18, 18, ink, gold, 4)
    star(0, 0, 17)
    pop()
  }
  function backdrop(img) {
    c.drawImage(img, 0, 0, 1280, 720)
    rect(0, 0, 1280, 720, grad(0, 0, 0, 720, '#050b2244', '#070b2000', '#07091cce'))
  }
  function chain(x, y, endX, endY) {
    const dx = endX - x, dy = endY - y, length = Math.hypot(dx, dy), count = Math.ceil(length / 17)
    push(x, y, 1, 1, Math.atan2(dy, dx))
    for (let i = 0; i <= count; i++) {
      const px = i * length / count, r = i % 2 ? 3 : 7
      oval(px, 0, 12, r, null, ink, 7)
      oval(px, 0, 12, r, null, i % 2 ? '#976540' : '#e5bc7b', 3)
    }
    pop()
  }
  const pictures = [
    () => {
      tierra.vista(0)
      for (let i = 0; i < 17; i++) {
        const t = (time * 0.002 + i / 17) % 1,
          x = 972 + (70 + 71 * i - 972) * (1 - t),
          y = 545 - 354 * t - 45 * sin(t * PI)
        glow(x, y, 32, ice, 0.75 * (1 - t))
        star(x, y, 10 * (1 - t), ivory)
      }
    },
    () => {
      tierra.vista(2)
      push()
      c.beginPath()
      c.arc(340, 293, 245, 0, tau)
      c.clip()
      skyClock(340, 293, 0.9, true)
      pop()
      halo(340, 293, 263, gold, 36)
      glow(875, 280, 395, '#ff9137', 0.76)
      push(886, 548, 1.29)
      warden({ x: 0, y: 0, dir: -1, stage: 'rest', hit: 0, hp: 9, max: 9 })
      pop()
      for (let i = 0; i < 48; i++) {
        const t = (time * (0.0018 + seed(i) * 0.002) + i / 48) % 1
        star(340 + 540 * t + 21 * sin(i + t * 9), 293 + 175 * (seed(i) - 0.5) - 100 * sin(PI * t), 8 * sin(PI * t), i % 2 ? gold : '#ff8156')
      }
    },
    () => {
      backdrop(vida.usable('horizonte') ? vida.images.horizonte : bg[2])
      rect(0, 0, 1280, 720, '#06081cce')
      for (const [n, x, hue] of [[0, 247, '#ff9e43'], [1, 640, '#af73ff'], [2, 1033, '#58edfa']]) {
        const y = n === 1 ? 275 : 300
        glow(x, y, 269, hue, 0.5)
        halo(x, y, 181, hue, 48)
        for (const d of [-1, 1]) chain(x + d * 156, 20, x + d * 35, y + 49)
        historia.titan(n, x, y + 159, 0.95, n === 2 ? -1 : 1)
        for (const d of [-1, 1]) chain(x, y + 65, x + d * 187, 555)
        glow(x, y + 65, 53, hue, 0.6)
        oval(x, y + 65, 14, 14, ink, gold, 3)
        star(x, y + 65, 13 + sin(time * 0.06 + n) * 4)
      }
    },
    () => {
      backdrop(vida.usable('semilla') ? vida.images.semilla : bg[0])
      glow(504, 138, 35, '#ffd482', 0.39 + 0.24 * sin(time * 0.045))
      glow(677, 433, 102, '#88ffc2', 0.3 + 0.12 * sin(time * 0.045))
      for (let i = 0; i < 13; i++) {
        const t = (time * 0.003 + i / 13) % 1
        star(677 + (67 + i * 5) * sin(t * 7 + i), 474 - 152 * t, 7 * sin(t * PI), ivory)
      }
    },
    () => {
      backdrop(vida.usable('estacion') ? vida.images.estacion : bg[0])
      const angle = 0.15 * sin(time * 0.047), x = 816, y = 213
      chain(x, 24, x, y)
      glow(x, 255, 239, gold, 0.63)
      for (let i = 0; i < 3; i++) {
        const t = (time / 150 + i / 3) % 1
        push()
        c.globalAlpha = 0.75 * (1 - t)
        oval(x, 255, 112 + 160 * t, 112 + 160 * t, null, gold, 2)
        pop()
      }
      chimeArt(x, y, 1.26, angle)
      const k = clamp((time - since) / 90, 0, 1)
      const line = new Path2D()
      line.moveTo(x - 222 * sin(angle), y + 222 * cos(angle))
      line.bezierCurveTo(740, 517, 673, 394 + 16 * sin(time * 0.05), 540, 454)
      line.quadraticCurveTo(407, 493, 324, 375)
      c.setLineDash([690 * k, 700])
      paint(line, null, ink, 8)
      paint(line, null, red, 4)
      c.setLineDash([])
      glow(309, 358, 203, ice, 0.39)
      lia(309, 524, 1, 2.85)
    },
  ]
  function prologue() {
    const k = clamp((time - since) / 28, 0, 1),
      [first, rest] = pages[page]
    push()
    rect(0, 0, 1280, 720, '#04060f')
    pictures[page]()
    if (rico && page >= 2) petals(true)
    rect(0, 450, 1280, 234, grad(0, 450, 0, 684, '#04060f00', '#04060fd6', '#04060f'))
    pop()
    rect(0, 0, 1280, 720, `rgba(4,7,18,${1 - k})`)
    rect(0, 0, 1280, 38, '#04060f')
    rect(0, 682, 1280, 38, '#04060f')
    push()
    c.globalAlpha = clamp((time - since - 12) / 30, 0, 1)
    rect(0, 520, 1280, 162, grad(0, 520, 0, 682, '#04060f00', '#04060fd8', '#04060ff2'))
    marco.headline(first, 640, 588, 38)
    historia.wrap(rest, 1150, 23).forEach((l, i, all) => marco.say(l, 640, (all.length > 1 ? 628 : 638) + i * 29, 23, ivory, { face: 'Georgia' }))
    pop()
    pages.forEach((_, i) => star(640 + (i - 2) * 26, 20, i === page ? 11 : 6, i <= page ? gold : '#45516a'))
    marco.say(touch ? 'Toca para continuar' : 'Intro   Continuar          Esc   Saltar', 640, 701, 18, '#c6cbe0', { face: 'Georgia' })
  }

  // ---- Where the story is
  const freed = (n) => historia.freed.has(n)
  function chapter() {
    if (subsuelo.inside() && !bells) return 0
    if (bells < 2) return bells ? 2 : area === 1 ? 1 : 0
    return area === 2 ? (cleared ? 5 : 4) : 3
  }
  // The next prison: the order the story suggests, though any of them can be chosen.
  const nextPrison = () => [0, 1, 2].find((n) => !freed(n))
  const H = (n) => historia.places[n]
  // Main road, from the river up to the orbital garden. `on`: it can be entered; `done`: nothing left to do there.
  const road = [
    { x: 118, y: 514, name: 'La ciudad', image: () => vida.images.tierra, on: () => true, done: () => bells > 0 },
    { x: 330, y: 522, name: 'Invernadero', garden: true, image: () => bg[1], hue: '#c9a2ff', on: () => true, done: () => bells > 0 },
    { x: 148, y: 350, name: 'La campana', bell: true, image: () => bg[0], hue: '#8fe9ff', on: () => bells > 0, done: () => bells === 2 },
    { x: 372, y: 372, name: 'El Refugio', refuge: true, image: () => null, hue: amber, on: () => bells === 2, done: () => bells === 2 && historia.titans() === 3 },
    ...[[566, 486], [742, 370], [916, 480]].map(([x, y], n) => ({ x, y, name: ['Atlas', 'Cronos', 'Prometeo'][n], titan: n, image: () => H(n).image, hue: H(n).hue, on: () => bells === 2, done: () => freed(n) })),
    { x: 912, y: 262, name: 'Reactor', clock: true, image: () => bg[2], hue: '#ffb35c', on: () => bells === 2 && historia.titans() === 3, done: () => cleared || historia.told.has('fin') },
    { x: 1120, y: 176, name: 'El Árbol', peak: true, image: () => bg[2], hue: '#ffe9b0', on: () => cleared || historia.told.has('fin'), done: () => false },
  ]
  // Side roads: hidden places, and Medusa's garden
  const sides = [
    [0, 36, 430, () => biomas.places[0]], [0, 228, 592, () => biomas.places[1]], [1, 470, 548, () => biomas.places[2]], [1, 420, 596, () => biomas.places[3]],
    [3, 520, 262, () => H(3)],
  ]
  function here() {
    const q = biomas.at()
    if (linea.current() || subsuelo.inside()) return 0
    if (vigias.current()) return [1,2,0][q.chamber]
    if (q && !q.refuge && q.titan === undefined) return -1 - biomas.places.indexOf(q)
    if (q?.titan === 3) return -5
    if (q?.refuge) return 3
    if (q) return 4 + q.titan
    if (area === 2) return cleared ? 8 : 7
    if (area === 1) return 1
    return bells === 1 && p.x < 480 ? 2 : 0
  }
  let walk = null // { from, to, t, then } while the thread moves on
  const at = (i) => (i < 0 ? { x: sides[-1 - i][1], y: sides[-1 - i][2] } : road[i])
  // Opens the map. With `from` the thread advances from that place, and a chapter begins.
  function open(from, then) {
    walk = { from, to: here(), t: 0, since: time, then }
    scene = 'viaje'
    keys = {}
    pressed = {}
    for (const q of biomas.every) biomas.load(q.n)
    if (from !== undefined) note(330, 1.2, 0.2, 'triangle', 0, 494)
  }
  function close() {
    const { then } = walk
    walk = null
    scene = 'play'
    keys = {}
    then?.()
  }
  function key(k) {
    if (walk.from === undefined && !walk.then && ['a', 'd', 'g'].includes(k)) {
      walk = null
      scene = depths ? 'map' : 'play'
    } else if (['enter', 'e', 'w', 'j', 'tab', 'escape'].includes(k)) close()
  }
  function medal(q, r, state) {
    const { x, y } = q,
      hue = q.hue || ice
    glow(x, y, r * 2, hue, state === 'off' ? 0.1 : state === 'now' ? 0.85 : 0.4)
    oval(x, y, r + 5, r + 5, '#0a1024', ink, 6)
    push()
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.clip()
    const img = state === 'off' && q.hide ? null : q.image()
    const size = img?.naturalHeight
    if (q.refuge) {
      push(x, y + 34 - 590 * 0.31, 0.31)
      tierra.station(0, false, false)
      pop()
    } else if (q.clock && vida.usable('memoria')) c.drawImage(vida.images.memoria, 357, 10, 540, 540, x - r, y - r, 2 * r, 2 * r)
    else if (q.peak && vida.usable('horizonte')) c.drawImage(vida.images.horizonte, 1188, 1, 352, 352, x - r, y - r, 2 * r, 2 * r)
    else if (q.garden && vida.usable('sectores')) c.drawImage(vida.images.sectores, 430, 55, 550, 550, x - r, y - r, 2 * r, 2 * r)
    else if (size) c.drawImage(img, (img.naturalWidth - size) / 2, 0, size, size, x - r, y - r, 2 * r, 2 * r)
    else rect(x - r, y - r, 2 * r, 2 * r, hue + '66')
    if (q.titan !== undefined) {
      rect(x - r, y - r, 2 * r, 2 * r, '#09102888')
      historia.titan(q.titan, x + [-2, 0, -3][q.titan], y + [79, 76, 80][q.titan], 0.42, q.titan === 2 ? -1 : 1)
    }
    if (q.bell) chimeArt(x, y - 25, 0.34, 0)
    if (state === 'off') rect(x - r, y - r, 2 * r, 2 * r, '#080d244e')
    pop()
    const rim = state === 'off' ? '#919abb' : state === 'done' ? gold : hue
    oval(x, y, r + 1, r + 1, null, rim, 3)
    oval(x, y, r + 5, r + 5, null, rim, 1)
    if (r > 20) {
      for (const d of [-1, 1]) star(x + d * (r + 4), y, 10, rim)
      if (state === 'now') halo(x, y, r + 12, gold, 32)
    }
  }
  function map() {
    const t = time - walk.since,
      place = here(),
      n = chapter()
    backdrop(vida.usable('horizonte') ? vida.images.horizonte : bg[0])
    rect(0, 0, 1280, 720, grad(0, 0, 0, 720, '#08102718', '#0208215e', '#06091dad'))
    for (let i = 0; i < 32; i++) {
      const t = (time * 0.002 + i / 32) % 1
      star((i * 197) % 1280, 620 - t * 490, 4 * sin(t * PI), i % 2 ? ice : gold)
    }
    // Roads: dim where Lía has not been, red where the thread already passes
    const curve = (a, b, color, w, dash) => {
      const d = new Path2D(`M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${max(a.y, b.y) + 22} ${b.x} ${b.y}`)
      push()
      c.lineCap = 'round'
      c.setLineDash(dash || [])
      c.strokeStyle = color
      c.lineWidth = w
      c.stroke(d)
      pop()
    }
    for (const [i, x, y, q] of sides) curve(road[i], { x, y }, biomas.count(q()) ? '#ffe2a6' : '#ffffff55', 3, [3, 9])
    const grown = clamp((t - 24) / 60, 0, 1)
    for (let i = 1; i < road.length; i++) {
      const a = road[i - 1],
        b = road[i],
        lit = b.done() || (place === i && i > 0) || (i === 1 && bells > 0)
      curve(a, b, '#0a1024aa', 11)
      curve(a, b, '#ffffff66', 4, [2, 12])
      if (lit || (i === 1 && place === 0)) {
        const fresh = walk.from !== undefined && place === i
        curve(a, b, ink, 10, fresh ? [600 * grown, 900] : null)
        curve(a, b, red, 5, fresh ? [600 * grown, 900] : null)
        const u = fresh ? grown : (time * 0.005) % 1
        const x = a.x + (b.x - a.x) * u
        const y = (1 - u) ** 2 * a.y + 2 * u * (1 - u) * (max(a.y, b.y) + 22) + u ** 2 * b.y
        glow(x, y, 22, red, 0.85)
        star(x, y, 9)
      }
    }
    for (const [i, x, y, get] of sides) {
      const q = get(),
        n = biomas.count(q),
        been = n > 0 || place === -1 - sides.findIndex((s) => s[1] === x && s[2] === y),
        open = q.titan === 3 ? historia.titans() > 0 : been
      medal({ x, y, hue: q.hue, image: () => q.image, hide: true }, 20, !open ? 'off' : n === 3 ? 'done' : 'on')
      if (!open) marco.say('?', x, y + 1, 24, '#aab4d4')
      else if (q.titan === 3) marco.say('Medusa', x, y + 40, 18, q.hue)
    }
    const goal = place === 3 && historia.titans() < 3 ? 4 + nextPrison() : place === 3 ? 7 : n === 0 ? 1 : n === 2 ? 2 : place
    road.forEach((q, i) => {
      const state = i === place ? 'now' : q.done() ? 'done' : q.on() ? 'on' : 'off'
      medal(q, q.peak ? 50 : q.titan !== undefined ? 43 : 38, state)
      if (state === 'done') star(q.x + 30, q.y - 30, 15, gold)
      if (i === goal && i !== place) {
        push(q.x, q.y - 78 + 5 * sin(time * 0.1))
        art('M-13 0H13L0 20Z', red, ink, 4)
        pop()
      }
      marco.say(q.name, q.x, q.y + (q.peak ? 74 : 60), 21, state === 'off' ? '#aab4d4' : state === 'now' ? ivory : gold)
    })
    // Lía, on her way
    const a = at(walk.from ?? place),
      b = at(place),
      k = walk.from === undefined ? 1 : grown * grown * (3 - 2 * grown),
      x = a.x + (b.x - a.x) * k,
      y = a.y + (b.y - a.y) * k - 58 + 4 * sin(time * 0.08) - 26 * sin(PI * k) * (walk.from === undefined ? 0 : 1)
    push(x, y)
    art('M-11 22H11L0 40Z', ice, ink, 4)
    pop()
    marco.medal(x, y, 'lia', ice, marco.liaFace, 25)
    vigias.progress()
    // Chapter and the story so far
    rect(0, 0, 1280, 104, grad(0, 0, 0, 104, '#060a1af2', '#060a1a00'))
    marco.say(n === 5 ? 'EPÍLOGO' : 'CAPÍTULO ' + ['I', 'II', 'III', 'IV', 'V'][n], 640, 28, 20, gold, { track: 5 })
    marco.headline(linea.current()?.name || vigias.current()?.name || chapters[n][0], 640, 66, 42)
    marco.plate(640, 668, 1240, 88, false, gold)
    marco.say(linea.current()?.story || vigias.current()?.clue || recap(n), 640, 652, 22, ivory, { face: 'Georgia', room: 1190 })
    marco.say(n === 5 ? 'Una nueva señal recorre la Tierra' : 'Ahora:  ' + historia.goal(), 640, 686, 20, gold, { face: 'Georgia', room: 1190 })
    if (touch) marco.say('Toca para seguir', 1196, 28, 18, '#c6cbe0', { face: 'Georgia', align: 'right' })
    else marco.say(walk.from === undefined && !walk.then ? 'A / D  Mapa de la zona      Esc  Seguir' : 'Intro  Seguir', 1196, 28, 18, '#c6cbe0', { face: 'Georgia', align: 'right' })
  }
  function recap(n) {
    const names = ['Atlas', 'Cronos', 'Prometeo'],
      out = [0, 1, 2].filter(freed),
      left = [0, 1, 2].filter((i) => !freed(i))
    if (n !== 3 || !out.length) return chapters[n][1]
    if (!left.length) return 'Atlas, Cronos y Prometeo son libres. La puerta del reloj espera en el Refugio.'
    return `${out.map((i) => names[i]).join(' y ')} ya ${out.length > 1 ? 'descansan' : 'descansa'} junto al fuego. ${left.map((i) => names[i]).join(' y ')} ${left.length > 1 ? 'siguen' : 'sigue'} moviendo el reloj.`
  }

  // ---- What the family says each time one of them comes home
  function bridge(n) {
    const left = [0, 1, 2].filter((i) => !freed(i)),
      name = ['Atlas', 'Cronos', 'Prometeo'],
      other = [0, 1, 2].find((i) => i !== n && freed(i))
    if (n > 2) return
    const lines = [
      null,
      [
        ['madre', `Una aguja menos. ¿Lo oyes, Lía? El reloj ha perdido el paso.`],
        [n, 'Helios también lo habrá oído. Mandará más sombras a los caminos.'],
        ['lia', 'Que las mande. Cada sombra que se deshace es un recuerdo que vuelve a su dueño.'],
        ['madre', `Quedan ${left.map((i) => name[i]).join(' y ')}. Yo seguiría por ${name[left[0]]}: es quien más cerca está de olvidarse del todo.`],
      ],
      [
        [other, `${name[n]}. Estás más delgado.`],
        [n, 'Y tú igual de pesado. No sabes cuánto lo he echado de menos.'],
        ['lia', 'Hoy ha amanecido tarde. La gente del pueblo ha vuelto a decir nombres en voz alta.'],
        ['madre', `A Helios solo le queda una aguja. Trae a ${name[left[0]]} a casa y no tendrá con qué cerrar su puerta.`],
      ],
      [
        ['madre', 'Los tres. Pensé que este fuego no volvería a tener tanta gente alrededor.'],
        [n, 'El reloj se ha parado, pero él sigue dentro, y querrá ponerlo en hora con lo que encuentre.'],
        ['lia', '¿Y si lo rompo y no vuelve a salir el sol?'],
        ['madre', 'Eso tendrás que decidirlo delante de él. Descansa, habla con ellos y, cuando quieras, abre la puerta del este.'],
      ],
    ][historia.titans()]
    if (lines && !historia.told.has('puente' + historia.titans())) {
      historia.told.add('puente' + historia.titans())
      historia.say(lines, historia.save)
    }
  }

  // ---- A boss comes in: two bands, a name and who it is. It waits while its name is shown.
  let banner = null
  const present = (name, words, hue) => (banner = { name, words, hue, t: 0 })
  function step() {
    if (banner && ++banner.t > 170) banner = null
  }
  function hud() {
    if (!banner) return
    const { t, name, words, hue } = banner,
      k = min(1, t / 14, (170 - t) / 22),
      s = 1 - (1 - min(1, t / 24)) ** 3
    push()
    c.globalAlpha = k
    rect(0, 578, 1280, 142, grad(0, 578, 0, 720, '#04060f00', '#04060fe8', '#04060f'))
    rect(640 - 330 * s, 682, 660 * s, 2.5, grad(310, 0, 970, 0, hue + '00', hue, hue + '00'))
    star(640, 683, 13, hue)
    marco.headline(name, 640 - 60 * (1 - s), 646, 46)
    marco.say(words, 640 + 60 * (1 - s), 702, 20, ivory, { face: 'Georgia' })
    pop()
  }
  return { begin, turn, opened, prologue, chapter, nextPrison, open, close, key, map, bridge, present, step, hud, clear: () => (banner = null), road, here, pages: pages.length, get page() { return page }, get walk() { return walk } }
})()
