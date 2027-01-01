// Luz del escenario: ilumina los cuerpos, añade bruma y el resplandor final.
// Solo trabaja con la imagen. Nunca cambia la simulación.
const luz = (() => {
  const { ceil, floor, abs, max, min, sin, cos, PI } = Math
  // Two spare pages: the body as drawn, and the light that catches its edge.
  const spare = new Map()
  // Pages come in a few sizes: a small body never drags the copy of a giant one.
  function pair(w, h) {
    const side = (n) => 2 ** Math.ceil(Math.log2(Math.max(64, n))),
      key = side(w) + 'x' + side(h)
    if (!spare.has(key))
      spare.set(
        key,
        [0, 1].map(() => {
          const q = document.createElement('canvas')
          q.width = side(w)
          q.height = side(h)
          return q.getContext('2d')
        }),
      )
    return spare.get(key)
  }
  let busy = false
  // Draws fn() on its own page, shades it and lights the edge that faces the sky.
  // reach and rise: half width and height above (x, y), in units of the current drawing.
  function body(x, y, reach, rise, fn, flash = 0) {
    if (busy) return fn()
    const { fade } = arena.kit,
      r = arena.realm(),
      m = c.getTransform(),
      s = Math.hypot(m.a, m.b),
      // A body that falls over needs room on every side.
      tilted = abs(m.b) > 0.03 * s,
      far = 1.25 * max(reach, rise),
      wide = tilted ? far : reach,
      high = tilted ? far : rise,
      low = tilted ? far : rise * 0.36,
      X = m.a * x + m.c * y + m.e,
      Y = m.b * x + m.d * y + m.f,
      // Only what the picture shows is worth painting.
      ox = max(-8, floor(X - wide * s)),
      oy = max(-8, floor(Y - high * s)),
      w = min(c.canvas.width + 8, ceil(X + wide * s)) - ox,
      h = min(c.canvas.height + 8, ceil(Y + low * s)) - oy,
      foot = Y - oy,
      screen = c
    if (w <= 0 || h <= 0) return
    const pages = pair(w, h),
      [page, edge] = pages
    // Blending modes such as source-in reach the whole page, so each page is cut to the figure.
    pages.forEach((p, i) => {
      p.save()
      p.beginPath()
      p.rect(0, 0, i ? w / 2 + 1 : w + 1, i ? h / 2 + 1 : h + 1)
      p.clip()
      p.clearRect(0, 0, w + 1, h + 1)
    })
    page.setTransform(m.a, m.b, m.c, m.d, m.e - ox, m.f - oy)
    c = page
    busy = true
    try {
      fn()
    } finally {
      busy = false
      c = screen
    }
    page.setTransform(1, 0, 0, 1, 0, 0)
    page.globalAlpha = 1
    page.globalCompositeOperation = 'source-over'
    const move = 1.25 * s
    if (rich) {
      // The rim is soft: half the resolution is enough.
      edge.scale(0.5, 0.5)
      edge.drawImage(page.canvas, 0, 0, w, h, 0, 0, w, h)
      edge.globalCompositeOperation = 'destination-out'
      edge.drawImage(page.canvas, 0, 0, w, h, -move * 0.75, move, w, h)
      edge.globalCompositeOperation = 'source-in'
      edge.fillStyle = r.light
      edge.fillRect(0, 0, w, h)
    }
    page.globalCompositeOperation = 'source-atop'
    c = page
    page.fillStyle = fade(0, foot - 44 * s, 0, foot, r.light + '20', r.deep + '00', r.deep + '8c')
    c = screen
    page.fillRect(0, 0, w, h)
    if (rich) {
      page.globalCompositeOperation = 'lighter'
      page.drawImage(edge.canvas, 0, 0, w / 2, h / 2, 0, 0, w, h)
    }
    if (flash > 0) {
      page.globalCompositeOperation = 'source-atop'
      page.globalAlpha = flash * 0.65
      page.fillStyle = '#fff6e2'
      page.fillRect(0, 0, w, h)
    }
    c.save()
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.drawImage(page.canvas, 0, 0, w, h, ox, oy, w, h)
    c.restore()
    for (const p of pages) p.restore()
  }

  // Mist drifts between the picture and the ground. Each realm keeps one seamless strip.
  function mist(r) {
    return (r.fog ||= arena.kit.sheet(480, 100, 1, () => {
      const { glow, seed } = arena.kit
      for (let i = 0; i < 46; i++) {
        const x = seed(i * 3 + 1) * 480,
          y = 46 + seed(i * 7 + 4) * 40,
          size = 22 + seed(i + 60) * 42
        for (const d of [-480, 0, 480])
          arena.kit.at(x + d, y, 1.7, 0.6, 0, () => glow(0, 0, size, r.mist, 0.34))
      }
    }))
  }
  // A low-resolution fan of light, reused by every scene in the same realm.
  function shafts(r) {
    return (r.shafts ||= arena.kit.sheet(320, 220, 0.5, () => {
      const { fade, seed } = arena.kit
      for (let i = 0; i < 16; i++) {
        const x = 120 + seed(i + 11) * 160, w = 3 + seed(i * 5) * 19
        const base = (x - 120) * 1.65
        c.fillStyle = fade(0, 0, 0, 220, r.light + '00', r.light + '24', r.light + '00')
        c.fill(new Path2D(`M${x} 0h${w}L${base + w * 2} 220H${base}Z`))
      }
    }))
  }
  function fog(r, scroll = 0) {
    const page = mist(r),
      old = c.globalAlpha
    if (rich) {
      const drift = 11 * sin(tick * 0.009) - 30 * sin(scroll * 0.006)
      c.globalAlpha = old * (0.54 + 0.19 * cos(tick * 0.015))
      c.drawImage(shafts(r), 64 + drift, -14, 320, 220)
    }
    for (const [y, h, speed, a, k] of [[146, 88, -0.18, 0.75, 0.4]]) {
      const x = -((((tick * speed + scroll * k) % 480) + 480) % 480)
      c.globalAlpha = old * a
      for (const u of [x - 10, x + 470]) if (u < 490) c.drawImage(page, u, y, 480.5, h)
    }
    c.globalAlpha = old
  }

  // Bright areas spill over their surroundings. Slow devices skip this pass.
  const small = document.createElement('canvas').getContext('2d')
  let turn = false
  function bloom() {
    if (!rich) return
    const W = 160,
      H = 90
    if (small.canvas.width !== W) {
      small.canvas.width = W
      small.canvas.height = H
      small.imageSmoothingQuality = 'medium'
    }
    // Every other frame is enough for something this soft.
    if ((turn = !turn)) {
      small.globalCompositeOperation = 'copy'
      small.drawImage(canvas, 0, 0, W, H)
      // Multiplying the picture by itself keeps only its lights.
      small.globalCompositeOperation = 'multiply'
      small.drawImage(small.canvas, 0, 0)
      small.drawImage(small.canvas, 0, 0)
    }
    c.save()
    c.globalCompositeOperation = 'lighter'
    c.globalAlpha = 0.36
    c.drawImage(small.canvas, 0, 0, 480, 270)
    c.restore()
  }
  // A blow opens a short flash with uneven rays, never over the whole body.
  function impact(x, y, r, t, color) {
    const { glow, at, ivory } = arena.kit,
      k = 1 - t,
      old = c.globalCompositeOperation
    c.globalCompositeOperation = 'lighter'
    glow(x, y, r, color, 0.19 * k)
    if (rich && t < 0.48) {
      const energy = 1 - t / 0.48
      at(x, y, r / 44, energy, 0.42 * sin(x), () => {
        c.globalAlpha *= energy
        arena.kit.art('M-58 0Q-8 -1 -4 -4L0 -24L3 -3L58 0L3 3L0 24L-4 4Z', ivory)
        glow(0, 0, 22, color, 0.4)
      })
    }
    at(x, y, 1, 1, x * 0.7, () => {
      for (let i = 0; i < 9; i++) {
        const a = (i * PI * 2) / 9 + sin(i * 91 + x) * 0.3,
          far = r * (0.55 + 0.6 * abs(sin(i * 37 + x))) * (0.5 + 0.7 * t),
          near = far * (0.35 + t * 0.5),
          w = 1.9 * k
        c.fillStyle = i % 3 ? color : ivory
        c.beginPath()
        c.moveTo(cos(a) * near - sin(a) * w, sin(a) * near + cos(a) * w)
        c.lineTo(cos(a) * far, sin(a) * far)
        c.lineTo(cos(a) * near + sin(a) * w, sin(a) * near - cos(a) * w)
        c.fill()
      }
    })
    c.globalCompositeOperation = old
  }
  return { body, fog, bloom, impact }
})()
