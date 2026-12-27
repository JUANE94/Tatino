// Lo propio de cada zona: su gigante al fondo, sus objetos, su suelo y sus habitantes (herramientas/zonas.js).
// Solo dibuja: nada de esto se pisa ni cambia la partida.
const zonas = (() => {
  const page = new Image()
  page.src = '../arte/zonas.webp'
  const ready = () => page.complete && page.naturalWidth > 0
  // Place in the sheet and joint
  const rig = {
    g_hielo: [0, 0, 444, 423, 210, 416],
    g_nacar: [448, 0, 605, 397, 302, 390],
    g_luna: [1057, 0, 331, 544, 165, 540],
    g_fragua: [0, 548, 451, 428, 176, 421],
    g_atlas: [455, 548, 515, 503, 257, 496],
    g_cronos: [974, 548, 317, 562, 158, 555],
    g_prometeo: [0, 1114, 425, 576, 212, 569],
    g_medusa: [429, 1114, 472, 516, 238, 512],
    p_hielo0: [905, 1114, 164, 143, 82, 131],
    p_hielo1: [1073, 1114, 124, 193, 62, 190],
    p_nacar0: [1201, 1114, 145, 137, 68, 131],
    p_nacar1: [1350, 1114, 128, 124, 64, 112],
    p_luna0: [0, 1694, 126, 166, 30, 163],
    p_luna1: [130, 1694, 160, 120, 80, 108],
    p_fragua0: [294, 1694, 146, 147, 72, 144],
    p_fragua1: [444, 1694, 168, 183, 84, 180],
    p_atlas0: [616, 1694, 128, 106, 64, 99],
    p_atlas1: [748, 1694, 106, 206, 53, 202],
    p_cronos0: [858, 1694, 138, 150, 69, 147],
    p_cronos1: [1000, 1694, 112, 111, 56, 100],
    p_prometeo0: [1116, 1694, 168, 186, 84, 183],
    p_prometeo1: [1288, 1694, 144, 99, 71, 87],
    p_medusa0: [0, 1904, 98, 190, 49, 186],
    p_medusa1: [102, 1904, 92, 151, 41, 148],
    rueda: [198, 1904, 310, 310, 155, 155],
    c_hielo: [512, 1904, 137, 192, 69, 190],
    c_nacar: [653, 1904, 137, 183, 69, 181],
    c_luna: [794, 1904, 137, 185, 69, 183],
    c_fragua: [935, 1904, 137, 199, 69, 197],
    c_atlas: [1076, 1904, 137, 181, 69, 179],
    c_cronos: [1217, 1904, 137, 179, 69, 177],
    c_prometeo: [1358, 1904, 137, 199, 69, 197],
    c_medusa: [0, 2218, 137, 183, 69, 181],
    b_hielo: [141, 2218, 57, 112, 29, 18],
    b_nacar: [202, 2218, 57, 112, 29, 18],
    b_luna: [263, 2218, 57, 112, 29, 18],
    b_fragua: [324, 2218, 57, 112, 29, 18],
    b_atlas: [385, 2218, 57, 112, 29, 18],
    b_cronos: [446, 2218, 57, 112, 29, 18],
    b_prometeo: [507, 2218, 57, 112, 29, 18],
    b_medusa: [568, 2218, 57, 112, 29, 18],
    m_hielo: [629, 2218, 177, 148, 88, 117],
    m_nacar: [810, 2218, 177, 148, 88, 117],
    m_luna: [991, 2218, 177, 148, 88, 117],
    m_fragua: [1172, 2218, 177, 148, 88, 117],
    m_atlas: [0, 2405, 177, 148, 88, 117],
    m_cronos: [181, 2405, 177, 148, 88, 117],
    m_prometeo: [362, 2405, 177, 148, 88, 117],
    m_medusa: [543, 2405, 177, 148, 88, 117],
    l_hielo: [724, 2405, 57, 61, 25, 10],
    l_nacar: [785, 2405, 57, 61, 25, 10],
    l_luna: [846, 2405, 57, 61, 25, 10],
    l_fragua: [907, 2405, 57, 61, 25, 10],
    l_atlas: [968, 2405, 57, 61, 25, 10],
    l_cronos: [1029, 2405, 57, 61, 25, 10],
    l_prometeo: [1090, 2405, 57, 61, 25, 10],
    l_medusa: [1151, 2405, 57, 61, 25, 10],
    aguja: [1212, 2405, 20, 114, 10, 92],
  }
  const id = (q = biomas.at()) => (trial || !q ? null : q.titan !== undefined ? ['atlas', 'cronos', 'prometeo', 'medusa'][q.titan] : q.tale ? ['hielo', 'nacar', 'luna', 'fragua'][q.n] : null)
  // Places where neither grass nor ivy grows
  const bare = () => ['hielo', 'fragua', 'atlas', 'cronos', 'prometeo'].includes(id())

  function part(name, x = 0, y = 0, turn = 0, sx = 1, sy = 1) {
    const [a, b, w, h, u, v] = rig[name]
    push(x, y, sx, sy, turn)
    c.drawImage(page, a, b, w, h, -u, -v, w, h)
    pop()
  }
  // The same piece seen through the air of the place
  const veiled = new Map()
  function far(name, deep, mist, x, y, turn, sx, sy) {
    const key = [name, deep, mist].join(),
      [a, b, w, h, u, v] = rig[name]
    if (!veiled.has(key)) {
      const q = document.createElement('canvas'),
        g = q.getContext('2d')
      q.width = w
      q.height = h
      g.drawImage(page, a, b, w, h, 0, 0, w, h)
      g.globalCompositeOperation = 'source-atop'
      for (const col of [deep, mist]) {
        g.fillStyle = col
        g.fillRect(0, 0, w, h)
      }
      if (name[0] === 'g') {
        // Its feet are lost in the mist
        const fade = g.createLinearGradient(0, h - 110, 0, h - 12)
        fade.addColorStop(0, '#000')
        fade.addColorStop(1, '#0000')
        g.globalCompositeOperation = 'destination-in'
        g.fillStyle = fade
        g.fillRect(0, 0, w, h)
      }
      veiled.set(key, q)
    }
    push(x, y, sx, sy, turn)
    c.drawImage(veiled.get(key), -u, -v)
    pop()
  }

  // ---- The giant, between the painting and the path
  const SPEED = 0.55
  const spots = () => (zone().w > 3000 ? [[760, 1], [1900, -1]] : [[900, 1]])
  // Columns leave room for it.
  const clears = (x) => !!id() && ready() && spots().some(([s]) => abs(x + cam * SPEED - s) < 300)
  function behind() {
    const n = id()
    if (!n || !ready()) return
    const r = biomas.at().look,
      deep = r.deep + '66',
      mist = r.mist + '2e',
      y = 604 - viewY * 0.5
    for (const [s, d] of spots()) {
      const x = s - cam * SPEED
      if (x < -420 || x > 1700 || y < -40 || y > 1400) continue
      const k = 1.12
      glow(x, y - 300, 380, zone().hue, 0.22)
      if (n === 'cronos') {
        // The clockwork that moves the tower
        far('rueda', deep, mist, x - d * 210, y - 330, time * 0.006, 1.05, 1.05)
        far('rueda', deep, mist, x - d * 268, y - 96, -time * 0.0084 + 0.2, 0.76, 0.76)
        far('rueda', deep, mist, x + d * 214, y - 170, -time * 0.0075, 0.9, 0.9)
      }
      far('g_' + n, deep, mist, x, y, 0, d * k, k)
      if (n === 'cronos') {
        const top = y - 390 * 0.72 * k
        for (const [turn, size] of [[time * 0.02, 0.9], [time * 0.0017, 0.62]]) far('aguja', deep, mist, x, top, turn, 1, size)
        oval(x, top, 8, 8, gold, ink, 3)
      }
      if (n === 'prometeo') vida.fire(x, y - 580 * 0.72 * k + 16, 150 + 10 * sin(time * 0.1), 'cian', 0, 3)
      if (n === 'fragua') glow(x, y - 70, 170 + 20 * sin(time * 0.06), '#ff7a2a', 0.5)
      if (n === 'medusa') glow(x, y - 205, 100, zone().hue, 0.25 + 0.2 * sin(time * 0.03))
      if (n === 'nacar') glow(x, y - 145, 110 + 12 * sin(time * 0.04), zone().hue, 0.45)
    }
  }

  // ---- Objects on the ground, always in the same spots
  const set = new Map()
  function layout(q) {
    if (set.has(q)) return set.get(q)
    const list = []
    q.tiles.forEach(([x, y, w, kind], i) => {
      if (kind || w < 210) return
      const many = y === 590 ? Math.max(1, floor(w / 250)) : seed(i * 7 + q.n) > 0.45 ? 1 : 0
      for (let j = 0; j < many; j++) {
        const at = x + 48 + (w - 96) * ((j + 0.2 + 0.6 * seed(i * 5 + j * 3 + q.n)) / many)
        const busy = [[96, 590], ...q.voices, ...(q.relic ? [q.relic] : []), ...(q.memory ? [q.memory] : [])].some(([a, b]) => b === y && abs(a - at) < 105)
        if (busy || (q.titan === 3 && y === 590)) continue // her garden already has its statues
        list.push([at, y, (i + j) % 2, seed(i + j * 9) > 0.5 ? 1 : -1, 0.82 + 0.22 * seed(i * 3 + j)])
      }
    })
    set.set(q, list)
    return list
  }
  function world() {
    const n = id()
    if (!n || !ready()) return
    const r = biomas.at().look
    for (const [x, y, kind, d, k] of layout(biomas.at())) if (abs(x - cam - 640) < 780 && abs(y - viewY - 360) < 520) far('p_' + n + kind, r.deep + '38', r.mist + '18', x, y + 3, 0, d * k, k)
  }

  // ---- The floor. Painted once on each slab: (0, 0) is its corner, 1 unit = 1 unit of the game.
  const each = (w, step, fn) => {
    const many = Math.max(1, Math.round(w / step))
    for (let i = 0; i < many; i++) fn((w * (i + 0.5)) / many, i, w / many)
  }
  function trim(w, ground) {
    const n = id()
    if (!n) return
    const low = ground ? 118 : 40,
      inside = (fn) => {
        c.globalCompositeOperation = 'source-atop'
        fn()
        c.globalCompositeOperation = 'source-over'
      },
      band = (y, h, a, b, d) => {
        rect(0, y - 2, w, h + 4, ink)
        rect(0, y, w, h, grad(0, y, 0, y + h, a, b, d))
      }
    if (n === 'hielo') {
      each(w, 34, (x, i) => art(`M-9 0Q-6 ${14 + 26 * seed(i * 3)} 1 ${22 + 40 * seed(i * 3)}Q7 ${14 + 20 * seed(i)} 10 0Z`.replace(/([MQ ])(-?[\d.]+) (-?[\d.]+)/g, (_, s, a, b) => `${s}${+a + x} ${+b + 32}`), grad(0, 32, 0, 90, '#ffffff', '#9cc8f0'), ink, 2))
      let d = 'M-2 12V2Q' + w / 2 + ' -10 ' + (w + 2) + ' 2V12'
      each(w, 46, (x, i, s) => (d += `Q${w - x} ${22 + 16 * seed(i * 5)} ${w - x - s / 2} 13`))
      art(d + 'Z', grad(0, -6, 0, 32, '#ffffff', '#d6ebff', '#9dbfe8'), ink, 3)
    } else if (n === 'nacar') {
      each(w, 42, (x, i, s) => {
        push(x, 38, s / 42, 1)
        art('M-20 -26Q-22 6 0 10Q22 6 20 -26Z', grad(0, -26, 0, 10, i % 2 ? '#ffe0dc' : '#f2fff6', i % 2 ? '#d9809c' : '#6fb8b4'), ink, 3)
        art('M-10 -24L-6 4M0 -24V7M10 -24L6 4', null, '#2f5f74', 1.6)
        pop()
      })
      band(9, 7, '#f2fff6', '#8fd0c8', '#2f7484')
    } else if (n === 'luna') {
      inside(() => band(12, 22, '#f0e0ff', '#a78cd8', '#5b4693'))
      each(w, 74, (x, i) => {
        if (i % 2) return star(x, 23, 9, '#3a2468')
        push(x, 23, 1, 1, 0.4)
        art('M2 -9A9 9 0 1 0 2 9A12 12 0 0 1 2 -9Z', '#3a2468')
        pop()
      })
      each(w, 150, (x, i) => {
        // Her mother's thread
        const l = 40 + 46 * seed(i * 3 + w)
        line(x, 38, x, 38 + l, ink, 4)
        line(x, 38, x, 38 + l, '#ff5a6a', 2)
        star(x, 44 + l, 10, '#f0dcff')
      })
    } else if (n === 'fragua') {
      band(8, 28, '#b8937e', '#5e3b3c', '#24121a')
      each(w, 58, (x, i, s) => {
        rect(x + s / 2 - 2, 8, 4, 28, ink)
        for (const d of [-1, 1]) oval(x + d * (s / 2 - 9), 15, 2.6, 2.6, '#ffd08a', ink, 1)
        if (i % 2) return
        glow(x, 24, 30, '#ff7a2a', 0.8)
        for (const d of [-8, 0, 8]) rect(x + d - 2, 17, 4, 14, '#ffb03c')
      })
    } else if (n === 'atlas') {
      band(12, 20, '#ffe2a4', '#c08a3e', '#5b3314')
      each(w, 46, (x) => {
        oval(x, 22, 5, 5, '#fff0c0', ink, 2.5)
      })
      each(w, 210, (x, i) => {
        for (let j = 0; j < 3 + floor(3 * seed(i * 7 + w)); j++) {
          const y = 44 + j * 17
          if (j % 2) art(`M${x - 3} ${y - 9}H${x + 3}V${y + 9}H${x - 3}Z`, '#c08a3e', ink, 3)
          else {
            oval(x, y, 7, 11, null, ink, 8)
            oval(x, y, 7, 11, null, '#d9a04a', 3.5)
          }
        }
      })
      inside(() => each(w, 90, (x, i) => art(`M${x} 34l${8 - 16 * seed(i)} 16l9 12l-7 ${12 + 10 * seed(i + 3)}`, null, '#1a1018', 3)))
    } else if (n === 'cronos') {
      each(w, 128, (x, i) => {
        // Wheels of the clock under the floor
        if (!ready()) return
        c.save()
        c.beginPath()
        c.rect(-20, 30, w + 40, 160)
        c.clip()
        part('rueda', x, 34, i * 0.4, 0.24 + 0.07 * seed(i * 3 + w), 0.24 + 0.07 * seed(i * 3 + w))
        c.restore()
      })
      band(8, 26, '#c9b4f0', '#6a53a4', '#2a1c50')
      each(w, 16, (x, i) => rect(x - 1, 13, i % 5 ? 2 : 4, i % 5 ? 8 : 16, i % 5 ? '#e6dcff' : '#ffd483'))
    } else if (n === 'prometeo') {
      inside(() => {
        rect(0, 8, w, low, '#0c0a12b0')
        each(w, 54, (x, i, s) => {
          art(`M${x - s / 2 + 2} 12L${x - s / 2 + 9} 6H${x + s / 2 - 9}L${x + s / 2 - 2} 12V30L${x + s / 2 - 9} 38H${x - s / 2 + 9}L${x - s / 2 + 2} 30Z`, grad(0, 6, 0, 38, '#7c6a70', '#3a303c', '#1a1620'), ink, 3)
        })
        each(w, 92, (x, i) => {
          const d = `M${x} 4l${6 - 12 * seed(i)} 14l8 10l-9 ${14 + 8 * seed(i + 5)}l7 ${ground ? 40 : 14}`
          glow(x, 26, 40, '#ff6a1e', 0.75)
          art(d, null, '#ff6a1e', 6)
          art(d, null, '#ffe08a', 2.2)
        })
      })
    } else {
      // Scales and moss, like the skin of a great snake
      inside(() => {
        for (const row of [1, 0]) each(w, 26, (x, i, s) => art(`M${x - s / 2 + (row * s) / 2} ${10 + row * 13}Q${x + (row * s) / 2} ${36 + row * 13} ${x + s / 2 + (row * s) / 2} ${10 + row * 13}Z`, grad(0, 10, 0, 44, '#c4d8c4', '#6f8c80', '#2a4440'), ink, 2.6))
      })
      each(w, 64, (x, i) => art(`M${x - 24} 3Q${x - 18} ${16 + 14 * seed(i)} ${x - 8} 9Q${x - 2} ${26 + 22 * seed(i * 3)} ${x + 8} 10Q${x + 16} ${20 + 10 * seed(i + 2)} ${x + 24} 3Q${x} -5 ${x - 24} 3Z`, grad(0, 0, 0, 40, '#8fd08a', '#2f7a55'), ink, 2.5))
    }
  }

  // ---- Inhabitants. The stage is on the feet, looking right.
  function creature(e) {
    const n = id()
    if (!n) return false
    if (!ready()) return true
    const wind = e.wind > 0,
      hue = wind ? '#ff7a5c' : zone().hue,
      t = time * 0.06 + e.phase,
      k = 0.68
    push(e.x, e.y, e.dir || 1, 1)
    if (e.fly) {
      const b = 1 + 0.07 * sin(t * 2)
      glow(0, -34, 96, hue, 0.55)
      for (let i = -3; i <= 3; i++) {
        const path = new Path2D()
        path.moveTo(i * 10, -26)
        for (let j = 1; j < 7; j++) path.lineTo(i * 11 + 7 * sin(t * 2 + j * 0.9 + i), -26 + j * (i % 2 ? 8 : 6))
        paint(path, null, ink, i % 2 ? 8 : 5)
        paint(path, null, i % 2 ? zone().hue : ivory, i % 2 ? 4 : 2)
      }
      part('m_' + n, 0, -24, wind ? -0.14 : 0.05 * sin(t), k * b, k * (2 - b))
      glow(0, -40, 30, hue, wind ? 1 : 0.5)
    } else {
      const step = wind ? 0 : sin(t * 2.4),
        up = wind ? min(1, (41 - e.wind) / 20) : 0,
        bob = wind ? 3 : abs(step) * -2
      glow(0, -60, 86, hue, 0.35)
      for (const d of [-1, 1]) part('l_' + n, d * 15, -31 - max(0, d * step) * 5, -d * step * 0.28, k, k)
      part('b_' + n, -34, -82 + bob, up * 2.3 - 0.1 + 0.25 * step, k, k)
      part('c_' + n, 0, -30 + bob, 0.03 * step, k, k)
      part('b_' + n, 35, -82 + bob, -up * 2.3 + 0.1 - 0.25 * step, k, k)
      glow(1, -66 + bob, 30 + 16 * up, hue, 0.7)
    }
    pop()
    return true
  }
  return { ready, id, bare, behind, clears, world, trim, creature, giants: spots, layout }
})()
