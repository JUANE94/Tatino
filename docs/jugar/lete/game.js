'use strict'
const canvas = document.querySelector('canvas')
let c = canvas.getContext('2d', { alpha: false })
const { PI, sin, cos, abs, min, max, floor, hypot } = Math,
  tau = 2 * PI
const clamp = (v, a, b) => min(b, max(a, v)),
  rnd = () => Math.random(),
  seed = (i) => sin(i * 935.38) * 0.5 + 0.5
const ink = '#060e1e',
  ivory = '#fff4d2',
  ice = '#a8ffff',
  gold = '#ffd483',
  rose = '#ff8b89'
let scene = 'loading',
  time = 0,
  clock = 0,
  area = 0,
  cam = 0,
  p,
  foes,
  boss,
  shots,
  dust,
  shades,
  fade = 0,
  shake = 0,
  freeze = 0
let picked = 0,
  touch = matchMedia('(pointer:coarse)').matches,
  keys = {},
  pressed = {},
  dialog,
  onRead,
  choice = 0,
  ending = 0,
  arrival = 0
let bells = 0,
  cleared = false,
  muted = false,
  memories = new Set()
const bg = ['assets/mar.webp', 'assets/jardin.webp', 'assets/oro.webp'].map((url) => {
  const i = new Image()
  i.src = url
  return i
})
const zones = [
  {
    name: 'Atrio del Lete',
    w: 2120,
    hue: ice,
    land: [
      [0, 590, 365],
      [755, 590, 840],
      [1750, 590, 370],
      [1435, 476, 155],
      [1665, 436, 140],
    ],
  },
  {
    name: 'Jardín del sueño',
    w: 2550,
    hue: '#ffb2da',
    land: [
      [0, 590, 475],
      [565, 495, 180],
      [835, 420, 186],
      [1070, 590, 595],
      [1770, 504, 145],
      [2010, 431, 140],
      [2170, 590, 380],
    ],
  },
  { name: 'El reloj del cielo', w: 1280, hue: gold, land: [[0, 590, 1280]] },
]
for (const [i, level] of passages.entries()) zones[i].land.push(...level.tiles)
const zone = () => (trial ? trial.zone : biomas.at() || zones[area])
const intro = [
  'El encargo',
  'Mi madre recogía las últimas palabras de los muertos. Cuando el río se llevó su voz, encontré un hilo rojo entre sus labios.',
  'Al otro extremo, bajo las raíces del Olimpo, una campana pronunció mi nombre.',
]
const garden = [
  'La voz de una niña',
  '«Mamá me ató este hilo para no perderme en la plaza. Si aún recuerdas el camino, ¿puedes llevarme a casa?»',
  'El hilo se convierte en el Velo. Salta y pulsa K en el aire para cruzar el abismo del oeste.',
]
const west = [
  'La voz de mi madre',
  '«Lía, el Olimpo sigue en pie porque cada amanecer el reloj quema un recuerdo. Un día te olvidé la cara. Ayer, tu nombre.»',
  '«Escondí estas dos voces para que pudieras abrir el reloj. Perdóname por dejarte elegir.»',
]
const whispers = [
  [
    0,
    1510,
    476,
    'La vendedora',
    '«Las granadas valían dos monedas. A tu madre le cobraba una. Nunca me dijo que era Mnemósine, la titánide de la memoria.»',
  ],
  [
    1,
    924,
    420,
    'El alfarero',
    '«Modelé ese casco para una niña, con arcilla del río. Su madre me pidió una rendija muy estrecha. Dijo que así le dolería menos ver el mundo.»',
  ],
  [
    1,
    2081,
    431,
    'La tejedora',
    '«Atábamos los nombres a las muñecas con hilo rojo. Cuando empezó el hambre del reloj, tu madre nos enseñó a bordarlos por dentro.»',
  ],
]
whispers.push(...biomas.whispers)
const life = () => 5 + memories.size + extraLife()
const endings = [
  [
    'El primer olvido',
    'Corté la hebra que movía el sol. La aurora se detuvo sobre el mar y en la plaza sonaron mil nombres a la vez.',
    'Oí la risa de mi madre. Por primera vez no venía de una campana.',
  ],
  [
    'La última mensajera',
    'Até mi hilo al reloj. Por cada amanecer que le quedaba al mundo le entregué un día de mi vida.',
    'Una mujer vino a abrazarme. Lloraba y decía que era mi madre. Le pregunté su nombre.',
  ],
]
// Ambient harp and sound effects. Duel tracks are handled in score.js.
let ac,
  master,
  echo,
  beat = 0,
  nextNote = 0
// Music and everything else have their own volume. The harp and the effects also go through the echo.
const channels = {}
let playing = 'efectos'
function applyLevels() {
  for (const name in channels) for (const g of Object.values(channels[name])) g.gain.setTargetAtTime(loudness(name), ac.currentTime, 0.04)
}
function soundOn() {
  if (!window.AudioContext) return
  if (!ac) {
    ac = new AudioContext()
    master = ac.createGain()
    master.gain.value = 0.45
    master.connect(ac.destination)
    for (const name in levels) {
      const c = (channels[name] = { dry: ac.createGain(), wet: ac.createGain() })
      c.dry.connect(master)
    }
    echo = ac.createDelay()
    echo.delayTime.value = 0.34
    let fb = ac.createGain()
    fb.gain.value = 0.31
    echo.connect(fb)
    fb.connect(echo)
    fb.connect(master)
    for (const name in channels) channels[name].wet.connect(echo)
    applyLevels()
  }
  if (ac.state === 'suspended') ac.resume()
}
function note(freq, dur, vol = 0.09, type = 'sine', delay = 0, end = freq) {
  if (!ac || muted) return
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime + delay
  o.type = type
  o.frequency.value = freq
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(end, t + dur)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + min(0.04, dur / 4))
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g)
  g.connect(channels[playing].dry)
  g.connect(channels[playing].wet)
  o.start(t)
  o.stop(t + dur)
}
function chime() {
  ;[293.66, 440, 587.33, 880, 1174.66].forEach((f, i) => note(f, 3, 0.16 / (1 + i * 0.34), 'sine', i * 0.102))
}
function music() {
  if (!ac || battleMusic() || ac.currentTime < nextNote || guia.back === 'pause' || !songs) return
  playing = 'musica'
  const battle = scene === 'play' && boss?.hp > 0
  const base = [146.83, 116.54, 174.61, 130.81][floor(beat / 8) % 4]
  if (beat % 8 === 0) {
    note(base * 0.5, 5, 0.16, 'triangle')
    note(base, 4, 0.09)
  }
  const f = base * [2, 3, 4, 6, 3, 4, 8, 6][(beat + area * 2) % 8]
  if (beat % 3 !== 2 || battle) note(f, 2.1, 0.063)
  if (battle && beat % 2 === 0) note(110, 0.42, 0.28, 'sine', 0, 40)
  playing = 'efectos'
  nextNote = ac.currentTime + (battle ? 0.255 : 0.565)
  beat++
}
function read(lines, then) {
  scene = 'story'
  dialog = lines
  onRead = then
  keys = {}
  note(440, 1)
}
function room(i, x, keep = false) {
  const guard = p?.guard || 0
  area = i
  biomas.close(keep)
  makeDepths(i, trial ? trial.duel : i === 2)
  clock = 0
  arrival = 155
  fade = 1
  shake = freeze = 0
  boss = null
  foes = []
  shots = []
  dust = []
  shades = []
  p = {
    x,
    y: 590,
    vx: 0,
    vy: 0,
    dir: i === 0 && x > 1500 ? -1 : 1,
    ground: true,
    coyote: 6,
    buffer: 0,
    hp: life(),
    guard: trial || scene === 'title' ? 0 : guard,
    inv: 0,
    slash: 0,
    wait: 0,
    dash: 0,
    used: false,
    step: 0,
    chain: 0,
    chainTimer: 0,
    wing: 0,
    extra: true,
    safe: [x, 590],
  }
  cam = clamp(x - 640, 0, zone().w - 1280)
  function foe(x, y, flying = false) {
    foes.push({
      x,
      y,
      ox: x,
      oy: y,
      hp: flying ? 2 : 3,
      fly: flying,
      dir: -1,
      wind: 0,
      cool: 45,
      hit: 0,
      phase: x % 53,
    })
  }
  if (!trial && depths) for (const unit of depths.hunters) foe(...unit)
  if (i === 0 && !keep) {
    if (!bells) {
      foe(1380, 590)
      foe(1830, 508, true)
    }
  }
  if (i === 1 && !keep) {
    foe(354, 590)
    foe(877, 403, true)
    foe(1450, 590)
    foe(1710, 451, true)
    foe(2350, 590)
  }
  criaturas.crown()
  if (i === 2 && !cleared)
    boss = { x: 990, y: 590, dir: -1, hp: 20, max: 20, hit: 0, stage: 'rest', t: 100, turn: 0, marks: [] }
  keys = {}
  criaturas.clear()
  guia.clear()
  scene = 'play'
}
function start() {
  trial = null
  relics.clear()
  biomas.reset()
  memories.clear()
  bells = 0
  cleared = false
  room(0, 930)
  chime()
  read(intro, () => {
    arrival = 155
    scene = 'play'
  })
}
function burst(x, y, col, n = 13, v = 6) {
  vida.sparks(x, y, n, col, 0, v / 9)
}
// `idle`: touching a body that is not attacking, which never counts as a perfect dodge.
function damage(x, pit = false, idle = false) {
  if (scene !== 'play') return
  if (!pit && !idle && p.keen && p.dash > 2) return guia.perfect()
  if (!pit && (p.inv || p.dash)) return
  if (!trial?.immortal && !(pit && relato)) {
    if (!pit && p.guard) {
      p.guard--
      burst(p.x, p.y - 41, gold, 29, 8)
      note(1175, 0.42)
    } else p.hp--
  }
  if (trial) {
    trial.combo = 0
    p.rope = null
    p.boost = 0
    p.chain = 0
    p.extra = true
    p.used = false
    p.floor = null
  }
  p.inv = 79
  mandos.buzz(45, 0.8)
  p.vy = -6
  p.vx = p.x < x ? -8 : 8
  p.slash = p.dash = 0
  shake = 12
  note(155, 0.42, 0.42, 'triangle', 0, 33)
  burst(p.x, p.y - 41, rose)
  if (pit) {
    ;[p.x, p.y] = p.safe
    p.vx = p.vy = 0
    p.ground = true
    viewY = depths ? cameraTarget() : 0
    cam = clamp(p.x - 640, 0, zone().w - 1280)
  }
  if (!p.hp && !guia.lift()) {
    scene = 'dead'
    keys = {}
  }
}
function target() {
  if (biomas.at()) return biomas.target()
  if (area === 2) return cleared ? 'Elige el destino del reloj' : ''
  if (area === 1) return bells ? 'Regresa al atrio  •  Oeste' : 'Busca la campana  •  Este'
  return ['Sigue el hilo  •  Este', 'Cruza el abismo  •  Oeste', 'Abre el reloj  •  Atrio'][bells]
}
function interact() {
  for (const [id, x, y, name, words] of whispers) {
    if (biomas.slot() === id && !biomas.silent(name) && !memories.has(name) && p.ground && p.y === y && abs(p.x - x) < 74) {
      return [
        'Escuchar',
        () => {
          memories.add(name)
          p.hp = life()
          chime()
          read(
            [
              name,
              words,
              memories.size === 1
                ? 'Ganas un punto de vida y las Alas del Sueño. Pulsa salto dos veces para volar.'
                : 'Has recuperado un recuerdo. Tu vida máxima aumenta en uno.',
            ],
            () => (scene = 'play'),
          )
        },
      ]
    }
  }
  const door = biomas.interact()
  if (door || biomas.at()) return door
  const near = (x) => abs(p.x - x) < 97 && p.ground && p.y === 590
  if (area === 0) {
    if (near(1170))
      return bells === 2
        ? ['Abrir el reloj', () => room(2, 170)]
        : [
            'Leer el sello',
            () =>
              read(
                [
                  'La puerta del reloj',
                  '«Dos voces abren este umbral. Una duerme entre amapolas, al este. La otra espera al otro lado del abismo.»',
                  'El agua me devuelve el reflejo de una niña que lleva mi mismo hilo.',
                ],
                () => (scene = 'play'),
              ),
          ]
    if (near(152) && bells === 1)
      return [
        'Tocar la campana',
        () => {
          bells = 2
          chime()
          read(west, () => room(0, 938))
        },
      ]
    if (near(152) && bells === 2) return ['Volver al atrio', () => room(0, 938)]
    if (near(2020)) return ['Entrar al jardín', () => room(1, 108)]
  }
  if (area === 1) {
    if (near(2410) && !bells)
      return [
        'Tocar la campana',
        () => {
          bells = 1
          chime()
          read(touch ? [garden[0], garden[1], garden[2].replace('pulsa K', 'pulsa Velo')] : garden, () =>
            room(0, 970),
          )
        },
      ]
    if (near(90) || (near(2410) && bells)) return ['Volver al atrio', () => room(0, 1920)]
  }
  if (area === 2 && cleared && near(640))
    return [
      'Tomar el hilo',
      () => {
        choice = 0
        scene = 'choose'
        keys = {}
      },
    ]
}
function heroStep() {
  const d = Number(!!keys.d) - Number(!!keys.a)
  for (let k of ['coyote', 'inv', 'wait', 'slash', 'buffer', 'chainTimer', 'wing']) if (p[k]) p[k]--
  if (p.ground) {
    p.coyote = 6
    p.used = false
    p.extra = true
    p.wing = 0
  }
  if (pressed.w) p.buffer = 7
  if (d && !p.dash && !p.slash) p.dir = d
  if (p.buffer && (p.coyote || ((memories.size || biomas.swims()) && p.extra)) && !p.dash) {
    if (!p.coyote) {
      p.wing = 31
      p.extra = false
      note(988, 0.52)
      burst(p.x, p.y, violet, 21)
    }
    p.vy = jumpSpeed(-14.9)
    p.ground = false
    p.coyote = p.buffer = 0
    note(260, 0.21, 0.08, 'sine', 0, 580)
    burst(p.x, p.y, ice, 6, 3)
  }
  if (!p.updraft && !keys.w && p.vy < -6) p.vy += 0.74
  if (p.dashWait) p.dashWait--
  if (pressed.k && bells && !p.used && !p.dash && !p.dashWait) {
    guia.dashed(p.inv)
    p.dash = 12
    p.dashWait = 29
    p.used = true
    p.slash = 0
    p.inv = max(16, p.inv)
    note(640, 0.29, 0.17, 'triangle', 0, 98)
  }
  if (p.dash) {
    if (p.dash % 2 === 0) shades.push({ x: p.x, y: p.y, d: p.dir, t: 17 })
    p.dash--
    p.vx = p.dir * 17
    p.vy = 0
  } else {
    p.vx += (d * 6.45 - p.vx) * biomas.grip()
    p.vy = min(biomas.sink(), p.vy + biomas.weight())
    if ((pressed.j || keys.j) && !p.wait) {
      p.chain = p.chainTimer ? (p.chain % 3) + 1 : 1
      p.chainTimer = 43
      p.slash = 17
      p.wait = 25
      p.hit = new Set()
      note(715, 0.126, 0.112, 'triangle', 0, 68)
    }
  }
  p.x = clamp(p.x + p.vx, 25, zone().w - 25)
  if (p.x < 29 && !biomas.at() && area === 1 && abs(p.y - 590) < 90) {
    room(0, 1900)
    return
  }
  if (p.x > 2089 && !biomas.at() && !area && abs(p.y - 590) < 90) {
    room(1, 108)
    return
  }
  const prev = p.y
  p.y += p.vy
  if (!depths && p.y < 121) {
    p.y = 121
    p.vy = max(0, p.vy)
  }
  p.ground = false
  for (const [x, y, w] of zone().land) {
    if (p.vy >= 0 && prev <= y && p.y >= y && p.x > x - 8 && p.x < x + w + 8) {
      if (p.vy > 9) burst(p.x, y, zone().hue, 7, 3)
      p.y = y
      p.vy = 0
      p.ground = true
      if (p.x > x + 25 && p.x < x + w - 25) p.safe = [p.x, y]
    }
  }
  if (p.ground) p.step += abs(p.vx) * 0.042
  if (p.y > (depths ? 1550 : 812)) damage(p.x, true)
  if (p.slash >= 5 && p.slash <= 15) {
    for (const e of boss ? [boss] : foes) {
      const dx = (e.x - p.x) * p.dir,
        dy = e.y - (e === boss ? 91 : 31) - p.y + 46
      if (
        e.hp <= 0 ||
        p.hit.has(e) ||
        dx < -27 ||
        dx > (e === boss ? 158 : 129) ||
        abs(dy) > (e === boss ? 110 : 74)
      )
        continue
      p.hit.add(e)
      const blow = (p.chain === 3 ? 2 : 1) + guia.answer(e.x, e.y - 50)
      if (e !== boss && !criaturas.shield(e, p.chain === 3 ? 3 : blow)) continue
      e.hp = max(0, e.hp - blow)
      e.hit = 9
      shake = 5
      freeze = 3
      vida.hit(e.x, e.y - (e === boss ? 80 : 34), p.chain === 3 ? 3 : 1, !e.hp, p.chain === 3 ? gold : ice, p.dir)
      note(190, 0.17, 0.24, 'triangle', 0, 59)
      if (e !== boss) e.x += p.dir * 14
      if (e.hp === 0) {
        burst(e.x, e.y - 50, zone().hue, 35, 9)
        p.hp = min(life(), p.hp + 1)
        note(880, 1)
        if (e !== boss) criaturas.fallen(e)
        if (e === boss) {
          cleared = true
          shots = []
          chime()
          freeze = 10
          arrival = 120
          boss = null
        }
      }
    }
  }
  if (pressed.e && scene === 'play') interact()?.[1]()
}
function monsterStep(e) {
  const dx = p.x - e.x,
    dy = p.y - e.y
  if (criaturas.turn(e, dx, dy)) return
  if (abs(dy) > 373) {
    e.wind = 0
    return
  }
  if (e.hit) {
    e.hit--
    if (trial && e.hit > 3) return
  }
  if (e.cool) e.cool--
  if (e.fly) {
    e.x = e.ox + sin(clock * 0.027 + e.phase) * 84
    e.y = e.oy + sin(clock * 0.047 + e.phase) * 28
    if (e.wind) {
      if (!--e.wind) {
        let r = hypot(dx, dy) || 1
        shots.push({ x: e.x, y: e.y - 34, vx: (dx / r) * 5, vy: (dy / r) * 5, t: 135 })
        e.cool = 116
        note(516, 0.23, 0.09, 'sine', 0, 144)
      }
    } else if (!e.cool && abs(dx) < 415) e.wind = 40
  } else {
    if (!e.wind) {
      e.dir = dx < 0 ? -1 : 1
      if (abs(dx) < 142 && abs(dy) < 82 && !e.cool) e.wind = 41
      else if (abs(dx) < 330 && abs(dx) > 62) e.x += e.dir * 1.12
    } else {
      e.wind--
      if (e.wind < 13) e.x += e.dir * 7
      if (!e.wind) e.cool = 69
    }
    e.x = clamp(e.x, e.ox - 136, e.ox + 90)
    if (abs(p.x - e.x) < 43 && abs(dy) < 52) damage(e.x, false, !e.wind)
  }
}
// At half health a guardian is unleashed: a roar that harms no one, then a new attack.
function rouse(b) {
  if (!b.roused && b.stage === 'rest' && b.hp <= b.max / 2) {
    b.roused = true
    b.awe = 66
    shots = []
    shake = 14
    freeze = 5
    note(92, 1.3, 0.34, 'triangle', 0, 40)
    note(370, 0.9, 0.12, 'triangle', 0.1, 92)
  }
  if (!b.awe) return false
  if (b.hit) b.hit--
  b.awe--
  return true
}
function bossStep(b) {
  if (rouse(b)) return
  if (b.hit) b.hit--
  b.t--
  const fast = b.hp <= 10
  if (b.stage === 'rest') {
    b.dir = p.x < b.x ? -1 : 1
    if (b.t <= 0) {
      b.stage = b.turn++ % 2 === 0 ? 'aim' : 'stars'
      b.t = fast ? 43 : 62
      b.marks = [p.x, ...[1, 2, 3, 4, 5].map((i) => (p.x + i * 216) % 1280)]
      note(122, 0.83, 0.21, 'triangle', 0, 245)
    }
  } else if (b.stage === 'aim' && b.t <= 0) {
    b.stage = 'rush'
    b.t = 42
    shake = 6
    note(350, 0.55, 0.3, 'triangle', 0, 48)
  } else if (b.stage === 'rush') {
    b.x += b.dir * 23
    if (b.t <= 0 || b.x < 105 || b.x > 1175) {
      b.x = clamp(b.x, 105, 1175)
      b.stage = 'rest'
      b.t = fast ? 51 : 83
      shake = 9
      burst(b.x, 580, gold, 28)
    }
  } else if (b.stage === 'stars' && b.t <= 0) {
    b.stage = 'fall'
    b.t = 18
    shake = 7
    note(196, 0.36, 0.33, 'triangle', 0, 39)
    for (const x of b.marks) burst(x, 580, gold)
  } else if (b.stage === 'fall') {
    if (b.marks.some((x) => abs(x - p.x) < 36)) damage(p.x)
    if (!b.t && b.roused && !b.again) {
      // Unleashed, he judges twice: the second time falls where the first did not.
      b.again = true
      b.stage = 'stars'
      b.t = 44
      b.marks = b.marks.map((x) => (x + 108) % 1280)
    } else if (!b.t) {
      b.again = false
      b.stage = 'rest'
      b.t = fast ? 42 : 66
    }
  }
  if (abs(p.x - b.x) < 53 && p.y > 475) damage(b.x, false, b.stage !== 'rush')
}
function update() {
  time++
  if (scene !== 'play') return
  if (freeze) {
    freeze--
    if (pressed.w) p.buffer = 7
    if (trial) for (const k of ['j', 'e', 'k', 'l', 'f', 'g']) if (pressed[k]) trial.queued[k] = true
    return
  }
  clock++
  fade = max(0, fade - 0.033)
  if (arrival) arrival--
  if (shake) shake--
  descend()
  if (trial) trialStep()
  else heroStep()
  if (scene !== 'play') return
  explore()
  biomas.step()
  guia.step()
  if (scene !== 'play') return
  foes = foes.filter((e) => e.hp > 0)
  const slowed = asleep() && clock % 3 !== 0
  if (!slowed) for (const e of foes) if (scene === 'play' && (!trial || trial.active)) trial?.lesson ? guia.sentinel(e) : monsterStep(e)
  if (!slowed && boss && scene === 'play') trial ? trialBoss(boss) : bossStep(boss)
  for (const s of shots) {
    if (trial && returnShot(s)) continue
    if (slowed) continue
    if (!trial && parries(s)) {
      s.t = 0
      burst(s.x, s.y, ice)
      note(1070, 0.39)
      continue
    }
    s.x += s.vx
    s.y += s.vy
    s.t--
    if (s.t > 0 && hypot(p.x - s.x, p.y - 42 - s.y) < 30) {
      s.t = 0
      damage(s.x)
    }
  }
  shots = shots.filter((s) => s.t > 0)
  for (const a of dust) {
    a.x += a.vx
    a.y += a.vy
    a.vy += 0.08
    a.t--
  }
  dust = dust.filter((a) => a.t > 0)
  shades = shades.filter((a) => --a.t > 0)
  vida.step()
  criaturas.step()
  furia.step()
  cam += (clamp(p.x - 640 + p.dir * (trial ? 134 : 80), 0, zone().w - 1280) - cam) * 0.083
}
// Ink, gilding and silhouettes
function push(x = 0, y = 0, s = 1, h = s, r = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(r)
  c.scale(s, h)
}
function pop() {
  c.restore()
}
function paint(path, col, out, w = 2) {
  if (col) {
    c.fillStyle = col
    c.fill(path)
  }
  if (out) {
    c.lineWidth = w
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.strokeStyle = out
    c.stroke(path)
  }
}
const paths = new Map()
function art(d, col, out, w) {
  if (!paths.has(d)) paths.set(d, new Path2D(d))
  paint(paths.get(d), col, out, w)
}
function oval(x, y, w, h, col, out, l, r = 0) {
  const a = new Path2D()
  a.ellipse(x, y, w, h, r, 0, tau)
  paint(a, col, out, l)
}
function line(x, y, a, b, col, w = 1) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(a, b)
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}
function rect(x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}
function grad(x, y, u, v, ...cols) {
  const g = c.createLinearGradient(x, y, u, v)
  cols.forEach((s, i) => g.addColorStop(i / (cols.length - 1), s))
  return g
}
function glow(x, y, r, col, a = 0.5) {
  vida.aura(x, y, r, col, a)
}
function star(x, y, r, col = ivory) {
  push(x, y, r, r)
  art('M0 -1Q.04 -.05 .72 0Q.04 .05 0 1Q-.04 .05 -.72 0Q-.04 -.05 0 -1', col)
  pop()
}
function foliage(x, y, s, col, light, i) {
  vida.leaves(x, y, s, col, light, i, () => leaf(col, light))
}
function leaf(col, light) {
  art('M0 0Q-1 -22 20 -43Q3 -20 0 0', col)
  for (let j = 0; j < 7; j++) {
    const d = j % 2 === 0 ? 1 : -1
    push(j * j * 0.34, -j * 6, d * (1 - j * 0.07), 1 - j * 0.07, 0.3)
    art('M0 0Q-1 -13 19 -20Q10 -17 13 -14Q11 -3 0 0', col)
    if (light) art('M0 0Q6 -12 16 -18Q4 -9 0 0', light)
    pop()
  }
}
function plant(x, y, h, tint, i) {
  const wob = sin(time * 0.02 + i) * 3
  line(x, y, x + wob, y - h, '#32687d', 1.8)
  push(x + wob, y - h, 1, 1, wob * 0.1)
  glow(0, 0, 27, tint, 0.35)
  for (let j = 0; j < 5; j++)
    oval(4 * sin(j * 1.257), 4 * cos(j * 1.257), 2.6, 5.5, tint + 'ae', null, 0, -j * 1.257)
  star(0, 0, 5)
  pop()
}
// Platforms are painted once. Flowers and motes on them keep moving.
const ledges = new Map()
function ledge(x, y, w) {
  const k = biomas.slot() + '-' + w + '-' + (y === 590),
    tint = zone().hue
  if (!vida.usable('piedra') && !ledges.has(k)) {
    const layer = document.createElement('canvas')
    layer.width = w + 64
    layer.height = 245
    const g = layer.getContext('2d')
    g.translate(32, 42)
    const pal = [
      ['#70929f', '#283c54', '#10182a'],
      ['#9d799c', '#4f3658', '#1a1229'],
      ['#bd9662', '#504134', '#151721'],
    ][area]
    const long = y === 590
    const gradient = g.createLinearGradient(0, 0, 0, 96)
    gradient.addColorStop(0, pal[1])
    gradient.addColorStop(1, ink)
    g.fillStyle = gradient
    g.fillRect(6, 5, w - 12, long ? 114 : 36)
    const n = Math.ceil(w / 62),
      size = w / n
    for (let i = 0; i < n; i++) {
      let l = size * i,
        h = seed(i) * 13
      if (long) {
        g.fillStyle = pal[2]
        g.beginPath()
        g.moveTo(l, 110)
        g.lineTo(l + size, 103)
        g.quadraticCurveTo(l + size * 0.7, 139 + h, l + size * 0.3, 142 + h * 3)
        g.fill()
        g.strokeStyle = pal[1]
        g.stroke()
      } else {
        g.fillStyle = pal[2]
        g.beginPath()
        g.moveTo(l + 6, 25)
        g.lineTo(l + size - 4, 29)
        g.lineTo(l + size * 0.46, 56 + h * 1.5)
        g.fill()
      }
      for (let j = long ? 3 : 0; j >= 0; j--) {
        let y = j * 31
        g.fillStyle = ink
        g.beginPath()
        g.roundRect(l, y, size, 35, 6)
        g.fill()
        g.fillStyle = j === 0 ? pal[1] : pal[2]
        g.beginPath()
        g.roundRect(l + 1, y + 1, size - 3, 30, 4)
        g.fill()
        g.fillStyle = pal[0] + (j ? '22' : '92')
        g.fill(
          new Path2D('M' + (l + 2) + ' ' + (y + 2) + 'h' + (size - 5) + 'l-6 5 -19 1 -3 4 -14 -4 -10 3Z'),
        )
        g.strokeStyle = ink
        g.lineWidth = 1.6
        g.stroke(new Path2D('M' + (l + 11 + h) + ' ' + (y + 3) + 'l5 8 -4 5 9 11'))
      }
      g.fillStyle = tint
      g.fillRect(l + 3, 0, size - 5, 1.8)
      g.fillStyle = tint + '44'
      g.fillRect(l + 1, 26, size - 3, 1)
    }
    for (let i = 0; i < w / 3; i++) {
      const a = seed(i + 8) * w,
        b = seed(i + 45)
      g.fillStyle = pal[1]
      g.fill(new Path2D('M' + a + ' 0q1 -6 ' + (b * 12 - 6) + ' ' + -b * 22 + 'q7 12 4 ' + b * 22))
    }
    for (let i = 0; i < w / 21; i++) {
      const a = seed(i + 160) * w,
        h = 13 + seed(i + 28) * (long ? 62 : 50)
      g.strokeStyle = ink
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(a, long ? 101 : 17)
      g.quadraticCurveTo(a + 12, long ? 120 : 30, a, (long ? 120 : 30) + h)
      g.stroke()
      for (let j = 0; j < h / 7; j++) {
        g.fillStyle = j % 3 ? pal[2] : ink
        g.beginPath()
        g.ellipse(a + 5 + (j % 2 ? 3 : -3), (long ? 113 : 23) + j * 7, 4, 8, j % 2 ? 1 : -1, 0, tau)
        g.fill()
      }
    }
    ledges.set(k, layer)
  }
  if (!vida.slab(x, y, w)) c.drawImage(ledges.get(k), x - 32, y - 42)
  for (let i = 0; i < w / 95; i++) {
    const a = x + seed(i * 13 + 2) * (w - 27)
    if (i % 3 === 0) foliage(a, y, 0.59, ink, '#44748b', i)
    if (i % 2 === 0) plant(a + 6, y, 22 + seed(i + 9) * 19, tint, i)
  }
}
// The picture, its veils and, where the view does not move, its dark corners: one page instead of four layers.
const still = () => zone().w <= 1280
const cloths = new Map()
function backcloth(w, menu) {
  const picture = biomas.picture()
  if (!picture.complete || !picture.naturalWidth) return bg[area]
  const duel = !menu && !!trial?.duel,
    dark = !menu && still(),
    wild = !menu && furia.full(),
    key = [biomas.slot(), w, canvas.width, duel, dark, wild].join()
  if (!cloths.has(key)) {
    if (cloths.size > 5) cloths.clear()
    const page = document.createElement('canvas'),
      k = canvas.width / 1280,
      screen = c
    page.width = Math.ceil(w * k)
    page.height = Math.ceil(720 * k)
    c = page.getContext('2d')
    c.imageSmoothingQuality = 'high'
    c.scale(page.width / w, page.height / 720)
    c.drawImage(picture, 0, 0, w, 720)
    rect(0, 0, w, 720, grad(0, 0, 0, 720, '#03081d68', '#0b183016', '#14204919', '#071428a5'))
    if (duel) rect(0, 0, w, 720, '#070d2431')
    if (wild) furia.veil(1, w)
    if (dark) vida.vignette()
    c = screen
    cloths.set(key, page)
  }
  return cloths.get(key)
}
function atmosphere(menu = false) {
  const w = menu || area === 2 ? 1280 : 1510
  c.drawImage(backcloth(w, menu), (-cam / (zone().w - 1280 || 1)) * (w - 1280), 0, w, 720)
  if (!menu && !biomas.at()) altitudeArt()
  vida.depth(menu)
  for (let i = 0; i < 100; i++) {
    const x =
      ((i * 339.72 + time * (0.05 + (i % 4) * 0.12) + sin(time * 0.013 + i) * 21 - cam * 0.36 + 1400) %
        1400) -
      65
    const y = 715 - ((i * 87.12 + time * (0.09 + (i % 5) * 0.1)) % 720)
    push()
    c.globalAlpha = 0.49 + 0.38 * sin(time * 0.028 + i)
    if (i % 6 === 0) {
      glow(x, y, 14, zone().hue)
      star(x, y, 4.5)
    } else oval(x, y, (i % 3) + 1, 1.6, zone().hue, null, 0, i + time * 0.01)
    pop()
  }
}
let strip = null
function hedge() {
  if (strip?.of === canvas.width) return strip
  const k = canvas.width / 1280,
    screen = c
  strip = document.createElement('canvas')
  strip.of = canvas.width
  strip.width = Math.ceil(1450 * k)
  strip.height = Math.ceil(160 * k)
  c = strip.getContext('2d')
  c.scale(strip.width / 1450, strip.height / 160)
  for (let i = 0; i < 38; i++)
    for (const d of [-1450, 0, 1450]) foliage(((i * 179) % 1450) + d, 184, 1.2 + seed(i) * 0.83, '#030817', '#12172e', i)
  c = screen
  return strip
}
function foreground() {
  const tint = zone().hue
  rect(0, 585, 1280, 135, grad(0, 585, 0, 720, '#05081800', '#030914'))
  // The dark leaves never change: they are one strip that slides.
  const at = (((3100 - cam * 1.2) % 1450) + 1450) % 1450
  for (const d of [-1450, 0]) c.drawImage(hedge(), at + d - 80, 560, 1450, 160)
  for (let i = 1; i < 38; i += 5) plant(((i * 179 + at) % 1450) - 80, 737, 51 + seed(i) * 26, tint, i)
  if (!still()) vida.vignette()
}
function halo(x, y, r, col, n) {
  push(x, y, r / 100, r / 100, time * 0.003)
  oval(0, 0, 100, 100, null, col, 1)
  oval(0, 0, 93, 93, null, col, 1)
  for (let i = 0; i < n; i++) {
    c.rotate(tau / n)
    line(0, 93, 0, 100, col, 2)
    if (!(i % 3)) star(0, 99, 10, col)
  }
  pop()
}
function monument(x, bell = false, dim = false) {
  const col = dim ? '#65818e' : gold
  push(x, 590)
  const w = bell ? 0.72 : 1
  c.scale(w, w)
  glow(0, -132, 235, col, 0.3)
  art(
    'M-97 0L-92 -163Q-92 -263 0 -296Q92 -263 92 -163L97 0Z',
    grad(0, -282, 0, 0, '#0b1325', '#173349', '#080e1a'),
    ink,
    6,
  )
  art('M-83 -4L-80 -163Q-80 -256 0 -279Q80 -256 80 -163L83 -4', null, '#688797', 6)
  art('M-65 -4L-65 -163Q-65 -239 0 -262Q65 -239 65 -163L65 -4', null, col, 1.5)
  for (const d of [-1, 1]) {
    push(0, 0, d, 1)
    art('M70 0V-174L52 -190H108L95 -174V0Z', grad(67, 0, 97, 0, '#0d162a', '#4d6371', ink), ink, 4)
    art('M67 -180H99M62 -188H105M69 -27H97M82 -168V-53', null, col, 1.7)
    foliage(78, -185, 1.3, ink, '#528086', d)
    pop()
  }
  halo(0, -136, 51, col + 'ac', 24)
  if (bell) {
    push(0, -135, 1, 1, sin(time * 0.04) * 0.09)
    line(0, -22, 0, -105, col, 2)
    oval(0, 31, 9, 10, col)
    art(
      'M-36 24C-10 13 -36 -30 0 -37C36 -30 10 13 36 24Q0 33 -36 24Z',
      grad(-27, 0, 28, 0, '#43273d', col, '#734036'),
      ink,
      4,
    )
    art('M-30 20Q0 26 30 20M-19 -22Q0 -17 19 -22', null, ivory, 2)
    star(0, -5, 18)
    pop()
  } else {
    for (const d of [-1, 1]) {
      oval(20 * d, -134, 12, 17, bells >= (d < 0 ? 1 : 2) ? col : ink, col)
      star(20 * d, -135, 9)
    }
    line(0, -81, 0, 0, col)
  }
  star(0, -276, 23, col)
  glow(0, -142, 85, col, 0.29)
  pop()
}
function ribbon(running) {
  for (let j = 0; j < 2; j++) {
    const path = new Path2D(),
      drop = running ? 3 : 20
    for (let k = 0; k <= 36; k++) {
      const t = k > 18 ? (36 - k) / 18 : k / 18
      let x = -6 - t * (j ? 77 : 101),
        y =
          -57 +
          (drop + j * 14) * t +
          (10 + j * 3) * sin(6 * t - time * 0.135 + j) * t +
          (k > 18 ? 0 : 12 - 9 * t)
      if (!k) path.moveTo(x, y)
      else path.lineTo(x, y)
    }
    paint(path, j ? '#8f2247' : '#e8484a', '#5a122e', 2)
  }
}
function lia(x, y, d, s, q) {
  const run = q?.ground && abs(q.vx) > 1,
    air = q && !q.ground,
    atk = q?.slash || 0
  const bob = run ? abs(sin(q.step)) * 4 : 2 * sin(time * 0.066)
  const pose = q === p && scene !== 'title' ? vida.pose : null
  push(x, y, pose ? pose.turn * s * (2 - pose.tall) : d * s, pose ? s * pose.tall : s)
  if (pose) c.rotate(pose.lean * d)
  else if (!air) oval(0, 0, 32, 5, '#03081bc0')
  if (q?.inv && time % 6 < 3) c.globalAlpha *= 0.55
  for (const a of [-1, 1]) {
    const lift = run ? 7 * max(0, a * cos(q.step)) : 0,
      reach = air ? (q.vy < 0 ? (a > 0 ? 0.95 : -0.35) : a > 0 ? -0.3 : 0.55) : 0.15 * a
    push(6 * a, -23 - lift, 1, 1, run ? a * 0.95 * sin(q.step) : reach)
    art('M-6 -5L-5 19Q-2 24 11 22Q14 19 6 16L7 -7', ink, ink, 3)
    art('M-5 9L5 7M-5 12L5 10', null, '#9b7957', 2)
    pop()
  }
  push(0, -bob)
  if (q?.dash) c.rotate(0.22)
  if (!pose) ribbon(run || air)
  art(
    'M-15 -54Q-20 -34 -36 -21Q-27 -17 -19 -20L-22 -13Q-5 -19 3 -13Q12 -19 20 -16L13 -47Z',
    '#152b46',
    ink,
    3,
  )
  art('M-11 -50Q-12 -36 -25 -21L-10 -25L-14 -20Q-5 -22 5 -18L14 -23L6 -46Z', '#346183')
  art('M-29 -22Q-20 -23 -12 -26M-15 -21Q-4 -25 6 -20L17 -23', null, '#b6865d', 1.4)
  art('M-17 -56L12 -58Q24 -54 14 -44Q3 -39 -16 -46Q-24 -49 -17 -56Z', '#ec4e4c', ink, 3)
  oval(9, -46, 5.4, 5.4, gold, ink)
  star(9, -46, 5)
  // Pale ceramic helm with a swept bronze crest and a luminous visor.
  push(0, -70, 1, 1, run ? 0.09 : sin(time * 0.055) * 0.038)
  art(
    'M10 -16C-3 -57 -41 -23 -57 -42Q-49 -20 -27 -22Q-41 -17 -52 -20C-31 -5 -18 -27 1 -6Z',
    '#ce3948',
    ink,
    3,
  )
  art('M-50 -35Q-20 -24 -8 -29Q-35 -31 -50 -35', '#ff9970')
  art('M-22 8Q-32 -19 -8 -24C11 -29 24 -19 27 -3L19 17L-2 22Z', '#0a1121', ink, 4)
  art(
    'M-23 13C-39 -28 6 -42 23 -16L32 -3L9 -6L-1 0L-3 19L-16 12L-17 19Z',
    grad(-13, -28, 4, 13, '#fff9d9', '#e7e8d8', '#85aab1'),
    ink,
    3,
  )
  art('M-18 10L-15 -7L-7 -4L9 -11L26 -8M-5 -25Q8 -22 13 -11', null, '#a87949', 2)
  art('M2 -1Q12 -5 26 -2L21 6L20 16L12 20L14 10L11 12L9 4Z', '#e7ded0', ink, 1.5)
  oval(5, 5, 3.8, time % 210 < 7 ? 0.8 : 5.1, ice)
  glow(6, 5, 12, ice, 0.65)
  oval(-17, -6, 6, 6, '#a66a42', ink)
  star(-17, -6, 5)
  pop()
  push(14, -34, 1, 1, atk ? -1.55 + 3.1 * out(((17 - atk) / 17) * 1.15) : 0.29 + 0.13 * sin(time * 0.05))
  art('M-6 -2L9 -6L42 -5Q66 -6 74 -23Q69 -2 48 2H8L-5 3Z', ivory, ink, 2.4)
  art('M10 -6L7 6M2 0L28 -1', null, gold, 3)
  oval(0, 0, 7, 7, '#435875', ink, 2.5)
  pop()
  if (atk) {
    push(3, -45, 1, 1, -1.34 + (17 - atk) * 0.149)
    c.globalAlpha *= min(1, atk / 6)
    art('M40 -101C155 -106 169 62 34 85C145 36 137 -68 40 -101', ice + 'ac')
    art('M14 -100C146 -125 197 61 19 88C163 43 143 -106 14 -100', ivory)
    art('M58 -116C164 -92 175 32 97 70C165 15 150 -76 58 -116', ice)
    star(126, 0, 18)
    pop()
  }
  pop()
  pop()
}
function monster(e) {
  const cue = e.wind > 0,
    col = cue ? rose : '#efbd76'
  const big = e.elite ? 1.18 : 1
  push(e.x, e.y, e.dir * big, big)
  if (e.fly) {
    push(0, -37)
    for (const d of [-1, 1]) {
      push(0, 0, d, 0.84 + 0.45 * sin(clock * 0.182 + e.phase))
      art('M0 10Q30 -60 65 -52Q67 -34 55 -29L58 -24Q55 -13 38 -9Q51 19 26 25L3 15Z', '#3d274e', ink, 4)
      art('M6 4Q29 -38 60 -49Q37 -27 43 -24L36 -25L36 -18Q24 -22 6 4', col)
      oval(26, 7, 9, 10, ink, col)
      star(26, 7, 6, col)
      pop()
    }
    art('M-16 -23Q0 -13 16 -23L12 12L0 29L-12 12Z', ink, ink, 3)
    star(0, 0, 15, col)
    pop()
  } else {
    for (const j of [-3, -1, 1, 3]) {
      push(j * 7, -21, 1, 1, sin(clock * 0.11 + j) * 0.31)
      art('M-7 0L-4 18L4 21L6 0Z', '#1b1630', ink, 3)
      pop()
    }
    push(0, -32 + sin(clock * 0.1) * 2, cue ? 1.12 : 1, cue ? 0.8 : 1)
    art('M-42 9Q-41 -50 -3 -46Q19 -44 30 -9L45 -3L32 10Q-4 32 -42 9Z', '#24203a', ink, 4)
    art('M-44 3Q-47 -42 -3 -50L-9 -40Q19 -44 25 -15L8 -21L-6 -4L-13 -17L-34 7Z', '#705471', ink, 3)
    art('M-36 -17Q-28 -40 -5 -45M-14 -34Q0 -34 9 -26', null, '#ecc997', 3)
    art('M21 -18Q42 -19 47 -35Q51 -10 32 -4L41 6L23 10Z', ivory, ink, 3)
    oval(12, 1, 7, 5, col)
    star(13, 1, 8)
    pop()
  }
  if (cue) {
    glow(0, -40, 70, rose, 0.62)
    star(0, -86, 16 + sin(clock * 0.25) * 5, rose)
  }
  pop()
}
// Marks on the ground, drawn outside the figure so that none of them is cut off.
function judgement(b) {
  if (b.stage === 'aim') furia.lane(b.x, clamp(b.x + b.dir * 992, 0, 1280), 486, 590, b.t, 62)
  if (b.stage !== 'stars' && b.stage !== 'fall') return
  for (const x of b.marks) b.stage === 'stars' ? furia.column(x, 36, b.t, 62) : furia.sunbeam(x)
}
function warden(b) {
  const aim = b.stage === 'aim',
    rush = b.stage === 'rush',
    strike = b.stage === 'fall'
  push(b.x, b.y, b.dir, 1)
  oval(0, 0, 73, 10, '#000418ac')
  push(0, -114 + sin(time * 0.053) * 6, 1, 1, rush ? 0.54 : aim ? 0.23 : 0)
  const hue = aim || b.stage === 'stars' ? rose : gold
  glow(0, -36, 155, hue, 0.45)
  halo(-10, -50, 89, hue, 36)
  for (const i of [-1, 1]) {
    push(0, 0, i, 1)
    art(
      'M-7 -7Q-8 -56 49 -49Q61 -89 110 -114Q90 -43 70 -40L86 -42Q73 -17 48 -12L55 -4Q26 10 -7 -7Z',
      '#273049',
      ink,
      5,
    )
    art('M36 -28L95 -92L56 -31L74 -36L38 -15', null, '#bd8a55', 3)
    pop()
  }
  art(
    'M-39 -45Q-38 28 -89 85L-52 72L-69 99L-24 82L-17 105L8 85L29 98L38 75L68 93Q45 57 42 -36Z',
    '#0a1525',
    ink,
    5,
  )
  art('M-29 -31L-8 9L-34 83L9 51L19 67L32 46L24 -28Z', '#263e50')
  art('M-34 -40L6 9L38 -36L37 -11L9 32L-46 -14Z', '#8a4d39', gold, 3)
  art('M-28 -61L35 -61L25 -16L8 -3L-10 -12Z', '#c4925b', ink, 4)
  art(
    'M-34 -42Q-62 -115 -11 -105Q15 -137 42 -129Q26 -119 23 -105Q56 -99 45 -68L23 -79L6 -46L-9 -66L-20 -36Z',
    grad(-30, -112, 19, -64, ivory, '#a46736', gold),
    ink,
    4,
  )
  art('M-2 -67L42 -78L31 -45L22 -52L16 -27L4 -38Z', ink)
  star(20, -59, 13, hue)
  glow(20, -59, 37, hue, 0.79)
  push(54, 0, 1, 1, trial ? lance : aim ? -0.28 : rush ? 1.17 : 0.28)
  line(0, 73, 0, -122, ink, 11)
  line(0, 73, 0, -122, gold, 4)
  art('M0 -88Q-32 -118 0 -173Q32 -119 0 -88Z', '#ad6c39', ink, 4)
  star(0, -127, 32)
  oval(0, 0, 15, 16, '#40334b', ink, 4)
  pop()
  pop()
  pop()
}
// Screen typography, ornaments and prompts
// Key names change to the matching button while a gamepad is in use.
function forPad(str) {
  const play = scene === 'play',
    names = play
      ? { E: 'Y', F: 'RT', G: 'LB', K: 'B', J: 'X', L: 'RB', 'A D': '←  →', Espacio: 'A', 'Espacio ×2': 'A ×2', Tab: 'Ver', Esc: 'Menú', 'S o ↓': '↓' }
      : { E: 'A', Intro: 'A', Q: 'Ver', R: 'X', I: 'Y', Esc: 'B', 'A / D': '←  →', H: '', T: '' }
  if (str in names) return names[str]
  return str
    .split(/(   ·   | {3,})/)
    .map((part) => names[part] ?? part)
    .join('')
    .replace(/^   ·   /, '')
}
function text(str, x, y, size, color = ivory, font = 'Templo', tracking = 0, weight = 600) {
  push()
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = weight + ' ' + size + 'px ' + font
  c.letterSpacing = tracking + 'px'
  c.shadowColor = '#030717'
  c.shadowBlur = 6
  c.shadowOffsetY = 2
  c.fillStyle = color
  c.fillText(mandos.device === 'mando' ? forPad(String(str)) : str, x, y)
  pop()
}
function rule(x, y, r) {
  for (const d of [-1, 1]) {
    push(x, y, d, 1)
    line(9, 0, r, 0, grad(0, 0, r, 0, gold, '#ffd48300'), 1.3)
    art('M18 0Q35 -6 47 0Q35 6 18 0', gold)
    pop()
  }
  star(x, y, 10, gold)
}
function hint(str, x, y, size = 19) {
  const w = 30 + str.length * size * 0.57
  push(x, y)
  const a = new Path2D()
  a.roundRect(-w / 2, -21, w, 42, 18)
  paint(a, '#030e20e6', '#daba8099', 1)
  pop()
  text(str, x, y + 1, size, ivory, 'Georgia')
}
function hud() {
  rect(0, 0, 1280, 143, grad(0, 0, 0, 143, '#030919cf', '#040f2000'))
  for (let i = 0; i < life(); i++) {
    const live = i < p.hp
    push(58 + i * 38, 50)
    if (live) glow(0, 0, 32, ice, 0.28)
    art(
      'M0 -20Q-24 2 0 17Q24 2 0 -20Z',
      live ? grad(0, -14, 0, 18, ivory, ice, '#35729d') : ink,
      live ? ivory : '#6b7891',
      2,
    )
    if (live) star(0, -1, 10, '#fffef3')
    pop()
  }
  for (let i = 0; i < 2; i++) {
    oval(116 + i * 36, 87, 9, 9, ink, gold, 1.3)
    if (i < bells) star(116 + i * 36, 87, 10, gold)
  }
  line(50, 87, 99, 87, gold)
  line(169, 87, 218, 87, gold)
  if (boss) {
    text('Helios, guardián del reloj', 640, 42, 23, ivory, 'Templo', 2)
    rect(437, 68, 406, 9, ink)
    rect(440, 70, (400 * boss.hp) / 20, 5, gold)
    star(435, 72, 11)
    star(845, 72, 11)
  } else text(target(), 949, 53, 18, ivory, 'Templo', 1.25)
  for (const x of [1223, 1233]) rect(x, 39, 4, 22, ivory)
  const action = interact()
  if (action)
    hint((touch ? 'Usar' : teclas.name('e')) + '   ·   ' + action[0], clamp(p.x - cam, 175, 1105), p.y - viewY - 152)
  if (!touch && !area && !bells && clock < 460) {
    rect(0, 630, 1280, 90, grad(0, 630, 0, 705, '#01071600', '#010716fa'))
    text(
      teclas.line(['ad', 'Mover'], ['w', 'Saltar'], ['j', 'Cortar'], ['e', 'Usar'], ['escape', 'Pausa']),
      640,
      669,
      20,
      ivory,
      'Georgia',
    )
  }
  if (!area && bells === 1 && p.x < 1000 && p.x > 370 && p.y > 300 && p.y < 655)
    hint(touch ? 'Salta y pulsa Velo' : 'Salta y pulsa K en el aire', clamp(548 - cam, 167, 1080), 361)
  if (arrival > 0 && !boss) {
    push()
    c.globalAlpha = min(1, arrival / 28)
    text(cleared ? 'Se ha detenido el reloj' : zoneTitle(), 640, 164, 34, ivory, 'Templo', 4)
    rule(640, 199, 164)
    pop()
  }
  if (p.inv > 54) rect(0, 0, 1280, 720, 'rgba(249,35,65,' + (p.inv - 54) * 0.008 + ')')
}
function world() {
  push(shake * (rnd() - 0.5), shake * (rnd() - 0.5))
  vida.lens()
  atmosphere()
  if (trial) trialBackdrop()
  furia.sky()
  push(-cam, -viewY)
  if (trial) trialTerrain()
  else {
    if (!area && !biomas.at()) {
      monument(1170)
      monument(152, true, bells !== 1)
    }
    if (area === 1 && !biomas.at()) monument(2410, true, !!bells)
    if (area === 2 && cleared) {
      monument(640, true)
      glow(640, 444, 180, gold, 0.5)
    }
    if (area !== 2 && !biomas.at()) {
      const x = area ? 98 : 2020
      glow(x, 490, 103, zone().hue, 0.35)
      text(area ? '‹  Atrio' : 'Jardín  ›', x, 425, 24, ivory, 'Templo', 2)
      star(x, 513, 24 + sin(time * 0.071) * 6)
    }
    for (const tile of zone().land) if (tile[1] > viewY - 200 && tile[1] < viewY + 784) ledge(...tile)
    for (const [id, x, y, name] of whispers) {
      if (id !== biomas.slot() || memories.has(name) || biomas.silent(name)) continue
      push(x, y - 48 + sin(time * 0.053) * 6)
      glow(0, 0, 66, ice, 0.7)
      art('M0 -33C-34 -11 -21 19 0 25C21 19 34 -11 0 -33Z', '#124450ef', ice, 2)
      star(0, -2, 18)
      star(0, -47, 7 + sin(time * 0.083) * 3, gold)
      pop()
    }
  }
  biomas.world()
  depthDetails()
  vida.matter()
  for (const e of foes)
    if (abs(e.y - viewY - 360) < 550 && abs(e.x - cam - 640) < 760) {
      criaturas.behind(e)
      vida.body(e.x - 90, e.y - 122, 180, 132, () => biomas.creature(e) || monster(e), e.hit / 14, 0.4)
      criaturas.front(e)
    }
  if (trial) trialActors()
  else if (boss) furia.aura(boss)
  if (!trial && boss) judgement(boss)
  if (!trial && boss) vida.body(boss.x - 190, boss.y - 330, 380, 340, () => warden(boss), boss.hit / 32)
  for (const a of shades) {
    push()
    c.globalAlpha = a.t * 0.031
    lia(a.x, a.y, a.d, 1)
    pop()
  }
  if (trial) giftArt()
  drawCourier()
  for (const s of shots) {
    if (vida.shot(s)) continue
    glow(s.x, s.y, 36, s.reflected ? ice : rose, 0.88)
    oval(s.x, s.y, 9, 9, s.reflected ? ice : rose, ivory)
    star(s.x, s.y, 17)
  }
  for (const a of dust) {
    push()
    c.globalAlpha = min(1, a.t / 16)
    star(a.x, a.y, a.s * 2, a.col)
    pop()
  }
  guia.world()
  vida.lights()
  furia.roar(boss)
  pop()
  biomas.air()
  foreground()
  vida.shine()
  pop()
  if (scene === 'play') {
    if (trial?.lesson) guia.lessonHud()
    else {
      trial ? trialHud() : hud()
      explorationHud()
      furia.title()
    }
  }
  if (scene === 'map') atlas()
  if (fade > 0 && scene === 'play') rect(0, 0, 1280, 720, 'rgba(3,8,20,' + fade + ')')
}
function title() {
  atmosphere(true)
  rect(0, 0, 890, 720, grad(0, 0, 890, 0, '#030b1cdf', '#041331aa', '#04153100'))
  push(0, 30)
  ledge(654, 590, 785)
  for (let i = 0; i < 8; i++) foliage(998 + i * 33, 590, 1.1 + seed(i), ink, '#35647c', i)
  glow(854, 508, 155, ice, 0.31)
  vida.body(640, 390, 430, 215, () => lia(854, 590, -1, 1.7))
  pop()
  foreground()
  push(0, -62)
  text('TITANOMAQUIA', 388, 195, 23, gold, 'Templo', 8)
  text('Ecos del Olympo', 388, 284, 72, ivory, 'Templo', 1, 600)
  rule(388, 344, 260)
  text('Una voz aún recuerda tu nombre.', 388, 397, 25, '#d4f1f0', 'Georgia', 0.5, 400)
  pop()
  inset(388, 519, 513, 66, '#092840ed', ice, 33)
  text(
    (touch ? '' : 'H   ·   ') + (altar.next === 6 ? 'Eclipse' : altar.next ? 'Continuar ascenso' : 'Ascenso'),
    388,
    519,
    24,
    ivory,
    'Templo',
    2,
  )
  for (const d of [-1, 1]) star(388 + d * 219, 519, 12, ice)
  trialButton()
  if (!touch) star(picked === 0 ? 136 : 84, [412, 519, 612, 44, 44][picked], picked > 2 ? 0 : 21, gold)
  if (mandos.embedded) {
    inset(172, 44, 268, 48, '#071429e0', picked === 4 ? gold : ice, 24)
    text('Elegir juego' + (touch ? '' : '   ·   Esc'), 172, 44, 20, ivory, 'Georgia')
  }
  guia.button(picked === 3)
  const hot = sin(time * 0.04)
  glow(388, 412, 140, gold, 0.09 + 0.025 * hot)
  text('Descender', 388, 412, 29, ivory, 'Templo', 3)
  for (const d of [-1, 1]) star(388 + d * (148 + hot * 4), 412, 12, gold)
  text((touch ? 'Campaña' : 'Campaña   ·   Intro') + (relato ? '   ·   Modo Relato' : ''), 388, 450, 17, '#cfe1e0', 'Georgia', 1, 400)
}
function words(s, y) {
  c.font = '400 25px Georgia'
  const lines = []
  let line = ''
  for (let word of s.split(' ')) {
    if (c.measureText(line + ' ' + word).width > 795) {
      lines.push(line)
      line = ''
    }
    line += (line ? ' ' : '') + word
  }
  lines.push(line)
  for (let l of lines) {
    text(l, 640, y, 25, '#e1f4ef', 'Georgia', 0, 400)
    y += 36
  }
  return y + 17
}
function overlay() {
  rect(0, 0, 1280, 720, '#030819ab')
  const panel = new Path2D()
  panel.roundRect(168, 116, 944, 488, 12)
  paint(panel, grad(0, 116, 0, 604, '#0e2035f9', '#060c1df7'), '#d7bd85a3', 1.4)
  rule(640, 155, 232)
  if (scene === 'story' || scene === 'end') {
    const [name, a, b] = scene === 'end' ? endings[ending] : dialog
    text(name, 640, 218, 42, ivory, 'Templo', 2)
    words(b, words(a, 298))
    if (scene === 'end') text('Lía se une a los titanes en El asalto al Olimpo', 640, 508, 18, ivory, 'Georgia')
    text(
      scene === 'end' ? 'Fin   ·   Volver al título' : touch ? 'Toca para continuar' : 'Continuar   ·   E',
      640,
      546,
      20,
      gold,
      'Templo',
      2,
    )
  } else if (scene === 'choose') {
    text('El precio del alba', 640, 228, 42)
    words(
      'Puedo romper el reloj y devolver los recuerdos a los muertos, o pagar con los míos para que vuelva a salir el sol.',
      309,
    )
    for (let i = 0; i < 2; i++) {
      const x = 444 + i * 392
      text(i ? 'Ofrecer mi hilo' : 'Romper el reloj', x, 454, 24, choice === i ? gold : ivory)
      if (i === choice) rule(x, 488, 147)
    }
    text(touch ? 'Toca tu elección' : 'A / D   Elegir         E   Confirmar', 640, 544, 19, ivory, 'Georgia')
  } else {
    const dead = scene === 'dead'
    text(dead ? 'El río te reclama' : 'Pausa', 640, 221, 42)
    if (dead) words('Las campanas guardan las voces que has recuperado. El río te devuelve a la orilla.', 324)
    else {
      text(
        touch
          ? '◀ ▶   Mover      Salto   Saltar      Corte   Atacar'
          : teclas.line(['ad', 'Mover'], ['w', 'Saltar'], ['j', 'Atacar']),
        640,
        303,
        23,
        ivory,
        'Georgia',
      )
      text(
        touch
          ? 'Usar   Interactuar      Velo   Esquivar'
          : teclas.line(['e', 'Interactuar'], ['k', 'Velo']) + '      M   Sonido',
        640,
        355,
        23,
        ivory,
        'Georgia',
      )
      text(
        bells ? 'Velo disponible' : 'La campana del jardín desbloquea el Velo',
        640,
        423,
        21,
        ice,
        'Georgia',
      )
    }
    if (!dead) text(touch ? 'Volver al título' : 'Q   ·   Volver al título', 640, 481, 20, ice, 'Georgia')
    text((dead ? 'Reintentar' : 'Continuar') + (touch ? '' : '   ·   Intro'), 640, 534, 25, gold)
  }
}
function draw() {
  if (scene === 'loading') return
  if (guia.back === 'title') title()
  else {
    world()
    if (scene === 'ajustes') {
    } else if (trial?.lesson && scene !== 'play') guia.lessonMenu()
    else if (scene !== 'play' && scene !== 'map') ascent ? ascentMenu() : trial ? trialMenu() : overlay()
  }
  if (scene === 'ajustes') guia.settings()
  else if (scene !== 'title') guia.overlay()
}
function hush() {
  muted = !muted
  if (master) master.gain.value = muted ? 0 : 0.45
}
function tap(k) {
  soundOn()
  if (scene === 'loading') return
  if (k === 'm' && master) return hush()
  if (scene === 'ajustes') return guia.settingsKey(k)
  if (k === 'x') return guia.opinable() ? guia.giveOpinion() : undefined
  if (k === 'o') return ['title', 'pause', 'dead', 'invitation'].includes(scene) ? guia.open() : undefined
  if (scene === 'map') {
    if (['tab', 'escape', 'enter', 'e'].includes(k)) scene = 'play'
    return
  }
  const ok = ['enter', 'e', 'w', 'j'].includes(k)
  if (trial?.lesson && guia.lessonKey(k, ok)) return
  if (k === 'tab' && scene === 'play' && depths) {
    keys = {}
    pressed = {}
    scene = 'map'
    return
  }
  if (ascent) {
    if (ascentKey(k, ok)) return
  } else if (trial && trialKey(k, ok)) return
  if (scene === 'title') {
    if (k === 'escape') return leave()
    if (k === 'h') return guia.begin(openAscent)
    if (k === 't') return beginTrial(0)
    if (ok) guia.begin(start)
    return
  }
  if (scene === 'story') {
    if (ok) {
      keys = {}
      onRead()
    }
    return
  }
  if (scene === 'dead') {
    if (ok) biomas.at() ? biomas.begin(biomas.at().n) : room(area, [930, 108, 170][area])
    return
  }
  if (scene === 'pause') {
    if (!trial && k === 'q') {
      quitTrial()
      return
    }
    if (ok || k === 'escape') scene = 'play'
    return
  }
  if (scene === 'choose') {
    if (k === 'a' || k === 'd') {
      choice = k === 'a' ? 0 : 1
      note(587, 1)
    }
    if (ok) {
      ending = choice
      scene = 'end'
      joinTitans()
      chime()
    }
    return
  }
  if (scene === 'end') {
    if (ok) {
      scene = 'title'
      area = cam = 0
      keys = {}
    }
    return
  }
  if (k === 'escape') {
    scene = 'pause'
    keys = {}
    pressed = {}
    return
  }
  keys[k] = pressed[k] = true
}
// Finishing this story brings Lía to El asalto al Olimpo.
function joinTitans() {
  try {
    localStorage.setItem('titanomaquia-lia', 'si')
  } catch {}
  if (mandos.embedded) window.parent.postMessage('titanomaquia:lia', '*')
}
// Back to the game selector, when this page was opened from it.
function leave() {
  if (mandos.embedded) window.parent.postMessage('titanomaquia:volver', '*')
}
const alias = (k) =>
  ({ arrowright: 'd', arrowleft: 'a', ' ': 'w', arrowup: 'w', arrowdown: 's', shift: 'k', p: 'escape' })[k] ||
  k
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  const key = e.key.toLowerCase()
  if (teclas.waiting) {
    e.preventDefault()
    if (!e.repeat) e.isTrusted ? teclas.rebind(key) : teclas.listen(null)
    return
  }
  // Real keys follow the player's choice while playing. mandos.js already sends the action itself.
  const chosen = e.isTrusted && (scene === 'play' || (scene === 'map' && teclas.action(key)))
  let k = chosen ? teclas.play(key) : alias(key)
  if (k === null) return e.preventDefault()
  if (scene === 'title') {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (step) {
      const n = mandos.embedded ? 5 : 4
      picked = (picked + step + n) % n
      return e.preventDefault()
    }
    if (k === 'enter') k = ['enter', 'h', 't', 'o', 'escape'][picked]
  }
  if (k === 'f' && scene !== 'play' && !e.repeat) return mandos.fill()
  if (
    [
      'a',
      's',
      'tab',
      'd',
      'w',
      'j',
      'k',
      'e',
      'l',
      'enter',
      'escape',
      'm',
      't',
      'f',
      'g',
      'h',
      'r',
      'i',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      'q',
      'o',
      'x',
    ].includes(k)
  ) {
    e.preventDefault()
    if (!e.repeat) tap(k)
  }
})
window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase(),
    k = e.isTrusted && teclas.action(key)
  if (k) keys[k] = false
  if (!k || scene !== 'play') keys[alias(key)] = false
})
window.addEventListener('blur', () => {
  keys = {}
  pressed = {}
  if (scene === 'play') {
    scene = 'pause'
    music()
  }
})
canvas.onpointerdown = (e) => {
  if (e.pointerType === 'touch') touch = true
  const box = canvas.getBoundingClientRect(),
    x = ((e.clientX - box.left) * 1280) / box.width,
    y = ((e.clientY - box.top) * 720) / box.height
  if (scene === 'ajustes') return guia.settingsPointer(x, y)
  if (guia.onButton(x, y)) return tap('o')
  if (guia.opinable() && x > 956 && x < 1180 && y > 54 && y < 114) return tap('x')
  if (trial?.lesson && scene === 'pause') {
    const row = guia.pauseRows[floor((y - 295) / 78)]
    return row && x > 350 && x < 930 ? tap(row[2]) : undefined
  }
  if (scene === 'title' && mandos.embedded && x < 320 && y < 80) return leave()
  if (scene === 'title' && x >= 110 && x <= 666 && y >= 480 && y < 560) return tap('h')
  if (trial && scene === 'play' && trial.divine.count && x > 990 && y >= 92 && y < 175) return tap('g')
  if (scene === 'title' && x >= 110 && x <= 666 && y >= 550 && y <= 671) return tap('t')
  if (scene === 'map' || (scene === 'play' && depths && x > 465 && x < 885 && y > 46 && y < 120))
    return tap('tab')
  if (ascent && scene !== 'play') return ascentPointer(x, y)
  if (trial && scene !== 'play') return trialPointer(x, y)
  if (scene === 'pause' && y > 454 && y < 513) return tap('q')
  if (scene === 'choose') {
    if (y > 395 && y < 520) {
      choice = x < 640 ? 0 : 1
      tap('e')
    }
  } else if (scene !== 'play') tap('enter')
  else if (x > (trial ? 1010 : 1170) && y < 99) tap('escape')
  else tap('e')
}
mandos.setup({
  layout: { j: [0.45, 0.4, 1.15], w: [1.75, 0.35, 1], k: [0.5, 1.75, 0.92], l: [1.65, 1.5, 0.92], e: [2.9, 0.3, 0.84], f: [0.55, 2.8, 0.82], s: [2.75, 1.3, 0.8] },
  pad: { 0: 'w', 1: 'k', 2: 'j', 3: 'e', 4: 'g', 5: 'l', 6: 'k', 7: 'f', 8: 'tab', 9: 'escape' },
  menu: { 0: 'enter', 1: 'escape', 2: 'r', 3: 'i', 4: 'o', 8: 'q', 9: 'escape' },
  playing: () => scene === 'play',
  pause: () => scene === 'play' && tap('escape'),
})
for (const button of document.querySelectorAll('nav button')) {
  const k = button.dataset.k
  button.onpointerdown = (e) => {
    button.setPointerCapture(e.pointerId)
    tap(k)
  }
  button.onlostpointercapture = () => {
    keys[k] = false
  }
}
let last = 0,
  delta = 0
// The game advances 60 times per second; the picture is drawn between two steps.
const was = new Map()
let view = null
function remember() {
  was.clear()
  if (scene !== 'play') return (view = null)
  for (const o of [p, boss, ...(foes || []), ...(shots || []), ...(dust || [])]) if (o) was.set(o, [o.x, o.y])
  view = [cam, viewY, area]
}
function between(k, paint) {
  const back = [],
    old = [cam, viewY, time]
  if (scene === 'play' && view && view[2] === area) {
    for (const [o, [x, y]] of was) {
      const far = abs(o.x - x) + abs(o.y - y)
      if (!far || !(far < 90)) continue
      back.push([o, o.x, o.y])
      o.x = x + (o.x - x) * k
      o.y = y + (o.y - y) * k
    }
    if (abs(cam - view[0]) + abs(viewY - view[1]) < 160) {
      cam = view[0] + (cam - view[0]) * k
      viewY = view[1] + (viewY - view[1]) * k
    }
    time += k - 1
  }
  try {
    paint()
  } finally {
    for (const [o, x, y] of back) {
      o.x = x
      o.y = y
    }
    ;[cam, viewY, time] = old
  }
}
// Sharp on large screens, and back to 1280 pixels if the device cannot keep the pace.
// Titanomaquia's settings decide the quality: it names the frame, or left it in this browser.
let detail = (() => {
  const named = window.name.match(/ecos-(auto|alta|media|baja)/)?.[1]
  try {
    return named || localStorage.getItem('titanomaquia-calidad') || 'auto'
  } catch {
    return named || 'auto'
  }
})()
if (detail === 'media' || detail === 'baja') rico = false
let slow = 0,
  small = false, // the last step of the automatic quality
  sharp = detail === 'alta' || (detail !== 'baja' && !matchMedia('(pointer:coarse)').matches)
function resize() {
  const shown = canvas.clientWidth * (devicePixelRatio || 1),
    width = sharp ? clamp(Math.round(shown / 32) * 32, 1280, 1920) : small || detail === 'baja' ? 960 : 1280
  if (width === canvas.width) return
  canvas.width = width
  canvas.height = (width * 9) / 16
  c.setTransform(width / 1280, 0, 0, width / 1280, 0, 0)
}
function setDetail(value) {
  detail = value
  keep(slots.detail, value)
  if (mandos.embedded) window.parent.postMessage('titanomaquia:calidad:' + value, '*')
  rico = value !== 'media' && value !== 'baja'
  sharp = value === 'alta' || (value !== 'baja' && !matchMedia('(pointer:coarse)').matches)
  slow = 0
  small = false
  resize()
}
window.addEventListener('resize', resize)
function frame(t) {
  if (detail === 'auto' && !small && scene === 'play' && t - last < 250) {
    slow = max(0, slow + (t - last > 22 ? 1 : -0.4))
    if (slow > 40) {
      if (rico) rico = false
      else {
        if (sharp) sharp = false
        else small = true
        resize()
      }
      slow = 0
    }
  }
  delta += min(83, t - last)
  last = t
  while (delta >= 1000 / 60) {
    remember()
    update()
    listen()
    pressed = {}
    delta -= 1000 / 60
  }
  touch = mandos.device === 'tactil'
  if (touch && trial) updateTouch()
  between(delta / (1000 / 60), draw)
  music()
  requestAnimationFrame(frame)
}
Promise.all([...bg.map((i) => i.decode()), ...Object.values(vida.images).map((i) => i.decode().catch(() => {})), document.fonts.load('600 23px Templo').catch(() => {})])
  .then(() => {
    scene = 'title'
    resize()
    if (
      location.hash === '#prueba' ||
      location.pathname.endsWith('/prueba/') ||
      location.search === '?prueba'
    )
      beginTrial(0)
    else if (location.hash === '#ascenso' || location.pathname.endsWith('/ascenso/')) openAscent()
    requestAnimationFrame(frame)
  })
  .catch(() => {
    document.querySelector('main').textContent =
      'Faltan los archivos de arte. Abre la edición completa de Ecos del Olympo.'
  })
