// El viaje de Ecos del Olympo: el prólogo, los capítulos, el mapa de la orilla del Lete al Olimpo y la entrada de los jefes.
const viaje = (() => {
  const red = '#ff5470',
    amber = '#ffd483',
    chapters = [
      ['La orilla del Lete', 'Mi madre perdió la voz en el río. Un hilo rojo entre sus labios me ha traído hasta esta orilla.'],
      ['El jardín del sueño', 'Una campana suena entre las amapolas. Alguien dejó en ella la primera de las dos voces.'],
      ['La voz de mi madre', 'Una niña me ha dado el Velo. Con él puedo cruzar el abismo hasta la campana de mi madre.'],
      ['Las tres agujas', 'Tres titanes encadenados mueven el reloj de Helios. Son mi familia, y nadie me lo había contado.'],
      ['El reloj del cielo', 'Atlas, Cronos y Prometeo son libres. Solo queda Helios, que quema recuerdos para que salga el sol.'],
      ['El camino al Olimpo', 'El reloj ha callado. Arriba, los dioses siguen sentados en sus tronos. Esta vez no subo sola.'],
    ]

  // ---- Prologue
  const pages = [
    ['Hubo un tiempo en que nadie olvidaba.', 'Cronos construyó un reloj para que ninguna puesta de sol se perdiera, y lo colgó sobre el mundo.'],
    ['Helios se quedó con el reloj.', 'Desde entonces quema un recuerdo cada amanecer. Lo que no acaba de arder vaga por el mundo: son las sombras.'],
    ['Tres titanes se negaron a servirle.', 'Los encadenó a las agujas, puso un carcelero ante cada uno y prohibió decir sus nombres.'],
    ['Solo una mujer los recordaba.', 'Mnemósine calló para protegerlos, y el Lete, el río del olvido, se llevó su voz.'],
    ['Entre sus labios quedó un hilo rojo.', 'Su hija Lía lo sigue hasta la orilla. Al otro lado, una campana acaba de decir su nombre.'],
  ]
  let page = 0,
    since = 0,
    told = false // the prologue has just been seen
  function begin() {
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
    told = true
    start()
  }
  const opened = () => told && !(told = false)
  // The clock of the sky; `burn` lights it, `turn` moves its three hands.
  function dial(x, y, r, burn, hands = true) {
    glow(x, y, r * 2.1, burn ? '#ff9a3c' : gold, 0.35 + 0.3 * burn)
    oval(x, y, r, r, grad(x - r, y - r, x + r, y + r, '#1b2748', '#0a1024'), ink, 16)
    oval(x, y, r, r, null, gold, 7)
    oval(x, y, r * 0.8, r * 0.8, null, gold + '88', 2)
    push(x, y)
    for (let i = 0; i < 12; i++) {
      art(`M-5 ${-r * 0.94}H5L${i % 3 ? 3 : 9} ${-r * 0.82}L0 ${-r * (i % 3 ? 0.78 : 0.7)}L${i % 3 ? -3 : -9} ${-r * 0.82}Z`, i % 3 ? gold : ivory, ink, 2)
      c.rotate(PI / 6)
    }
    if (hands)
      for (const [k, v, w] of [[0.62, 0.0012, 9], [0.7, 0.004, 7], [0.5, 0.0005, 11]]) {
        push(0, 0, 1, 1, time * v * 3 + k * 9)
        art(`M${-w} ${r * 0.12}L${-w * 0.6} ${-r * k}L0 ${-r * (k + 0.1)}L${w * 0.6} ${-r * k}L${w} ${r * 0.12}Z`, grad(-w, 0, w, 0, '#7a4a18', gold, '#fff1c0'), ink, 3)
        pop()
      }
    pop()
    star(x, y, r * 0.16, ivory)
  }
  function cloth(img, dark, x = 0) {
    rect(0, 0, 1280, 720, '#070c1e')
    const w = 720 * (img?.naturalWidth / img?.naturalHeight || 2),
      slide = ((w - 1280) * clamp((time - since) / 900 + x, 0, 1)) | 0
    if (img?.naturalWidth) c.drawImage(img, -slide, 0, w, 720)
    rect(0, 0, 1280, 720, dark)
    rect(0, 380, 1280, 340, grad(0, 380, 0, 720, '#060a1a00', '#060a1ae0', '#060a1a'))
  }
  function thread(points, k = 1, width = 5) {
    // A red thread through the points, drawn up to `k`
    const path = new Path2D()
    points.forEach(([x, y], i) => (i ? path.quadraticCurveTo((points[i - 1][0] + x) / 2, Math.max(points[i - 1][1], y) + 26, x, y) : path.moveTo(x, y)))
    push()
    c.lineCap = 'round'
    c.setLineDash([3000 * k, 3000])
    c.strokeStyle = ink
    c.lineWidth = width + 5
    c.stroke(path)
    c.strokeStyle = red
    c.lineWidth = width
    c.stroke(path)
    pop()
  }
  const hill = (color, base, high, step, shift = 0) => {
    let d = `M-20 740L-20 ${base}`
    for (let i = 0; i * step <= 1330; i++) d += `L${i * step} ${base - high * (0.35 + 0.65 * seed(i + shift))}`
    art(d + 'L1300 740Z', color)
  }
  function embers(n, y0) {
    for (let i = 0; i < n; i++) {
      const t = (time * (0.6 + seed(i)) + i * 71) % 420
      push()
      c.globalAlpha = 1 - t / 420
      star(200 + ((i * 149) % 880) + 26 * sin(t * 0.02 + i), y0 - t, 4 + 5 * seed(i + 4), i % 2 ? '#ffb35c' : '#ff7a4a')
      pop()
    }
  }
  const pictures = [
    () => {
      cloth(bg[2], '#0a123066')
      dial(640, 270, 172, 0)
      hill('#0b1230', 560, 90, 118)
      for (let i = 0; i < 14; i++) star(90 + i * 86, 70 + 60 * seed(i), 5 + 4 * sin(time * 0.04 + i), ivory)
      // Every memory, a light that rises to the clock
      for (let i = 0; i < 9; i++) {
        const t = ((time * 0.0035 + i / 9) % 1) ** 0.9,
          x = 130 + i * 128
        glow(x + (640 - x) * t, 500 - 230 * t, 34, ice, 0.8 * (1 - t))
        star(x + (640 - x) * t, 500 - 230 * t, 11 * (1 - t * 0.6), ivory)
      }
    },
    () => {
      cloth(bg[2], '#2a0c1488', 0.4)
      dial(300, 250, 150, 1)
      glow(860, 300, 420, '#ff9a3c', 0.7)
      push(850, 500, 1.12, 1.12)
      warden({ x: 0, y: 0, dir: -1, stage: 'rest', hit: 0, hp: 9, max: 9 })
      pop()
      embers(30, 520)
      hill('#140a18', 560, 60, 128, 5)
      for (let i = 0; i < 6; i++) {
        push()
        c.globalAlpha = 0.5 + 0.3 * sin(time * 0.04 + i * 2)
        const x = 90 + i * 220,
          y = 486 + 6 * sin(time * 0.03 + i)
        art(`M${x - 18} ${y + 26}Q${x - 24} ${y - 34} ${x} ${y - 40}Q${x + 24} ${y - 34} ${x + 18} ${y + 26}L${x + 7} ${y + 14}L${x} ${y + 30}L${x - 7} ${y + 14}Z`, '#0c1024', '#5b6a9c', 2)
        star(x + 5, y - 18, 7, ice)
        pop()
      }
    },
    () => {
      cloth(historia.places[1].image, '#0a0e26a8')
      dial(640, 190, 130, 1, false)
      ;[[250, 0], [640, 1], [1030, 2]].forEach(([x, n]) => {
        const links = 11
        for (let i = 1; i < links; i++) {
          const q = i / links
          push(640 + (x - 640) * q, 190 + (250 - 0) * q + 26 * sin(PI * q), 1, 1, Math.atan2(250, x - 640) + (i % 2 ? 0 : 0.3))
          oval(0, 0, 15, i % 2 ? 9 : 5, null, ink, 9)
          oval(0, 0, 15, i % 2 ? 9 : 5, null, '#c08a4a', 4)
          pop()
        }
        glow(x, 420, 170, historia.places[n].hue, 0.4)
        historia.shade(n, x, 548, 0.78, n === 2 ? -1 : 1)
      })
      hill('#0b1230', 640, 40, 150, 9)
    },
    () => {
      cloth(bg[0], '#06102a80')
      // The river and the voice it takes away
      rect(0, 470, 1280, 250, grad(0, 470, 0, 720, '#1f6f8ecc', '#0a1a3af2'))
      for (let i = 0; i < 26; i++) {
        const x = ((i * 173 + time * (0.5 + seed(i))) % 1400) - 60,
          y = 486 + ((i * 47) % 170)
        line(x, y, x + 50 + 40 * seed(i), y, i % 3 ? '#8fe9ff66' : '#ffffff88', 2)
      }
      const s = sin(time * 0.03)
      glow(640, 290, 250, gold, 0.55)
      push(640, 230, 1, 1, time * 0.003)
      for (const r of [120, 150]) oval(0, 0, r, r, null, gold + 'aa', 2.5)
      for (let i = 0; i < 12; i++) {
        c.rotate(PI / 6)
        star(0, 150, i % 3 ? 7 : 15, ivory)
      }
      pop()
      // Mnemósine, a veil with a light inside
      art(`M640 118C584 122 566 178 574 236C560 320 520 410 ${490 + 8 * s} 492Q560 474 600 496Q640 474 684 496Q724 472 ${792 + 8 * s} 494C760 410 720 320 706 236C714 178 696 122 640 118Z`, grad(0, 118, 0, 496, '#fff1cc', '#8a6fb0', '#1d2350'), ink, 7)
      art('M640 146C608 148 598 180 602 214C606 250 622 268 640 272C658 268 674 250 678 214C682 180 672 148 640 146Z', '#0b0d20', gold, 4)
      for (const d of [-1, 1]) art(`M${640 + d * 7} 210Q${640 + d * 18} 222 ${640 + d * 30} 206Q${640 + d * 19} 213 ${640 + d * 7} 210Z`, ivory, ivory, 2)
      art('M640 128L650 142L640 156L630 142Z', ivory, ink, 3)
      thread([[640, 246], [730, 380], [860, 500], [1040, 520], [1300, 600]], clamp((time - since) / 150, 0, 1))
      for (let i = 0; i < 7; i++) {
        const t = (time * 0.6 + i * 60) % 420
        push()
        c.globalAlpha = 1 - t / 420
        text('ΑΤΚΡΜΛΘ'[i], 700 + t * 1.3, 300 + t * 0.5 + 12 * sin(t * 0.03 + i), 28, ice)
        pop()
      }
    },
    () => {
      cloth(bg[0], '#06102a4d', 0.5)
      hill('#0a1430', 580, 46, 170, 3)
      for (let i = 0; i < 16; i++) foliage(30 + i * 84, 562, 1 + seed(i), ink, '#35647c', i)
      glow(1050, 250, 260, gold, 0.6)
      push(1050, 250, 1.1, 1.1, 0.12 * sin(time * 0.06))
      art('M-60 74Q-40 40 -38 -10Q-34 -62 0 -66Q34 -62 38 -10Q40 40 60 74Z', grad(-60, 0, 60, 0, '#7a4a18', gold, '#fff1c0', '#a8702c'), ink, 7)
      art('M-60 74H60V88H-60Z', gold, ink, 6)
      oval(0, 96, 12, 12, gold, ink, 5)
      star(0, 14, 24, ivory)
      pop()
      for (let i = 0; i < 3; i++) {
        const t = (time * 1.2 + i * 50) % 150
        push()
        c.globalAlpha = 1 - t / 150
        oval(1050, 260, 70 + t * 1.6, 70 + t * 1.6, null, gold, 3)
        pop()
      }
      glow(330, 500, 200, ice, 0.4)
      thread([[1030, 330], [820, 500], [560, 530], [390, 468]], clamp((time - since) / 110, 0, 1))
      lia(330, 560, 1, 1.9)
    },
  ]
  function prologue() {
    const k = clamp((time - since) / 28, 0, 1),
      [first, rest] = pages[page]
    push()
    pictures[page]()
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
    if (bells < 2) return bells ? 2 : area === 1 ? 1 : 0
    return area === 2 ? (cleared ? 5 : 4) : 3
  }
  // The next prison: the order the story suggests, though any of them can be chosen.
  const nextPrison = () => [0, 1, 2].find((n) => !freed(n))
  const H = (n) => historia.places[n]
  // Main road, from the river up to Olympus. `on`: it can be entered; `done`: nothing left to do there.
  const road = [
    { x: 118, y: 514, name: 'La orilla', image: () => bg[0], on: () => true, done: () => bells > 0 },
    { x: 330, y: 522, name: 'El jardín', image: () => bg[1], hue: '#c9a2ff', on: () => true, done: () => bells > 0 },
    { x: 148, y: 350, name: 'La campana', image: () => bg[0], hue: '#8fe9ff', on: () => bells > 0, done: () => bells === 2 },
    { x: 372, y: 372, name: 'El Refugio', image: () => bg[0], hue: amber, on: () => bells === 2, done: () => bells === 2 && historia.titans() === 3 },
    ...[[566, 486], [742, 370], [916, 480]].map(([x, y], n) => ({ x, y, name: ['Atlas', 'Cronos', 'Prometeo'][n], titan: n, image: () => H(n).image, hue: H(n).hue, on: () => bells === 2, done: () => freed(n) })),
    { x: 912, y: 262, name: 'El reloj', image: () => bg[2], hue: '#ffb35c', on: () => bells === 2 && historia.titans() === 3, done: () => cleared || historia.told.has('fin') },
    { x: 1120, y: 176, name: 'El Olimpo', peak: true, image: () => bg[2], hue: '#ffe9b0', on: () => cleared || historia.told.has('fin'), done: () => false },
  ]
  // Side roads: hidden places, and Medusa's garden
  const sides = [
    [0, 36, 430, () => biomas.places[0]], [0, 228, 592, () => biomas.places[1]], [1, 470, 548, () => biomas.places[2]], [1, 420, 596, () => biomas.places[3]],
    [3, 520, 262, () => H(3)],
  ]
  function here() {
    const q = biomas.at()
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
    if (img?.naturalWidth) c.drawImage(img, img.naturalWidth * 0.34, 0, img.naturalHeight, img.naturalHeight, x - r, y - r, 2 * r, 2 * r)
    else rect(x - r, y - r, 2 * r, 2 * r, hue + '66')
    if (state === 'off') rect(x - r, y - r, 2 * r, 2 * r, '#0a1024c4')
    pop()
    oval(x, y, r + 1, r + 1, null, state === 'off' ? '#56617e' : state === 'done' ? gold : hue, 4)
  }
  function map() {
    const t = time - walk.since,
      place = here(),
      now = place < 0 ? road.length : chapter(),
      n = chapter(),
      far = grad(0, 0, 0, 720, '#152a5c', '#3a4f8c', '#8a6a92', '#16305a')
    rect(0, 0, 1280, 720, far)
    for (let i = 0; i < 60; i++) star((i * 211) % 1280, (i * 67) % 260, 2 + 3 * seed(i) + sin(time * 0.05 + i), i % 7 ? '#ffffffaa' : gold)
    // Olympus over the clouds, with its temple
    glow(1120, 190, 330, '#ffd98a', 0.55)
    art('M800 560L930 392L1004 330L1052 226L1092 196H1152L1192 240L1240 330L1300 372V740H800Z', grad(0, 190, 0, 600, '#d8d0ec', '#7f7fb8', '#2f3a72'), ink, 5)
    art('M1052 226L1092 196H1152L1192 240L1160 262L1138 238L1112 270L1086 244Z', '#fffaf0')
    art('M1004 330L1052 226L1064 330L1030 400ZM1192 240L1240 330L1210 420L1180 330Z', '#ffffff30')
    hill('#33447e', 470, 150, 142, 2)
    hill('#22346a', 540, 110, 118, 7)
    for (let i = 0; i < 9; i++) {
      push()
      c.globalAlpha = 0.2
      oval(((i * 197 + time * 0.12) % 1500) - 100, 300 + ((i * 53) % 130), 130, 22, '#ffffff')
      pop()
    }
    art('M-20 612C120 560 260 640 420 606C640 560 760 630 960 596C1100 574 1200 606 1300 588V740H-20Z', '#152450', ink, 5)
    // The Lete
    art('M-20 622C130 600 220 650 330 636C480 616 520 660 700 652C900 640 1000 690 1300 660V740H-20Z', grad(0, 620, 0, 720, '#3fb6cc', '#134a78'), '#bff6ff', 3)
    for (let i = 0; i < 18; i++) line(((i * 149 + time * 0.4) % 1340) - 40, 652 + (i % 4) * 14, ((i * 149 + time * 0.4) % 1340) + 10, 652 + (i % 4) * 14, '#d8fbff77', 2)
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
      if (lit) {
        const fresh = walk.from !== undefined && place === i
        curve(a, b, ink, 10, fresh ? [600 * grown, 900] : null)
        curve(a, b, red, 5, fresh ? [600 * grown, 900] : null)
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
      medal(q, q.peak ? 50 : 38, state)
      if (state === 'done') star(q.x + 30, q.y - 30, 15, gold)
      if (i === goal && i !== place) {
        const s = 6 * sin(time * 0.1)
        art(`M${q.x - 13} ${q.y - 70 + s}H${q.x + 13}L${q.x} ${q.y - 50 + s}Z`, red, ink, 4)
      }
      marco.say(q.name, q.x, q.y + (q.peak ? 74 : 60), 21, state === 'off' ? '#aab4d4' : state === 'now' ? ivory : gold)
    })
    // Lía, on her way
    const a = at(walk.from ?? place),
      b = at(place),
      k = walk.from === undefined ? 1 : grown * grown * (3 - 2 * grown),
      x = a.x + (b.x - a.x) * k,
      y = a.y + (b.y - a.y) * k - 58 + 4 * sin(time * 0.08) - 26 * sin(PI * k) * (walk.from === undefined ? 0 : 1)
    art(`M${x - 11} ${y + 22}H${x + 11}L${x} ${y + 40}Z`, ice, ink, 4)
    marco.medal(x, y, 'lia', ice, marco.liaFace, 25)
    // Chapter and the story so far
    rect(0, 0, 1280, 104, grad(0, 0, 0, 104, '#060a1af2', '#060a1a00'))
    marco.say(n === 5 ? 'EPÍLOGO' : 'CAPÍTULO ' + ['I', 'II', 'III', 'IV', 'V'][n], 640, 28, 20, gold, { track: 5 })
    marco.headline(chapters[n][0], 640, 66, 42)
    marco.plate(640, 668, 1240, 88, false, gold)
    marco.say(recap(n), 640, 652, 22, ivory, { face: 'Georgia', room: 1190 })
    marco.say(n === 5 ? 'La historia sigue en El asalto al Olimpo' : 'Ahora:  ' + historia.goal(), 640, 686, 20, gold, { face: 'Georgia', room: 1190 })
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
