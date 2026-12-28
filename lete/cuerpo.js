// El cuerpo de Lía: piernas con rodillas, brazos con codos y una postura para cada momento (herramientas/lia.js).
// Solo dibuja: las posturas siguen a la partida y nunca la cambian.
const cuerpo = (() => {
  const page = new Image()
  page.src = '../arte/lia.webp'
  const loaded = () => page.decode().catch(() => {})
  const ready = () => page.complete && page.naturalWidth > 0 && vida.usable('heroes')
  // Place in the sheet and joint
  const rig = {
    pecho: [0, 0, 143, 163, 68, 139],
    bufanda: [147, 0, 172, 77, 83, 31],
    hombro: [323, 0, 100, 77, 48, 49],
    brazo: [427, 0, 56, 116, 27, 26],
    ante: [487, 0, 169, 85, 27, 42],
    mano: [660, 0, 184, 81, 27, 47],
    muslo: [848, 0, 67, 110, 33, 24],
    pierna: [919, 0, 81, 114, 35, 36],
    bota: [1004, 0, 116, 64, 33, 19],
    falda: [1124, 0, 221, 146, 107, 15],
    falda_atras: [0, 167, 256, 118, 182, 18],
    falda_giro: [260, 167, 366, 100, 180, 21],
  }
  const K = 0.215, // units of the game for each pixel of the sheet
    THIGH = 72.6 * K,
    SHIN = 63.8 * K,
    SOLE = 41 * K,
    ARM = 68 * K,
    FORE = 97 * K
  // The limbs of the far side are the same pieces, in shade.
  let shade = null
  function far() {
    if (shade) return shade
    shade = document.createElement('canvas')
    shade.width = page.naturalWidth
    shade.height = page.naturalHeight
    const g = shade.getContext('2d')
    g.drawImage(page, 0, 0)
    g.globalCompositeOperation = 'source-atop'
    g.fillStyle = '#0a1030a0'
    g.fillRect(0, 0, shade.width, shade.height)
    return shade
  }
  function part(name, x, y, turn = 0, back = false) {
    const [a, b, w, h, u, v] = rig[name]
    push(x, y, K, K, turn)
    c.drawImage(back ? far() : page, a, b, w, h, -u, -v, w, h)
    pop()
  }

  // ---- Postures. hip, front and back foot from the ground under her; hand from the shoulder of the sword,
  // off from the other one; lean and head in radians; turn: angle of the weapon; behind: the sword goes behind the helm.
  const G = 1.13
  const K0 = ['hx', 'hy', 'lean', 'head', 'fx', 'fy', 'bx', 'by', 'ox', 'oy', 'ax', 'ay', 'crest']
  const make = ({ hip, lean = 0, head = 0, front, back, off, hand, crest = 0, ...rest }) => ({
    hx: hip[0] * G, hy: hip[1] * G, lean, head, fx: front[0] * G, fy: front[1] * G, bx: back[0] * G, by: back[1] * G,
    ox: off[0] * G, oy: off[1] * G, ax: hand[0] * G, ay: hand[1] * G, crest, skirt: 'falda', ...rest,
  })
  const back = { skirt: 'falda_atras' },
    open = { skirt: 'falda_giro' }
  // Three moments of each blow: preparation, blow and end
  const blows = [
    [
      [
        { hip: [-6, -25], lean: -0.3, front: [14, 0], back: [-19, 0], off: [22, -4], hand: [-29, -8], behind: true, crest: 0.1, turn: -2.62 },
        { hip: [9, -20], lean: 0.42, head: -0.16, front: [33, 0], back: [-28, 0], off: [-25, -6], hand: [9, 20], crest: -0.3, ...back },
        { hip: [8, -19], lean: 0.5, head: -0.2, front: [32, 0], back: [-26, 0], off: [-24, 4], hand: [6, 24], crest: -0.2, ...back },
      ],
      [
        { hip: [6, -18], lean: 0.5, head: -0.2, front: [28, 0], back: [-22, 0], off: [-22, 0], hand: [-4, 24], crest: -0.1, ...back },
        { hip: [6, -31], lean: -0.12, head: -0.22, front: [18, 0], back: [-17, 0], off: [-20, 14], hand: [9, -23], crest: 0.15 },
        { hip: [3, -31], lean: -0.26, head: -0.18, front: [13, -6], back: [-10, 0], off: [-23, 8], hand: [0, -26], crest: 0.2 },
      ],
      [
        { hip: [-13, -21], lean: -0.24, head: 0.05, front: [11, 0], back: [-29, 0], off: [26, -2], hand: [-24, 2], crest: 0.1 },
        { hip: [21, -19], lean: 0.62, head: -0.34, front: [49, 0], back: [-20, 0], off: [-28, -4], hand: [29, 2], crest: -0.4, ...back },
        { hip: [18, -19], lean: 0.5, head: -0.26, front: [46, 0], back: [-20, 0], off: [-25, 8], hand: [27, 4], crest: -0.25, ...back },
      ],
    ],
    [
      [
        { hip: [-7, -27], lean: -0.4, front: [12, -8], back: [-17, 0], off: [8, -20], hand: [-27, -12], behind: true, crest: 0.15, turn: -2.5 },
        { hip: [10, -15], lean: 0.62, head: -0.3, front: [33, 0], back: [-26, 0], off: [24, 16], hand: [22, 14], crest: -0.45, ...back },
        { hip: [8, -14], lean: 0.55, head: -0.2, front: [32, 0], back: [-24, 0], off: [20, 18], hand: [21, 16], ...back },
      ],
      [
        { hip: [-4, -15], lean: 0.55, head: -0.24, front: [24, 0], back: [-27, 0], off: [16, 16], hand: [2, 25], crest: -0.1, ...back },
        { hip: [6, -31], lean: -0.34, head: -0.2, front: [20, 0], back: [-14, 0], off: [-18, 16], hand: [6, -25], crest: 0.3 },
        { hip: [-1, -31], lean: -0.42, head: -0.1, front: [16, -7], back: [-12, 0], off: [-22, 8], hand: [-6, -26], behind: true, crest: 0.25 },
      ],
      [
        { hip: [-6, -18], lean: 0.1, head: 0.04, front: [18, 0], back: [-26, 0], off: [16, 10], hand: [-22, 12], crest: 0.1 },
        { hip: [2, -21], lean: -0.22, head: 0.1, front: [22, 0], back: [-22, -4], off: [20, 0], hand: [26, 3], crest: -0.4, ...open },
        { hip: [6, -15], lean: 0.48, head: -0.2, front: [32, 0], back: [-25, 0], off: [18, 18], hand: [20, 18], crest: -0.2, ...open },
      ],
    ],
    [
      [
        { hip: [-8, -24], lean: -0.32, front: [16, 0], back: [-22, 0], off: [4, -18], hand: [-24, -16], behind: true, crest: 0.12, turn: -2.45 },
        { hip: [9, -18], lean: 0.46, head: -0.2, front: [34, 0], back: [-28, 0], off: [-22, -10], hand: [18, 18], crest: -0.35, ...back },
        { hip: [7, -18], lean: 0.44, head: -0.2, front: [32, 0], back: [-26, 0], off: [-24, 2], hand: [14, 21], crest: -0.2, ...back },
      ],
      [
        { hip: [12, -18], lean: 0.52, head: -0.24, front: [34, 0], back: [-24, 0], off: [22, 12], hand: [27, 12], crest: -0.25, ...back },
        { hip: [-14, -21], lean: -0.42, head: 0.06, front: [20, 0], back: [-30, 0], off: [-6, 18], hand: [-10, 14], crest: 0.35 },
        { hip: [-12, -22], lean: -0.34, front: [18, 0], back: [-28, 0], off: [-14, 16], hand: [-8, 14], crest: 0.2 },
      ],
      [
        { hip: [0, -20], lean: -0.2, front: [20, 0], back: [-22, 0], off: [-20, 0], hand: [-20, 4] },
        { hip: [0, -27], lean: -0.1, head: -0.05, front: [9, 0], back: [-21, -14], off: [-25, -4], hand: [26, -1], crest: -0.35, ...open },
        { hip: [2, -18], lean: 0.2, front: [28, 0], back: [-26, 0], off: [-22, 6], hand: [22, 6], ...open },
      ],
    ],
    [
      [
        { hip: [-6, -25], lean: -0.14, front: [14, 0], back: [-20, 0], off: [18, 4], hand: [-12, 6], crest: 0.06 },
        { hip: [13, -23], lean: 0.36, head: -0.2, front: [34, 0], back: [-20, 0], off: [-24, 0], hand: [29, -2], crest: -0.3, ...back },
        { hip: [10, -24], lean: 0.26, head: -0.14, front: [30, 0], back: [-20, 0], off: [-20, 8], hand: [25, 2], crest: -0.15 },
      ],
      [
        { hip: [4, -20], lean: 0.4, head: -0.18, front: [26, 0], back: [-22, 0], off: [-22, -4], hand: [6, 24], crest: -0.1, ...back },
        { hip: [7, -30], lean: -0.16, head: -0.2, front: [22, 0], back: [-18, 0], off: [-22, 12], hand: [14, -21], crest: 0.2 },
        { hip: [4, -30], lean: -0.22, head: -0.14, front: [16, -4], back: [-13, 0], off: [-22, 10], hand: [8, -22], crest: 0.15 },
      ],
      [
        { hip: [-9, -20], lean: -0.35, head: 0.08, front: [13, 0], back: [-24, 0], off: [20, 2], hand: [-18, -8], crest: 0.1 },
        { hip: [10, -19], lean: 0.4, head: -0.18, front: [34, 0], back: [-26, 0], off: [-26, -8], hand: [28, -2], crest: -0.35, ...back },
        { hip: [8, -20], lean: 0.3, front: [30, 0], back: [-24, 0], off: [-22, 4], hand: [25, 0], ...back },
      ],
    ],
  ].map((arm) => arm.map((blow) => blow.map(make)))
  const raised = make({ hip: [0, -30], lean: -0.12, head: -0.24, front: [12, 0], back: [-12, 0], off: [-20, 12], hand: [4, -26], crest: 0.1 })
  const hurt = make({ hip: [-6, -24], lean: -0.42, head: 0.18, front: [18, -5], back: [-9, 0], off: [20, -12], hand: [18, -8], turn: -0.5, crest: 0.3 }),
    dash = make({ hip: [6, -21], lean: 0.74, head: -0.5, front: [32, -9], back: [-34, -10], off: [-26, -2], hand: [-20, 12], turn: 2.75, crest: -0.4, ...back }),
    plunge = make({ hip: [2, -33], lean: 0.2, head: 0.04, front: [10, -17], back: [-12, -20], off: [-16, -18], hand: [9, 22], turn: 1.45, crest: 0.5, ...open }),
    jump = make({ hip: [0, -30], lean: 0.1, head: -0.12, front: [14, -14], back: [-9, 1], off: [-18, 10], hand: [12, 12], crest: 0.1 }),
    fall = make({ hip: [0, -30], lean: -0.05, head: 0.1, front: [11, -6], back: [-13, -13], off: [-20, -12], hand: [18, -2], crest: 0.35, ...open })

  const mix = (a, b, k) => {
    const o = { ...(k < 0.5 ? a : b) }
    for (const n of K0) o[n] = a[n] + (b[n] - a[n]) * k
    return o
  }
  const soft = (k) => 1 - (1 - k) ** 3
  // Standing or running; the feet follow the steps of the game.
  function walk(q) {
    const run = q?.ground && abs(q.vx) > 1,
      hold = golpes.rest(run)
    if (q && !q.ground) {
      const o = mix(jump, fall, clamp((q.vy + 4) / 10, 0, 1))
      return { ...o, turn: hold }
    }
    if (!run) {
      const b = sin(time * 0.066)
      return make({ hip: [0, -31 + 0.5 * b], lean: 0.02, head: 0.03 * sin(time * 0.055), front: [8, 0], back: [-7, 0], off: [-1, 23 + b], hand: [13, 15 + b], crest: 0.06 * sin(time * 0.06), turn: hold + 0.06 * sin(time * 0.05) })
    }
    const s = sin(q.step),
      k = cos(q.step),
      power = clamp(abs(q.vx) / 6, 0.45, 1)
    return make({
      hip: [3, -28 - 2.6 * abs(k)], lean: 0.24 * power, head: -0.12, front: [19 * s * power, -12 * max(0, k)], back: [-19 * s * power, -12 * max(0, -k)],
      off: [-4 + 17 * s, 14], hand: [10 - 7 * s, 15], crest: -0.18 + 0.07 * sin(time * 0.16), turn: hold + 0.1 * s, skirt: power > 0.8 ? 'falda_atras' : 'falda',
    })
  }
  // The blade follows golpes, so that the trail and the reach stay the same.
  function strike(q) {
    const m = q.move,
      t = m.n - q.slash,
      keys = m.raise ? [raised, raised, raised] : blows[arsenal.has.arm][golpes.moves[arsenal.has.arm].indexOf(m)]
    return swing(q, keys, golpes.pose().angle, t, m)
  }
  function swing(q, keys, angle, t, m) {
    const [one, two, three] = keys,
      from = one.turn ?? m.a[0]
    let o
    if (t <= m.w) o = { ...one, turn: angle + (from - m.a[0]) * soft(t / m.w) }
    else if (t <= m.s) {
      const k = soft((t - m.w) / (m.s - m.w))
      o = { ...mix(one, two, k), turn: angle + (from - m.a[0]) * (1 - k) }
    } else {
      const k = (t - m.s) / (m.n - m.s)
      o = k < 0.45 ? mix(two, three, k / 0.45) : mix(three, walk(q), (k - 0.45) / 0.55)
      o.turn = angle
    }
    // In the air the legs do not look for the ground.
    if (!q.ground) {
      o.fx *= 0.75
      o.bx *= 0.75
      o.fy = min(o.fy, -9)
      o.by = min(o.by, -13)
    }
    return o
  }
  function wanted(q) {
    if (q.plunge) return plunge
    if (q.dash) return dash
    if (golpes.mine()) return strike(q)
    if (q.slash) {
      const n = (q.chain || 1) - 1
      return swing(q, blows[0][n] || blows[0][0], -1.55 + 2.75 * soft((17 - q.slash) / 17), 17 - q.slash, { n: 17, w: 3, s: 10, a: [-1.55, 1.2] })
    }
    if (q.inv > 62 && !q.ground) return hurt
    return walk(q)
  }

  // ---- The posture she is in now, always on its way to the next
  let now = null
  function step() {
    const o = wanted(p)
    if (!now) return (now = { ...o })
    const rate = p.slash ? (p.move && golpes.mine() && p.move.n - p.slash > p.move.w ? 0.82 : 0.62) : p.dash || p.plunge ? 0.7 : p.ground && abs(p.vx) > 1 ? 0.6 : 0.36,
      turn = p.slash ? o.turn : now.turn + (o.turn - now.turn) * 0.45
    now = { ...mix(now, o, rate), skirt: o.skirt, behind: o.behind, turn }
  }
  const at = (o, x, y) => [o.hx + x * cos(o.lean) - y * sin(o.lean), o.hy + x * sin(o.lean) + y * cos(o.lean)]
  // Where the cloth hangs from, and how far the shoulder is from its place at rest
  const neck = () => (now && ready() ? at(now, -7, -28) : [-6, -58])
  function hub() {
    if (!now || !ready()) return [0, 0]
    const [x, y] = at(now, 8, -23)
    return [clamp((x - 8) * 0.45, -8, 14), clamp(y + 54, -8, 20)]
  }

  // ---- Drawing. Two bones from one joint to another; side says to which side the middle one goes.
  function limb(ax, ay, bx, by, one, two, side) {
    const d = clamp(hypot(bx - ax, by - ay), abs(one - two) + 0.5, (one + two) * 0.995),
      u = Math.atan2(by - ay, bx - ax),
      k = Math.acos(clamp((one * one + d * d - two * two) / (2 * one * d), -1, 1)) * side,
      x = ax + cos(u + k) * one,
      y = ay + sin(u + k) * one,
      ex = ax + cos(u) * d,
      ey = ay + sin(u) * d
    return { x, y, ex, ey, up: u + k, low: Math.atan2(ey - y, ex - x) }
  }
  function leg(x, y, fx, fy, dark) {
    const q = limb(x, y, fx, fy - SOLE, THIGH, SHIN, -1)
    part('muslo', x, y, q.up - PI / 2, dark)
    // On the ground the sole stays flat; in the air the foot hangs from the leg.
    part('bota', q.ex, q.ey, (q.low - PI / 2) * clamp(-fy / 8, 0, 0.8), dark)
    part('pierna', q.x, q.y, q.low - PI / 2, dark)
  }
  function figure(q, ghost) {
    const o = ghost ? dash : q === p && now ? now : walk(null),
      s1 = at(o, 8, -23),
      s2 = at(o, -7, -24),
      free = limb(...s2, s2[0] + o.ox, s2[1] + o.oy, ARM, FORE, 1),
      arm = limb(...s1, s1[0] + o.ax, s1[1] + o.ay, ARM, FORE, 1)
    part('brazo', ...s2, free.up - PI / 2, true)
    part('mano', free.x, free.y, free.low, true)
    leg(o.hx - 4, o.hy + 1, o.bx, o.by, true)
    leg(o.hx + 4, o.hy + 1, o.fx, o.fy, false)
    part(o.skirt, o.hx, o.hy, o.lean * 0.6)
    const armoured = vida.usable('aurora')
    if (armoured) {
      push(o.hx, o.hy, 1, 1, o.lean)
      ornamentos.cuirass(c, vida.images.aurora)
      pop()
    } else part('pecho', o.hx, o.hy, o.lean)
    const sword = () => {
      part('brazo', ...s1, arm.up - PI / 2)
      push(arm.ex, arm.ey, 1, 1, o.turn)
      arsenal.blade(!trial && (q === p || scene === 'charla') && scene !== 'title' ? arsenal.has.arm : 0)
      pop()
      part('ante', arm.x, arm.y, arm.low)
      if (!armoured) part('hombro', ...s1, o.lean * 0.6)
    }
    if (!armoured) part('bufanda', ...at(o, 0, -26), o.lean)
    if (o.behind) sword()
    // Living shadow under a pale helm; the crest follows the movement.
    push(...at(o, 2, -38), 1, 1, o.head)
    piece('crest', 0, 0, o.crest)
    if (armoured) ornamentos.helm(c, vida.images.aurora)
    else piece('lia', 0, 0)
    glow(9, -11, 14 + 2 * sin(time * 0.09), ice, 0.6)
    pop()
    if (!o.behind) sword()
  }
  return { ready, loaded, step, figure, neck, hub, blows, wanted, now: () => now }
})()
