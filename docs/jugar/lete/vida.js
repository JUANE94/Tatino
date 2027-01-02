// Materia, luz y movimiento de Ecos de la Tierra: piedra esculpida, fuego, polvo, almas, el velo de Lía y la cámara.
// Solo dibuja. Lee la partida y nunca cambia posiciones, daño ni tiempos.
const vida = (() => {
  const { ceil, sign } = Math
  const files = {
    insignias: 'assets/insignias.webp',
    cornisas: 'assets/cornisas.webp',
    bestiario: 'assets/bestiario.webp',
    monumentos: 'assets/monumentos.webp',
    prision: 'assets/prision.webp',
    gorgona: 'assets/gorgona.webp',
    cavernas: 'assets/cavernas.webp',
    linea: 'assets/linea.webp',
    tornos: 'assets/tornos.webp',
    vigias: 'assets/vigias.webp',
    camaras: 'assets/camaras.webp',
    pluma: 'assets/pluma.webp',
    arcos: 'assets/arcos.webp',
    estacion: 'assets/estacion.webp',
    fauna: 'assets/fauna.webp',
    memoria: '../arte/memoria.webp',
    horizonte: 'assets/horizonte.webp',
    sectores: 'assets/sectores.webp',
    relicario: '../arte/relicario.webp',
    custodios: '../arte/custodios.webp',
    tierra: '../arte/tierra.webp',
    semilla: 'assets/semilla.webp',
    madre: 'assets/madre.webp',
    piedra: '../arte/piedra.webp',
    fuego: '../arte/fuego.webp',
    humo: '../arte/humo.webp',
    heroes: '../arte/heroes.webp',
  }
  const images = {}
  for (const f in files) {
    images[f] = new Image()
    images[f].src = files[f]
  }
  const usable = (f) => images[f].complete && images[f].naturalWidth > 0
  // Sheets carved by herramientas/texturas.py: [x, y, width, height]
  const rects = {
    piedra: { muro: [0, 0, 1020, 288], losa: [0, 292, 1020, 66], raiz: [0, 362, 1020, 132], fuste: [0, 498, 150, 420], capitel: [154, 498, 226, 84], rotura: [384, 498, 150, 70], roca0: [538, 498, 104, 104], roca1: [646, 498, 104, 104], roca2: [754, 498, 104, 104], roca3: [862, 498, 104, 104], roca4: [0, 922, 104, 104], roca5: [108, 922, 104, 104], hiedra0: [216, 922, 118, 150], hiedra1: [338, 922, 118, 110], hiedra2: [460, 922, 118, 190], hiedra3: [582, 922, 118, 130], hiedra4: [704, 922, 118, 84], hierba0: [826, 922, 110, 58], hierba1: [0, 1116, 110, 58], hierba2: [114, 1116, 110, 58], hierba3: [228, 1116, 110, 58] },
    fuego: { fuego: [0, 0, 112, 176], cian: [0, 180, 112, 176], violeta: [0, 360, 112, 176] },
    humo: { humo: [0, 0, 132, 132], golpe: [0, 136, 132, 132] },
  }
  const looks = [
    { light: '#a8ecff', deep: '#061024', top: 'rgb(142,176,188)', side: 'rgb(104,138,156)', dark: '#0d1728', leaf: 'rgb(66,142,134)', dry: 'rgb(98,168,178)', mist: '#7cc4d6', fire: 'cian' },
    { light: '#ffbdec', deep: '#150a24', top: 'rgb(184,146,186)', side: 'rgb(142,100,150)', dark: '#1c1029', leaf: 'rgb(168,84,132)', dry: 'rgb(214,126,176)', mist: '#dc9fd8', fire: 'violeta' },
    { light: '#ffe0a0', deep: '#0c1216', top: 'rgb(204,170,120)', side: 'rgb(150,122,86)', dark: '#17161c', leaf: 'rgb(124,134,74)', dry: 'rgb(196,162,86)', mist: '#d8b878', fire: 'fuego' },
  ]
  const look = () => (biomas.at() && !trial ? biomas.at().look : looks[area])
  const page = (w, h) => {
    const q = document.createElement('canvas')
    q.width = ceil(w)
    q.height = ceil(h)
    return q
  }
  const tints = new Map()
  function tint(file, name, dark, bright, frames = 1) {
    const key = [name, dark, bright].join()
    if (tints.has(key)) return tints.get(key)
    const [x, y, w, h] = rects[file][name],
      full = frames * (w + 4),
      q = page(full, h),
      g = q.getContext('2d'),
      draw = () => g.drawImage(images[file], x, y, full, h, 0, 0, full, h)
    draw()
    g.globalCompositeOperation = 'multiply'
    g.fillStyle = bright
    g.fillRect(0, 0, full, h)
    g.globalCompositeOperation = 'screen'
    g.fillStyle = dark
    g.fillRect(0, 0, full, h)
    g.globalCompositeOperation = 'destination-in'
    draw()
    tints.set(key, q)
    return q
  }
  // Paint with fn on another page
  function onto(g, fn) {
    const old = c
    c = g
    try {
      fn()
    } finally {
      c = old
    }
  }

  // Platforms, painted once each at 1.5 pixels per unit
  const K = 1.5
  function tile(img, x, y, w, h, from = 0) {
    for (let done = 0; done < w; ) {
      const n = (from + done * K) % 1020,
        part = min(w - done, (1020 - n) / K)
      c.drawImage(img, n, 0, part * K, h * K, x + done, y, part + 0.4, h)
      done += part
    }
  }
  const slabs = new Map()
  function carve(w, ground) {
    const r = look(),
      from = floor(seed(w + ground * 3) * 900)
    c.scale(K, K)
    c.translate(32, 42)
    // Keep the material-specific ledges and landmarks inside the hidden rooms.
    if (!biomas.at() || biomas.at().refuge || vigias.current() || linea.current()) return tierra.deck(w, ground, r.light)
    if (!ground && zonas.id()) return zonas.trim(w,false)
    if (ground) {
      tile(tint('piedra', 'muro', r.dark, r.side), 0, 30, w, 96, from)
      tile(tint('piedra', 'raiz', r.dark, r.side), 0, 116, w, 86, from)
      c.globalCompositeOperation = 'destination-out'
      const cut = new Path2D(`M-9 210V126`)
      for (let i = 0; i <= w / 38; i++) cut.lineTo(min(w, i * 38), 142 + 46 * seed(i * 3 + w) * min(1, i / 2, (w / 38 - i) / 2 + 0.2))
      cut.lineTo(w + 9, 126)
      cut.lineTo(w + 9, 210)
      cut.closePath()
      paint(cut, '#000')
      c.globalCompositeOperation = 'source-atop'
      rect(0, 30, w, 172, grad(0, 40, 0, 190, r.deep + '00', r.deep + '90', r.deep + 'd8'))
      rect(0, 40, w, 24, grad(0, 40, 0, 64, '#000000a0', '#00000000'))
      c.globalCompositeOperation = 'source-over'
    } else {
      const under = page(w * K, 92 * K)
      onto(under.getContext('2d'), () => {
        c.scale(K, K)
        tile(tint('piedra', 'raiz', r.dark, r.side), 0, 0, w, 88, from)
        c.globalCompositeOperation = 'source-atop'
        rect(0, 0, w, 20, grad(0, 0, 0, 20, '#000000b0', '#00000000'))
        rect(0, 0, w, 92, grad(0, 20, 0, 90, r.light + '00', r.light + '30'))
        c.globalCompositeOperation = 'destination-in'
        const e = min(44, w * 0.3)
        paint(new Path2D(`M4 0H${w - 4}L${w - e / 2} 24L${w - e} 40L${w * 0.7} 72L${w * 0.5} 90L${w * 0.27} 68L${e} 42L${e / 2} 22Z`), '#000')
      })
      c.drawImage(under, 0, 34, w, 92)
    }
    c.save()
    c.shadowColor = '#000'
    c.shadowBlur = 6
    tile(tint('piedra', 'losa', r.dark, r.top), 0, -2, w, 43, from)
    c.restore()
    c.globalCompositeOperation = 'source-atop'
    rect(0, -2, w, 11, grad(0, -2, 0, 9, r.light + '80', r.light + '00'))
    if (!ground) {
      rect(0, -4, 14, 50, grad(0, 0, 14, 0, '#000000aa', '#00000000'))
      rect(w - 14, -4, 14, 50, grad(w - 14, 0, w, 0, '#00000000', '#000000aa'))
    }
    c.globalCompositeOperation = 'source-over'
    const bare = zonas.bare()
    if (!bare) for (let i = 0; i < w / 26; i++) {
      const img = tint('piedra', 'hierba' + (floor(seed(i * 7 + w) * 3.99)), r.deep, i % 4 ? r.leaf : r.dry),
        s = 0.42 + seed(i + 45) * 0.36
      push(seed(i + 8 + w * 0.01) * (w - 50) + 25, 3, i % 2 ? s : -s, s)
      c.drawImage(img, 0, 0, 110, 58, -36, -38, 73, 39)
      pop()
    }
    if (!bare) for (let i = 0; i < w / (ground ? 190 : 78); i++) {
      const n = floor(seed(i * 5 + w * 0.3) * 4.99),
        [, , iw, ih] = rects.piedra['hiedra' + n],
        s = (0.5 + seed(i + 28) * 0.3) * (ground ? 0.72 : 0.95)
      push(seed(i * 3 + 160 + w * 0.02) * (w - 60) + 30, 4, i % 2 ? s : -s, s)
      c.shadowColor = '#000000b0'
      c.shadowBlur = 6
      c.shadowOffsetY = 3
      c.drawImage(tint('piedra', 'hiedra' + n, r.deep, r.leaf), 0, 0, iw, ih, -iw / 2, -10, iw, ih)
      pop()
    }
    zonas.trim(w, ground)
  }
  function slab(x, y, w) {
    if (!usable('piedra')) return false
    const ground = y === 590,
      key = [biomas.slot(), w, ground, zonas.ready()].join()
    if (!slabs.has(key)) {
      const q = page((w + 64) * K, 245 * K)
      onto(q.getContext('2d'), () => carve(w, ground))
      slabs.set(key, q)
    }
    c.drawImage(slabs.get(key), x - 32, y - 42, w + 64, 245)
    return true
  }
  function column(x, top, w, h, broken, dim = 0) {
    const r = look(),
      key = ['col', biomas.slot(), w, h, broken].join('-')
    if (!slabs.has(key)) {
      const q = page(w * 2 * K, (h + w) * K)
      onto(q.getContext('2d'), () => {
        c.scale(K, K)
        c.translate(w / 2, w * 0.5)
        const k = w / 150,
          shaft = tint('piedra', 'fuste', r.dark, r.side)
        for (let y = -60 * k; y < h; y += 420 * k) c.drawImage(shaft, 0, 0, 150, 420, 0, y, w, 420 * k + 0.4)
        if (broken) {
          c.globalCompositeOperation = 'destination-in'
          paint(new Path2D(`M0 ${h}V26L${w * 0.13} 10L${w * 0.24} 0L${w * 0.36} 20L${w * 0.42} 34L${w * 0.58} 19L${w * 0.7} 12L${w * 0.86} 38L${w} 45V${h}Z`), '#000')
          c.globalCompositeOperation = 'source-over'
        } else c.drawImage(tint('piedra', 'capitel', r.dark, r.top), 0, 0, 226, 84, -w * 0.28, -w * 0.5, w * 1.56, w * 0.6)
        const n = broken ? 1 : 3,
          [, , iw, ih] = rects.piedra['hiedra' + n]
        c.drawImage(tint('piedra', 'hiedra' + n, r.deep, r.leaf), 0, 0, iw, ih, -w * 0.1, broken ? 24 : w * 0.08, w * 0.8, (w * 0.8 * ih) / iw)
        c.globalCompositeOperation = 'source-atop'
        rect(-w, -w, w * 3, h + w * 2, r.deep + '5a')
        rect(-w, -w, w * 3, h + w * 2, r.mist + '30')
        c.globalCompositeOperation = 'destination-in'
        rect(-w, -w, w * 3, h + w * 2, grad(0, h * 0.25, 0, h * 0.8, '#000000d0', '#00000000'))
      })
      slabs.set(key, q)
    }
    c.drawImage(slabs.get(key), x - w, top - w * 0.5, w * 2, h + w)
  }
  // Old temples between the painting and the path, and the mist that covers their feet
  let strips = {},
    shafts = {}
  function depth(menu) {
    const r = look()
    if (!menu && biomas.at() && !vigias.current() && !linea.current() && usable('piedra') && zone().w > 1280)
      for (let i = 0; i < 16; i++) {
        const x = i * 310 + seed(i) * 90 - cam * 0.55
        if (x < -120 || x > 1400 || zonas.clears(x)) continue
        column(x, 250 + floor(seed(i + 5) * 5) * 34 - viewY * 0.5, 62, 760, i % 3 !== 1)
      }
    if (!menu) zonas.behind()
    if (!strips[biomas.slot()]) {
      const q = (strips[biomas.slot()] = page(640, 130))
      onto(q.getContext('2d'), () => {
        c.scale(0.5, 0.5)
        for (let i = 0; i < 46; i++)
          for (const d of [-1280, 0, 1280]) {
            push(seed(i * 3 + 1) * 1280 + d, 120 + seed(i * 7 + 4) * 70, 1.7, 0.6)
            glow(0, 0, 60 + seed(i + 60) * 100, r.mist, 0.3)
            pop()
          }
        // Fades out before the edge of the page
        c.globalCompositeOperation = 'destination-in'
        rect(0, 0, 1280, 260, grad(0, 190, 0, 256, '#000000ff', '#00000000'))
      })
    }
    push()
    for (const [y, a, speed] of [[388, 0.5, 0.35], [470, 0.62, -0.55]]) {
      const x = -((((time * speed + cam * 0.6) % 1280) + 1280) % 1280)
      c.globalAlpha = a
      for (const d of [0, 1280]) c.drawImage(strips[biomas.slot()], x + d, y - viewY * 0.3, 1281, 260)
    }
    pop()
  }

  // Bodies are drawn apart, shaded, given a rough skin and lit along the edge that faces the sky.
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
  function body(x, y, w, h, fn, flash = 0, skin = 0) {
    if (busy) return fn()
    const m = c.getTransform(),
      s = hypot(m.a, m.b),
      px = [x, x + w, x, x + w].map((a, i) => m.a * a + m.c * (i < 2 ? y : y + h) + m.e),
      py = [x, x + w, x, x + w].map((a, i) => m.b * a + m.d * (i < 2 ? y : y + h) + m.f),
      ox = max(-8, floor(min(...px))),
      oy = max(-8, floor(min(...py))),
      W = min(c.canvas.width + 8, ceil(max(...px))) - ox,
      H = min(c.canvas.height + 8, ceil(max(...py))) - oy,
      r = look()
    if (W <= 0 || H <= 0) return
    const pages = pair(W, H),
      [g, edge] = pages
    // Blending modes such as source-in reach the whole page, so each page is cut to the figure.
    // The stone skin needs the second page at full size.
    pages.forEach((q, i) => {
      const half = i && !skin
      q.save()
      q.beginPath()
      q.rect(0, 0, half ? W / 2 + 1 : W + 1, half ? H / 2 + 1 : H + 1)
      q.clip()
      q.clearRect(0, 0, W + 1, H + 1)
    })
    g.setTransform(m.a, m.b, m.c, m.d, m.e - ox, m.f - oy)
    busy = true
    try {
      onto(g, fn)
    } finally {
      busy = false
    }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-atop'
    if (skin && rico && usable('piedra')) {
      g.globalAlpha = skin
      g.globalCompositeOperation = 'overlay'
      // The blend must stay inside the body, so it goes through the second page.
      edge.drawImage(g.canvas, 0, 0, W, H, 0, 0, W, H)
      edge.globalCompositeOperation = 'source-in'
      edge.setTransform(m.a, m.b, m.c, m.d, m.e - ox, m.f - oy)
      const [a, b, tw] = rects.piedra.raiz
      edge.drawImage(images.piedra, a, b + 6, min(tw, w), 84, x, y, w, h)
      edge.setTransform(1, 0, 0, 1, 0, 0)
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.drawImage(edge.canvas, 0, 0, W, H, 0, 0, W, H)
      edge.globalCompositeOperation = 'source-over'
      edge.clearRect(0, 0, W, H)
    }
    g.setTransform(1, 0, 0, 1, 0, 0)
    if (rico) {
      const k = 2.1 * (canvas.width / 1280)
      // The rim is soft: half the resolution is enough.
      edge.scale(0.5, 0.5)
      edge.drawImage(g.canvas, 0, 0, W, H, 0, 0, W, H)
      edge.globalCompositeOperation = 'destination-out'
      edge.drawImage(g.canvas, 0, 0, W, H, -k * 0.75, k, W, H)
      edge.globalCompositeOperation = 'source-in'
      edge.fillStyle = r.light
      edge.fillRect(0, 0, W, H)
    }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-atop'
    const f = g.createLinearGradient(0, 0, 0, H)
    f.addColorStop(0, r.light + '1c')
    f.addColorStop(0.5, r.deep + '00')
    f.addColorStop(1, r.deep + '80')
    g.fillStyle = f
    g.fillRect(0, 0, W, H)
    if (rico) {
      g.globalCompositeOperation = 'lighter'
      g.globalAlpha = 0.8
      g.drawImage(edge.canvas, 0, 0, W / 2, H / 2, 0, 0, W, H)
    }
    if (flash > 0) {
      g.globalCompositeOperation = 'source-atop'
      g.globalAlpha = min(0.85, flash)
      g.fillStyle = ivory
      g.fillRect(0, 0, W, H)
    }
    c.save()
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.drawImage(g.canvas, 0, 0, W, H, ox, oy, W, H)
    c.restore()
    for (const q of pages) q.restore()
  }

  // Soft light painted once per colour
  const halos = new Map()
  function light(x, y, r, col, a = 1) {
    if (!halos.has(col)) {
      const q = page(64, 64)
      onto(q.getContext('2d'), () => {
        const f = c.createRadialGradient(32, 32, 0, 32, 32, 32)
        f.addColorStop(0, col)
        f.addColorStop(0.35, col + '88')
        f.addColorStop(1, col + '00')
        rect(0, 0, 64, 64, f)
      })
      halos.set(col, q)
    }
    const old = c.globalAlpha
    c.globalAlpha = old * a
    c.drawImage(halos.get(col), x - r, y - r, r * 2, r * 2)
    c.globalAlpha = old
  }
  function fire(x, y, h, tone, turn = 0, offset = 0, wide = 1) {
    if (!usable('fuego')) return false
    const [a, b, w, tall] = rects.fuego[tone],
      f = floor(time * 0.36 + offset + abs(x) * 0.14) % 16,
      k = h / 150
    push(x, y, k * wide * (floor(offset) % 2 ? -1 : 1), k, turn)
    c.drawImage(images.fuego, a + f * 116, b, w, tall, -w / 2, -tall + 9, w, tall)
    pop()
    return true
  }
  function cell(name, k, x, y, size, turn, dark, bright) {
    push(x, y, size / 132, size / 132, turn)
    c.drawImage(tint('humo', name, dark, bright, 14), min(13, floor(k * 14)) * 136, 0, 132, 132, -66, -66, 132, 132)
    pop()
  }

  // Everything that flies about, with random numbers of its own
  let bits = [],
    fallen = [],
    seedling = 11,
    zoom = 0
  const chance = (a = 0, b = 1) => {
    seedling = (seedling * 16807) % 2147483647
    return a + (b - a) * (seedling / 2147483647)
  }
  const add = (kind, x, y, vx, vy, life, size, col, more) => {
    if (bits.length < (rico ? 300 : 110)) bits.push({ kind, x, y, vx, vy, t: 0, life, size, col, turn: chance(0, tau), spin: chance(-0.2, 0.2), n: floor(chance(0, 6)), ...more })
  }
  const floors = () => (trial ? trial.tiles : zone().land.map(([x, y, w]) => ({ x, y, w })))
  function floorUnder(x, y) {
    let best = null
    for (const q of floors()) if (!(q.timer > 40) && x >= q.x - 8 && x <= q.x + q.w + 8 && q.y >= y - 8 && (best === null || q.y < best)) best = q.y
    return best
  }
  function puff(x, y, n = 1, way = 0, size = 40) {
    for (let i = 0; i < n; i++) add('humo', x + chance(-10, 10), y - chance(2, 10), way * chance(0.4, 1.2) + chance(-0.8, 0.8), -chance(0.1, 0.8), chance(22, 36), size * chance(0.7, 1.25), look().mist)
  }
  function rubble(x, y, n, force = 1) {
    for (let i = 0; i < n; i++) add('piedra', x + chance(-20, 20), y - 8, chance(-5, 5) * force, -chance(4, 11) * force, chance(40, 74), chance(8, 22))
  }
  function embers(x, y, n, col, spread = 26) {
    for (let i = 0; i < n; i++) add('brasa', x + chance(-spread, spread), y + chance(-10, 10), chance(-0.9, 0.9), -chance(1, 4), chance(26, 60), chance(1.6, 4), col)
  }
  function petals(x, y, n, col) {
    for (let i = 0; i < n; i++) add('petalo', x + chance(-40, 40), y + chance(-40, 40), chance(-3, 3), chance(-3, 1), chance(60, 110), chance(4, 9), col)
  }
  function drops(x, y, n, col, force = 1) {
    for (let i = 0; i < n; i++) add('gota', x + chance(-24, 24), y, chance(-4.5, 4.5) * force, -chance(4, 14) * force, 48, chance(2, 5.5), col)
  }
  function sparks(x, y, n, col, way = 0, force = 1) {
    for (let i = 0; i < n; i++) {
      const a = way ? (way > 0 ? 0 : PI) + chance(-1.05, 1.05) : chance(0, tau),
        v = chance(3, 14) * force
      add('chispa', x, y, cos(a) * v, sin(a) * v - 2, chance(12, 28), chance(1.4, 3.2), i % 3 ? col : ivory)
    }
  }
  function hit(x, y, n, last, col, way) {
    zoom = min(0.07, zoom + (last ? 0.05 : n >= 3 ? 0.022 : 0.009))
    if (last || !bits.some((b) => b.kind === 'golpe' && b.t < 9)) add('golpe', x, y, 0, 0, last ? 22 : 13, last ? 250 : 100 + n * 18, col)
    sparks(x, y, last ? 30 : 7 + n * 3, col, last ? 0 : way, last ? 1.2 : 0.9)
    if (last) {
      puff(x, y + 26, 5, 0, 84)
      for (let i = 0; i < 9; i++) add('alma', x + chance(-26, 26), y + chance(-30, 30), chance(-9, 9), chance(-10, 2), 96, chance(2.6, 4.6), look().light, { path: [], late: 12 + i * 2.6 })
      const own = [drops, petals, embers][biomas.flavor()]
      own(x, y, 16, [jade, violet, sun][biomas.flavor()])
    }
  }

  // Lía: weight, turns and a veil of cloth that hangs from her neck in the world, not in her drawing
  const pose = { turn: 1, lean: 0, tall: 1, push: 0, arm: 0.29 }
  let veil = null,
    last = null,
    alive = new Map(),
    scene0 = ''
  function cloth() {
    const [nx, ny] = cuerpo.neck(),
      x = p.x + p.dir * nx * abs(pose.turn),
      y = p.y + ny
    if (!veil || hypot(veil[0][0].x - x, veil[0][0].y - y) > 160)
      veil = [0, 1].map((j) => [...Array(11)].map((_, i) => ({ x: x - p.dir * i * 9, y: y + i * 3, px: x - p.dir * i * 9, py: y + i * 3 })))
    veil.forEach((rope, j) => {
      const link = j ? 7.4 : 9.4
      rope.forEach((n, i) => {
        if (!i) return
        const vx = (n.x - n.px) * 0.9,
          vy = (n.y - n.py) * 0.9
        n.px = n.x
        n.py = n.y
        n.x += vx - p.dir * 0.22 + 0.1 * sin(time * 0.05 + i)
        n.y += vy + 0.2 + 0.34 * sin(time * 0.17 + i * 0.8 + j * 2)
      })
      rope[0].x = rope[0].px = x
      rope[0].y = rope[0].py = y + j * 3
      for (let k = 0; k < 4; k++)
        for (let i = 1; i < rope.length; i++) {
          const a = rope[i - 1],
            b = rope[i],
            dx = b.x - a.x,
            dy = b.y - a.y,
            d = hypot(dx, dy) || 1,
            f = (d - link) / d
          if (i === 1) {
            b.x -= dx * f
            b.y -= dy * f
          } else {
            a.x += dx * f * 0.5
            a.y += dy * f * 0.5
            b.x -= dx * f * 0.5
            b.y -= dy * f * 0.5
          }
          if (p.ground && b.y > p.y - 3) b.y = p.y - 3
        }
    })
  }
  function drawVeil() {
    if (!veil) return
    const [nx, ny] = cuerpo.neck(),
      x = p.x + p.dir * nx * abs(pose.turn),
      y = p.y + ny
    veil.forEach((rope, j) => {
      const ox = x - rope[0].x,
        oy = y + j * 3 - rope[0].y,
        up = [],
        down = []
      rope.forEach((n, i) => {
        const a = rope[max(0, i - 1)],
          b = rope[min(rope.length - 1, i + 1)],
          d = hypot(b.x - a.x, b.y - a.y) || 1,
          k = i / (rope.length - 1),
          w = (4 + 9 * sin(PI * min(1, k * 0.9 + 0.08))) * (j ? 0.72 : 1)
        up.push([n.x + ox - ((b.y - a.y) / d) * w * 0.5, n.y + oy + ((b.x - a.x) / d) * w * 0.5])
        down.unshift([n.x + ox + ((b.y - a.y) / d) * w * 0.5, n.y + oy - ((b.x - a.x) / d) * w * 0.5])
      })
      const band = new Path2D()
      ;[...up, ...down].forEach(([a, b], i) => (i ? band.lineTo(a, b) : band.moveTo(a, b)))
      band.closePath()
      const end = rope[10]
      paint(band, grad(x, y, end.x + ox, end.y + oy + 1, j ? '#a32a4e' : '#ff5f58', j ? '#5c1738' : '#a81f47'), '#3c0b20', 2.4)
      const shine = new Path2D()
      up.slice(1, 9).forEach(([a, b], i) => (i ? shine.lineTo(a, b - 0.8) : shine.moveTo(a, b - 0.8)))
      paint(shine, null, j ? '#d4527077' : '#ffb39c', 1.3)
    })
  }

  function step() {
    const now = [area, trial?.index, trial?.duel].join()
    if (now !== scene0) {
      scene0 = now
      bits = []
      fallen = []
      veil = null
      last = null
      alive = new Map()
    }
    zoom *= 0.9
    const r = look(),
      run = p.ground && abs(p.vx) > 1.4,
      foot = floorUnder(p.x, p.y)
    // Springs
    pose.turn += (p.dir - pose.turn) * 0.34
    pose.lean += ((p.rope ? 0 : clamp(p.vx * 0.014, -0.17, 0.17) * (p.ground ? 1 : 1.25)) - pose.lean) * 0.2
    pose.push = (pose.push + (1 + (p.ground ? 0 : clamp(abs(p.vy) * 0.011, 0, 0.15)) - pose.tall) * 0.26) * 0.7
    pose.tall += pose.push
    if (last) {
      if (!last.ground && p.ground) {
        const v = min(17, last.vy)
        pose.push -= 0.012 * v
        puff(p.x - 14, p.y, 1 + (v > 7), -2.4, 26 + v * 1.8)
        puff(p.x + 14, p.y, 1 + (v > 7), 2.4, 26 + v * 1.8)
        if (v > 13) rubble(p.x, p.y, 4, 0.5)
      }
      if (last.ground && !p.ground && p.vy < 0) {
        pose.push += 0.06
        puff(p.x, p.y, 2, 0, 36)
      }
      if (run && time % 9 === 0) puff(p.x - p.dir * 16, p.y, 1, -p.dir * 1.2, 25)
      if (p.dash) {
        sparks(p.x - p.dir * 20, p.y - chance(10, 80), 2, ruby, -p.dir, 0.5)
        if (p.ground && !last.dash) puff(p.x, p.y, 3, -p.dir * 4, 46)
      }
      if (p.wing && time % 3 === 0) petals(p.x, p.y - 20, 1, violet)
      if (p.solar && time % 2 === 0) embers(p.x + p.dir * 60, p.y - 50, 2, sun, 50)
      if (trial && p.slash === 13 && p.chain === 3 && p.ground) {
        rubble(p.x + p.dir * 70, p.y, 3, 0.6)
        puff(p.x + p.dir * 70, p.y, 2, p.dir * 2, 38)
      }
    }
    last = { ground: p.ground, vy: p.vy, dash: p.dash }
    cloth()
    // Those who fall are thrown back before they fade.
    for (const e of foes) if (e.hp > 0) alive.set(e, true)
    for (const e of [...alive.keys()])
      if (e.hp <= 0) {
        alive.delete(e)
        const way = sign(e.x - p.x) || p.dir
        fallen.push({ e: { ...e, hit: 0, wind: 0 }, x: e.x, y: e.y, vx: way * 6, vy: -8, turn: 0, spin: way * 0.12, t: 0 })
      }
    for (const f of fallen) {
      f.t++
      f.vy += 0.5
      f.x += f.vx
      f.y += f.vy
      f.turn += f.spin
      const g = f.vy > 0 ? floorUnder(f.x, f.y - f.vy) : null
      if (g !== null && f.y > g) {
        f.y = g
        f.vy *= -0.4
        f.vx *= 0.6
        f.spin *= 0.5
        if (f.t < 34) puff(f.x, g, 2, 0, 36)
      }
    }
    fallen = fallen.filter((f) => f.t < 42)
    for (const s of shots) if (time % 3 === 0) embers(s.x, s.y, 1, s.reflected ? ice : [jade, violet, sun][area], 7)
    if (boss?.hp > 0 && boss.jailer === undefined && boss.vigia === undefined) guardian(boss)
    for (const b of bits) {
      b.t++
      b.x += b.vx
      b.y += b.vy
      b.turn += b.spin
      if (b.kind === 'alma') {
        const k = max(0, b.t - b.late) * 0.09,
          dx = p.x - b.x,
          dy = p.y - 48 - b.y,
          d = hypot(dx, dy) || 1
        b.path.unshift([b.x, b.y])
        b.path.length = min(b.path.length, 9)
        b.vx = b.vx * 0.92 + (dx / d) * k
        b.vy = b.vy * 0.92 + (dy / d) * k
        if (b.t > b.late + 4 && d < 30) b.t = b.life
      } else if (b.kind === 'piedra') {
        b.vy += 0.62
        const g = b.vy > 0 ? floorUnder(b.x, b.y - b.vy) : null
        if (g !== null && b.y > g - 3) {
          b.y = g - 3
          b.vy *= -0.36
          b.vx *= 0.6
          b.spin *= 0.5
        }
      } else if (b.kind === 'chispa') {
        b.vx *= 0.92
        b.vy = b.vy * 0.92 + 0.3
      } else if (b.kind === 'gota') b.vy += 0.52
      else if (b.kind === 'humo') b.vx *= 0.93
      else if (b.kind === 'petalo') {
        b.vx = b.vx * 0.96 + 0.12 * sin(b.t * 0.09 + b.n)
        b.vy = min(1.6, b.vy * 0.96 + 0.07)
      } else if (b.kind === 'brasa') b.vx += sin(b.t * 0.2 + b.turn) * 0.08
    }
    bits = bits.filter((b) => b.t < b.life)
  }
  // Each guardian leaves the matter of its own realm
  let stage = ''
  function guardian(b) {
    const a = b.stage,
      fresh = a !== stage
    stage = a
    if (area === 0) {
      if (time % 7 === 0) add('burbuja', b.x + chance(-190, 40), b.y + chance(0, 90), chance(-0.5, 0.5), -chance(0.8, 2.2), 80, chance(3, 10), jade)
      if (a === 'beam') {
        drops(chance(0, b.x - 150), 588, 2, jade, 0.6)
        if (fresh) {
          zoom = 0.03
          drops(b.x - 170, 560, 26, '#d5ffff', 1.2)
        }
      }
      if (a === 'charge') drops(b.x - 60, b.y + 70, 1, jade, 0.7)
    } else if (area === 1) {
      if (time % (a === 'charge' ? 2 : 9) === 0) petals(b.x + chance(-140, 140), b.y, 1, chance() > 0.5 ? violet : '#ffd0f2')
    } else {
      if (time % 5 === 0) embers(b.x + chance(-130, 130), b.y - 190, 1, sun, 30)
      if (a === 'rush') {
        embers(b.x, b.y - 30, 2, sun, 40)
        if (time % 3 === 0) puff(b.x - b.dir * 50, b.y, 1, -b.dir * 3, 60)
      }
    }
    if (a === 'fall' && fresh)
      for (const x of b.marks) {
        rubble(x, 590, 6)
        puff(x, 588, 3, 0, 62)
        embers(x, 560, 8, [jade, violet, sun][area])
      }
    // Light gathers before a volley.
    if ((a === 'spray' || a === 'ring' || a === 'breath' || a === 'stars' || a === 'aim') && time % 2 === 0 && trial) {
      const q = chance(0, tau),
        [x, y] = hitZone(b)
      add('chispa', x + cos(q) * 120, y + sin(q) * 120, -cos(q) * 9, -sin(q) * 9, 13, 2.4, [jade, violet, sun][area])
    }
  }

  function shadow(o, size) {
    const y = floorUnder(o.x, o.y)
    if (y === null || y - o.y > 420) return
    const k = max(0.25, 1 - (y - o.y) / 340)
    push(o.x, y + 2, 1, 0.17)
    light(0, 0, size * 1.6 * (1.35 - 0.35 * k), '#020612', k)
    light(0, 0, size * (1.35 - 0.35 * k), '#020612', 0.8 * k)
    pop()
  }
  function pool(x, y, col, reach, power) {
    if (!rico) return
    const f = floorUnder(x, y)
    if (f === null || f - y > reach) return
    push(x, f + 8, 1, 0.24)
    c.globalCompositeOperation = 'lighter'
    light(0, 0, reach, col, power * (1 - (f - y) / reach))
    pop()
  }
  // Behind the fighters
  function matter() {
    shadow(p, 44)
    pool(p.x, p.y, look().light, 190, 0.3)
    for (const e of foes) {
      shadow(e, 46)
      if (e.fly) pool(e.x, e.y, sun, 170, 0.26)
    }
    if (boss?.hp > 0) shadow({ x: boss.x, y: min(588, boss.y) }, 130)
    for (const s of shots) pool(s.x, s.y, s.reflected ? ice : [jade, violet, sun][area], 170, 0.5)
    for (const f of fallen) {
      push(f.x, f.y - 28, 1, 1, f.turn)
      c.globalAlpha = min(1, (42 - f.t) / 18)
      const { x, y } = f.e
      f.e.x = 0
      f.e.y = 28
      body(-100,-148,200,220, () => linea.render(f.e) || zonas.creature(f.e) || monster(f.e), 0.7 * (1 - f.t / 14))
      Object.assign(f.e, { x, y })
      pop()
    }
    if (!usable('humo')) return
    for (const b of bits) {
      const k = b.t / b.life
      push()
      if (b.kind === 'humo') {
        c.globalAlpha *= 0.55 * (1 - k * 0.7)
        cell('humo', k, b.x, b.y, b.size * 1.5, b.turn * 0.3, look().dark, b.col)
      } else if (b.kind === 'piedra') {
        c.globalAlpha *= min(1, (1 - k) * 3)
        push(b.x, b.y - b.size * 0.3, b.size / 104, b.size / 104, b.turn)
        c.drawImage(tint('piedra', 'roca' + b.n, look().dark, look().top), 0, 0, 104, 104, -52, -52, 104, 104)
        pop()
      } else if (b.kind === 'petalo') {
        c.globalAlpha *= min(1, (1 - k) * 2.5)
        oval(b.x, b.y, b.size, b.size * (0.25 + 0.4 * abs(sin(b.t * 0.12 + b.n))), b.col, null, 0, b.turn)
      }
      pop()
    }
  }
  // In front of them
  function lights() {
    push()
    c.globalCompositeOperation = 'lighter'
    const old = c.globalAlpha
    for (const b of bits) {
      const k = b.t / b.life
      if (b.kind === 'chispa') {
        c.globalAlpha = old * (1 - k * k)
        c.lineCap = 'round'
        line(b.x, b.y, b.x - b.vx * 2.4, b.y - b.vy * 2.4, b.col, b.size * (1.5 - k) * min(1, hypot(b.vx, b.vy) / 4 + 0.15))
      } else if (b.kind === 'gota') {
        c.globalAlpha = old * (1 - k * k) * 0.8
        line(b.x, b.y, b.x - b.vx * 1.4, b.y - b.vy * 1.4, b.col, b.size)
      } else if (b.kind === 'burbuja') {
        c.globalAlpha = old * (1 - k) * 0.8
        oval(b.x + 5 * sin(b.t * 0.1 + b.n), b.y, b.size, b.size, b.col + '18', b.col, 1.3)
      } else if (b.kind === 'brasa') {
        c.globalAlpha = old * min(1, (1 - k) * 2) * (0.6 + 0.4 * sin(b.t * 0.7 + b.turn))
        light(b.x, b.y, b.size * 5, b.col, 0.5)
        light(b.x, b.y, b.size * 1.3, '#fff3cf')
      } else if (b.kind === 'golpe' && usable('humo')) {
        c.globalAlpha = old * 0.3
        cell('golpe', k, b.x, b.y, b.size * 1.35, b.turn, '#000000', b.col)
        light(b.x, b.y, b.size * 0.7, b.col, 0.3 * (1 - k))
        c.globalAlpha = old
        rays(b.x, b.y, b.size * 0.8, k, b.col)
      } else if (b.kind === 'alma') {
        c.globalAlpha = old
        b.path.forEach(([x, y], i) => light(x, y, b.size * (2.2 - i * 0.2), b.col, 0.3 - i * 0.03))
        light(b.x, b.y, b.size * 3.4, b.col, 0.5)
        light(b.x, b.y, b.size * 1.3, ivory, 0.9)
      }
    }
    pop()
  }
  function rays(x, y, r, k, col) {
    push(x, y, 1, 1, x * 0.7)
    for (let i = 0; i < 9; i++) {
      const a = (i * tau) / 9 + sin(i * 91 + x) * 0.3,
        far = r * (0.55 + 0.6 * abs(sin(i * 37 + x))) * (0.5 + 0.7 * k),
        near = far * (0.35 + k * 0.5),
        w = 4.6 * (1 - k)
      c.fillStyle = i % 3 ? col : ivory
      c.beginPath()
      c.moveTo(cos(a) * near - sin(a) * w, sin(a) * near + cos(a) * w)
      c.lineTo(cos(a) * far, sin(a) * far)
      c.lineTo(cos(a) * near + sin(a) * w, sin(a) * near - cos(a) * w)
      c.fill()
    }
    pop()
  }
  function shot(s) {
    const col = s.reflected ? ice : rose,
      a = Math.atan2(s.vy, s.vx)
    light(s.x, s.y, 50, col, 0.8)
    if (!fire(s.x + cos(a) * 14, s.y + sin(a) * 14, 84, s.reflected ? 'cian' : look().fire, a - PI / 2, 0, 1.15)) return false
    // A red heart keeps every hostile shot easy to read.
    oval(s.x, s.y, 9, 9, col, ivory, 2)
    star(s.x, s.y, 14)
    return true
  }
  function lens() {
    if (zoom < 0.001) return
    const x = p.x - cam,
      y = p.y - 60 - viewY
    c.translate(x, y)
    c.scale(1 + zoom, 1 + zoom)
    c.translate(-x, -y)
  }
  const small = document.createElement('canvas').getContext('2d')
  let odd = false
  // Shafts of light: they join the final glow, so they need no layer of their own.
  function beams(g) {
    if (!shafts[biomas.slot()]) {
      const r = look()
      shafts[biomas.slot()] = page(110, 160)
      onto(shafts[biomas.slot()].getContext('2d'), () => {
        c.scale(0.25, 0.25)
        for (let i = 0; i < 7; i++) paint(new Path2D(`M${300 + i * 6} 0H${360 - i * 6}L${230 - i * 12} 640H${10 + i * 12}Z`), grad(0, 0, 0, 640, r.light + '2a', r.light + '00'))
      })
    }
    g.save()
    g.scale(1 / 8, 1 / 8)
    g.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 3; i++) {
      g.globalAlpha = (0.16 + 0.08 * sin(time * 0.011 + i * 1.7)) / 0.34
      g.drawImage(shafts[biomas.slot()], i * 330 - 40 - cam * 0.12 + 26 * sin(time * 0.006 + i * 2), -10, 440, 640)
    }
    g.restore()
  }
  function shine() {
    if (!rico) return
    if (small.canvas.width !== 160) {
      small.canvas.width = 160
      small.canvas.height = 90
      small.imageSmoothingQuality = 'medium'
    }
    if ((odd = !odd)) {
      small.globalCompositeOperation = 'copy'
      small.drawImage(canvas, 0, 0, 160, 90)
      small.globalCompositeOperation = 'multiply'
      small.drawImage(small.canvas, 0, 0)
      small.drawImage(small.canvas, 0, 0)
      beams(small)
    }
    push()
    c.globalCompositeOperation = 'lighter'
    c.globalAlpha = 0.34
    c.drawImage(small.canvas, 0, 0, 1280, 720)
    pop()
  }
  // Pictures that repeat hundreds of times are painted once.
  const glows = new Map()
  function aura(x, y, r, col, a) {
    if (!glows.has(col)) {
      const q = page(128, 128)
      onto(q.getContext('2d'), () => {
        const f = c.createRadialGradient(64, 64, 0, 64, 64, 64)
        f.addColorStop(0, col)
        f.addColorStop(1, col + '00')
        rect(0, 0, 128, 128, f)
      })
      glows.set(col, q)
    }
    const old = c.globalAlpha
    c.globalAlpha = old * a
    c.drawImage(glows.get(col), x - r, y - r, r * 2, r * 2)
    c.globalAlpha = old
  }
  const plants = new Map()
  function leaves(x, y, s, col, lit, i, draw) {
    const key = col + lit
    if (!plants.has(key)) {
      const q = page(132, 168)
      onto(q.getContext('2d'), () => {
        c.scale(2, 2)
        c.translate(30, 78)
        draw()
      })
      plants.set(key, q)
    }
    push(x, y, s, s, 0.4 * sin(i))
    c.drawImage(plants.get(key), -30, -78, 66, 84)
    pop()
  }
  let edge = null
  function vignette() {
    if (!edge) {
      edge = page(320, 180)
      onto(edge.getContext('2d'), () => {
        c.scale(0.25, 0.25)
        const f = c.createRadialGradient(640, 334, 315, 640, 334, 752)
        f.addColorStop(0, '#00031000')
        f.addColorStop(1, '#01051ab0')
        rect(0, 0, 1280, 720, f)
      })
    }
    c.drawImage(edge, 0, 0, 1280, 720)
  }
  const all = () => ({ bits, fallen, veil, pose })
  return { aura, leaves, vignette, images, usable, slab, column, depth, body, fire, light, step, matter, lights, shot, hit, sparks, drops, petals, embers, puff, rubble, lens, shine, drawVeil, pose, all }
})()
// Extra lights. A device that cannot keep the pace gives them up before its resolution.
let rico = true
