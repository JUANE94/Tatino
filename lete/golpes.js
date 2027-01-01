// Los movimientos de cada arma en la historia: tres golpes encadenados, con preparación, giro y recuperación.
const golpes = (() => {
  // n: steps it lasts; w, s: when the swing begins and ends; a: from and to, in radians (0 is ahead, negative is up)
  // front, back, high: how far it reaches; push: speed ahead; lean: body before and during the swing
  // turn: complete turns of the body; twice: it wounds again at that step; knock: how far it throws a creature
  const moves = [
    [
      { n: 17, w: 3, s: 10, a: [-2, 1.15], front: 129, lean: [-0.08, 0.14] },
      { n: 17, w: 3, s: 10, a: [1.5, -1.65], front: 129, high: 24, lean: [0.12, -0.1] },
      { n: 21, w: 5, s: 11, a: [-0.12, 0.02], front: 172, thrust: 34, push: 11, lean: [-0.16, 0.24], knock: 34 },
    ],
    [
      { n: 29, w: 10, s: 16, a: [-2.7, 0.62], front: 143, high: 20, lean: [-0.24, 0.3], slam: 1, knock: 26 },
      { n: 27, w: 8, s: 15, a: [1.25, -2.1], front: 143, high: 50, lean: [0.24, -0.2], knock: 46 },
      { n: 36, w: 11, s: 24, a: [0.1, 0.45], front: 150, back: 130, turn: 2, push: 5, lean: [-0.1, 0.12], slam: 2, knock: 60 },
    ],
    [
      { n: 23, w: 6, s: 14, a: [-2.35, 0.95], front: 187, lean: [-0.14, 0.18] },
      { n: 24, w: 5, s: 14, a: [0.9, 0.05], front: 196, pull: 1, thrust: -30, lean: [0.2, -0.2], knock: -70 },
      { n: 28, w: 5, s: 21, a: [-0.1, 0.1], front: 180, back: 180, turn: 2, twice: 13, lean: [-0.06, 0.06] },
    ],
    [
      { n: 14, w: 2, s: 8, a: [-0.5, 0.08], front: 139, thrust: 22, push: 3, lean: [-0.06, 0.16] },
      { n: 15, w: 2, s: 9, a: [1.2, -1.45], front: 132, high: 24, lean: [0.1, -0.1] },
      { n: 20, w: 5, s: 14, a: [-0.75, 0.18], front: 205, flame: true, lean: [-0.2, 0.2], knock: 20 },
    ],
  ]
  // How each weapon rests in the hand: still, running
  const rests = [
    [0.29, 0.29],
    [-1.02, -0.72],
    [-0.62, -0.28],
    [-0.82, -0.42],
  ]
  const soft = (k) => 1 - (1 - k) ** 3
  const mine = () => !trial && p?.slash > 0 && p.move
  const age = () => p.move.n - p.slash
  const swinging = () => mine() && age() > p.move.w && age() <= p.move.s + 2

  function start(chain) {
    const m = (p.move = moves[arsenal.has.arm][chain - 1])
    p.slash = m.n
    p.again = false
    p.hit = new Set()
    if (!m.flame) note([715, 240, 520, 860][arsenal.has.arm] * (1 + chain * 0.06), 0.13, 0.11, 'triangle', m.w / 60, 68)
  }
  function raise() {
    p.move = { n: 26, w: 7, s: 13, a: [-1.7, -1.35], lean: [0.1, -0.12], raise: true }
    p.slash = 26
  }
  const near = () =>
    (boss ? [boss] : foes).some((e) => {
      const d = (e.x - p.x) * p.dir
      return e.hp > 0 && d > 60 && d < 260 && abs(e.y - p.y) < 130
    })
  // Every step of the blow, before looking for whom it wounds
  function step() {
    if (!mine()) return
    const m = p.move,
      t = age(),
      { hue } = arsenal.arm(),
      x = p.x + p.dir * 82
    // The step ahead looks for an enemy: alone, it must not take her off a ledge.
    if (m.push && p.ground && t > m.w && t <= m.s && near()) p.vx = p.dir * max(abs(p.vx), m.push)
    if (m.twice === t) {
      p.hit.clear()
      p.again = true
    }
    if (m.slam && t === m.s && p.ground) {
      shake = max(shake, 3 + m.slam * 2)
      vida.rubble(x, p.y, 3 + 3 * m.slam, 0.7)
      vida.puff(x, p.y, 2 * m.slam, p.dir * 1.6, 44)
      note(112, 0.34, 0.24, 'triangle', 0, 40)
      if (m.slam > 1) arsenal.tremble(x)
    }
    if (m.flame && t > m.w && t <= m.s) {
      vida.embers(p.x + p.dir * (60 + (t - m.w) * 16), p.y - 46, 3, hue, 24)
      if (t === m.w + 1) note(170, 0.4, 0.15, 'sawtooth', 0, 70)
    }
    if (arsenal.has.arm === 3 && t % 3 === 0) vida.embers(p.x + p.dir * 66, p.y - 50, 1, hue, 14)
  }
  function reaches(e, dx, dy) {
    const m = p.move,
      big = e === boss
    return dx >= -(m.back || 27) && dx <= m.front + (big ? 29 : 0) && abs(dy) <= (big ? 110 : 74) + (m.high || 0)
  }
  // Creatures go where the weapon takes them, always on their own ground.
  function knock(e, dx) {
    const n = p.move.knock ?? 14
    if (n < 0) e.x -= p.dir * clamp(dx - 62, 0, -n)
    else e.x += p.dir * n * (dx < 0 ? -1 : 1)
  }

  // ---- Drawing
  function pose() {
    const m = p.move,
      t = age(),
      rest = rests[arsenal.has.arm][0],
      [from, to] = m.a
    let angle, lean, reach = 0
    if (t <= m.w) {
      const k = soft(t / m.w)
      angle = rest + (from - rest) * k
      lean = m.lean[0] * k
      reach = -8 * k
    } else if (t <= m.s) {
      const k = soft((t - m.w) / (m.s - m.w))
      angle = from + (to - from) * k
      lean = m.lean[0] + (m.lean[1] - m.lean[0]) * k
      reach = -8 + ((m.thrust || 10) + 8) * k
    } else {
      const k = (t - m.s) / (m.n - m.s),
        back = k * k * (3 - 2 * k)
      angle = to + (rest - to) * back
      lean = m.lean[1] * (1 - back)
      reach = (m.thrust || 10) * (1 - back)
    }
    let turn = 1
    if (m.turn && t > m.w && t <= m.s) {
      turn = cos(tau * m.turn * ((t - m.w) / (m.s - m.w)))
      turn = (turn < 0 ? -1 : 1) * max(0.24, abs(turn))
    }
    return { angle, lean, reach, turn, drop: t <= m.w ? 1 - 0.05 * (t / m.w) : 1 }
  }
  const rest = (run) => rests[!trial && scene !== 'title' ? arsenal.has.arm : 0][run ? 1 : 0]
  // The trail of the blade: thin where the swing began, wide at the blade
  function trail(a, b, r, wide, hue, light) {
    const n = 14,
      q = new Path2D()
    for (let i = 0; i <= n; i++) {
      const u = a + ((b - a) * i) / n
      q.lineTo(cos(u) * r, sin(u) * r)
    }
    for (let i = n; i >= 0; i--) {
      const k = i / n,
        u = a + (b - a) * k,
        s = r - wide * sin(PI * min(0.86, k * 0.86)) ** 0.8
      q.lineTo(cos(u) * s, sin(u) * s)
    }
    q.closePath()
    paint(q, hue)
    const edge = new Path2D()
    for (let i = 3; i <= n; i++) {
      const u = a + ((b - a) * i) / n
      edge.lineTo(cos(u) * (r - 3), sin(u) * (r - 3))
    }
    paint(edge, null, light, 3.4)
    if (!rico) return
    // Astillas de luz en la cara exterior del filo, sin ampliar su alcance.
    for (let i = 0; i < 7; i++) {
      const t = (i + 1) / 8, angle = a + (b - a) * t
      const length = (i % 3 + 1) * 4
      push(0, 0, 1, b > a ? 1 : -1, angle)
      push(r + 3 + (i % 3) * 3, 0, 1, length / 10)
      art('M0 0L-1 -16L2 -5Z', i % 2 ? light : hue)
      pop()
      pop()
    }
    glow(cos(b) * r, sin(b) * r, 47, light, 0.41)
  }
  // In the world, over Lía
  function world() {
    if (!mine()) return
    const m = p.move,
      t = age(),
      arm = arsenal.has.arm,
      woke = arsenal.awake(arm),
      hue = arsenal.arm().hue,
      light = woke ? gold : ivory,
      long = [104, 116, 142, 112][arm]
    if (t <= m.w) {
      // A spark at the point, just before the blow
      if (m.w > 7) star(p.x + p.dir * 14 + cos(m.a[0]) * 78 * p.dir, p.y - 36 + sin(m.a[0]) * 78, 9 + t, hue)
      return
    }
    const fade = t <= m.s ? 1 : 1 - (t - m.s) / 7
    if (fade <= 0) return
    const k = soft(min(1, (t - m.w) / (m.s - m.w)))
    const [hx, hy] = cuerpo.hub()
    push(p.x + p.dir * (8 + hx), p.y - 40 + hy, p.dir, 1)
    c.globalAlpha *= fade
    if (m.raise) {
      glow(6, -70, 90, hue, 0.9)
      star(6, -84, 22 + 8 * sin(t), ivory)
    } else if (m.turn) {
      // Around the body, as a ring seen from the side
      push(0, 6, 1, 0.36)
      const u = tau * m.turn * ((min(t, m.s) - m.w) / (m.s - m.w))
      trail(u - 3.4, u, long * 1.24, 46, hue + 'c8', light)
      trail(u - 5.4, u - 3, long * 1.12, 26, hue + '60', hue)
      pop()
    } else if (m.flame) {
      const far = 60 + 150 * k
      glow(far * 0.6, -2, 120, hue, 0.9)
      art(`M22 -8Q${far * 0.5} -46 ${far} -38Q${far + 30} -4 ${far} 32Q${far * 0.5} 38 22 8Z`, grad(20, 0, far + 20, 0, ivory, hue + 'dd', hue + '10'))
      for (let i = 0; i < 4; i++) vida.fire(40 + (far - 30) * (i / 3), 22 + 5 * i, 50 + i * 20, 'cian', 0.5, i * 4)
    } else if (m.thrust > 0) {
      const far = (arm ? 116 : 150) * (0.55 + 0.45 * k)
      art(`M-6 -4L${far * 0.62} -15L${far + 24} 0L${far * 0.62} 14L-6 6Z`, grad(0, 0, far, 0, hue + '00', hue + 'd0', light))
      line(18, 0, far + 16, 0, light, 3.4)
      star(far + 20, 0, 20 * fade, light)
    } else {
      const [from, to] = m.a,
        now = from + (to - from) * k,
        tail = clamp(now - from, -2.5, 2.5) * (t > m.s ? 1 - (t - m.s) / 9 : 1)
      trail(now - tail, now, long, [44, 64, 50, 40][arm], hue + 'c0', light)
      if (arm === 1) trail(now - tail * 0.7, now, long * 0.74, 26, hue + '66', hue)
      star(cos(now) * long, sin(now) * long, 15, light)
      if (m.pull) for (let i = 0; i < 3; i++) art(`M${170 - 34 * i - 26 * k} -12l-13 12l13 12`, null, hue, 4)
    }
    pop()
  }
  return { moves, start, raise, step, swinging, reaches, knock, pose, rest, mine, world }
})()
