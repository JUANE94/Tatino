// El Jardín de Piedra: la mirada que hay que recibir de espaldas, Medusa y la Égida.
const medusa = (() => {
  const n = 3 // her place among the prisons
  const page = new Image()
  page.src = '../arte/medusa.webp'
  // Pieces drawn by herramientas/personajes.js: place in the sheet, joint and scale
  const rig = {
    mask: [0, 0, 200, 302, 90, 257, 0.36],
    snake: [204, 0, 383, 78, 9, 41, 0.3],
    bust: [591, 0, 214, 314, 108, 291, 0.36],
    claw: [809, 0, 117, 243, 45, 19, 0.36],
    coil: [930, 0, 407, 174, 228, 161, 0.46],
    statue: [0, 318, 264, 388, 150, 382, 0.36],
  }
  const green = '#7dff9a'
  // Someone who looked, on each path
  const statues = [[210, 1], [820, -1], [1660, 1], [2290, -1], [2540, 1], [2960, -1], [3490, -1]]
  let eye = null, // the gaze that crosses the garden: { side, t }
    stone = 0,
    held = [0, 0],
    bolts = []
  const here = () => historia.level()?.trick === 'gaze'
  const aegis = () => !trial && historia.freed.has(n)
  const WARN = 84,
    OPEN = 26

  // Only who looks towards the light turns to stone.
  const looks = (side) => p.dir === side && !p.dash
  function petrify(x) {
    if (stone || p.inv) return
    damage(x)
    if (scene !== 'play') return
    stone = 34
    held = [p.x, p.y]
    vida.rubble(p.x, p.y - 20, 6)
    note(180, 0.7, 0.2, 'triangle', 0, 70)
  }
  function step() {
    if (trial) return
    fly()
    if (stone) {
      stone--
      ;[p.x, p.y] = held
      p.vx = p.vy = 0
      p.wait = max(p.wait, 2)
      p.dash = 0
      if (!stone) vida.rubble(p.x, p.y - 30, 9)
    }
    if (!here() || boss || historia.prize || historia.freed.has(n)) return (eye = null)
    if (!eye && clock % 380 === 200) {
      eye = { side: (clock / 380) % 2 < 1 ? 1 : -1, t: 0 }
      note(392, 1.2, 0.14, 'sine', 0, 588)
    }
    if (!eye) return
    eye.t++
    if (eye.t === WARN) flare()
    if (eye.t > WARN && eye.t < WARN + OPEN && looks(eye.side)) petrify(p.x + eye.side * 40)
    if (eye.t > WARN + OPEN + 20) eye = null
  }
  function flare() {
    shake = max(shake, 6)
    note(880, 0.5, 0.16, 'sawtooth', 0, 220)
  }

  // ---- The Aegis: what the weapon stops goes back to whoever threw it.
  function reflect(s) {
    if (!aegis()) return
    bolts.push({ x: s.x, y: s.y, vx: p.dir * 13, vy: 0, t: 90 })
  }
  function fly() {
    for (const b of bolts) {
      const e = (boss ? [boss] : foes).filter((e) => e.hp > 0).sort((a, z) => hypot(a.x - b.x, a.y - b.y) - hypot(z.x - b.x, z.y - b.y))[0]
      if (e) {
        const y = e.y - (e === boss ? 90 : 34),
          r = hypot(e.x - b.x, y - b.y) || 1
        b.vx += ((e.x - b.x) / r) * 1.6
        b.vy += ((y - b.y) / r) * 1.6
        if (r < (e === boss ? 90 : 44)) {
          b.t = 0
          harm(e, 2)
          vida.sparks(b.x, b.y, 14, gold, b.vx > 0 ? 1 : -1, 1)
          continue
        }
      }
      b.vx *= 0.95
      b.vy *= 0.95
      b.x += b.vx
      b.y += b.vy
      b.t--
    }
    bolts = bolts.filter((b) => b.t > 0)
  }

  // ---- The fight
  const rest = (b, t) => {
    b.stage = 'rest'
    b.t = b.wild ? floor(t * 0.72) : t
  }
  function fight(b, dx) {
    if (b.stage === 'rest') {
      const far = abs(dx) > 260 ? 1 : abs(dx) < 130 ? -0.7 : 0
      b.x = clamp(b.x + b.dir * far * (b.wild ? 2.9 : 2.1), 2500, 3500)
      if (b.t > 0) return
      b.stage = ['gaze', 'spit', 'tail', 'gaze', 'tail', 'fall'][b.turn++ % (b.wild ? 6 : 3)]
      b.t = { gaze: 78, spit: 46, tail: 50, fall: 60 }[b.stage]
      if (b.stage === 'gaze') note(392, 1, 0.16, 'sine', 0, 588)
      else note(208, 0.6, 0.16, 'sawtooth', 0, 330)
      if (b.stage === 'fall') for (let i = -2; i <= 2; i++) historia.drop(clamp(p.x + i * 165, 2450, 3550), 590)
      return
    }
    if (b.stage === 'gaze') {
      if (b.t === 22) flare()
      // Standing behind her is safe too.
      if (b.t <= 22 && b.t > 0 && dx * b.dir > 0 && looks(-b.dir)) petrify(b.x)
      if (b.t <= 0) rest(b, 74)
    } else if (b.stage === 'spit') {
      if (b.t > 0) return
      const y = b.y - 150,
        a = Math.atan2(p.y - 42 - y, dx),
        many = b.wild ? 5 : 3
      for (let i = 0; i < many; i++) {
        const q = a + (i - (many - 1) / 2) * 0.23
        shots.push({ x: b.x + b.dir * 40, y, vx: cos(q) * 6, vy: sin(q) * 6, t: 170 })
      }
      note(620, 0.3, 0.12, 'sine', 0, 180)
      rest(b, 76)
    } else if (b.stage === 'tail') {
      if (b.t > 0) return
      shake = 9
      historia.wave(b.x + b.dir * 60, b.dir, 95)
      if (b.wild) historia.wave(b.x - b.dir * 60, -b.dir, 95)
      if (abs(dx) < 130 && p.y > 510) damage(b.x)
      note(120, 0.5, 0.3, 'triangle', 0, 40)
      rest(b, 82)
    } else if (b.t <= 0) rest(b, 80)
  }

  // ---- Drawing
  const ready = () => page.complete && page.naturalWidth > 0
  function part(name, px, py, turn = 0, sx = 1, sy = 1) {
    const [x, y, w, h, u, v, k] = rig[name]
    push(px, py, k * sx, k * sy, turn)
    c.drawImage(page, x, y, w, h, -u, -v, w, h)
    pop()
  }
  // A snake bends along strips; the head moves the most.
  function snake(px, py, turn, k, phase) {
    const [x, y, w, h, u, v, s] = rig.snake,
      parts = 9,
      size = w / parts,
      bend = (i) => (26 * i * sin(phase - i * 0.75)) / parts
    push(px, py, s * k, s * k, turn)
    for (let i = 0; i < parts; i++) {
      push()
      c.transform(1, (bend(i + 1) - bend(i)) / size, 0, 1, i * size - u, bend(i) - v)
      c.drawImage(page, x + i * size, y, size, h, 0, 0, size + (i < parts - 1 ? 1.5 : 0), h)
      pop()
    }
    pop()
  }
  // The whole figure, looking right. pose: arms up, lean, light of the eyes, speed of the snakes
  function figure(x, y, k, dir = 1, { up = 0, lean = 0, light = 0, wild = 0, calm = 0 } = {}) {
    if (!ready()) return
    const t = time * (0.07 + 0.07 * wild),
      sway = sin(time * 0.045) * 4
    push(x, y, dir * k, k)
    glow(0, -100, 150, green, 0.34 + 0.2 * light)
    part('coil', 0, 2, 0, 1 + 0.012 * sin(time * 0.06), 1 - 0.012 * sin(time * 0.06))
    push(sway * 0.5, -44, 1, 1, lean + sin(time * 0.045) * 0.03)
    part('claw', -32, -74, 0.5 + 1.9 * up + 0.05 * sin(time * 0.06))
    part('bust', 0, 0)
    push(0, -82, 1, 1, -lean * 0.6)
    const heads = 9
    for (let i = 0; i < heads; i++) {
      const a = -2.95 + (i / (heads - 1)) * 2.75
      snake(4 + 26 * cos(a), -42 + 34 * sin(a), a + 0.16 * sin(t + i * 1.7) * (calm ? 0.5 : 1), 0.62 + 0.16 * ((i * 5) % 3) * 0.5, t * 1.7 + i * 1.3)
    }
    part('mask', 0, 6, 0.03 * sin(time * 0.05))
    glow(18, -34, 26 + 60 * light, light ? '#d8ffc9' : green, 0.5 + 0.5 * light)
    pop()
    part('claw', 34, -72, -0.35 - 1.75 * up + 0.05 * sin(time * 0.06 + 1))
    pop()
    pop()
  }
  function draw(b) {
    const k = b.awe ? 1 : 0,
      gaze = b.stage === 'gaze' ? clamp(1 - (b.t - 22) / 56, 0, 1) : 0,
      wind = b.stage === 'tail' || b.stage === 'fall' ? clamp(1 - b.t / 34, 0, 1) : b.stage === 'spit' ? 0.4 : 0
    figure(b.x, b.y, 1.18, b.dir, { up: max(k, wind, gaze * 0.35), lean: b.stage === 'tail' ? 0.22 * wind : -0.14 * gaze, light: gaze, wild: b.wild ? 1 : 0 })
  }
  // A fan of light: thin while it warns, full when it opens.
  function beam(x, y, dir, wide, k, open) {
    if (!open) {
      alpha(0.16 + 0.3 * k)
      for (const d of [-1, 1]) line(x, y, x + dir * wide, y + d * wide * 0.42, green, 4)
      const lap = (time * 9) % wide
      line(x + dir * lap, y - lap * 0.42, x + dir * lap, y + lap * 0.42, green, 3)
      pop()
      return
    }
    alpha(0.62)
    art(`M${x} ${y}L${x + dir * wide} ${y - wide * 0.42}V${y + wide * 0.42}Z`, grad(x, 0, x + dir * wide, 0, '#f1ffe4', green + 'aa', green + '00'))
    pop()
  }
  function warnings(b) {
    if (b.stage !== 'gaze') return
    beam(b.x + b.dir * 24, b.y - 172, b.dir, 1150, 1 - b.t / 78, b.t <= 22)
  }
  // Over Lía: which way to look, and how long is left
  function turnSign(side, k) {
    const safe = p.dir !== side,
      y = p.y - 150
    push(p.x, y)
    oval(0, 0, 25, 25, '#0c1026e0', ink, 7)
    oval(0, 0, 25, 25, null, safe ? ice : rose, 4)
    push(0, 0, -side, 1)
    art('M-12 -5H1V-13L15 0L1 13V5H-12Z', safe ? ice : rose, ink, 2.4)
    pop()
    c.beginPath()
    c.arc(0, 0, 32, -PI / 2, -PI / 2 + tau * clamp(1 - k, 0, 1))
    c.strokeStyle = ivory
    c.lineWidth = 4
    c.stroke()
    pop()
  }
  function world() {
    if (trial) return
    if (here() && ready())
      for (const [x, d] of statues) {
        if (abs(x - cam - 640) > 760) continue
        push(x, 592, d, 1)
        part('statue', 0, 0)
        pop()
      }
    for (const b of bolts) {
      glow(b.x, b.y, 44, gold, 0.9)
      star(b.x, b.y, 21, ivory)
    }
    if (stone) {
      // A crust of marble over Lía
      push(p.x, p.y - 46)
      alpha(min(0.85, stone / 14))
      oval(0, 0, 40, 56, '#a9b4b2aa', '#2c3440', 4)
      art('M-20 -34L-6 -14L-18 4L2 22L-8 44M16 -40L8 -18L24 0L12 26', null, '#2c3440', 3)
      pop()
      pop()
    }
  }
  // The great eye at the edge of the screen, over the scene
  function screen() {
    if (scene !== 'play') return
    if (boss?.jailer === n && boss.stage === 'gaze' && boss.t > 22 && (p.x - boss.x) * boss.dir > 0) {
      push(-cam, -viewY)
      turnSign(-boss.dir, 1 - (boss.t - 22) / 56)
      pop()
    }
    if (!eye) return
    const x = eye.side > 0 ? 1236 : 44,
      open = eye.t >= WARN && eye.t < WARN + OPEN,
      k = clamp(eye.t / WARN, 0, 1),
      lid = open ? 1 : eye.t < WARN ? 0.15 + 0.6 * k : 0.2
    beam(x, 330, -eye.side, 1300, k, open)
    glow(x, 330, 150, green, 0.5 + 0.5 * lid)
    push(x, 330)
    art(`M-62 0Q0 ${-70 * lid} 62 0Q0 ${70 * lid} -62 0Z`, '#07140f', ink, 8)
    art(`M-62 0Q0 ${-70 * lid} 62 0Q0 ${70 * lid} -62 0Z`, null, gold, 4)
    oval(0, 0, 22 * lid + 3, 26 * lid + 2, green)
    oval(0, 0, 5, 24 * lid, ink)
    pop()
    if (eye.t < WARN) {
      push(-cam, -viewY)
      turnSign(eye.side, k)
      pop()
    }
  }
  function clear() {
    eye = null
    stone = 0
    bolts = []
  }
  return {
    n, step, reflect, fight, draw, figure, warnings, world, screen, clear, aegis, state: () => ({ eye, stone, bolts }),
  }
})()
