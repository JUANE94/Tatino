// Lugares ocultos de Ecos del Olympo: cuatro biomas opcionales tras puertas de las rutas altas y profundas.
// Cada uno cambia la forma de moverse y guarda tres voces que despiertan un recuerdo.
const biomas = (() => {
  // area, x, y: where its door stands; flavor: 0 water, 1 petals, 2 embers
  const places = [
    {
      name: 'La Cumbre de Escarcha', area: 0, x: 1965, y: -280, trick: 'ice', flavor: 0, hue: '#c4f1ff',
      art: '../arte/hielo.webp', tip: 'El hielo resbala  •  Frena con tiempo',
      look: { light: '#f2fbff', deep: '#0a1230', top: 'rgb(196,214,240)', side: 'rgb(120,146,190)', dark: '#17213f', leaf: 'rgb(150,190,220)', dry: 'rgb(222,238,250)', mist: '#bcd2f2', fire: 'cian' },
      tiles: [[0, 590, 420], [540, 590, 330], [1000, 590, 420], [1540, 590, 460], [330, 470, 170], [560, 350, 170], [790, 235, 180], [1030, 118, 190], [1290, 0, 180], [1530, -118, 200], [1280, -236, 180], [1020, -352, 190], [760, -470, 230], [1800, 20, 150]],
      voices: [[1125, 118], [1630, -118], [1880, 590]], relic: [1875, 20], memory: [870, -470],
      foes: [[700, 590], [1210, 590], [1760, 590], [900, 130, 1], [1400, -340, 1], [1110, -352]],
      tale: ['El centinela', '«Guardé esta cumbre cuando aún había dioses que mirar. Tu madre subía cada invierno a contar las estrellas, por si el reloj se llevaba alguna.»'],
    },
    {
      name: 'Las Grutas de Nácar', area: 0, x: 1272, y: 1263, trick: 'water', flavor: 0, hue: '#74ffe1',
      art: '../arte/hundida.webp', tip: 'Bajo el agua puedes nadar  •  Salta cuantas veces quieras',
      look: { light: '#b8fff2', deep: '#03142a', top: 'rgb(118,170,176)', side: 'rgb(74,120,136)', dark: '#0a2036', leaf: 'rgb(214,98,140)', dry: 'rgb(110,206,190)', mist: '#58b4c4', fire: 'cian' },
      tiles: [[0, 590, 480], [620, 590, 300], [1060, 590, 420], [1600, 590, 400], [700, 760, 240], [980, 900, 220], [1250, 1040, 260], [1560, 1180, 300], [1180, 1290, 280], [820, 1390, 270], [420, 1290, 260], [140, 1150, 220], [1700, 900, 220]],
      voices: [[250, 1150], [1810, 900], [555, 1290]], relic: [1710, 1180], memory: [955, 1390],
      foes: [[800, 520, 1], [1270, 590], [1100, 810, 1], [1380, 1040], [1310, 1190, 1], [540, 1180, 1]],
      tale: ['La buceadora', '«Bajábamos por perlas y subíamos con nombres. El río los deja en las conchas. El tuyo lo encontré yo, Lía, y se lo devolví a tu madre.»'],
    },
    {
      name: 'El Palacio de la Luna', area: 1, x: 1350, y: -404, trick: 'moon', flavor: 1, hue: '#d3b1ff',
      art: '../arte/palacio.webp', tip: 'Aquí pesas menos  •  Salta más lejos',
      look: { light: '#ecd6ff', deep: '#0d0726', top: 'rgb(178,156,214)', side: 'rgb(118,96,166)', dark: '#1a1038', leaf: 'rgb(140,110,200)', dry: 'rgb(226,176,244)', mist: '#a78ce0', fire: 'violeta' },
      tiles: [[0, 590, 360], [560, 590, 260], [1020, 590, 260], [1480, 590, 520], [300, 400, 170], [640, 215, 180], [1000, 30, 180], [1370, -155, 180], [1700, -340, 200], [1310, -520, 200], [900, -690, 250], [330, 20, 170]],
      voices: [[1090, 30], [1800, -340], [1900, 590]], relic: [415, 20], memory: [1020, -690],
      foes: [[690, 590], [1150, 480, 1], [1640, 590], [1230, -90, 1], [1560, -470, 1], [1130, -690]],
      tale: ['La cuidadora', '«Aquí dormían las niñas que el reloj había olvidado. Tu madre las arropaba con hilo rojo y les cantaba por orden, para no saltarse ninguna.»'],
    },
    {
      name: 'La Fragua Dormida', area: 1, x: 905, y: 1284, trick: 'fire', flavor: 2, hue: '#ffb35c',
      art: '../arte/forja.webp', tip: 'El suelo se ilumina antes de arder  •  Muévete',
      look: { light: '#ffcf8c', deep: '#180608', top: 'rgb(178,126,96)', side: 'rgb(124,78,64)', dark: '#1e0f14', leaf: 'rgb(150,66,46)', dry: 'rgb(230,138,66)', mist: '#c0603c', fire: 'fuego' },
      tiles: [[0, 590, 380], [500, 590, 260], [880, 590, 300], [1300, 590, 260], [1680, 590, 320], [720, 470, 150], [960, 350, 160], [1220, 232, 160], [1480, 114, 180], [1740, -4, 190], [1480, -124, 170], [1210, -240, 230], [860, 840, 260, 'wind'], [1250, 1000, 260], [1620, 880, 260, 'wind']],
      voices: [[1380, 1000], [1840, -4], [1860, 590]], relic: [1750, 880], memory: [1320, -240],
      foes: [[640, 590], [1040, 590], [1430, 590], [1110, 250, 1], [1640, 0, 1], [1480, 900, 1]],
      tale: ['El herrero', '«Yo forjé las agujas del reloj. Me dijeron que solo contaría las horas. Cuando supe lo que quemaba, le di a tu madre el filo que ahora llevas.»'],
    },
  ]
  let here = null, // the hidden place Lía is in
    outer = null,
    heard = new Set(),
    vents = [],
    told = 0
  const load = (n) => {
    const q = every[n]
    if (!q.art) q.image = bg[0]
    else if (!q.image) (q.image = new Image()).src = q.art
    return q.image
  }
  const land = (q) => q.tiles
  for (const [n, q] of places.entries())
    Object.assign(q, { n, w: 2000, land: land(q), prizes: [[q.relic[0], q.relic[1] - 60]], hunters: q.foes })
  // Hidden places first; the story adds the Refuge and the prisons of the titans.
  const every = [...places]
  function add(q) {
    every.push(Object.assign(q, { n: every.length, land: q.tiles, prizes: q.relic ? [[q.relic[0], q.relic[1] - 60]] : [], hunters: q.foes }))
  }
  // A place of the story, without a door to come back through
  function visit(q, x) {
    outer = null
    here = q
    load(q.n)
    if (q.refuge) for (const o of every) if (o.titan !== undefined) load(o.n)
    room(q.area, x, true)
    told = q.tip ? 330 : 0
    note(330, 1.2, 0.2, 'triangle', 0, 990)
  }
  const hush = () => (told = 0)
  const slot = () => (here ? 3 + here.n : area)
  const flavor = () => (here ? here.flavor : area)
  const key = (i) => (here ? 100 + here.n : area * 2 + i)
  const picture = () => (here ? here.image : bg[area])
  const count = (q) => [0, 1, 2].filter((i) => heard.has(q.n * 3 + i)).length
  const done = (q) => !!q.tale && memories.has(q.tale[0])

  function enter(n) {
    outer = { area, x: p.x, y: p.y, foes, hp: p.hp }
    begin(n)
    p.hp = min(life(), outer.hp + 1)
  }
  function begin(n) {
    here = every[n]
    load(n)
    // Whoever falls before a jailer comes back to its gate.
    room(here.area, here.titan !== undefined && count(here) === 3 && !historia.freed.has(here.titan) ? 2260 : 96, true)
    told = 330
    note(330, 1.2, 0.2, 'triangle', 0, 990)
  }
  function leave() {
    const o = outer,
      hp = p.hp
    here = null
    room(o.area, o.x)
    Object.assign(p, { y: o.y, hp, safe: [o.x, o.y], inv: 60, dir: 1, layer: o.y < 185 ? 0 : 1 })
    foes = o.foes
    viewY = cameraTarget()
    outer = null
    note(990, 1.2, 0.2, 'triangle', 0, 330)
  }
  // Any other room closes the hidden place.
  function close(keep) {
    if (!keep) here = null
    vents = []
    if (!trial && area < 2) for (const q of places) if (q.area === area) load(q.n)
  }
  const reset = () => heard.clear()

  // ---- Rules
  const grip = () => (here?.trick === 'ice' ? (p.ground ? 0.045 : 0.09) : 0.37)
  const weight = () => (here?.trick === 'water' ? 0.4 : here?.trick === 'moon' ? 0.42 : 0.75)
  const sink = () => (here?.trick === 'water' ? 6.5 : here?.trick === 'moon' ? 9 : 17)
  const swims = () => here?.trick === 'water'
  function step() {
    if (!here) return
    if (told) told--
    if (here.trick === 'water' && !p.ground) p.extra = true
    here.voices.forEach(([x, y], i) => {
      const id = here.n * 3 + i
      if (heard.has(id) || abs(p.x - x) > 46 || abs(p.y - y) > 96) return
      heard.add(id)
      p.hp = min(life(), p.hp + 1)
      vida.sparks(x, y - 50, 34, gold, 0, 1.1)
      note(660 + count(here) * 165, 0.9, 0.24, 'sine', 0, 1320)
      told = count(here) === 3 ? 260 : 150
      if (here.titan !== undefined) shake = 7
      arsenal.scatter(x, y - 50, 8)
      if (count(here) === 3) chime()
    })
    if (here.trick !== 'fire') return
    // The floor rests while a jailer fights.
    if (boss || encargos.active()?.arena) return (vents = [])
    if (clock % 170 === 90 && p.ground) for (const d of [0, p.dir * 150]) vents.push({ x: p.x + d, y: p.y, t: 0 })
    for (const v of vents) {
      if (++v.t === 58) {
        vida.embers(v.x, v.y - 20, 14, here.hue, 40)
        note(130, 0.5, 0.2, 'sawtooth', 0, 60)
      }
      if (v.t > 58 && v.t < 88 && abs(p.x - v.x) < 40 && p.y > v.y - 170 && p.y < v.y + 12) damage(v.x)
    }
    vents = vents.filter((v) => v.t < 96)
  }
  function interact() {
    if (here && !outer) return null
    if (here) return p.ground && p.y === 590 && abs(p.x - 96) < 70 ? ['Volver', leave] : null
    if (trial || area > 1) return null
    const q = places.find((q) => q.area === area && p.ground && p.y === q.y && abs(p.x - q.x) < 62)
    return q ? ['Entrar', () => enter(q.n)] : null
  }
  const target = () => (!here.tale ? historia.target() : done(here) ? 'Recuerdo despierto  •  Vuelve a la puerta' : count(here) === 3 ? 'Busca el recuerdo' : 'Voces perdidas  •  ' + count(here) + ' / 3')
  const tip = () => (!here || !told ? '' : count(here) === 3 && !done(here) ? (here.tale ? 'Las tres voces despiertan un recuerdo' : 'Los sellos se rompen: el carcelero espera al este') : told > 150 || !count(here) ? here.tip : (here.tale ? 'Voz perdida  ·  ' : 'Sello roto  ·  ') + count(here) + ' / 3')
  // A hidden memory only appears once its three voices are together.
  const silent = (name) => !!here && name === here.tale?.[0] && count(here) < 3

  // ---- Drawing
  const seen = (x, y) => abs(x - cam - 640) < 800 && abs(y - viewY - 360) < 560
  function gate(x, y, q, back, size = 1, free = false) {
    if (!seen(x, y)) return
    const hue = back ? ice : q.hue,
      img = back ? bg[q.area] : q.image,
      over = !back && (free || done(q))
    glow(x, y - 92, 190, hue, over ? 0.3 : 0.62)
    push(x, y, size)
    art('M-74 0V-128Q-74 -214 0 -214Q74 -214 74 -128V0Z', '#141026', ink, 6)
    push()
    c.beginPath()
    c.moveTo(-52, 0)
    c.lineTo(-52, -126)
    c.quadraticCurveTo(-52, -190, 0, -190)
    c.quadraticCurveTo(52, -190, 52, -126)
    c.lineTo(52, 0)
    c.clip()
    rect(-60, -200, 120, 200, hue)
    if (img?.naturalWidth) c.drawImage(img, img.naturalWidth * 0.36, 0, img.naturalHeight * 0.56, img.naturalHeight, -56, -200, 112, 200)
    rect(-60, -200, 120, 200, grad(0, -200, 0, 0, hue + '10', hue + '80'))
    for (let i = 0; i < 9; i++) {
      const t = (time * 0.9 + i * 27) % 210
      star(sin(i * 4 + t * 0.03) * 40, -t, 5 + (i % 3) * 3, ivory)
    }
    pop()
    for (const s of [-1, 1]) {
      rect(s * 63 - 12, -134, 24, 134, grad(s * 63 - 12, 0, s * 63 + 12, 0, '#2a2440', '#8d82a8', '#2a2440'))
      rect(s * 63 - 17, -146, 34, 13, gold)
      line(s * 63, -124, s * 63, -6, hue + '99', 2)
    }
    art('M-16 -218L0 -240L16 -218L0 -198Z', hue, ink, 3)
    if (over) star(0, -218, 16, gold)
    pop()
  }
  function world() {
    if (trial) return
    if (!here) {
      for (const q of places) if (q.area === area) gate(q.x, q.y, q)
      return
    }
    if (here.tale) gate(96, 590, here, true)
    if (here.tale) here.voices.forEach(([x, y], i) => {
      if (heard.has(here.n * 3 + i) || !seen(x, y)) return
      const v = y - 56 + 7 * sin(time * 0.05 + i)
      glow(x, v, 92, gold, 0.7)
      vida.fire(x, v + 34, 86, 'fuego', 0, i * 9)
      for (let k = 0; k < 5; k++) star(x + 34 * cos(time * 0.03 + k * 1.26), v + 14 * sin(time * 0.03 + k * 1.26), 8, ivory)
    })
    for (const v of vents) {
      const k = min(1, v.t / 58)
      if (v.t < 58) {
        push(v.x, v.y - 2, 1, 0.24)
        oval(0, 0, 46, 46, '#ff6a3c33', '#ff8a4c', 3)
        oval(0, 0, 46 * (1 - k) + 1, 46 * (1 - k) + 1, null, ivory, 4)
        pop()
      } else for (const d of [-20, 0, 20]) vida.fire(v.x + d, v.y + 6, 190 * sin((PI * (v.t - 58)) / 38), 'fuego', 0, d)
    }
  }
  // Weather of the place, over the scene
  function air() {
    if (!here) return
    if (here.trick === 'water') {
      rect(0, 0, 1280, 720, '#0a6a8c24')
      for (let i = 0; i < 30; i++) {
        const x = ((((i * 173 - cam * 0.8) % 1380) + 1380) % 1380) - 50,
          y = 750 - ((i * 97 + time * (1 + seed(i) * 1.6) + viewY * 0.7 + 9000) % 800)
        oval(x + 9 * sin(time * 0.03 + i), y, 3 + seed(i) * 8, 3 + seed(i) * 8, null, '#c9fffa88', 1.6)
      }
    }
    if (here.trick === 'ice') {
      const n = rico ? 100 : 40
      for (let i = 0; i < n; i++) {
        const far = 0.5 + seed(i) * 0.9,
          x = ((((i * 143 - time * 2.6 * far - cam * far) % 1360) + 1360) % 1360) - 40,
          y = (i * 89 + time * 2.2 * far - viewY * far * 0.8 + 9000) % 760
        alpha(0.4 + 0.45 * seed(i + 9))
        oval(x, y, 3.6 * far, 3.6 * far, '#ffffff')
        pop()
      }
    }
  }

  // Its inhabitants. The stage is on (0, 0), feet down, looking right.
  function creature(e) {
    if (!here || trial) return false
    const wind = e.wind ? 1 : 0,
      hue = wind ? '#ff7a5c' : here.hue,
      t = time * 0.06 + e.phase
    push(e.x, e.y, e.dir || 1, 1)
    if (e.fly) {
      // A lantern medusa
      const b = 1 + 0.08 * sin(t * 2)
      glow(0, -34, 96, hue, 0.6)
      for (let i = -3; i <= 3; i++) {
        c.beginPath()
        c.moveTo(i * 9, -26)
        for (let j = 1; j < 6; j++) c.lineTo(i * 10 + 7 * sin(t * 2 + j * 0.9 + i), -26 + j * 7)
        c.strokeStyle = i % 2 ? here.hue : ivory
        c.lineWidth = i % 2 ? 4 : 2
        c.stroke()
      }
      push(0, -30, b, 2 - b)
      art('M-44 6Q-48 -44 0 -52Q48 -44 44 6Q34 -4 26 6Q14 -5 2 6Q-12 -5 -24 6Q-34 -4 -44 6Z', grad(0, -52, 0, 8, ivory, here.hue, here.look.dark), ink, 4)
      art('M-30 -16Q-22 -42 4 -43Q-14 -32 -18 -12Z', '#ffffff88')
      for (const d of [-13, 13]) oval(d, -15, 6, 7, ink)
      for (const d of [-13, 13]) oval(d + 1, -16, 2.6, 3, hue)
      pop()
    } else {
      // A walking colossus of the stone of the place
      const s = sin(t * 2.4) * (wind ? 0 : 6),
        up = wind ? min(1, (41 - e.wind) / 20) : 0,
        r = here.look,
        body = grad(0, -96, 0, 0, r.top, r.side, r.dark)
      glow(0, -52, 84, hue, 0.4)
      for (const d of [-1, 1]) art(`M${d * 9 - 12} -34L${d * 15 - 14} ${min(0, s * d)}H${d * 15 + 13}L${d * 9 + 12} -34Z`, r.side, ink, 4)
      for (const d of [-1, 1]) {
        push(d * 31, -68, 1, 1, -up * 2.2 + d * 0.12)
        art('M-11 -9L10 -11L14 20L9 30L18 44L10 58L-13 56L-17 40L-9 28L-12 16Z', d < 0 ? r.side : body, ink, 4)
        pop()
      }
      art('M-36 -72L-19 -97L20 -96L38 -70L31 -36L8 -24L-21 -28L-36 -46Z', body, ink, 4.5)
      art('M-9 -64L7 -71L17 -55L4 -42L-11 -49Z', hue, ink, 3)
      glow(3, -56, 34 + 16 * up, hue, 0.8)
      art('M-17 -92L-20 -114L-6 -108L2 -128L10 -108L24 -116L19 -90Z', body, ink, 4)
      art('M0 -104L17 -101L3 -96Z', hue)
      glow(9, -100, 16, hue, 0.9)
    }
    pop()
    return true
  }
  // What the map adds: doors outside, voices and the way back inside
  function chart(mx, my, big) {
    if (trial) return
    const dot = (x, y, col, s) => {
      oval(mx(x), my(y) - (big ? 7 : 2), big ? 7 * s : 2.6 * s, big ? 7 * s : 2.6 * s, col, ink, 1)
    }
    if (here && !here.tale) return historia.chart(dot)
    if (!here) for (const q of places) q.area === area && dot(q.x, q.y, done(q) ? '#6b7891' : q.hue, 1)
    else {
      dot(96, 590, ice, 1)
      here.voices.forEach(([x, y], i) => heard.has(here.n * 3 + i) || dot(x, y, '#ff9d4a', 1))
      if (count(here) === 3 && !done(here)) star(mx(here.memory[0]), my(here.memory[1]) - (big ? 9 : 3), big ? 16 : 6, ice)
    }
  }
  const whispers = places.map((q) => [3 + q.n, ...q.memory, ...q.tale])
  return { places, every, add, visit, hush, gate, enter, leave, begin, close, reset, slot, flavor, key, picture, grip, weight, sink, swims, step, interact, target, tip, silent, chart, world, air, creature, whispers, count, heard, at: () => here }
})()
