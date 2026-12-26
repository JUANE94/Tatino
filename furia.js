// Segunda fase de los dioses: rugido, cielo, aura y avisos de peligro.
// Las reglas (cuándo se desatan y qué hacen) están en index.html; aquí solo se dibuja.
const furia = (() => {
  const { ivory, gold, ink, at, disc, line, fade, glow, star, ink2 } = arena.kit
  const { sin, cos, min, max, abs, floor, PI } = Math
  const names = ['Ares desatado', 'Poseidón desatado', 'Zeus desatado']
  const hues = ['#ff5a2c', '#38cfe2', '#ffd36b']
  const deep = ['#5a0a14', '#04305e', '#3a1c66']
  const noise = (n) => (((sin(n * 127.1) * 43758.5453) % 1) + 1) % 1
  const wild = () => mode !== 'menu' && !route && !chamber && !lesson && level < 3 && !!boss?.rage
  let heat = 0, // 0 calm, 1 unleashed
    owner = null
  function step() {
    if (owner !== boss) {
      owner = boss
      heat = 0
    }
    heat += ((wild() && boss.hp ? 1 : 0) - heat) * 0.035
    if (!wild() || !boss.hp) return
    if (boss.awe === 60) {
      materia.sparks(boss.x, boss.y - 24, 46, hues[level], 0, 1.7)
      materia.puff(boss.x, 223, 8, 0, 34)
      for (const x of [60, 150, 240, 330, 420]) materia.rubble(x, 223, 3, 0.9)
    }
    if (boss.awe && tick % 3 === 0) materia.rubble(30 + 420 * noise(tick), 223, 1, 0.8)
    if (tick % 7 === 0) materia.embers(480 * noise(tick * 1.7), 226, 1, hues[level], 20)
  }
  function fork(x, y, u, v, n, spread, id, w, color) {
    const p = new Path2D()
    p.moveTo(x, y)
    for (let i = 1; i <= n; i++) {
      const k = i / n
      p.lineTo(x + (u - x) * k + (i < n ? (noise(id + i * 3.7) - 0.5) * spread : 0), y + (v - y) * k)
    }
    ink2(p, null, color + '55', w * 4)
    ink2(p, null, color, w)
  }
  // Once the change is complete, the veil is already part of the background.
  const full = () => heat > 0.97 && wild()
  function veil(k, n) {
    const old = c.globalAlpha
    c.globalAlpha = k * 0.5
    c.fillStyle = fade(0, 0, 0, 270, deep[n], deep[n] + '30', deep[n] + 'c0')
    c.fillRect(-8, -8, 640, 340)
    c.globalAlpha = old
  }
  // Behind the platforms, in screen coordinates.
  function sky() {
    if (heat < 0.02) return
    const hue = hues[level]
    c.save()
    if (!full()) veil(heat, level)
    // Slower devices keep the change of color and give up the rest.
    if (!rich) return c.restore()
    c.globalCompositeOperation = 'lighter'
    // Slow rays open behind the god.
    const x = boss.x,
      y = boss.y - 40
    c.globalAlpha = heat * (0.13 + 0.03 * sin(tick * 0.05))
    c.fillStyle = hue
    c.beginPath()
    for (let i = 0; i < 9; i++) {
      const a = (i * PI * 2) / 9 + tick * 0.0022,
        w = 0.07 + 0.05 * noise(i)
      c.moveTo(x, y)
      c.lineTo(x + 620 * cos(a - w), y + 620 * sin(a - w))
      c.lineTo(x + 620 * cos(a + w), y + 620 * sin(a + w))
    }
    c.fill()
    c.globalAlpha = heat
    glow(x, y, 150, hue, 0.4)
    if (level === 0)
      // The horizon burns.
      for (let i = 0; i < 5; i++) {
        c.globalAlpha = heat * 0.2
        materia.fire(30 + i * 105, 232, 54 + 26 * noise(i * 5), 'fuego', 0.04 * sin(tick * 0.03 + i), i * 7, 2.8)
      }
    else if (level === 1) {
      c.globalAlpha = heat * 0.4
      c.strokeStyle = '#a9f4ff'
      c.lineWidth = 0.7
      c.beginPath()
      for (let i = 0; i < 46; i++) {
        const u = (noise(i) * 620 - tick * 1.7 + 6200) % 560,
          v = (noise(i + 90) * 300 + tick * (6 + 3 * noise(i + 7))) % 300
        c.moveTo(u, v - 20)
        c.lineTo(u - 4, v - 6)
      }
      c.stroke()
    }
    if (level) {
      const beat = floor(tick / 64),
        t = tick % 64
      if (t < 12 && noise(beat) > 0.3) {
        const u = 30 + 420 * noise(beat * 3.1)
        c.globalAlpha = heat * (1 - t / 12) * (t % 4 < 2 ? 0.9 : 0.5)
        fork(u, -10, u + 60 * (noise(beat * 7) - 0.5), 165, 11, 34, beat * 11, 1.1, level === 1 ? '#c9f6ff' : '#fff0b8')
        c.globalAlpha *= 0.12
        c.fillStyle = ivory
        c.fillRect(-8, -8, 496, 286)
      }
    }
    c.restore()
  }
  // Around the god, in world coordinates.
  function aura(b) {
    if (heat < 0.02 || !b.hp || !wild()) return
    const hue = hues[level],
      boil = b.awe ? 1.45 : 1
    c.save()
    c.globalAlpha = heat
    glow(b.x, b.y - 26, 62 * boil + 5 * sin(tick * 0.16), hue, 0.7)
    if (level < 2)
      for (const i of [-2, 2, 0])
        materia.fire(b.x + i * 9, b.y + 3, (66 - abs(i) * 13) * boil, level ? 'cian' : 'fuego', i * 0.13 - b.dir * 0.05, i * 5 + 11, 1.05)
    else {
      c.globalCompositeOperation = 'lighter'
      const beat = floor(tick / 4)
      for (let i = 0; i < 4; i++) {
        const a = noise(beat + i * 17) * PI * 2,
          r = (34 + 16 * noise(beat * 3 + i)) * boil
        fork(b.x + 13 * cos(a), b.y - 26 + 15 * sin(a), b.x + r * cos(a + 0.4), b.y - 26 + r * sin(a + 0.4), 5, 11, beat * 5 + i, 0.7, '#fff0b8')
      }
    }
    c.restore()
  }
  function roar(b) {
    if (!b.awe || !wild()) return
    c.save()
    c.globalCompositeOperation = 'lighter'
    for (const d of [0, 11, 22]) {
      const t = (62 - b.awe - d) / 34
      if (t < 0 || t > 1) continue
      c.globalAlpha = (1 - t) * 0.85
      const r = 250 * (1 - (1 - t) ** 2)
      disc(b.x, b.y - 26, r, r * 0.8, null, hues[level], 5 * (1 - t) + 0.4)
      disc(b.x, b.y - 26, r * 0.93, r * 0.74, null, ivory, 1.6 * (1 - t))
    }
    c.restore()
  }
  // Warnings. The same shape always means the same thing: leave the marked ground.
  function rune(x, y, r, k, color, turn) {
    at(x, y, 1, 0.3, 0, () => {
      disc(0, 0, r, r, color + '2e', color, 1.6)
      disc(0, 0, r * 0.7, r * 0.7, null, color + 'aa', 0.9)
      disc(0, 0, max(0.5, r * (1 - k)), max(0.5, r * (1 - k)), null, ivory, 2)
      c.strokeStyle = color
      c.lineWidth = 1.4
      c.beginPath()
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4 + turn
        c.moveTo(r * 0.7 * cos(a), r * 0.7 * sin(a))
        c.lineTo(r * cos(a), r * sin(a))
      }
      c.stroke()
    })
  }
  function column(m) {
    const k = max(0, min(1, 1 - m.t / 50)),
      w = 16,
      hot = m.t < 9
    c.save()
    c.fillStyle = fade(m.x - w, 0, m.x + w, 0, '#ff2d4a00', hot ? '#ffd9a0a0' : '#ff3b4a88', '#ff2d4a00')
    c.globalAlpha = 0.45 + 0.55 * k
    c.fillRect(m.x - w, -40, w * 2, 263)
    c.globalCompositeOperation = 'lighter'
    for (const d of [-1, 1]) line(m.x + d * w, -40, m.x + d * w, 223, '#ff7a5a66', 0.7)
    // Two threads close in: when they meet, it strikes.
    for (const d of [-1, 1]) line(m.x + d * w * (1 - k), -40, m.x + d * w * (1 - k), 223, '#ffd36b', 0.5 + k)
    for (let i = 0; i < 5; i++) {
      const y = 223 - ((tick * 2.4 + i * 53 + m.x) % 240)
      star(m.x + 9 * sin(i * 2.4 + tick * 0.05), y, 3 + 3 * k, gold)
    }
    glow(m.x, 2, 34 + 20 * k, '#ffb84a', 0.5 * k + 0.2)
    c.restore()
    rune(m.x, 222, 19, k, '#ff6a4a', tick * 0.03)
  }
  function ground(m, water) {
    const k = max(0, min(1, 1 - m.t / 46)),
      hue = water ? '#38cfe2' : '#ff5a2c'
    c.save()
    c.fillStyle = fade(0, -55, 0, 0, hue + '00', hue + '88')
    c.globalAlpha = 0.4 + 0.5 * k
    c.beginPath()
    c.moveTo(-20, 0)
    c.quadraticCurveTo(-15, -30, -18, -55)
    c.lineTo(18, -55)
    c.quadraticCurveTo(15, -30, 20, 0)
    c.fill()
    c.globalAlpha = 1
    c.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 4; i++) {
      const u = ((tick * (0.02 + 0.02 * k) + i / 4) % 1)
      disc(12 * sin(i * 4 + tick * 0.06), -52 * u, 1.6, 1.6, (water ? '#d5ffff' : '#ffd08a'))
    }
    glow(0, -3, 22 + 14 * k, hue, 0.35 + 0.4 * k)
    if (!water)
      for (const d of [-1, 1]) {
        line(0, -1, d * 9 * k, -3, '#ffd08a', 1.2)
        line(d * 9 * k, -3, d * 19 * k, 0, '#ff8a3c', 1)
      }
    c.restore()
    rune(0, -1, 21, k, water ? '#7ff2ff' : '#ff6a4a', -tick * 0.03)
  }
  // A wave of fire that runs along the floor: jump it or cut it.
  function wave(s) {
    const way = s.vx > 0 ? 1 : -1
    glow(s.x, 214, 34, '#ff5a2c', 0.75)
    if (materia.usable('fuego')) {
      materia.fire(s.x - way * 13, 226, 22, 'fuego', -way * 0.5, 3)
      materia.fire(s.x - way * 6, 226, 31, 'fuego', -way * 0.38, 8)
      materia.fire(s.x + way * 2, 226, 42, 'fuego', -way * 0.26, 13)
    } else at(s.x, 224, way, 1, 0, () => ink2(new Path2D('M-20 0Q-6 -8 -4 -30Q16 -14 10 0Z'), '#ff8a3c', ink, 1.4))
    star(s.x, 212, 6, ivory)
  }
  return { full, veil, step, sky, aura, roar, column, ground, wave, names, hues, wild }
})()
