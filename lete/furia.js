// Los guardianes desatados y los avisos de peligro de Ecos de la Tierra.
// Las reglas están en trial.js y game.js; aquí solo se dibuja.
const furia = (() => {
  const names = ['Furia de Ceto', 'Furia de Morfeo', 'Furia de Helios']
  const hues = ['#5ff2ff', '#e07bff', '#ffc65a']
  const deep = ['#02224a', '#3a0a4c', '#5a2208']
  let heat = 0,
    owner = null,
    card = 0
  const wild = () => !!boss?.roused && boss.hp > 0
  // Center of the figure.
  const heart = (b) => (area === 2 ? [b.x, b.y - 140] : [b.x, b.y - 20])
  function step() {
    if (owner !== boss) {
      owner = boss
      heat = card = 0
    }
    if (card) card--
    heat += ((wild() ? 1 : 0) - heat) * 0.035
    if (!wild()) return
    const [x, y] = heart(boss)
    if (boss.awe === 64) {
      card = 130
      vida.sparks(x, y, 60, hues[area], 0, 1.8)
      vida.puff(x, 590, 8, 0, 110)
      for (let i = 0; i < 6; i++) vida.rubble(120 + i * 208, 590, 4, 1)
    }
    if (boss.awe && time % 3 === 0) vida.rubble(60 + 1160 * seed(time), 590, 1, 0.9)
    if (time % 6 === 0) vida.embers(1280 * seed(time * 1.7), 640, 1, hues[area], 40)
  }
  function fork(x, y, u, v, n, wide, id, w, col) {
    const q = new Path2D()
    q.moveTo(x, y)
    for (let i = 1; i <= n; i++) {
      const k = i / n
      q.lineTo(x + (u - x) * k + (i < n ? (seed(id + i * 3.7) - 0.5) * wide : 0), y + (v - y) * k)
    }
    paint(q, null, col + '55', w * 4)
    paint(q, null, col, w)
  }
  // Once the change is complete, the veil is already part of the background.
  const full = () => heat > 0.97
  function veil(k, w) {
    push()
    c.globalAlpha = k * 0.55
    rect(0, 0, w, 720, grad(0, 0, 0, 720, deep[area], deep[area] + '30', deep[area] + 'c8'))
    pop()
  }
  function sky() {
    if (heat < 0.02 || !boss) return
    const [x, y] = heart(boss),
      hue = hues[area]
    push()
    if (!full()) veil(heat, 1280)
    if (!rico) return pop()
    c.globalCompositeOperation = 'lighter'
    c.globalAlpha = heat * (0.13 + 0.03 * sin(time * 0.05))
    c.fillStyle = hue
    c.beginPath()
    for (let i = 0; i < 9; i++) {
      const a = (i * PI * 2) / 9 + time * 0.0022,
        w = 0.07 + 0.05 * seed(i)
      c.moveTo(x - cam, y)
      c.lineTo(x - cam + 1500 * cos(a - w), y + 1500 * sin(a - w))
      c.lineTo(x - cam + 1500 * cos(a + w), y + 1500 * sin(a + w))
    }
    c.fill()
    c.globalAlpha = heat
    vida.light(x - cam, y, 420, hue, 0.4)
    if (area === 0) {
      c.globalAlpha = heat * 0.4
      c.strokeStyle = '#a9f4ff'
      c.lineWidth = 2
      c.beginPath()
      for (let i = 0; i < 50; i++) {
        const u = (seed(i) * 1500 - time * 4.5 + 15000) % 1480,
          v = (seed(i + 90) * 800 + time * (16 + 8 * seed(i + 7))) % 800
        c.moveTo(u, v - 54)
        c.lineTo(u - 11, v - 16)
      }
      c.stroke()
    }
    if (area === 1) {
      // Dream circles turn over the garden.
      c.globalAlpha = heat * 0.35
      for (let i = 0; i < 3; i++) halo(640, 300, 190 + i * 110 + 12 * sin(time * 0.03 + i), hue, 24 + i * 12)
    }
    if (area !== 1) {
      const beat = Math.floor(time / 64),
        k = time % 64
      if (k < 12 && seed(beat) > 0.35) {
        const u = 90 + 1100 * seed(beat * 3.1)
        c.globalAlpha = heat * (1 - k / 12) * (k % 4 < 2 ? 0.9 : 0.5)
        fork(u, -20, u + 160 * (seed(beat * 7) - 0.5), 450, 11, 90, beat * 11, 3, area ? '#fff0b8' : '#c9f6ff')
      }
    }
    pop()
  }
  // Behind the guardian, in world coordinates.
  function aura(b) {
    if (heat < 0.02 || !wild()) return
    const [x, y] = heart(b),
      boil = b.awe ? 1.35 : 1
    push()
    c.globalAlpha = heat
    c.globalCompositeOperation = 'lighter'
    vida.light(x, y, 300 * boil + 16 * sin(time * 0.16), hues[area], 0.65)
    c.globalCompositeOperation = 'source-over'
    const low = area === 2 ? 594 : y + 150
    for (const i of [-3, 3, -1.5, 1.5, 0])
      vida.fire(x + i * 46, low, (290 - abs(i) * 38) * boil, ['cian', 'violeta', 'fuego'][area], i * 0.09, i * 5 + 16, 1.05)
    pop()
  }
  function roar(b) {
    if (!b?.awe) return
    const [x, y] = heart(b)
    push()
    c.globalCompositeOperation = 'lighter'
    for (const d of [0, 11, 22]) {
      const k = (66 - b.awe - d) / 36
      if (k < 0 || k > 1) continue
      c.globalAlpha = (1 - k) * 0.85
      const r = 760 * (1 - (1 - k) ** 2)
      oval(x, y, r, r * 0.8, null, hues[area], 14 * (1 - k) + 1)
      oval(x, y, r * 0.93, r * 0.74, null, ivory, 4 * (1 - k))
    }
    pop()
  }
  function title() {
    if (!card || scene !== 'play') return
    const k = min(1, (130 - card) / 14, card / 22)
    push()
    c.globalAlpha = k
    rect(200, 205, 880, 126, grad(200, 0, 1080, 0, '#060a1a00', '#060a1ad8', '#060a1ad8', '#060a1a00'))
    for (const y of [205, 329]) rect(640 - 400 * k, y, 800 * k, 2, grad(240, 0, 1040, 0, hues[area] + '00', hues[area], hues[area] + '00'))
    text('Segunda fase', 640, 240, 22, hues[area], 'Templo', 4)
    text(names[area].toUpperCase(), 640, 290, 46, ivory, 'Templo', 7)
    pop()
  }
  // Warnings. The same shape always means the same thing: leave the marked ground.
  function rune(x, y, r, k, col) {
    push(x, y, 1, 0.3)
    oval(0, 0, r, r, col + '2e', col, 4)
    oval(0, 0, r * 0.7, r * 0.7, null, col + 'aa', 2)
    oval(0, 0, max(1, r * (1 - k)), max(1, r * (1 - k)), null, ivory, 5)
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4 + time * 0.03
      line(r * 0.7 * cos(a), r * 0.7 * sin(a), r * cos(a), r * sin(a), col, 4)
    }
    pop()
  }
  function column(x, half, left, whole) {
    const k = clamp(1 - left / whole, 0, 1)
    push()
    c.globalAlpha *= 0.45 + 0.55 * k
    rect(x - half, 0, half * 2, 590, grad(x - half, 0, x + half, 0, '#ff2d4a00', left < 9 ? '#ffd9a0a0' : '#ff3b4a88', '#ff2d4a00'))
    c.globalCompositeOperation = 'lighter'
    for (const d of [-1, 1]) {
      line(x + d * half, 0, x + d * half, 590, '#ff7a5a66', 2)
      line(x + d * half * (1 - k), 0, x + d * half * (1 - k), 590, '#ffd36b', 1.5 + 2.5 * k)
    }
    for (let i = 0; i < 5; i++) star(x + half * 0.5 * sin(i * 2.4 + time * 0.05), 590 - ((time * 6.5 + i * 131 + x) % 600), 8 + 7 * k, gold)
    pop()
    rune(x, 588, half * 1.15, k, '#ff6a4a')
  }
  // A lane of arrows shows where a charge or a beam will pass.
  function lane(from, to, y0, y1, left, whole) {
    const k = clamp(1 - left / whole, 0, 1),
      way = to > from ? 1 : -1,
      long = abs(to - from),
      mid = (y0 + y1) / 2,
      tall = (y1 - y0) / 2
    push()
    c.globalAlpha *= 0.5 + 0.5 * k
    rect(min(from, to), y0, long, y1 - y0, grad(0, y0, 0, y1, '#ff2d4a00', left < 9 ? '#ffd9a0a0' : '#ff3b4a80', '#ff2d4a20'))
    c.globalCompositeOperation = 'lighter'
    for (const y of [y0, y1]) line(from, y, to, y, '#ff7a5a77', 2)
    for (let u = (time * 9) % 92; u < long; u += 92) {
      const x = from + way * u,
        s = tall * 0.42
      const q = new Path2D(`M${x - way * s} ${mid - s}L${x} ${mid}L${x - way * s} ${mid + s}`)
      paint(q, null, '#ffd36b' + (u < 90 || long - u < 90 ? '55' : 'cc'), 3 + 3 * k)
    }
    pop()
  }
  // Water that bursts from the floor.
  function geyser(x) {
    vida.light(x, 520, 150, jade, 0.6)
    for (const d of [-1, 1, 0]) vida.fire(x + d * 20, 598, 560 - abs(d) * 190, 'cian', d * 0.02, d * 5 + 6, 0.42)
    for (const d of [-1, 1]) line(x + d * 13, 590, x + d * 20, 350, '#e9ffff99', 4)
    oval(x, 588, 52, 11, '#d5ffff88', ivory, 3)
  }
  function sunbeam(x) {
    push()
    rect(x - 36, 0, 72, 590, grad(x - 36, 0, x + 36, 0, '#ffb84a00', '#fff3c4', '#ffb84a00'))
    c.globalCompositeOperation = 'lighter'
    line(x, 0, x, 590, ivory, 14)
    vida.light(x, 580, 130, sun, 0.8)
    pop()
    for (const d of [-1, 1, 0]) vida.fire(x + d * 22, 596, 170 - abs(d) * 60, 'fuego', d * 0.07, d * 5 + 6, 0.8)
    star(x, 545, 26, ivory)
  }
  return { full, veil, step, sky, aura, roar, title, column, lane, geyser, sunbeam, wild }
})()
