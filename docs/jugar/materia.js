// Materiales pintados (piedra, hiedra, cofres), fuego y humo animados, y todo lo que salta al moverse:
// polvo, chispas, brasas, cascotes y almas. Solo dibuja: mira la partida y nunca la cambia.
const materia = (() => {
  const { sin, cos, abs, min, max, floor, hypot, PI } = Math,
    tau = PI * 2,
    { U, gold } = arena.kit
  // Sheets carved by herramientas/texturas.py: [x, y, width, height]
  const rects = {
    piedra: { muro: [0, 0, 1020, 288], losa: [0, 292, 1020, 66], raiz: [0, 362, 1020, 132], fuste: [0, 498, 150, 420], capitel: [154, 498, 226, 84], rotura: [384, 498, 150, 70], roca0: [538, 498, 104, 104], roca1: [646, 498, 104, 104], roca2: [754, 498, 104, 104], roca3: [862, 498, 104, 104], roca4: [0, 922, 104, 104], roca5: [108, 922, 104, 104], hiedra0: [216, 922, 118, 150], hiedra1: [338, 922, 118, 110], hiedra2: [460, 922, 118, 190], hiedra3: [582, 922, 118, 130], hiedra4: [704, 922, 118, 84], hierba0: [826, 922, 110, 58], hierba1: [0, 1116, 110, 58], hierba2: [114, 1116, 110, 58], hierba3: [228, 1116, 110, 58] },
    cofres: { cofre: [0, 0, 168, 150], cofre_abierto: [172, 0, 168, 150], secreto: [344, 0, 168, 150], secreto_abierto: [516, 0, 168, 150] },
    fuego: { fuego: [0, 0, 112, 176], cian: [0, 180, 112, 176], violeta: [0, 360, 112, 176] },
    humo: { humo: [0, 0, 132, 132], golpe: [0, 136, 132, 132] },
  }
  const files = { puente: arena.picture('puente') }
  for (const f of Object.keys(rects)) files[f] = arena.picture(f)
  const usable = (f) => files[f].complete && files[f].naturalWidth > 0
  const page = (w, h) => {
    const p = document.createElement('canvas')
    p.width = Math.ceil(w)
    p.height = Math.ceil(h)
    return p
  }
  // Grey pictures take two colours: one for the shadows and one for the lights.
  const tints = new Map()
  function tint(file, name, dark, bright, frames = 1) {
    const key = [name, dark, bright].join()
    if (tints.has(key)) return tints.get(key)
    const [x, y, w, h] = rects[file][name],
      full = frames * (w + 4),
      p = page(full, h),
      g = p.getContext('2d'),
      draw = () => g.drawImage(files[file], x, y, full, h, 0, 0, full, h)
    draw()
    g.globalCompositeOperation = 'multiply'
    g.fillStyle = bright
    g.fillRect(0, 0, full, h)
    g.globalCompositeOperation = 'screen'
    g.fillStyle = dark
    g.fillRect(0, 0, full, h)
    g.globalCompositeOperation = 'destination-in'
    draw()
    tints.set(key, p)
    return p
  }

  // Walls, in the units of the 1280 px sheet: textures hold 1.5 px per unit.
  const K = 1.5
  function tile(img, x, y, w, h, from = 0, sy = 0) {
    for (let done = 0; done < w; ) {
      const u = (from + done * K) % 1020,
        part = min(w - done, (1020 - u) / K)
      c.drawImage(img, u, sy, part * K, h * K, x + done, y, part + 0.4, h)
      done += part
    }
  }
  const raise = (hex, k, dull = 0) => {
    const n = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)),
      m = (n[0] + n[1] + n[2]) / 3
    return `rgb(${n.map((v) => min(255, floor((v + (m - v) * dull) * k))).join()})`
  }
  const grey = (hex, k) => raise(hex, k, 0.3)
  // The ledge's bevel starts at the collision plane. Repeat whole arches
  // on the ground, and keep the winged centre intact on narrower ledges.
  function bridge(w, ground, r) {
    const { fade, glow } = arena.kit
    const stone = files.puente
    c.save()
    c.imageSmoothingQuality = 'high'
    if (ground) {
      const n = max(1, Math.round(w / 112)), step = w / n
      for (let i = 0; i < n; i++) {
        const col = i % 8
        c.drawImage(stone, 68 + col * 256, 428, 256, 296, i * step, -1, step + 0.4, 146)
      }
    } else {
      const h = min(95, max(61, w * 0.26)), middle = min(w * 0.55, h * 2)
      const side = (w - middle) / 2
      c.drawImage(stone, 13, 30, 715, 352, 0, -3, side + 0.4, h)
      c.drawImage(stone, 728, 30, 716, 352, side, -3, middle + 0.4, h)
      c.drawImage(stone, 1444, 30, 715, 352, side + middle, -3, side, h)
    }
    c.globalCompositeOperation = 'source-atop'
    c.fillStyle = fade(0, 0, 0, ground ? 131 : 90, r.hue + '44', r.veil + '20', r.deep + (ground ? 'ed' : '90'))
    c.fillRect(0, -4, w, 152)
    c.restore()
    if (ground) {
      c.fillStyle = fade(0, 40, 0, 140, r.deep + '00', r.deep + 'ed')
      c.fillRect(0, 40, w, 110)
    } else glow(w / 2, min(42, w * 0.12), 22, '#64eeff', 0.32)
  }
  function wall(w, ground, r) {
    const { fade, ink, seed, at, glow } = arena.kit,
      [a, b, d] = r.stone,
      from = floor(seed(w + (ground ? 3 : 0)) * 900)
    if (ground) {
      tile(tint('piedra', 'muro', d, raise(b, 1.35)), 0, 30, w, 170, from)
      c.fillStyle = fade(0, 40, 0, 150, r.deep + '00', r.deep + '80', r.deep)
      c.fillRect(0, 30, w, 170)
      c.fillStyle = fade(0, 40, 0, 62, '#000000a0', '#00000000')
      c.fillRect(0, 40, w, 24)
    } else {
      // The hanging rock grows thinner at both ends.
      const under = arena.kit.sheet(w, 92, 2, () => {
        tile(tint('piedra', 'raiz', d, raise(b, 1.45)), 0, 0, w, 88, from)
        c.fillStyle = fade(0, 0, 0, 20, '#000000b0', '#00000000')
        c.globalCompositeOperation = 'source-atop'
        c.fillRect(0, 0, w, 20)
        c.fillStyle = fade(0, 20, 0, 84, r.hue + '00', r.hue + '2c')
        c.fillRect(0, 0, w, 88)
        c.globalCompositeOperation = 'destination-in'
        c.fillStyle = '#000'
        const p = new Path2D(`M4 0H${w - 4}L${w - 22} 24L${w - 44} 40L${w * 0.7} 74L${w * 0.5} 92L${w * 0.26} 70L40 42L20 22Z`)
        c.fill(p)
      })
      c.drawImage(under, 0, 34, w, 92)
    }
    c.save()
    c.shadowColor = '#000'
    c.shadowBlur = 5
    tile(tint('piedra', 'losa', d, grey(a, 1.02)), 0, -2, w, 43, from)
    c.restore()
    c.globalCompositeOperation = 'source-atop'
    c.fillStyle = fade(0, -2, 0, 9, r.light + '78', r.light + '00')
    c.fillRect(0, -2, w, 11)
    if (!ground)
      for (const [x, s] of [[0, 1], [w, -1]]) {
        const g = c.createLinearGradient(x, 0, x + s * 14, 0)
        g.addColorStop(0, '#000000aa')
        g.addColorStop(1, '#00000000')
        c.fillStyle = g
        c.fillRect(min(x, x + s * 14), -4, 14, 50)
      }
    c.globalCompositeOperation = 'source-over'
    tracery(w, ground, r)
    // Moss, grass and ivy
    const dark = r.deep,
      green = grey(r.leaf, 1.12)
    for (let i = 0; i < w / 26; i++) {
      const n = floor(seed(i * 7 + w) * 4),
        img = tint('piedra', 'hierba' + n, dark, i % 4 ? green : grey(r.hue, 0.62)),
        s = 0.42 + seed(i + 45) * 0.36,
        x = seed(i + 8 + w * 0.01) * (w - 50) + 25
      at(x, 3, i % 2 ? s : -s, s, 0, () => c.drawImage(img, 0, 0, 110, 58, -36, -38, 73, 39))
    }
    for (let i = 0; i < w / (ground ? 190 : 74); i++) {
      const n = floor(seed(i * 5 + w * 0.3) * 5),
        [, , iw, ih] = rects.piedra['hiedra' + n],
        s = (0.5 + seed(i + 28) * 0.3) * (ground ? 0.72 : 1),
        x = seed(i * 3 + 160 + w * 0.02) * (w - 60) + 30
      at(x, 4, i % 2 ? s : -s, s, 0, () => {
        c.shadowColor = '#000000b0'
        c.shadowBlur = 6
        c.shadowOffsetY = 3
        c.drawImage(tint('piedra', 'hiedra' + n, dark, green), 0, 0, iw, ih, -iw / 2, -10, iw, ih)
        c.shadowColor = '#0000'
      })
      if (i % 3 === 0) glow(x, 24, 26, r.hue, 0.16)
    }
  }
  // Cut the arcade into the cached slabs, below the walkable edge.
  function tracery(w, ground, r) {
    const { art, at, line, fade, glow, star } = arena.kit
    const n = Math.max(1, Math.round(w / 49)), span = w / n
    const metal = fade(0, 0, 0, 46, r.light, r.stone[0], r.stone[1], r.light)
    line(1, 1, w - 1, 1, r.light + 'd0', 2)
    line(0, 11, w, 11, r.deep, 3)
    for (let i = 0; i < n; i++) {
      at((i + 0.5) * span, 12, span / 50, 1, 0, () => {
        art('M-25 0H25V27H21Q21 15 0 5Q-21 15 -21 27H-25Z', r.stone[2], r.deep, 2)
        art('M-23 27Q-23 13 0 3Q23 13 23 27M-25 1H25', null, metal, 1.8)
        art('M-12 29Q-13 18 0 11Q13 18 12 29Z', r.deep, r.stone[0], 1)
        art('M0 15L4 22L0 28L-4 22Z', r.hue + '99')
      })
    }
    if (ground || w < 90) return
    at(w / 2, 32, 1, 1, 0, () => {
      art('M0 -20Q10 -2 43 -10Q35 1 17 0L26 6L10 6L0 28L-10 6L-26 6L-17 0Q-35 1 -43 -10Q-10 -2 0 -20Z', r.deep, metal, 2)
      art('M0 -13L8 0L0 17L-8 0Z', r.hue, r.stone[0], 2)
      glow(0, 0, 33, r.hue, 0.5)
      star(0, 0, 12)
    })
  }
  // Columns are measured in game units (480 wide).
  function column(x, top, w, r, broken) {
    const { at } = arena.kit,
      [a, b, d] = r.stone,
      h = 240 - top,
      k = w / 150,
      shaft = tint('piedra', 'fuste', r.deep, grey(b, 1.3)),
      cap = tint('piedra', 'capitel', r.deep, grey(b, 1.5))
    at(x, top, 1, 1, 0, () => {
      const pile = arena.kit.sheet(w, h, 4, () => {
        for (let y = -90 * k; y < h; y += 420 * k) c.drawImage(shaft, 0, 0, 150, 420, 0, y, w, 420 * k + 0.2)
        if (broken) {
          c.globalCompositeOperation = 'destination-in'
          c.fill(new Path2D(`M0 ${h}V7L${w * 0.13} 3L${w * 0.24} 0L${w * 0.36} 6L${w * 0.42} 11L${w * 0.58} 6L${w * 0.7} 4L${w * 0.86} 12L${w} 15V${h}Z`))
        }
      })
      c.drawImage(pile, -w / 2, 0, w, h)
      if (broken) c.drawImage(tint('piedra', 'roca' + (abs(floor(x)) % 6), r.deep, grey(b, 1.3)), 0, 0, 104, 104, w * 0.42, h - 22, 15, 15)
      else c.drawImage(cap, 0, 0, 226, 84, -w * 0.78, -w * 0.52, w * 1.56, w * 0.6)
    })
  }
  function rock(n, x, y, size, turn, dark, bright) {
    if (!usable('piedra')) return false
    arena.kit.at(x, y, size / 104, size / 104, turn, () => c.drawImage(tint('piedra', 'roca' + (n % 6), dark, bright), 0, 0, 104, 104, -52, -52, 104, 104))
    return true
  }
  function chest(x, y, open, secret) {
    if (!usable('cofres')) return false
    const [u, v, w, h] = rects.cofres[(secret ? 'secreto' : 'cofre') + (open ? '_abierto' : '')],
      k = 0.215,
      hop = open ? 1 : 1 + 0.018 * sin(tick * 0.08)
    arena.kit.at(x, y, k / hop, k * hop, 0, () => c.drawImage(files.cofres, u, v, w, h, -w / 2, -h + 3, w, h))
    return true
  }

  // Fire: sixteen painted frames that loop. `h` is its height and `x, y` its base.
  const tones = { '#7dfff0': 'cian', cian: 'cian', violeta: 'violeta' }
  function fire(x, y, h, tone = 'fuego', turn = 0, offset = 0, wide = 1) {
    if (!usable('fuego')) return false
    const [u, v, w, tall] = rects.fuego[tones[tone] || 'fuego'],
      f = floor(tick * 0.36 + offset + abs(x) * 0.37) % 16,
      k = h / 150
    arena.kit.at(x, y, k * wide * (floor(offset) % 2 ? -1 : 1), k, turn, () => c.drawImage(files.fuego, u + f * 116, v, w, tall, -w / 2, -tall + 9, w, tall))
    return true
  }
  function frame(name, t, x, y, size, turn, dark, bright, squash = 1) {
    const f = min(13, max(0, floor(t * 14)))
    arena.kit.at(x, y, size / 132, (size / 132) * squash, turn, () => c.drawImage(tint('humo', name, dark, bright, 14), f * 136, 0, 132, 132, -66, -66, 132, 132))
  }

  // Everything that flies about. Random numbers of its own: the game's dice are never touched.
  let bits = [],
    seedling = 7
  const chance = (a = 0, b = 1) => {
    seedling = (seedling * 16807) % 2147483647
    return a + (b - a) * (seedling / 2147483647)
  }
  const limit = () => (rich ? 260 : 90)
  const add = (kind, x, y, vx, vy, life, size, color, more) => {
    if (bits.length < limit()) bits.push({ kind, x, y, vx, vy, t: 0, life, size, color, spin: chance(-0.2, 0.2), turn: chance(0, tau), n: floor(chance(0, 6)), ...more })
  }
  // A stone arch between two columns
  function arch(x, r) {
    const { ink, ink2, fade } = arena.kit,
      p = new Path2D(`M${x - 34} 66Q${x + 30} 10 ${x + 96} 66L${x + 96} 44Q${x + 30} -10 ${x - 34} 44Z`)
    ink2(p, null, ink, 2)
    c.save()
    c.clip(p)
    c.drawImage(tint('piedra', 'muro', r.deep, grey(r.stone[1], 1.3)), 40, 0, 520, 288, x - 34, -4, 130, 72)
    c.fillStyle = fade(0, 10, 0, 66, r.deep + '00', r.deep + 'b0')
    c.fillRect(x - 34, -10, 130, 80)
    c.restore()
    return true
  }
  // Height of the first floor under a point, or nothing over a pit.
  function floorUnder(x, y) {
    let best = null
    for (const [u, v, w] of platforms) if (x >= u && x <= u + w && v >= y - 3 && (best === null || v < best)) best = v
    return best
  }
  function puff(x, y, n = 1, push = 0, size = 15) {
    const r = arena.realm()
    for (let i = 0; i < n; i++)
      add('humo', x + chance(-4, 4), y - chance(1, 4), push * chance(0.4, 1.2) + chance(-0.3, 0.3), -chance(0.05, 0.3), chance(22, 36), size * chance(0.7, 1.25), r.mist, { dark: r.stone[2] })
  }
  function sparks(x, y, n, color, way = 0, force = 1) {
    for (let i = 0; i < n; i++) {
      const a = way ? (way > 0 ? 0 : PI) + chance(-1.05, 1.05) : chance(0, tau),
        v = chance(1.2, 5.4) * force
      add('chispa', x, y, cos(a) * v, sin(a) * v - 0.8, chance(12, 28), chance(0.5, 1.25), i % 3 ? color : '#fff6dc')
    }
  }
  function rubble(x, y, n, force = 1) {
    for (let i = 0; i < n; i++) add('piedra', x + chance(-8, 8), y - 3, chance(-2.2, 2.2) * force, -chance(1.4, 4.2) * force, chance(40, 74), chance(3, 8.5))
  }
  function splash(x, y, color) {
    for (let i = 0; i < 26; i++) add('gota', x + chance(-9, 9), y, chance(-1.7, 1.7), -chance(1.5, 5.4), 46, chance(0.8, 2.3), color)
    add('golpe', x, y, 0, 0, 16, 46, color)
  }
  function embers(x, y, n, color, spread = 10) {
    for (let i = 0; i < n; i++) add('brasa', x + chance(-spread, spread), y + chance(-4, 4), chance(-0.35, 0.35), -chance(0.4, 1.5), chance(26, 60), chance(0.6, 1.5), color)
  }
  function strike(x, y, damage, last, color, way) {
    const big = last ? 92 : min(62, 32 + damage)
    if (last || (damage > 5 && !bits.some((b) => b.kind === 'golpe' && b.t < 6))) add('golpe', x, y, 0, 0, last ? 22 : 14, big, color)
    sparks(x, y, last ? 26 : 9 + min(12, damage * 0.4), color, last ? 0 : way, last ? 1.3 : 1)
    if (last) puff(x, y + 12, 5, 0, 30)
  }
  // The spirit of the fallen returns to the hero.
  function souls(x, y, n, color) {
    for (let i = 0; i < n; i++) add('alma', x + chance(-10, 10), y + chance(-12, 12), chance(-3.4, 3.4), chance(-3.8, 0.6), 96, chance(0.9, 1.7), color, { path: [], late: 12 + i * 2.6 })
  }

  let last = null,
    scene = null
  const seen = new WeakMap()
  function watch() {
    if (mode !== 'play' || freeze) return
    const now = route || chamber || level * 10 + 1
    if (scene !== now) {
      scene = now
      bits = []
      last = null
    }
    const h = hero,
      air = !!h.vy,
      foot = floorUnder(h.x, h.y - 1),
      grounded = !air && foot !== null
    if (last) {
      if (last.air && !air) {
        puff(h.x - 6, h.y, 2, -0.9, 13 + min(9, last.vy * 2))
        puff(h.x + 6, h.y, 2, 0.9, 13 + min(9, last.vy * 2))
        if (last.vy > 5) rubble(h.x, h.y, 3, 0.5)
      }
      if (!last.air && air && h.vy < 0) puff(h.x, h.y, 2, 0, 13)
      if (h.run && grounded && tick % 9 === 0) puff(h.x - h.dir * 6, h.y, 1, -h.dir * 0.5, 9)
      if (h.dash && !last.dash && grounded) puff(h.x - h.dir * 6, h.y, 3, -h.dir * 1.3, 17)
      if (h.dash) sparks(h.x - h.dir * 8, h.y - chance(6, 34), 1, cast[id][1], -h.dir, 0.4)
      if (h.wind && tick % 3 === 0) add('foco', h.x + h.dir * 9, h.y - 16, 0, 0, 12, 1, cast[id][1])
    }
    // Every titan leaves a trace of its own when it strikes.
    if (h.slash && h.slash <= 9 && h.slash >= 5) {
      const reach = h.x + h.dir * chance(16, 44),
        high = h.y - chance(4, 42)
      if (id === 2) embers(reach, high, 2, '#5ff5e4', 5)
      else if (id === 1) add('brasa', reach, high, h.dir * 0.4, chance(-0.4, 0.4), 34, chance(0.7, 1.4), '#cfa4ff')
      else if (id === LIA) sparks(reach, high, 1, '#ff9dbb', h.dir, 0.5)
      else if (grounded && h.slash === 7) {
        rubble(h.x + h.dir * 30, h.y, 3, 0.7)
        puff(h.x + h.dir * 28, h.y, 2, h.dir * 0.8, 15)
      }
    }
    const deep = route && h.y > 236
    if (deep && !last?.deep) splash(h.x, 236, route.sea || route.deep === 'agua' ? '#a9fff4' : route.deep === 'nubes' ? '#ffffff' : '#ffb04d')
    last = { air, vy: h.vy, dash: h.dash, deep }
    const b = boss
    if (!route && b.hp && level < 3) {
      const up = b.y < 219,
        old = seen.get(b) || {}
      if (old.up && !up) {
        puff(b.x - 9, 223, 3, -1.4, 24)
        puff(b.x + 9, 223, 3, 1.4, 24)
        rubble(b.x, 223, 5, 0.8)
      }
      if (b.lunge && tick % 2 === 0) puff(b.x - b.dir * 12, 223, 1, -b.dir, 18)
      // Light gathers in the hand before a blow.
      if (b.wind && tick % 2 === 0) {
        const a = chance(0, tau),
          x = b.x + b.dir * 14,
          y = b.y - 24
        add('chispa', x + cos(a) * 34, y + sin(a) * 34, -cos(a) * 2.6, -sin(a) * 2.6, 13, 0.8, cast[level + 3][1])
      }
      seen.set(b, { up })
    }
    // The floor bursts under eruptions, bolts and rocks.
    for (const m of marks) {
      const before = seen.get(m)
      seen.set(m, m.t)
      if (before > 0 && m.t <= 0 && !m.water) {
        const y = m.y ?? 223
        rubble(m.x, y, m.flame ? 4 : 6)
        puff(m.x, y, 3, 0, 22)
        embers(m.x, y - 8, 7, m.flame ? '#ff9a4a' : '#ffe9a0')
        if (!m.flame) sparks(m.x, y - 4, 10, '#ffe9a0')
      }
      if (m.t <= 0 && m.flame && !m.water && tick % 4 === 0) embers(m.x, (m.y ?? 223) - 30, 1, '#ffb35c', 12)
    }
    for (const s of shots) if (tick % 3 === 0) embers(s.x, s.y, 1, level === 1 ? '#8feaff' : '#ff9a4a', 3)
    for (const b of bits) {
      b.t++
      if (b.kind === 'alma') {
        const k = max(0, b.t - b.late) * 0.035,
          dx = h.x - b.x,
          dy = h.y - 22 - b.y,
          d = hypot(dx, dy) || 1
        b.path.unshift([b.x, b.y])
        b.path.length = min(b.path.length, 9)
        b.vx = b.vx * 0.92 + (dx / d) * k
        b.vy = b.vy * 0.92 + (dy / d) * k
        if (b.t > b.late + 4 && d < 11) {
          b.t = b.life
          if (!bits.some((q) => q.kind === 'foco' && q.t < 5)) add('foco', h.x, h.y - 22, 0, 0, 12, 0.9, b.color)
        }
      }
      b.x += b.vx
      b.y += b.vy
      b.turn += b.spin
      if (b.kind === 'gota') b.vy += 0.2
      if (b.kind === 'piedra') {
        b.vy += 0.24
        const f = b.vy > 0 ? floorUnder(b.x, b.y - b.vy) : null
        if (f !== null && b.y > f - 1) {
          b.y = f - 1
          b.vy *= -0.36
          b.vx *= 0.6
          b.spin *= 0.5
        }
      } else if (b.kind === 'chispa') {
        b.vx *= 0.93
        b.vy = b.vy * 0.93 + 0.12
      } else if (b.kind === 'humo') {
        b.vx *= 0.93
      } else if (b.kind === 'brasa') b.vx += sin(b.t * 0.2 + b.turn) * 0.03
    }
    bits = bits.filter((b) => b.t < b.life)
  }
  // Soft light painted once per colour: far cheaper than a new gradient for every spark.
  const halos = new Map()
  function halo(x, y, r, color, a = 1) {
    if (!halos.has(color)) {
      const p = page(64, 64),
        g = p.getContext('2d'),
        f = g.createRadialGradient(32, 32, 0, 32, 32, 32)
      f.addColorStop(0, color)
      f.addColorStop(0.35, color + '88')
      f.addColorStop(1, color + '00')
      g.fillStyle = f
      g.fillRect(0, 0, 64, 64)
      halos.set(color, p)
    }
    const old = c.globalAlpha
    c.globalAlpha = old * a
    c.drawImage(halos.get(color), x - r, y - r, r * 2, r * 2)
    c.globalAlpha = old
  }
  // Two passes: matter behind the fighters, light in front of them.
  function matter() {
    if (!usable('humo')) return
    const old = c.globalAlpha
    for (const b of bits) {
      const t = b.t / b.life
      if (b.kind === 'humo') {
        c.globalAlpha = old * 0.62 * (1 - t * 0.7)
        frame('humo', t, b.x, b.y, b.size * 1.5, b.turn * 0.3, b.dark, b.color)
      } else if (b.kind === 'piedra') {
        const r = arena.realm()
        c.globalAlpha = old * min(1, (1 - t) * 3)
        rock(b.n, b.x, b.y - b.size * 0.3, b.size, b.turn, r.stone[2], raise(r.stone[0], 1.2))
      }
    }
    c.globalAlpha = old
  }
  function lights() {
    const { line } = arena.kit,
      old = c.globalAlpha,
      glow = halo
    c.save()
    c.globalCompositeOperation = 'lighter'
    for (const b of bits) {
      const t = b.t / b.life
      if (b.kind === 'chispa') {
        c.globalAlpha = old * (1 - t * t)
        line(b.x, b.y, b.x - b.vx * 2.6, b.y - b.vy * 2.6, b.color, b.size * (1.5 - t))
      } else if (b.kind === 'gota') {
        c.globalAlpha = old * (1 - t * t) * 0.8
        line(b.x, b.y, b.x - b.vx * 1.4, b.y - b.vy * 1.4, b.color, b.size)
      } else if (b.kind === 'brasa') {
        c.globalAlpha = old * min(1, (1 - t) * 2) * (0.6 + 0.4 * sin(b.t * 0.7 + b.turn))
        glow(b.x, b.y, b.size * 5, b.color, 0.5)
        glow(b.x, b.y, b.size * 1.3, '#fff3cf', 1)
      } else if (b.kind === 'golpe' && usable('humo')) {
        c.globalAlpha = old * 0.22
        frame('golpe', t, b.x, b.y, b.size * 1.35, b.turn, '#000000', b.color)
        glow(b.x, b.y, b.size * 0.7, b.color, 0.28 * (1 - t))
      } else if (b.kind === 'foco') {
        c.globalAlpha = old * (1 - t)
        glow(b.x, b.y, 26 * b.size * (0.4 + t), b.color, 0.7)
      } else if (b.kind === 'alma') {
        c.globalAlpha = old
        b.path.forEach(([x, y], i) => glow(x, y, b.size * (2.2 - i * 0.2), b.color, 0.3 - i * 0.03))
        glow(b.x, b.y, b.size * 3.4, b.color, 0.5)
        glow(b.x, b.y, b.size * 1.3, '#ffffff', 0.9)
      }
    }
    c.restore()
  }
  // The shadow stays on the floor and shrinks while its owner is in the air.
  function shadow(o, size = 17) {
    const y = floorUnder(o.x, o.y - 1)
    if (y === null) return
    const k = max(0.25, 1 - (y - o.y) / 130)
    arena.kit.at(o.x, y + 0.8, 1, 0.16, 0, () => {
      halo(0, 0, size * 1.6 * (1.35 - 0.35 * k), '#05020c', k)
      halo(0, 0, size * (1.35 - 0.35 * k), '#05020c', 0.8 * k)
    })
  }
  // Light that falls on the stone near a body, a flame or a shot.
  function pool(x, y, color, reach, power) {
    if (!rich) return
    const f = floorUnder(x, y - 1)
    if (f === null || f - y > reach) return
    const k = 1 - (f - y) / reach
    c.save()
    c.globalCompositeOperation = 'lighter'
    arena.kit.at(x, f + 3, 1, 0.26, 0, () => halo(0, 0, reach, color, power * k))
    c.restore()
  }
  // A spire of rock with embers in its cracks.
  function spire(x, h, j) {
    if (!usable('piedra')) return false
    arena.kit.at(x, 0, 1, 1, j * 0.09, () => {
      const p = new Path2D(`M-12 2L-10 ${-h * 0.45}L-6 ${-h * 0.7}L-1 ${-h}L5 ${-h * 0.74}L8 ${-h * 0.4}L12 2Z`)
      arena.kit.ink2(p, null, arena.kit.ink, 3)
      c.save()
      c.clip(p)
      c.drawImage(tint('piedra', 'muro', '#2a0f14', '#d98a58'), 120 + j * 90, 20, 70, 260, -14, -h, 28, 104)
      const g = c.createLinearGradient(-10, 0, 10, 0)
      g.addColorStop(0, '#ffc98a66')
      g.addColorStop(0.4, '#ffc98a00')
      g.addColorStop(1, '#1a0510aa')
      c.fillStyle = g
      c.fillRect(-14, -h, 28, h + 4)
      c.restore()
      arena.kit.ink2(new Path2D(`M3 ${-h * 0.76}L0 ${-h * 0.52}L5 ${-h * 0.34}L1 ${-h * 0.1}`), null, '#ff7a2c88', 3)
      arena.kit.ink2(new Path2D(`M3 ${-h * 0.76}L0 ${-h * 0.52}L5 ${-h * 0.34}L1 ${-h * 0.1}`), null, '#ffe29a', 1.1)
    })
    return true
  }
  const pond = page(480, 65)
  // Water and lava return the scene above them, broken by the waves.
  function mirror(left) {
    if (!rich || mode === 'menu') return
    const k = canvas.width / 480,
      spans = []
    if (route) {
      const floors = platforms.filter((p) => p[1] === 223).sort((a, b) => a[0] - b[0])
      let end = left - 10
      for (const [x, , w] of [...floors, [left + 500, 0, 0]]) {
        if (x > end + 6 && x > left && end < left + 480) spans.push([max(0, end - left), min(480, x - left)])
        end = max(end, x + w)
      }
    } else if (level === 1) spans.push([0, 480])
    const top = route ? 238 : level === 1 ? (tideClock() >= 0 && tideClock() < 52 ? 191 : 236) : 300
    if (!spans.length || top > 270) return
    // One small copy of the strip above the water serves every ripple.
    const g = pond.getContext('2d')
    g.globalCompositeOperation = 'copy'
    g.drawImage(canvas, 0, max(0, top - 65) * k, 480 * k, 65 * k, 0, 0, 480, 65)
    c.save()
    c.globalCompositeOperation = 'lighter'
    for (const [a, b] of spans)
      for (let i = 0; i < 9; i++) {
        const y = top + i * 3.6
        if (y > 270) break
        c.globalAlpha = 0.34 * (1 - i / 10)
        const sway = sin(tick * 0.07 + i * 1.3) * (1 + i * 0.35)
        c.setTransform(k, 0, 0, -k, sway * k, (2 * y + 3.6) * k)
        c.drawImage(pond, a, 65 - (i + 1) * 6.5, b - a, 6.5, a, y, b - a, 3.6)
      }
    c.restore()
  }
  const move = () => bits
  return { bridge, arch, spire, mirror, usable, wall, column, chest, rock, fire, watch, matter, lights, shadow, pool, strike, souls, rubble, puff, embers, sparks, floorUnder, move, raise }
})()
