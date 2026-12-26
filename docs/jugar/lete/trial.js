// Alternate rules for the trials. The campaign owns its own room layout and progression.
let trial = null
const arenas = ['Atrio del Lete', 'Ceto', 'Jardín del sueño', 'Morfeo', 'Reloj del cielo', 'Helios']
const courses = [
  {
    w: 4450,
    tiles: [
      [0, 590, 570],
      [730, 388, 254],
      [1120, 525, 313],
      [2270, 498, 435],
      [2860, 390, 160, 'break'],
      [3145, 305, 173, 'break'],
      [3500, 468, 256, 'lift'],
      [3940, 590, 510],
    ],
    hooks: [
      [1825, 146],
      [3760, 138],
    ],
    enemies: [
      [465, 590],
      [1130, 318, 1],
      [2550, 498],
      [3215, 237, 1],
      [4200, 590],
    ],
    echoes: [
      [865, 289],
      [1825, 489],
      [3240, 212],
    ],
  },
  {
    w: 4600,
    tiles: [
      [0, 590, 455],
      [621, 361, 240, 'flower'],
      [1000, 531, 260, 'flower'],
      [1400, 300, 267, 'lift'],
      [1840, 556, 400],
      [2380, 414, 196, 'break'],
      [2785, 295, 250, 'flower'],
      [3200, 525, 198, 'lift'],
      [4120, 590, 480],
    ],
    hooks: [
      [1360, 130],
      [2580, 134],
      [3755, 133],
    ],
    spikes: [
      [470, 588, 115],
      [886, 564, 102],
      [1720, 584, 93],
      [3020, 552, 144],
    ],
    enemies: [
      [416, 590],
      [1100, 332, 1],
      [2010, 556],
      [2477, 269, 1],
      [3172, 318, 1],
      [4360, 590],
    ],
    echoes: [
      [730, 280],
      [1526, 194],
      [2900, 218],
    ],
  },
  {
    w: 4830,
    tiles: [
      [0, 590, 450],
      [1250, 510, 211, 'break'],
      [2230, 486, 385],
      [2770, 322, 276, 'lift'],
      [3290, 516, 332],
      [3850, 370, 160, 'break'],
      [4310, 590, 520],
    ],
    hooks: [
      [827, 137],
      [1828, 133],
      [4040, 133],
    ],
    gears: [
      [690, 731, 145],
      [1015, 765, 168],
      [1640, 736, 133],
      [2070, 748, 160],
      [3070, 607, 129],
      [3705, 652, 138],
      [4155, 746, 168],
    ],
    enemies: [
      [354, 590],
      [1327, 304, 1],
      [2470, 486],
      [3150, 302, 1],
      [3470, 516],
      [4605, 590],
    ],
    echoes: [
      [836, 487],
      [1828, 492],
      [2894, 235],
    ],
  },
]
function beginTrial(index, retry = false) {
  const id = floor(index / 2),
    duel = index % 2 === 1,
    previous = trial,
    layout = duel ? { w: 1280, tiles: [[0, 590, 1280]] } : courses[id]
  if (!duel && !retry) relics.clear()
  const extras = duel ? [] : shelves[id].tiles
  const tiles = [...layout.tiles, ...extras].map(([x, y, w, kind]) => ({ x, y, base: y, w, kind, timer: 0 }))
  trial = {
    index,
    duel,
    layout,
    tiles,
    zone: { ...zones[id], w: layout.w },
    immortal: previous?.immortal || false,
    seconds: 0,
    combo: 0,
    record: 0,
    waves: [],
    rings: [],
    queued: {},
    gems: new Set(),
    msg: '',
    ttl: 0,
    defeated: 0,
    reflected: 0,
    check: [147, 590],
    active: false,
  }
  if (retry && previous.index === index && !duel) {
    trial.check = previous.check
    trial.gems = previous.gems
  }
  room(id, trial.check[0])
  boss = null
  p.y = trial.check[1]
  if (!duel) {
    viewY = cameraTarget()
    p.layer = p.y < 185 ? 0 : p.y > 730 ? 1 : null
  }
  if (duel && previous?.index === index - 1) p.guard = previous.guard ?? 0
  if (previous?.index === index && (duel || retry)) p.guard = duel ? previous.startGuard : relics.size
  trial.startGuard = p.guard
  p.safe = [p.x, p.y]
  Object.assign(p, {
    hp: full(),
    used: false,
    extra: true,
    dir: 1,
    energy: 100,
    chain: 0,
    chainTimer: 0,
    wing: 0,
    rope: null,
    boost: 0,
    attack: 0,
    dashWait: 0,
    grip: 0,
    solar: 0,
    hit: new Set(),
  })
  foes = [...(layout.enemies || []), ...(duel ? [] : shelves[id].hunters)].map(([x, y, fly]) => ({
    x,
    y,
    ox: x,
    oy: y,
    hp: fly ? 3 : 5,
    max: fly ? 3 : 5,
    fly,
    dir: -1,
    wind: 0,
    cool: 45,
    phase: x % 53,
    hit: 0,
  }))
  if (duel) {
    const hp = [90, 96, 112][id]
    boss = {
      x: 970,
      y: area === 1 ? 334 : area === 0 ? 419 : 590,
      hp,
      max: hp,
      hit: 0,
      turn: 0,
      stage: 'rest',
      t: 68,
      dir: -1,
      marks: [],
    }
  }
  criaturas.clear()
  criaturas.crown()
  pressed = {}
  keys = {}
  outfit()
  document.body.classList.add('trial')
  document.querySelector('[data-k=e] span').textContent = 'Gancho'
  chime()
}
function quitTrial() {
  ascent = null
  document.body.classList.remove('blessed')
  trial = null
  biomas.close()
  makeDepths(0, true)
  boss = null
  area = cam = 0
  keys = {}
  pressed = {}
  scene = 'title'
  document.body.classList.remove('trial')
  document.querySelector('[data-k=e] span').textContent = 'Usar'
  for (const el of Object.values(trialControls)) el.classList.remove('cool')
}
function trialKey(k, ok) {
  if (k === 'q') {
    quitTrial()
    return true
  }
  if (k === 'i') {
    trial.immortal = !trial.immortal
    if (trial.immortal) p.hp = full()
    note(722, 0.37)
    return true
  }
  if (k === 'r') {
    beginTrial(trial.index)
    return true
  }
  if ('123456'.includes(k) && k.length === 1) {
    beginTrial(Number(k) - 1)
    return true
  }
  if (scene === 'dead' || scene === 'victory') {
    if (ok || k === 'escape') {
      if (scene === 'dead') beginTrial(trial.index, true)
      else beginTrial((trial.index + 1) % 6)
    }
    return true
  }
  return false
}
function tell(msg, ttl = 65) {
  trial.msg = msg
  trial.ttl = ttl
}
function ring(x, y, col, size = 90) {
  trial.rings.push({ x, y, col, size, age: 0 })
}
function finishTrial() {
  trial.guard = p.guard
  if (scene !== 'play') return
  if (ascent && !ascent.eclipse) {
    writeAltar(trial.index + 1, trial.duel ? 0 : p.guard)
    if (trial.index === 5) joinTitans()
  }
  scene = 'victory'
  keys = {}
  shots = []
  chime()
}
function nearHook() {
  let best = null,
    dist = Infinity
  for (const [x, y] of trial.layout.hooks || []) {
    const dx = x - p.x,
      dy = p.y - y - 55,
      r = hypot(dx, dy)
    if (dy < -60 || r > 680 || abs(dx) > 570 || dx * p.dir < -62 || r < 80) continue
    if (r < dist) {
      dist = r
      best = { x, y }
    }
  }
  return best
}
function releaseRope(jump = false) {
  const r = p.rope
  if (!r) return
  p.rope = null
  p.boost = 22
  p.grip = 16
  p.extra = true
  p.used = false
  p.dashWait = 0
  p.vx = r.dir * clamp(r.length * r.speed * cos(r.theta), 8.5, 12)
  p.vy = jump ? -15.4 : -11
  p.buffer = 0
  burst(p.x, p.y - 40, gold)
  note(392, 0.25, 0.12, 'sine', 0, 880)
}
function attach() {
  const a = nearHook()
  if (!a) {
    tell('Acércate a una anilla dorada')
    return
  }
  const dir = a.x >= p.x ? 1 : -1
  const theta = clamp(Math.atan2(-abs(a.x - p.x), p.y - 55 - a.y), -1.42, -0.08)
  p.rope = { ...a, dir, theta, length: hypot(a.x - p.x, p.y - 55 - a.y), speed: 0.017, age: 0 }
  p.ground = false
  p.floor = null
  p.dash = p.coyote = p.buffer = 0
  p.dir = dir
  p.vx = p.vy = 0
  note(1050, 0.28, 0.13, 'triangle', 0, 490)
}
function swingStep(d) {
  const r = p.rope
  r.age++
  if (r.age <= 6) {
    if (r.age === 6) {
      ring(r.x, r.y, gold)
      note(1319, 0.58, 0.13)
    }
    return
  }
  if (pressed.e || pressed.w) {
    releaseRope(pressed.w)
    return
  }
  // Reel in, then accelerate tangentially. The arc ends in an assisted launch.
  r.length += (clamp(r.length, 300, 386) - r.length) * 0.19
  r.speed += (-0.58 * sin(r.theta) + d * r.dir * 0.087) / r.length
  r.speed = clamp(r.speed, 0.014, 0.047)
  r.theta += r.speed
  p.x = r.x + r.dir * sin(r.theta) * r.length
  p.y = r.y + cos(r.theta) * r.length + 55
  p.x = clamp(p.x, 25, zone().w - 25)
  if (r.theta > 0.76) releaseRope()
}
function hitZone(e) {
  if (e !== boss) return [e.x, e.y - 35, 31, 37]
  if (area === 0) return [e.x - 130, e.y - 20, 157, 99]
  if (area === 1) return [e.x, e.y, 79, 123]
  return [e.x, e.y - 119, 67, 118]
}
function wound(e, n, x, y) {
  if (!e.hp) return
  if (e !== boss && !criaturas.shield(e, n)) return
  e.hp = max(0, e.hp - n)
  e.hit = 9
  shake = n >= 3 ? 7 : 4
  freeze = max(freeze, n >= 3 ? 4 : 2)
  trial.combo++
  trial.comboTime = 102
  trial.record = max(trial.record, trial.combo)
  p.energy = min(100, p.energy + 12)
  vida.hit(x, y, n, !e.hp, n >= 3 ? gold : ice, p.dir)
  note(210 + n * 28, 0.18, 0.18, 'triangle', 0, 56)
  if (e !== boss && !e.fly) {
    e.x += p.dir * 26
    e.wind = 0
    e.cool = 22
  }
  if (!e.hp) {
    ring(x, y, gold, 170)
    trial.defeated++
    if (e === boss) {
      trial.win = 54
      shots = []
      p.inv = 90
      chime()
    } else {
      p.hp = min(full(), p.hp + 1)
      note(784, 0.42)
      criaturas.fallen(e)
    }
  }
}
function strike() {
  p.chain = p.chainTimer ? (p.chain % 3) + 1 : 1
  p.chainTimer = 43
  p.slash = 17
  p.wait = p.chain === 3 ? 25 : 16
  p.hit = new Set()
  p.attack = 0
  note(627 + p.chain * 113, 0.14, 0.12, 'triangle', 0, 64)
}
function solar() {
  if (p.energy < 100) {
    tell('El Filo se recarga al golpear', 55)
    return
  }
  p.energy = 0
  p.solar = 29
  p.inv = max(23, p.inv)
  p.slash = 17
  p.wait = 22
  p.chain = 3
  p.hit = new Set()
  trial.waves.push({ x: p.x, y: p.y - 60, vx: p.dir * 18, hit: new Set(), age: 0 })
  ring(p.x, p.y - 60, gold, 156)
  shake = 7
  note(125, 0.57, 0.3, 'triangle', 0, 42)
  ;[330, 494, 660, 988].forEach((v, i) => note(v, 0.83, 0.104, 'sine', i * 0.047))
}
function targets() {
  return boss ? [boss] : foes
}
function trialCombat() {
  if (pressed.j) p.attack = 9
  if (pressed.l) solar()
  if ((keys.j || p.attack) && p.wait <= 0 && !p.dash) strike()
  if (p.slash >= 4 && p.slash <= 16) {
    for (const e of targets()) {
      if (!e.hp || p.hit.has(e)) continue
      const [x, y, rx, ry] = hitZone(e),
        dx = (x - p.x) * p.dir,
        dy = y - p.y + 45
      const bounce = !p.ground && !p.rope && p.vy > 1 && abs(dx) < rx + 60 && dy > 30
      if (dx < -rx - 18 || dx > rx + (p.chain === 3 ? 155 : 116) || abs(dy) > ry + (bounce ? 96 : 72))
        continue
      p.hit.add(e)
      wound(e, (p.chain === 3 ? 3 : 1) + guia.answer(x, y), p.x + p.dir * min(108, max(0, dx)), p.y - 46 + clamp(dy, -58, 51))
      if (bounce) {
        p.vy = -12
        p.extra = true
        p.used = false
        ring(p.x, p.y, ice)
      }
    }
  }
  for (const wave of trial.waves) {
    wave.x += wave.vx
    wave.age++
    for (const e of targets()) {
      if (wave.hit.has(e) || !e.hp) continue
      const [x, y, rx, ry] = hitZone(e)
      if (abs(x - wave.x) < rx + 51 && abs(y - wave.y) < ry + 124) {
        wave.hit.add(e)
        wound(e, 5, wave.x, wave.y)
      }
    }
  }
  trial.waves = trial.waves.filter((w) => w.age < 59)
}
function parries(s) {
  return p.slash >= 12 && p.slash <= 16 && hypot(s.x - p.x - 46 * p.dir, s.y - p.y + 45) < 94
}
function returnShot(s) {
  if (s.reflected) {
    s.x += s.vx
    s.y += s.vy
    s.t--
    for (const e of targets()) {
      const [x, y, rx, ry] = hitZone(e)
      if (abs(s.x - x) < rx + 12 && abs(s.y - y) < ry + 12) {
        wound(e, 2, s.x, s.y)
        s.t = 0
        break
      }
    }
    return true
  }
  if (parries(s)) {
    const e = targets()
      .filter((e) => e.hp)
      .sort((a, b) => abs(a.x - p.x) - abs(b.x - p.x))[0]
    const [x, y] = e ? hitZone(e) : [s.x + 300 * p.dir, s.y]
    const r = hypot(x - s.x, y - s.y) || 1
    Object.assign(s, { reflected: true, vx: ((x - s.x) * 13) / r, vy: ((y - s.y) * 13) / r, t: 99 })
    ring(s.x, s.y, ice)
    p.energy = min(100, p.energy + 22)
    note(1070, 0.39)
    trial.reflected++
    return true
  }
  if (trial.waves.some((w) => abs(s.x - w.x) < 58 && abs(s.y - w.y) < 132)) {
    s.t = 0
    burst(s.x, s.y, gold, 6)
    return true
  }
  return false
}
function walkTrial() {
  const d = Number(!!keys.d) - Number(!!keys.a)
  for (const k of [
    'coyote',
    'inv',
    'wait',
    'slash',
    'buffer',
    'wing',
    'attack',
    'chainTimer',
    'dashWait',
    'solar',
    'boost',
    'grip',
  ])
    if (p[k]) p[k]--
  if (p.ground) {
    p.coyote = 6
    p.extra = true
    p.used = false
  }
  if (d && !p.dash && !p.rope) p.dir = d
  if (pressed.e && !p.rope && !p.grip) {
    if (trial.duel) tell('Gancho disponible en los recorridos')
    else if (p.x >= zone().w - 246 && abs(p.y - 590) < 170) {
      finishTrial()
      return
    } else attach()
  }
  if (p.rope) {
    swingStep(d)
    return
  }
  if (pressed.w) p.buffer = 7
  if (p.buffer && !p.dash && (p.coyote || p.extra)) {
    const second = !p.coyote
    if (second) {
      p.wing = 31
      p.extra = false
      ring(p.x, p.y, violet, 125)
      note(659, 0.43)
      note(988, 0.5, 0.1, 'sine', 0.065)
    }
    p.vy = second ? -15 : jumpSpeed(-15.7)
    p.ground = false
    p.coyote = p.buffer = 0
    burst(p.x, p.y, second ? violet : ice, 12, 4)
    note(290, 0.19, 0.09, 'sine', 0, 660)
  }
  if (!p.updraft && !keys.w && p.vy < -7) p.vy += touch && !trial.duel ? 0.17 : 0.37
  if (pressed.k && !p.dash && !p.dashWait && !p.used) {
    guia.dashed(p.inv)
    p.dash = 12
    p.used = true
    p.slash = p.wing = 0
    p.dashWait = 29
    p.inv = max(p.inv, 18)
    p.boost = 0
    note(620, 0.29, 0.2, 'triangle', 0, 70)
  }
  if (p.dash) {
    if (p.dash % 2 === 0) shades.push({ x: p.x, y: p.y, d: p.dir, t: 17 })
    p.dash--
    p.vx = p.dir * 18
    p.vy = 0
  } else {
    p.vx += (d * 7.1 - p.vx) * (p.boost && d === Math.sign(p.vx) ? 0.053 : 0.36)
    p.vy = min(18, p.vy + 0.67)
  }
  const prev = p.y
  p.x = clamp(p.x + p.vx, 25, zone().w - 25)
  p.y += p.vy
  if (trial.duel && p.y < 132) {
    p.y = 132
    p.vy = max(0, p.vy)
  }
  p.ground = false
  p.floor = null
  for (const tile of trial.tiles) {
    const { x, y, w, kind, timer } = tile
    if (timer > 40 || p.x < x - 7 || p.x > x + w + 7 || prev > y + 3 || p.y < y || p.vy < 0) continue
    if (p.vy > 8) burst(p.x, y, zone().hue, 7, 3)
    p.ground = true
    p.floor = tile
    p.y = y
    p.vy = 0
    p.wing = p.boost = 0
    if (kind === 'break' && !tile.timer) {
      tile.timer = 1
      note(192, 0.42, 0.12, 'triangle', 0, 69)
    }
    if (!['lift', 'break'].includes(kind) && p.x > x + 25 && p.x < x + w - 25) {
      p.safe = [p.x, p.y]
      if (!trial.duel && x > trial.check[0] + 300) {
        trial.check = [x + 46, y]
        p.hp = min(full(), p.hp + 1)
        ring(p.x, p.y - 39, ice)
        note(660, 0.33)
      }
    }
    break
  }
  if (p.ground) p.step += abs(p.vx) * 0.042
  if (p.y > (trial.duel ? 733 : p.x > 2890 ? 880 : 1810)) damage(p.x, true)
}
function trialStep() {
  Object.assign(pressed, trial.queued)
  trial.queued = {}
  if (Object.values(pressed).some(Boolean)) trial.active = true
  if (trial.active) trial.seconds += 1 / 60
  for (const r of trial.rings) r.age++
  trial.rings = trial.rings.filter((r) => r.age < 30)
  if (trial.ttl) trial.ttl--
  if (trial.comboTime && !--trial.comboTime) trial.combo = 0
  if (trial.win) {
    p.slash = 0
    p.solar = 0
    trial.waves = []
    if (!--trial.win) finishTrial()
    return
  }
  for (const tile of trial.tiles) {
    if (tile.kind === 'lift') {
      tile.y = tile.base + 63 * sin(clock * 0.036)
      if (p.floor === tile) p.y = tile.y
    }
    if (tile.timer && ++tile.timer > 168) tile.timer = 0
  }
  p.energy = min(100, p.energy + 0.28)
  walkTrial()
  if (scene !== 'play') return
  trialCombat()
  if (!trial.win) divineStep()
  if (trial.duel) return
  for (const [x, y, w] of trial.layout.spikes || [])
    if (p.x > x && p.x < x + w && p.y > y - 55 && p.y < y + 91) damage(x, true)
  for (const [x, y, r] of trial.layout.gears || []) if (hypot(p.x - x, p.y - y - 36) < r + 18) damage(x, true)
  for (const [i, [x, y]] of trial.layout.echoes.entries()) {
    if (!trial.gems.has(i) && hypot(p.x - x, p.y - y - 50) < 66) {
      trial.gems.add(i)
      p.hp = min(full(), p.hp + 1)
      p.energy = 100
      ring(x, y, gold)
      burst(x, y, gold)
      chime()
    }
  }
  if (p.x > zone().w - 116 && abs(p.y - 590) < 170) finishTrial()
}
function fan(b, n, spread, speed) {
  const [x, y] = hitZone(b),
    base = Math.atan2(p.y - 47 - y, p.x - x)
  for (let j = 0; j < n; j++) {
    const a = base + (j - (n - 1) * 0.5) * spread
    shots.push({ x, y, vx: speed * cos(a), vy: speed * sin(a), t: 240 })
  }
  note(415, 0.29, 0.12, 'triangle', 0, 114)
}
// Unleashed, Ceto raises geysers and Morfeo opens a full circle.
const moves = (b) =>
  area
    ? b.roused ? ['spray', 'stars', 'ring', 'swoop'] : ['spray', 'stars', 'swoop']
    : b.roused ? ['breath', 'stars', 'spray', 'bite'] : ['breath', 'spray', 'bite']
function trialBoss(b) {
  if (!b.hp || !trial.active) return
  if (area === 2) {
    if (b.stage === 'rest' && b.t === 25) fan(b, b.hp < 24 ? 5 : 3, 0.23, 5)
    bossStep(b)
    return
  }
  if (rouse(b)) return
  const rage = b.hp <= b.max / 2
  if (b.hit) b.hit--
  b.t--
  if (b.stage === 'rest') {
    b.y = (area ? 344 : 416) + 22 * sin(clock * 0.036)
    if (area) b.x = clamp(b.x + sin(clock * 0.057) * 2, 176, 1090)
    if (b.t <= 0) {
      b.stage = moves(b)[b.turn++ % moves(b).length]
      b.t = rage ? 43 : 58
      b.ox = b.x
      b.oy = b.y
      b.marks = [0, 1, 2, 3].map((i) => (p.x + 320 * i) % 1280)
      note(126, 0.7, 0.23, 'triangle', 0, 310)
    }
    return
  }
  const rest = () => {
    b.t = rage ? 54 : 78
    b.stage = 'rest'
  }
  if (b.stage === 'spray') {
    if (b.t === 20 || b.t === 0 || (rage && b.t === 36))
      fan(b, area ? 7 : 5, area ? 0.233 : 0.28, rage ? 6 : 5)
    if (b.t <= 0) rest()
  } else if (b.stage === 'ring') {
    if (!b.t) {
      fan(b, 12, PI / 6, 4)
      shake = 6
      rest()
    }
  } else if (b.stage === 'breath') {
    if (!b.t) {
      b.stage = 'beam'
      b.t = rage ? 49 : 37
      shake = 9
      note(138, 0.69, 0.32, 'triangle', 0, 45)
    }
  } else if (b.stage === 'beam') {
    if (p.x < b.x - 124 && p.y > 502) damage(b.x)
    if (!b.t) rest()
  } else if (b.stage === 'stars') {
    if (!b.t) {
      b.stage = 'fall'
      b.t = 18
      shake = 6
      for (const x of b.marks) burst(x, 590, area ? violet : jade)
    }
  } else if (b.stage === 'fall') {
    if (b.marks.some((x) => abs(x - p.x) < 43)) damage(p.x)
    if (!b.t) rest()
  } else if (b.stage === 'bite' || b.stage === 'swoop') {
    if (!b.t) {
      b.stage = 'charge'
      b.t = area ? 55 : 82
      b.to = b.x > 640 ? 168 : 1112
      shake = 7
      note(364, 0.45, 0.21, 'triangle', 0, 47)
    }
  } else if (b.stage === 'charge') {
    const k = 1 - b.t / (area ? 55 : 82)
    b.x = area ? lerp(b.ox, b.to, ease(k)) : b.ox - 560 * sin(PI * k) ** 2
    b.y = b.oy + (area ? 167 : 86) * sin(PI * k)
    if (!b.t) rest()
  }
  const [x, y, rx, ry] = hitZone(b)
  if (abs(p.x - x) < rx && abs(p.y - 44 - y) < ry) damage(b.x, false, b.stage !== 'charge')
}
function trialBackdrop() {
  t = clock / 60
  if (!trial.duel && area === 2) {
    alpha(0.31)
    for (let i = 0; i < 10; i++) {
      const x = i * 368 - cam * 0.47
      if (x > -175 && x < 1455) gear(x, 355 + sin(i * 4.4) * 131, 169, t * (i % 2 ? 0.54 : -0.53))
    }
    pop()
  }
  if (area === 0 && trial.duel) {
    rect(0, 655, 1280, 70, grad(0, 655, 0, 720, '#51efff8d', '#133f6c', '#010617'))
    for (let i = 0; i < 50; i++) {
      const x = ((5000 + i * 113 - cam * 0.72 - clock * 0.52) % 1370) - 64,
        y = 665 + seed(i) * 33 + 5 * sin(i + t * 2)
      line(x, y, x + 19 + seed(i + 4) * 42, y, i % 3 ? jade : ivory, 1)
    }
  }
}
function trialTerrain() {
  for (const tile of trial.tiles) {
    const { x, y, w, kind, timer } = tile
    if (x > cam + 1350 || x + w < cam - 60 || y < viewY - 210 || y > viewY + 800) continue
    if (timer > 40) {
      line(x, y, x + w, y, '#ffffff62', 1.5)
      continue
    }
    if (kind === 'flower') {
      blossom(x, y, w)
      continue
    }
    push(kind === 'break' && timer ? sin(clock * 3) * 3 : 0, 0)
    if (kind === 'lift') {
      for (let j of [x + 12, x + w - 12]) {
        line(j, tile.base - 65, j, tile.base + 65, '#efca9196', 3)
        star(j, tile.base - 65, 8, gold)
        star(j, tile.base + 65, 8, gold)
      }
    }
    ledge(x, y, w)
    if (kind === 'break') {
      for (let i = 0; i < 4; i++) {
        push(x + 15 + (i * w) / 4, y)
        art('M0 0L15 10L0 18L11 29', null, timer ? ruby : gold, 2.4)
        pop()
      }
      if (timer) rect(x, y, w * (1 - timer / 40), 5, rose)
    }
    pop()
  }
  const near = nearHook()
  for (const [x, y] of trial.layout.hooks || []) {
    if (x < cam - 70 || x > cam + 1360) continue
    const on = p.rope?.x === x,
      ready = near?.x === x && !p.grip
    push(x, y)
    for (let j = 0; j < 10; j++) oval(0, -38 - j * 21, 6, 14, ink, '#bba46f', 2)
    glow(0, 0, 96, on ? ruby : gold, ready ? 0.95 : 0.53)
    push(0, 0, 1, 1, t * 0.48)
    for (let j = 0; j < 8; j++) {
      c.rotate(PI / 4)
      art('M-7 -22L0 -44L7 -22Z', gold, ink, 2)
    }
    pop()
    oval(0, 0, 24, 24, ink, ivory, 5)
    oval(0, 0, 18, 18, null, gold, 2)
    if (ready && !on) {
      text(touch ? 'Gancho' : teclas.name('e'), 0, touch ? 65 : 2, touch ? 21 : teclas.name('e').length > 2 ? 11 : 24, ivory, 'Georgia')
      oval(0, 0, 51 + 4 * sin(t * 7), 51 + 4 * sin(t * 7), null, gold, 2)
    } else star(0, 0, on ? 20 : 13, on ? ruby : gold)
    pop()
  }
  for (const [x, y, r] of trial.layout.gears || [])
    if (x > cam - 189 && x < cam + 1470) gear(x, y, r, (x % 3 ? 1 : -1) * t * 1.52)
  for (const [x, y, w] of trial.layout.spikes || []) for (let i = 0; i < w; i += 22) bramble(x + i, y, 91)
  if (trial.duel) return
  for (const [i, [x, y]] of trial.layout.echoes.entries()) {
    if (trial.gems.has(i)) continue
    push(x, y + 6 * sin(3 * t + i))
    glow(0, 0, 56, gold, 0.78)
    oval(0, 0, 18, 24, ink, gold, 2)
    star(0, 0, 17)
    pop()
  }
  const X = zone().w - 100
  if (X - cam < 1430) {
    monument(X)
    glow(X, 441, 149, gold, 0.56)
    text(arenas[trial.index + 1], X, 350, 23, ivory)
  }
}
function trialActors() {
  const b = boss
  if (!b) return
  const rage = b.hp < b.max * 0.5
  const a = b.stage
  furia.aura(b)
  alpha(b.hp ? 1 : u(trial.win / 50))
  if (!area) {
    const open =
      a === 'beam' || a === 'charge' ? 1 : a === 'breath' || a === 'bite' ? 0.7 : 0.17 + 0.19 * sin(3 * t)
    vida.body(b.x - 330, b.y - 300, 760, 640, () => ceto(b.x, b.y, 0.92, open, 1, -0.068 + 0.04 * sin(t * 3)), b.hit / 36)
    if (a === 'breath' || a === 'bite') {
      furia.lane(b.x - 120, 0, 490, 590, b.t, 58)
      star(b.x - 210, 485, 28, rose)
    }
    if (a === 'stars' || a === 'fall')
      for (const x of b.marks) a === 'stars' ? furia.column(x, 42, b.t, 58) : furia.geyser(x)
    if (a === 'beam') beam(b.x - 144, 535, -0.018, 65, jade)
  } else if (area === 1) {
    vida.body(b.x - 330, b.y - 270, 660, 540, () => dream(b.x, b.y, 0.64, 0.88 + 0.1 * sin(t * 4), 0.09 * cos(t * 3)), b.hit / 36)
    if (a === 'stars' || a === 'fall') {
      for (const x of b.marks) {
        if (a === 'stars') {
          furia.column(x, 42, b.t, 58)
          continue
        }
        rect(x - 42, 0, 84, 590, grad(0, 0, 0, 590, '#ffb4fa00', a === 'stars' ? '#ff3e5666' : '#ffb4facc'))
        line(x, 0, x, 590, a === 'stars' ? rose : ivory, a === 'stars' ? 2 : 14)
        if (a === 'fall') for (const d of [-1, 1, 0]) vida.fire(x + d * 24, 596, 210 - abs(d) * 70, 'violeta', d * 0.07, d * 5 + 6)
        star(x, 546, 27)
      }
    }
    if (a === 'swoop') {
      const path = new Path2D()
      path.moveTo(b.x, b.y)
      path.bezierCurveTo(b.x, 560, b.x > 640 ? 168 : 1112, 560, b.x > 640 ? 168 : 1112, b.y)
      paint(path, null, rose, 4)
    }
  } else {
    judgement(b)
    vida.body(b.x - 330, b.y - 370, 660, 390, () => {
    push(b.x, b.y, b.dir, 1)
    // Rotate the staff in anticipation of a rush without moving the collision plane.
    lance = a === 'aim' ? -0.33 : a === 'rush' ? 1.26 : 0.26
    glow(0, -138, 202, gold, 0.33)
    for (const d of [-1, 1]) {
      push(0, -128, d * (rage ? 0.87 : 0.65), 0.74)
      for (let j = 0; j < 8; j++) {
        push(0, 0, 1 - j * 0.038, 1, -0.65 + 0.22 * j + 0.063 * sin(t * 4 + j * 0.72))
        art('M24 -12Q147 -69 266 -112Q232 9 44 31Z', grad(200, -91, 162, 20, ivory, gold, '#a94724'), ink, 3)
        art('M57 5L246 -94Q187 -12 57 5', ivory)
        pop()
      }
      pop()
    }
    pop()
    warden(b)
    }, b.hit / 36)
  }
  if (a === 'spray') {
    const [x, y] = hitZone(b)
    bloom(x, y, 117, ruby, 0.68)
    star(x, y, 18 + sin(t * 16) * 9, rose)
  }
  pop()
}
function drawCourier() {
  if (!trial) t = clock / 60
  if (p.wing) {
    const k = min(1, (32 - p.wing) * 0.15, p.wing * 0.085)
    giftWings(p.x, p.y - 52, 0.8 * k, k)
  }
  if (p.rope) {
    const r = p.rope,
      a = u(r.age / 6),
      x = p.x + 11,
      y = p.y - 56
    const ex = lerp(x, r.x, a),
      ey = lerp(y, r.y, a)
    line(x, y, ex, ey, '#631034', 11)
    line(x, y, ex, ey, ruby, 7)
    line(x, y, ex, ey, ivory, 2)
    for (let j = 0; j < 9; j++) {
      const v = (j / 9 + t * 0.82) % 1
      star(lerp(x, ex, v), lerp(y, ey, v), 6)
    }
  }
  const spin = p.rope ? p.rope.theta * 0.38 * p.rope.dir : 0
  vida.drawVeil()
  push(p.x, p.y - 50, 1, 1, spin)
  vida.body(-150, -130, 300, 215, () => lia(0, 50, p.dir, 1, p))
  if (p.slash) {
    const f = (17 - p.slash) / 17
    push(0, 2, p.dir, 1)
    if (p.chain === 2) arc(0, 0, 0.72, 3, violet, 1.08 - 2.23 * f, u(p.slash / 5))
    if (p.chain === 3) arc(0, 0, 0.92, 4, gold, -1.34 + 2.55 * f, u(p.slash / 5))
    pop()
  }
  if (trial && p.energy >= 100 && !p.slash) {
    push(14 * p.dir, 15, p.dir, 1)
    bloom(66, 9, 38, sun, 0.48)
    star(73, 5, 7 + 2 * sin(5 * t), gold)
    pop()
  }
  if (p.solar) {
    push(10 * p.dir, 15, p.dir, 1, 0)
    bloom(71, 0, 93, sun, 0.55)
    art('M0 -2L23 -9L87 -10Q117 -13 138 -46Q128 -4 88 3L24 6L0 3Z', ivory, sun, 2)
    star(121, -26, 13)
    pop()
  }
  pop()
  if (!trial) return
  for (const w of trial.waves) {
    push(w.x, w.y, Math.sign(w.vx), 1)
    bloom(0, 0, 164, sun, 0.71)
    arc(-108, 0, 0.67, 4, gold, 0)
    for (let j = 0; j < 6; j++) star(-10 - 9 * j, 60 * sin(t * 21 + j), 9, gold)
    pop()
  }
  for (const r of trial.rings) {
    const q = r.age / 30,
      R = 1 + out(q) * r.size
    alpha(1 - q)
    oval(r.x, r.y, R, R * 0.58, null, r.col, 5 - 4 * q)
    pop()
  }
  for (const e of foes)
    if (!e.elite && (e.hp < e.max || e.hit)) {
      rect(e.x - 28, e.y - 94, 56, 6, ink)
      rect(e.x - 27, e.y - 93, (54 * e.hp) / e.max, 4, rose)
    }
}
function inset(x, y, w, h, fill = '#061428de', edge = '#c7a86c99', r = 8) {
  const a = new Path2D()
  a.roundRect(x - w / 2, y - h / 2, w, h, r)
  paint(a, fill, edge, 1.5)
}
function trialButton() {
  inset(388, 609, 513, 78, '#071424d9', gold, 34)
  glow(388, 609, 169, gold, 0.12)
  for (const d of [-1, 1]) star(388 + d * 219, 609, 13, gold)
  text(
    touch ? 'Probar todos los poderes' : 'T   ·   Probar todos los poderes',
    388,
    610,
    22,
    ivory,
    'Templo',
    1,
    700,
  )
}
function trialTime() {
  let s = floor(trial.seconds)
  return floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
}
function trialHud() {
  const { index, duel, combo, zone, active } = trial
  rect(0, 0, 1280, 147, grad(0, 0, 0, 147, '#03081bef', '#03081984', '#03091c00'))
  for (let i = 0; i < full(); i++) {
    const live = p.hp > i
    push(44 + i * 31, 39, 0.83)
    art(
      'M0 -20Q-24 2 0 17Q24 2 0 -20Z',
      live ? grad(0, -14, 0, 18, ivory, ice, '#35729d') : ink,
      live ? ivory : '#6b7891',
      2,
    )
    if (live) star(0, -2, 10)
    pop()
  }
  rect(37, 71, 232, 11, ink)
  rect(38, 73, p.energy * 2.3, 7, grad(38, 0, 268, 0, '#e56a32', gold, ivory))
  star(37 + p.energy * 2.3, 76, p.energy >= 100 ? 14 : 6, gold)
  const name = duel ? arenas[index] : zoneTitle()
  text(name, 640, 40, 26, ivory, 'Templo', 2)
  if (duel) {
    inset(640, 76, 424, 12, ink, '#a97753')
    rect(431, 73, (418 * boss.hp) / boss.max, 6, boss.hp > boss.max / 2 ? gold : rose)
    for (const d of [-1, 1]) star(640 + 216 * d, 76, 10)
  } else {
    for (let j = 0; j < 3; j++) {
      oval(928 + j * 30, 46, 9, 13, ink, gold, 1.4)
      if (trial.gems.has(j)) star(928 + j * 30, 46, 12, gold)
    }
  }
  inset(1126, 46, 202, 50, '#09162bc4', '#f3d9ae99', 25)
  giftHud()
  text(
    ascent ? (touch ? 'Pausa' : teclas.name('escape') + '   ·   Pausa') : touch ? 'Pausa y zonas' : teclas.name('escape') + '   ·   Zonas',
    1124,
    47,
    19,
    ivory,
    'Georgia',
  )
  if (trial.immortal) text('Invulnerable', 1121, 190, 19, ice)
  if (combo >= 2) {
    text('×' + combo, 108, 149, 43, gold)
    text('Golpes', 108, 186, 16, ivory, 'Templo', 1.8)
  }
  const tip = trial.ttl
    ? trial.msg
    : duel
      ? !active
        ? 'Corta los proyectiles para devolverlos'
        : boss.stage === 'breath'
          ? 'Salta el aliento de Ceto'
          : boss.stage === 'spray'
            ? 'Devuelve la ráfaga con un corte'
            : boss.stage === 'ring'
              ? 'Busca un hueco entre los pétalos'
              : boss.stage === 'aim' || boss.stage === 'bite' || boss.stage === 'swoop'
              ? 'Esquiva la carga'
              : boss.stage === 'stars'
                ? 'Sal de las marcas'
                : ''
      : p.rope
        ? 'Salta para soltar el gancho'
        : p.x > zone.w - 250
          ? 'Cruza el portal'
          : nearHook() && !p.grip
            ? touch
              ? 'Pulsa Gancho'
              : teclas.name('e') + '   ·   Engánchate a la anilla'
            : !area && p.x < 588
              ? touch
                ? 'Pulsa Salto dos veces'
                : `Pulsa ${teclas.name('w')} dos veces para alcanzar la cornisa`
              : area === 1 && p.x < 456
                ? 'Doble salto sobre las espinas'
                : area === 2 && p.x < 442
                  ? 'Salta hacia la anilla'
                  : ''
  const message = trial.ttl ? tip : explorationTip() || (depths && (p.y < 170 || p.y > 725) ? '' : tip)
  if (message) hint(message, 640, duel ? 128 : 151, 20)
  if (!touch) {
    rect(0, 606, 1280, 114, grad(0, 606, 0, 720, '#070d1600', '#030714ee', '#030714'))
    const items = [
      [teclas.move(), 'Mover', ice],
      [teclas.name('w') + ' ×2', 'Alas', violet],
      [teclas.name('e'), 'Gancho', gold],
      [teclas.name('k'), 'Velo', ruby],
      [teclas.name('j'), 'Combo', ice],
      [teclas.name('l'), 'Alba', sun],
    ]
    for (let i = 0; i < 6; i++) {
      const [key, desc, col] = items[i],
        x = 118 + i * 209
      const blocked =
        (i === 1 && !p.extra) ||
        (i === 2 && !nearHook() && !p.rope) ||
        (i === 3 && (p.used || p.dashWait)) ||
        (i === 5 && p.energy < 100)
      const w = 30 + key.length * 10
      alpha(blocked ? 0.6 : 1)
      inset(x - 44, 668, w, 40, '#0e1a31', col)
      text(key, x - 44, 668, 18, ivory, 'Georgia')
      text(desc, x + w * 0.5 + 9, 668, 20, ivory, 'Georgia')
      pop()
    }
  }
  if (p.inv > 54) rect(0, 0, 1280, 720, 'rgba(249,35,65,' + (p.inv - 54) * 0.007 + ')')
}
function trialMenu() {
  const won = scene === 'victory',
    lost = scene === 'dead'
  rect(0, 0, 1280, 720, '#020619b8')
  inset(640, 359, 1076, 638, grad(0, 53, 0, 654, '#13253df9', '#070d21fb'), '#c69759', 19)
  text(
    won ? 'Prueba superada' : lost ? 'El río te reclama' : 'Prueba de poderes',
    640,
    106,
    38,
    ivory,
    'Templo',
    2,
  )
  rule(640, 146, 263)
  if (won || lost) {
    text(
      arenas[trial.index] + '   ·   ' + trialTime() + '   ·   Mejor combo  ×' + trial.record,
      640,
      205,
      27,
      gold,
    )
    text(
      trial.duel
        ? 'Proyectiles devueltos   ' + trial.reflected
        : 'Ecos   ' +
            trial.gems.size +
            ' / 3     ·     Reliquias   ' +
            relics.size +
            ' / 2     ·     Enemigos   ' +
            trial.defeated,
      640,
      258,
      23,
      ice,
      'Georgia',
    )
  } else {
    text(
      touch
        ? 'Salto dos veces para volar. Gancho cerca de una anilla. Velo para esquivar.'
        : teclas.line(['w2', 'Alas'], ['e', 'Gancho'], ['k', 'Velo'], ['j', 'Corte'], ['l', 'Filo del Alba']),
      640,
      193,
      23,
      ice,
      'Georgia',
    )
    text(
      'Encadena tres cortes o desvía un proyectil. Los impactos recargan el Filo.',
      640,
      239,
      23,
      ivory,
      'Georgia',
      0,
      400,
    )
    text(
      'Golpea al caer para rebotar. El gancho te suelta al final del arco o al saltar.',
      640,
      275,
      22,
      ivory,
      'Georgia',
      0,
      400,
    )
  }
  text('Elige una zona o un duelo', 640, 327, 19, gold, 'Templo', 2)
  for (let i = 0; i < 6; i++) {
    const x = 321 + 319 * (i >> 1),
      y = 383 + (i % 2) * 70,
      here = trial.index === i
    inset(x, y, 299, 55, here ? '#21465f' : '#101b31', here ? ice : '#a9a9bb77')
    text((touch ? '' : i + 1 + '   ·   ') + arenas[i], x, y + 1, 21, i % 2 ? gold : ivory, 'Georgia')
  }
  for (const [x, txt, hot] of [
    [266, 'Reiniciar', 'R'],
    [640, 'Invulnerable ' + (trial.immortal ? '✓' : '○'), 'I'],
    [1014, 'Título', 'Q'],
  ]) {
    inset(x, 540, 280, 52, '#030b1bab')
    text((touch ? '' : hot + '   ·   ') + txt, x, 540, 20, ivory, 'Georgia')
  }
  const next = won
    ? trial.index === 5
      ? 'Volver al atrio'
      : 'Siguiente prueba'
    : lost
      ? 'Reintentar'
      : 'Continuar'
  text(next + (touch ? '' : '   ·   Intro'), 640, 618, 25, gold, 'Templo', 2)
}
function trialPointer(x, y) {
  if (x >= 164 && x <= 1116 && y > 352 && y < 487) {
    const n = 2 * clamp(floor((x - 161) / 319), 0, 2) + Number(y > 419)
    tap(String(n + 1))
  } else if (y > 503 && y < 575) tap(x < 430 ? 'r' : x > 850 ? 'q' : 'i')
  else if (y >= 577) tap('enter')
}
const trialControls = {}
function updateTouch() {
  for (const [k, dim] of [
    ['k', p.dashWait || p.used],
    ['e', !nearHook() && !p.rope && p.x < zone().w - 246],
    ['f', trial.divine.cool],
  ]) {
    const b = (trialControls[k] ||= document.querySelector('[data-k=' + k + ']'))
    b.classList.toggle('cool', !!dim)
  }
  mandos.charge('l', p.energy / 100, '#ffdb8d')
}
