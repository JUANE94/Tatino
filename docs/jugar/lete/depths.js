// Coordinates are in the same space as the original road (y = 590).
// Return currents on the lower bridges lift the player back to the main level.
const shelves = [
  {
    names: ['Faros de la bruma', 'Cripta de las mareas'],
    tiles: [
      [18, 332, 200],
      [312, 92, 198],
      [638, -113, 208],
      [975, -318, 223, 'break'],
      [1298, -497, 415],
      [1925, -374, 187, 'lift'],
      [2275, -170, 239],
      [2620, -10, 230],
      [50, 846, 421],
      [399, 1080, 244],
      [694, 1320, 204],
      [994, 1515, 444],
      [1715, 1400, 217, 'lift'],
      [2030, 1207, 196],
      [2280, 1008, 350, 'wind'],
    ],
    prizes: [
      [1540, -555],
      [1205, 1457],
    ],
    hunters: [
      [1460, -497],
      [2010, -560, 1],
      [1170, 1515],
      [1900, 1140, 1],
    ],
  },
  {
    names: ['Copas del sueño', 'Raíces de la noche'],
    tiles: [
      [12, 350, 193, 'flower'],
      [312, 112, 215, 'flower'],
      [639, -104, 235, 'lift'],
      [335, -335, 204, 'flower'],
      [685, -512, 328],
      [1240, -406, 208, 'flower'],
      [1610, -500, 143, 'break'],
      [1930, -304, 240, 'flower'],
      [2250, -110, 203],
      [24, 842, 351],
      [348, 1050, 238, 'flower'],
      [680, 1277, 229, 'flower'],
      [1050, 1460, 265],
      [1350, 1241, 174, 'lift'],
      [1640, 1458, 390],
      [1870, 1150, 291, 'wind'],
      [2130, 1302, 223, 'flower'],
    ],
    prizes: [
      [856, -570],
      [1830, 1400],
    ],
    hunters: [
      [1035, -576, 1],
      [2000, -510, 1],
      [1104, 1270, 1],
      [1836, 1458],
    ],
  },
  {
    names: ['Observatorio solar', 'Fragua de las horas'],
    tiles: [
      [22, 331, 208],
      [320, 112, 176],
      [631, -103, 232, 'break'],
      [922, -319, 185],
      [1200, -521, 345],
      [1765, -457, 170, 'break'],
      [2130, -346, 214, 'lift'],
      [2440, -148, 224],
      [2700, 35, 147],
      [28, 845, 382],
      [150, 1090, 309],
      [446, 1340, 220],
      [780, 1517, 283],
      [1215, 1348, 188, 'break'],
      [1540, 1520, 347],
      [2010, 1325, 193],
      [2265, 1080, 298, 'wind'],
    ],
    prizes: [
      [1370, -579],
      [1710, 1462],
    ],
    hunters: [
      [1367, -521],
      [2050, -573, 1],
      [1110, 1192, 1],
      [1710, 1520],
    ],
  },
]
const passages = [
  {
    tiles: [
      [799, 468, 159],
      [1033, 340, 155],
      [805, 219, 149],
      [1046, 94, 138],
      [1220, -32, 262],
      [1510, -154, 180],
      [1710, -280, 305],
      [778, 839, 367, 'wind'],
      [1000, 1045, 330, 'wind'],
      [1240, 1263, 244],
      [1498, 1141, 177],
      [1693, 1014, 367, 'wind'],
    ],
    prizes: [
      [1880, -338],
      [1361, 1205],
    ],
    hunters: [
      [1810, -405, 1],
      [1460, 984, 1],
    ],
  },
  {
    tiles: [
      [56, 466, 196],
      [304, 341, 146],
      [92, 216, 141],
      [310, 91, 178],
      [554, -33, 224],
      [843, -157, 155],
      [1020, -281, 242],
      [1301, -404, 332],
      [30, 870, 362, 'wind'],
      [288, 1088, 290, 'wind'],
      [590, 1284, 367],
      [1010, 1170, 187],
      [1207, 1044, 395, 'wind'],
    ],
    prizes: [
      [1490, -462],
      [771, 1226],
    ],
    hunters: [
      [1405, -542, 1],
      [937, 1052, 1],
    ],
  },
]
let viewY = 0,
  depths = null
const relics = new Set()
function makeDepths(id, duel) {
  viewY = 0
  depths = duel ? null : trial ? shelves[id] : biomas.at() || passages[id]
  document.body.classList.toggle('vertical', !!depths)
}
function safeBelow() {
  if (!depths) return false
  const good = (x, y, w) => p.y + 12 < y && p.x >= x && p.x <= x + w
  return trial
    ? trial.tiles.some((b) => b.timer <= 40 && good(b.x, b.y, b.w))
    : zone().land.some((tile) => good(...tile))
}
function descend() {
  if (p.under || !depths || !p.ground || p.dash || !pressed.s || !safeBelow()) return
  p.y += 8
  p.vy = 4
  p.ground = false
  p.floor = null
  p.buffer = p.coyote = 0
  burst(p.x, p.y - 8, ice, 9, 3)
  note(510, 0.32, 0.11, 'sine', 0, 160)
}
function currentUnderfoot() {
  return (
    p.ground &&
    depths &&
    depths.tiles.some(([x, y, w, k]) => (k === 'wind' || (k === 'tide' && vigias.has(1))) && p.y === y && p.x >= x - 7 && p.x <= x + w + 7)
  )
}
function jumpSpeed(speed) {
  if (!currentUnderfoot()) return speed
  burst(p.x, p.y, ice, 24, 7)
  note(310, 0.68, 0.19, 'triangle', 0, 1100)
  p.updraft = true
  p.inv = max(p.inv, 48)
  return -30
}
function cameraTarget() {
  if (p.hoist || p.under) return subsuelo.view()
  return clamp(
    p.y - 365 - 158 * ease((p.y - 310) / 280) + 78 * ease((p.y - 590) / 260) + clamp(p.vy * 4, -53, 80),
    -958,
    1220,
  )
}
function explore() {
  if (!depths) return
  if (p.vy >= 0) p.updraft = false
  // Follow the landing side of a jump, keeping the old road in frame when at rest.
  const goal = cameraTarget()
  viewY += (goal - viewY) * 0.114
  if (p.under || p.hoist) return
  if (p.ground) p.layer = p.y < 185 ? 0 : p.y > 730 ? 1 : null
  if (p.messageTime) p.messageTime--
  depths.prizes.forEach(([x, y], i) => {
    const key = biomas.key(i)
    if (relics.has(key) || hypot(p.x - x, p.y - 52 - y) > 65) return
    relics.add(key)
    p.guard++
    p.hp = full()
    if (trial) p.energy = 100
    burst(x, y, gold, 36, 9)
    chime()
    p.messageTime = 158
  })
}
function winds(x, y, w) {
  const q = clock / 60
  for (let i = 0; i < 18; i++) {
    const a = (i * 0.373 + q * 0.7) % 1,
      b = x + 10 + (w - 20) * seed(i)
    alpha(1 - a)
    line(b, y - 7 - a * 135, b, y - 27 - a * 135, ice, 1.8)
    pop()
  }
  for (const s of [-1, 0, 1]) {
    push(x + w / 2 + s * 60, y - 23 - sin(q * 4) * 6)
    glow(0, 0, 53, jade, 0.65)
    art('M-16 0L0 -12L16 0L0 -6Z M-16 -14L0 -26L16 -14L0 -20Z', ivory)
    pop()
  }
}
function depthDetails() {
  if (!depths) return
  for (const [x, y, w, k] of depths.tiles) if (k === 'wind') winds(x, y, w)
  depths.prizes.forEach(([x, y], i) => {
    if (relics.has(biomas.key(i))) return
    push(x, y + 7 * sin(clock * 0.055))
    glow(0, 0, 133, gold, 0.62)
    for (let j = 0; j < 2; j++) {
      push(0, 0, 1, 1, clock * 0.012 * (j ? 1 : -1))
      oval(0, 0, 39 + j * 6, 39 + j * 6, null, gold, 1.4)
      for (let d = 0; d < 6; d++) {
        c.rotate(PI / 3)
        star(0, 39 + j * 6, 6)
      }
      pop()
    }
    art('M0 -34Q6 -8 26 0Q5 11 0 34Q-5 11 -26 0Q-6 -8 0 -34Z', ink, gold, 2)
    star(0, 0, 20)
    pop()
  })
}
function altitudeArt() {
  if (!depths) return
  const sky = viewY < 0
  const amount = sky ? u(-viewY / 605) : u((viewY - 210) / 620)
  if (amount <= 0) return
  alpha(amount)
  const col = zone().hue
  if (sky) {
    rect(0, 0, 1280, 720, grad(0, 0, 0, 720, '#070e30cc', '#20194172', col + '73'))
    const x = 908 - cam * 0.14,
      y = 163 - viewY * 0.24
    glow(x, y, 354, col, 0.69)
    oval(x, y, 108, 108, grad(x, y - 93, x, y + 92, ivory, col, col + '00'))
    for (let i = 0; i < 4; i++) oval(x, y, 130 + i * 46, 130 + i * 46, null, ivory + '6b', 1.5)
    for (let j = 0; j < 36; j++) {
      const a = (j * PI) / 18 + clock * 0.001
      star(x + 222 * cos(a), y + 222 * sin(a), j % 3 === 0 ? 9 : 4, ivory)
    }
    for (let i = 0; i < 13; i++) {
      push(i * 168 - cam * 0.29, 650 + seed(i) * 178 + viewY * 0.18, 0.6 + seed(i + 8) * 0.7)
      art('M-84 490V89L-34 46V-36L-16 -46L0 -174L16 -46L34 -36V46L84 89V490Z', '#0a153977')
      line(0, -38, 0, 36, col + '8b', 5)
      pop()
    }
  } else {
    rect(0, 0, 1280, 720, grad(0, 0, 0, 720, '#020416f9', '#091531e5', '#05091bfa'))
    for (let i = 0; i < 16; i++) {
      const x = i * 211 - cam * 0.39,
        y = 616 - viewY * 0.26 + seed(i + 1) * 177
      if (x < -220 || x > 1490) continue
      push(x, y)
      glow(0, 0, 260, col, 0.29)
      art('M-117 530V-750H117V530H83V-49Q83 -137 0 -197Q-83 -137 -83 -49V530Z', '#040b1dc2')
      art('M-77 440V-49Q-77 -133 0 -186Q77 -133 77 -49V440', null, col + '4c', 2)
      const h = -212 + seed(i) * 216
      line(0, -650, 0, h, col + '87', 1)
      glow(0, h, 50, col, 0.51)
      star(0, h, 14, col)
      pop()
    }
    for (let i = 0; i < 46; i++) {
      const x = ((i * 173 + 4400 - cam * 0.66) % 1410) - 55,
        y = 780 - ((i * 87 + clock * 0.83 + viewY * 0.8) % 850)
      oval(x, y, 2 + (i % 6), 2 + (i % 6), null, col + '80', 1.4)
    }
  }
  pop()
}
function mapChart(big) {
  const w = big ? 1010 : 310,
    h = big ? 370 : 51
  const mx = (x) => (x / zone().w - 0.5) * w
  const gallery = linea.current()
  const my = gallery ? (y) => ((y + 60) / 1550) * h : (y) => ((y - 490) / 2400) * h
  push(big ? 640 : 1008, big ? 356 : 53)
  inset(0, 0, w + 30, h + 12, '#030b1ed9', '#dbc69e78', 9)
  function tile(x, y, width, k) {
    const col = k === 'wind' ? jade : k === 'break' ? rose : y === 590 ? ivory : '#c6c1ae'
    line(mx(x), my(y), mx(x + width), my(y), col, big ? 5 : 1.55)
    if (big && k === 'wind') text('↑', mx(x + width / 2), my(y) - 19, 24, jade, 'Georgia')
  }
  if (trial) {
    for (const b of trial.tiles) if (b.timer <= 40) tile(b.x, b.y, b.w, b.kind)
    if (big) for (const [x, y] of trial.layout.hooks) oval(mx(x), my(y), 6, 6, ink, gold, 2)
  } else for (const b of zone().land) tile(...b)
  depths.prizes.forEach(([x, y], i) => {
    if (!relics.has(biomas.key(i))) star(mx(x), my(y) - (big ? 7 : 2), big ? 15 : 5, gold)
  })
  biomas.chart(mx, my, big)
  linea.station(mx, my, big)
  const r = big ? 8 : 3.6
  glow(mx(p.x), my(p.y), 4 * r, jade, 0.8)
  oval(mx(p.x), my(p.y), r, r, ice, ink, 1)
  pop()
}
function zoneTitle() {
  if (subsuelo.inside()) return subsuelo.name()
  return p.layer == null || biomas.at() ? zone().name : shelves[area].names[p.layer]
}
function atlas() {
  if (subsuelo.open()) return subsuelo.map(true)
  rect(0, 0, 1280, 720, '#010519d9')
  inset(640, 358, 1170, 646, grad(0, 60, 0, 655, '#11223bee', '#040b1cf7'), '#ba965e', 18)
  marco.headline(zone().name, 640, 87, 42)
  if (biomas.at()) text(biomas.target(), 640, 136, 21, gold)
  else text(shelves[area].names[0], 640, 136, 21, gold)
  mapChart(true)
  if (!biomas.at()) text(shelves[area].names[1], 640, 574, 21, gold)
  text(
    linea.current() ? 'Línea dorada   Ascensor     Estrella   Engranaje     Círculo   Andén' : vigias.current() ? 'Dorado   Mecanismo      Blanco   Carta      Azul   Faro      Rojo   Vigía' : '●  Lía       ✦  Reliquia       ↑  Corriente de salto       ' +
      (touch ? 'Bajar' : teclas.down()) +
      '  ·  Descender',
    640,
    615,
    21,
    ice,
    'Georgia',
  )
  const back = touch ? 'Toca para volver' : teclas.name('tab') + ' o Esc para volver'
  if (trial) text(back, 640, 651, 18, ivory, 'Georgia')
  else {
    text(back, 380, 651, 18, ivory, 'Georgia')
    marco.pill(touch ? 'Mapa del viaje' : 'A / D   Mapa del viaje', 900, 650, 330, 40, true)
  }
}
function explorationTip() {
  if (subsuelo.inside() || p.hoist) return ''
  if (linea.current()) return linea.tip(linea.current())
  if (vigias.current()) return vigias.tip(vigias.current())
  if (criaturas.tip()) return criaturas.tip().text
  if (!depths) return ''
  if (biomas.tip()) return biomas.tip()
  if (p.messageTime) return 'Reliquia de la red   ·   Vida restaurada y un escudo más'
  if (currentUnderfoot()) return 'Salta en la corriente para volver a la superficie'
  if (p.ground && p.y === 590 && safeBelow() && (trial ? p.x < 360 : clock < 600))
    return (
      (trial ? 'Doble salto' : 'Mantén el salto') +
      ' para subir   ·   ' +
      (touch ? 'Bajar' : teclas.down()) +
      ' para descender'
    )
  return ''
}
function explorationHud() {
  if (!depths) {
    if (boss && clock < 214 && !muted)
      text('♫   ' + bossSongs[area][1], 640, trial ? 174 : 140, 18, gold, 'Georgia')
    return
  }
  if (!boss) subsuelo.open() ? subsuelo.map(false) : mapChart(false)
  if (!boss && !touch) marco.keycap(teclas.name('tab'), 1190, 53, 22)
  if (!trial) {
    const tip = explorationTip()
    if (tip && !boss) hint(tip, 640, arrival > 0 ? 248 : 170, 20)
  }
}
