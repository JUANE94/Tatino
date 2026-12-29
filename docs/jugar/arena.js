// Trazo ilustrado del juego: herramientas de tinta, reinos, los seis personajes y sus ataques.
// reino.js dibuja con ellas los recorridos y las criaturas; pantallas.js, los menús.
// Solo dibuja: lee el estado de index.html y nunca cambia la simulación.
const arena = (() => {
  const { sin, cos, abs, min, max, round, floor, PI } = Math,
    tau = PI * 2,
    ink = '#080c1d',
    ivory = '#fff3d2',
    gold = '#ffd47c',
    U = 0.375 // The scenery is drawn on a 1280 px wide sheet; the game uses 480 units.
  const seed = (n) => sin(n * 935.38) * 0.5 + 0.5
  const realms = [
    { file: 'atrio', light: '#ffb27a', mist: '#8f2f28', hue: '#ff9a55', stone: ['#b8655a', '#54263a', '#1d0d1c'], leaf: '#7d3440', deep: '#160510', veil: '#20040d' },
    { file: 'abismo', light: '#b6f6ff', mist: '#2f86b4', hue: '#7de9ee', stone: ['#70929f', '#283c54', '#10182a'], leaf: '#44748b', deep: '#030914', veil: '#03081d' },
    { file: 'eclipse', light: '#ffe6a0', mist: '#6b4a80', hue: '#ffe08a', stone: ['#c8b0b9', '#4d4068', '#1a1530'], leaf: '#8a6f79', deep: '#0b0719', veil: '#0d0722' },
    // The three stretches of each journey. The side rooms borrow the caves and the forge.
    { file: 'rosal', light: '#b3efff', mist: '#254d8d', hue: '#6be1ff', stone: ['#7293bd', '#2a385d', '#101632'], leaf: '#38476c', deep: '#04081a', veil: '#050c26', kind: 'ruin' },
    { file: 'catacumbas', light: '#9dffe9', mist: '#1d6a70', hue: '#6df0d4', stone: ['#7d9a9b', '#2c4150', '#101a26'], leaf: '#2f7d76', deep: '#030c14', veil: '#04121b', kind: 'cave' },
    { file: 'forja', light: '#ffc46b', mist: '#93351f', hue: '#ffb04d', stone: ['#b5714a', '#4a2a2c', '#170d12'], leaf: '#8a4a2c', deep: '#120507', veil: '#1b0806', kind: 'forge' },
    { file: 'poseidon', light: '#b6f6ff', mist: '#2f86b4', hue: '#9fe4f2', stone: ['#70929f', '#283c54', '#10182a'], leaf: '#44748b', deep: '#030914', veil: '#03081d', kind: 'coast' },
    { file: 'hundida', light: '#a9fff2', mist: '#14699c', hue: '#8ff5ee', stone: ['#6fa5a8', '#234a63', '#0b1930'], leaf: '#b8517f', deep: '#020a1c', veil: '#031029', kind: 'reef' },
    { file: 'palacio', light: '#eec8ff', mist: '#43359c', hue: '#e3b1ff', stone: ['#b9a0d0', '#4a3672', '#171031'], leaf: '#8b52b8', deep: '#0b0422', veil: '#12062e', kind: 'reef' },
    // Olympus broken by Typhon
    { file: 'zeus', light: '#ffae78', mist: '#a8322c', hue: '#ff9a55', stone: ['#a3606a', '#43233a', '#170a18'], leaf: '#7d3440', deep: '#150410', veil: '#33051a' },
    // The climb to Olympus
    { file: 'jardin', light: '#ffd6f2', mist: '#b04f9e', hue: '#ffd36b', stone: ['#b892b4', '#573660', '#1d1029'], leaf: '#6f9a4a', deep: '#120620', veil: '#1b0a2c', kind: 'garden' },
    { file: 'hielo', light: '#ffffff', mist: '#a9c4ee', hue: '#a9ecff', stone: ['#dbe8fb', '#6d86b8', '#223056'], leaf: '#9fc4e6', deep: '#0b1230', veil: '#101a3c', kind: 'ice' },
    { file: 'oro', light: '#ffeab0', mist: '#8f7a34', hue: '#ffd05c', stone: ['#d9b26c', '#6b5334', '#1b1a1e'], leaf: '#8a8a3f', deep: '#0b1110', veil: '#0d1614', kind: 'gold' },
  ]
  const pictures = {}
  function picture(file) {
    if (!pictures[file]) {
      pictures[file] = new Image()
      pictures[file].src = 'arte/' + file + '.webp'
    }
    return pictures[file]
  }
  for (const r of realms) r.image = picture(r.file)
  const cover = picture('tierra'), explorer = picture('exploradora')
  const loaded = () =>
    Promise.all([...Object.values(pictures).map((i) => i.decode().catch(() => {})), document.fonts.load('600 20px Templo').catch(() => {})])
  const ready = (r) => r.image.complete && r.image.naturalWidth > 0
  // The realms of the present route, from the first to the last
  const stages = () => {
    const first = route.first ?? (route.sea ? 6 : 3)
    return route.side ? [realms[route.side.realm]] : realms.slice(first, first + 3)
  }
  const zone = (x) => (route.side ? stages()[0] : stages()[x < 810 ? 0 : x < 1610 ? 1 : 2])
  let borrowed = null
  function realm() {
    if (borrowed) return borrowed
    if (['title', 'menu', 'feats', 'controls', 'prologo'].includes(mode) && !route) return realms[practice && mode === 'menu' ? 7 : 3]
    if (lesson) return realms[3]
    if (chamber) return realms[chamber.champion === champions[0] ? 4 : 5]
    return route ? zone(hero.x) : realms[level === 3 ? 9 : level]
  }
  // Draw something with the stone and light of another realm.
  function within(r, fn) {
    const old = borrowed
    borrowed = r
    fn()
    borrowed = old
  }

  // Ink, gilding and light
  const paths = new Map()
  function art(d, fill, out, w = 2) {
    if (!paths.has(d)) paths.set(d, new Path2D(d))
    ink2(paths.get(d), fill, out, w)
  }
  function ink2(path, fill, out, w = 2) {
    if (fill) {
      c.fillStyle = fill
      c.fill(path)
    }
    if (out) {
      c.lineWidth = w
      c.lineCap = c.lineJoin = 'round'
      c.strokeStyle = out
      c.stroke(path)
      c.lineCap = 'butt'
      c.lineJoin = 'miter'
    }
  }
  function at(x, y, sx, sy, r, fn) {
    c.save()
    c.translate(x, y)
    c.rotate(r)
    c.scale(sx, sy)
    fn()
    c.restore()
  }
  function disc(x, y, w, h, fill, out, l) {
    const p = new Path2D()
    p.ellipse(x, y, w, h, 0, 0, tau)
    ink2(p, fill, out, l)
  }
  function line(x, y, u, v, color, w) {
    c.strokeStyle = color
    c.lineWidth = w
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
  }
  function fade(x, y, u, v, ...cols) {
    const g = c.createLinearGradient(x, y, u, v)
    cols.forEach((s, i) => g.addColorStop(i / (cols.length - 1), s))
    return g
  }
  function glow(x, y, r, color, a = 0.5) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    const old = c.globalAlpha
    c.globalAlpha = old * a
    c.fillStyle = g
    c.fillRect(x - r, y - r, 2 * r, 2 * r)
    c.globalAlpha = old
  }
  function star(x, y, r, color = ivory) {
    at(x, y, r, r, 0, () => art('M0 -1Q.04 -.05 .72 0Q.04 .05 0 1Q-.04 .05 -.72 0Q-.04 -.05 0 -1', color))
  }
  function halo(x, y, r, color, n) {
    at(x, y, r / 100, r / 100, tick * 0.003, () => {
      disc(0, 0, 100, 100, null, color, 1.4)
      disc(0, 0, 92, 92, null, color, 1)
      for (let i = 0; i < n; i++) {
        c.rotate(tau / n)
        line(0, 92, 0, 100, color, 2)
        if (!(i % 3)) star(0, 99, 10, color)
      }
    })
  }

  // Scenery
  // Plants repeat by the dozen: each one is painted once and then placed.
  let sprigs = new Map()
  function sprig(key, w, h, x, y, fn) {
    if (!sprigs.has(key))
      sprigs.set(
        key,
        sheet(w, h, dot * U, () => {
          c.translate(x, y)
          fn()
        }),
      )
    c.drawImage(sprigs.get(key), -x, -y, w, h)
  }
  function foliage(x, y, s, color, light, i) {
    at(x, y, s, s, 0.4 * sin(i), () => sprig(color + light, 74, 84, 34, 78, () => leaves(color, light)))
  }
  function leaves(color, light) {
      art('M0 0Q-1 -22 20 -43Q3 -20 0 0', color)
      for (let j = 0; j < 7; j++)
        at(j * j * 0.34, -j * 6, (j % 2 ? -1 : 1) * (1 - j * 0.07), 1 - j * 0.07, 0.3, () => {
          art('M0 0Q-1 -13 19 -20Q10 -17 13 -14Q11 -3 0 0', color)
          if (light) art('M0 0Q6 -12 16 -18Q4 -9 0 0', light)
        })
  }
  function bloom(x, y, h, i) {
    const sway = sin(tick * 0.02 + i) * 3,
      { hue, leaf } = realm()
    line(x, y, x + sway, y - h, leaf, 1.8)
    at(x + sway, y - h, 1, 1, sway * 0.1, () => sprig('flor' + hue, 56, 56, 28, 28, () => {
      glow(0, 0, 27, hue, 0.35)
      for (let j = 0; j < 5; j++)
        at(4 * sin(j * 1.257), 4 * cos(j * 1.257), 1, 1, -j * 1.257, () => disc(0, 0, 2.6, 5.5, hue + 'ae'))
      star(0, 0, 5)
    }))
  }
  // Each platform is painted once at screen resolution. Its flowers keep moving.
  // Layers are painted at the exact resolution of the screen and placed on whole pixels.
  let slabs = new Map(),
    dot = 4
  const snap = (x) => round(x * dot) / dot
  function measure() {
    if (dot === canvas.width / 480) return
    dot = canvas.width / 480
    slabs = new Map()
    sprigs = new Map()
    for (const r of realms) r.backdrop = r.wild = r.middle = r.frame = r.bough = null
  }
  function sheet(width, height, scale, fn) {
    const page = document.createElement('canvas'),
      screen = c
    page.width = width * scale
    page.height = height * scale
    c = page.getContext('2d')
    c.scale(scale, scale)
    fn()
    c = screen
    return page
  }
  function slab(w, ground) {
    const key = realms.indexOf(realm()) + '-' + w + '-' + ground
    if (slabs.has(key)) return slabs.get(key)
    slabs.set(key, sheet(w + 64, 245, dot * U, () => carve(w, ground)))
    return slabs.get(key)
  }
  function carve(w, ground) {
    const { stone, hue, leaf } = realm()
    c.translate(32, 42)
    if (materia.usable('puente')) return materia.bridge(w, ground, realm())
    if (materia.usable('piedra')) return materia.wall(w, ground, realm())
    c.fillStyle = fade(0, 0, 0, 96, stone[1], ink)
    c.fillRect(6, 5, w - 12, ground ? 114 : 36)
    const n = Math.ceil(w / 62),
      size = w / n
    for (let i = 0; i < n; i++) {
      const l = size * i,
        h = seed(i) * 13
      if (!ground) ink2(new Path2D(`M${l + 6} 25L${l + size - 4} 29L${l + size * 0.46} ${56 + h * 1.5}Z`), stone[2])
      for (let j = ground ? 3 : 0; j >= 0; j--) {
        const y = j * 31,
          block = new Path2D(),
          face = new Path2D()
        block.rect(l, y, size, 35)
        face.rect(l + 1.5, y + 1, size - 3.5, 30)
        ink2(block, ink)
        const lit = seed(i * 5 + j * 3 + w)
        ink2(face, j ? stone[2] : fade(0, y, 0, y + 31, stone[0], stone[1], stone[2]))
        c.fillStyle = (lit > 0.5 ? stone[0] : ink) + (j ? '1c' : '2e')
        c.fill(face)
        c.save()
        c.clip(face)
        // Chips and pores, denser towards the bottom of each block
        for (let k = 0; k < 26; k++) {
          const u = l + seed(k * 3 + i * 17 + j) * size,
            v = y + 4 + 27 * seed(k * 11 + i + j * 5) ** 0.7,
            z = 0.8 + seed(k + i * 9) * 2.6
          disc(u, v, z * 1.5, z * 0.7, (k % 3 ? ink : stone[0]) + '38')
        }
        c.restore()
        if (!j) {
          // Greek key along the front of the stone
          const q = size / 6
          for (let k = 0; k < 6; k++) {
            const u = l + k * q + 1.5
            ink2(new Path2D(`M${u} 23V13H${u + q * 0.78}V20H${u + q * 0.36}V17`), null, ink + 'aa', 2.6)
            ink2(new Path2D(`M${u} 22.4V12.4H${u + q * 0.78}V19.4H${u + q * 0.36}V16.4`), null, hue + '66', 1.1)
          }
        }
        ink2(new Path2D(`M${l + 2} ${y + 2}h${size - 5}l-6 5 -19 1 -3 4 -14 -4 -10 3Z`), stone[0] + (j ? '22' : '92'))
        ink2(new Path2D(`M${l + 11 + h} ${y + 3}l5 8 -4 5 9 11`), null, ink, 1.6)
      }
      c.fillStyle = hue
      c.fillRect(l + 3, 0, size - 5, 1.8)
      c.fillStyle = hue + '44'
      c.fillRect(l + 1, 26, size - 3, 1)
    }
    for (let i = 0; i < w / 3; i++) {
      const x = seed(i + 8) * w,
        b = seed(i + 45)
      ink2(new Path2D(`M${x} 1q1 -6 ${b * 12 - 6} ${-b * 18}q5 9 3 ${b * 18}`), fade(0, -16, 0, 1, i % 5 ? leaf : hue, stone[2]))
    }
    for (let i = 0; !ground && i < w / 21; i++) {
      const x = seed(i + 160) * w,
        h = 13 + seed(i + 28) * 50
      ink2(new Path2D(`M${x} 17Q${x + 12} 30 ${x} ${30 + h}`), null, ink, 2)
      for (let j = 0; j < h / 7; j++)
        at(x + 5 + (j % 2 ? 3 : -3), 23 + j * 7, 1, 1, j % 2 ? 1 : -1, () => {
          ink2(new Path2D('M0 -9Q7 -3 4 4L0 11L-4 4Q-7 -3 0 -9Z'), j % 3 ? leaf : stone[2], ink, 1)
          ink2(new Path2D('M0 -8Q6 -2 0 10Z'), hue + '26')
        })
    }
  }
  function platform(x, y, w) {
    const ground = y === 223,
      size = round(w / U)
    const page = slab(size, ground)
    c.drawImage(page, x - 32 * U, y - 42 * U, page.width / dot, page.height / dot)
    at(x, y, U, U, 0, () => {
      if (!ground && rich) glow(size / 2, min(49, size * 0.12), 33, '#64eaff', 0.36 + 0.18 * sin(tick * 0.05 + x))
      for (let i = 0; i < size / 138; i++) {
        const u = seed(i * 13 + 2 + (ground ? 0 : round(x))) * (size - 40) + 10
        foliage(u, 0, 0.5, ink, realm().leaf, i)
        if (i % 2 === 0) bloom(u + 6, 0, 18 + seed(i + 9) * 15, i)
      }
    })
  }
  function backdrop(r, x, y = -6) {
    if (!ready(r)) {
      c.fillStyle = fade(0, 0, 0, 270, r.stone[1], r.deep)
      c.fillRect(-20, -20, 520, 310)
      return
    }
    r.backdrop ||= sheet(570, 321, dot, () => {
      c.imageSmoothingQuality = 'high'
      // Leave space for the level medallion above the eclipse.
      const top = r === realms[2] ? 29 : 0
      if (top) c.drawImage(r.image, 0, 0, r.image.naturalWidth, 1, 0, 0, 570, top)
      c.drawImage(r.image, 0, top, 570, 321 - top)
      if (r.kind === 'ruin') {
        c.fillStyle = fade(0, 0, 0, 300, r.deep + '60', r.deep + '00', r.deep + '40')
        c.fillRect(0, 0, 570, 321)
      }
      if (r === realms[1] || r === realms[2]) {
        c.fillStyle = fade(0, 0, 0, 280, ink + 'b0', r.veil + '30', r.veil + '80')
        c.fillRect(0, 0, 570, 321)
      }
      c.fillStyle = fade(0, 6, 0, 276, r.veil + '40', r.veil + '00', r.veil + '18', r.veil + '9c')
      c.fillRect(0, 0, 570, 321)
      // The corners darken with the picture, so no full-screen layer is needed on top.
      const shade = c.createRadialGradient(285, 131, 118, 285, 131, 300)
      shade.addColorStop(0, r.deep + '00')
      shade.addColorStop(1, r.deep + '8a')
      c.fillStyle = shade
      c.fillRect(0, 0, 570, 321)
    })
    let page = r.backdrop
    if (furia.full()) {
      page = r.wild ||= sheet(570, 321, dot, () => {
        c.drawImage(r.backdrop, 0, 0, 570, 321)
        c.translate(0, 6)
        furia.veil(1, level)
      })
    }
    c.drawImage(page, snap(x), snap(y), page.width / dot, page.height / dot)
  }
  // The moths follow the current of air at two distances from the camera.
  function moths(scroll) {
    for (let i = 0; i < 13; i++) {
      const t = tick * 0.019 + i * 7.3, near = i % 3 === 0
      const u = i * 118 + 10 * t + 19 * sin(t) - scroll * (near ? 0.72 : 0.23)
      const x = ((u % 552 + 552) % 552) - 36
      const y = 124 + 51 * sin(t * 0.64) + 10 * cos(t * 1.7) + 3 * sin(t * 4.5)
      const k = near ? 0.63 : 0.34
      at(x, y, k, k, 0.3 + 0.45 * sin(t * 1.6), () => {
        glow(0, 0, 21, '#57dfff', 0.46)
        for (const dir of [-1, 1]) {
          at(0, 0, dir * (0.59 + 0.4 * cos(8 * t)), 1, dir * 0.23, () => {
            art('M0 0Q2 -7 10 -9Q9 -3 4 -1Q10 1 4 5Q0 4 0 0Z', '#7feaffaa', '#d2fbff', 0.7)
            art('M0 1L7 -6L1 0L4 3Z', '#eeffff')
          })
        }
      })
    }
  }
  function motes(r, scroll = 0) {
    if (rich && (r.kind === 'ruin' || r.kind === 'garden' || mode === 'title' || mode === 'menu')) moths(scroll)
    const calm = r.kind ? !['ruin', 'forge', 'gold', 'ice'].includes(r.kind) : level > 0
    at(0, 0, U, U, 0, () => {
      for (let i = 0; i < 70; i++) {
        const x = ((((i * 339.7 + tick * (0.05 + (i % 4) * 0.12) - scroll * (1 + (i % 3) * 0.6)) % 1400) + 1400) % 1400) - 65,
          y = 715 - ((i * 87.1 + tick * (0.12 + (i % 5) * (calm ? 0.1 : 0.28))) % 720)
        c.globalAlpha = 0.5 + 0.38 * sin(tick * 0.028 + i)
        if (i % 6 === 0) {
          glow(x, y, 14, r.hue)
          star(x, y, 4.5)
        } else if (r.kind === 'reef') disc(x, y, 2 + (i % 3) * 2, 2 + (i % 3) * 2, null, r.hue, 1.2)
        else disc(x, y, (i % 3) + 1, 1.6, r.hue)
      }
      c.globalAlpha = 1
    })
  }
  // Paint every layer of a journey before it starts, so entering a new zone never stalls.
  function prepare() {
    measure()
    const list = route ? stages() : [realm()]
    for (const r of list) {
      foreground(r)
      backdrop(r, 0)
      if (route) reino.middle(r)
    }
    for (const [x, y, w] of platforms) within(route ? zone(x + w / 2) : realm(), () => slab(round(w / U), y === 223))
  }
  function sky() {
    const r = realm()
    backdrop(r, -45 + (hero ? (240 - hero.x) * (lesson ? 0.06 : 0.16) : 0))
    // Zeus answers from the clouds between attacks.
    if (r === realms[2] && tick % 260 < 9) {
      c.fillStyle = '#fff2c2' + (tick % 4 < 2 ? '26' : '10')
      c.fillRect(-8, -8, 496, 286)
    }
    luz.fog(r, hero ? hero.x * 0.3 : 0)
    motes(r)
  }
  // Silhouettes at the very front. Keep the centre clear for combat.
  function bough(r) {
    return (r.bough ||= sheet(98, 94, dot, () => {
      const edge = r.stone[0] + '88'
      art('M0 94V0H98Q78 3 65 13Q69 9 68 6Q43 10 34 31L36 21Q19 27 17 42L24 37Q8 54 11 67L6 61Z', r.deep)
      art('M0 73Q12 21 51 18Q71 16 81 0M5 46Q39 50 42 21Q46 6 55 0', null, r.deep, 2)
      art('M7 56Q24 19 52 19Q71 17 82 0', null, edge, 0.6)
      for (const [x, y, a] of [[12,46,2],[16,39,0.2],[26,45,2.4],[36,38,1.3],[43,26,2.5],[53,18,1.2],[66,15,2],[74,9,1.5]]) {
        at(x, y, 1, 1, a, () => {
          art('M0 0Q5 -8 17 -5Q12 -4 9 0Q6 4 0 0M0 0L6 7L5 2Z', r.deep)
          art('M1 0Q7 -4 13 -4', null, edge, 0.5)
        })
      }
      line(21, 46, 21, 65, r.deep, 1)
      for (const y of [51, 56, 61]) disc(21, y, 1.3, 1.3, r.deep)
      at(21, 71, 1, 1, 0, () => {
        art('M0 -10L6 0L3 6L0 14L-3 6L-6 0Z', r.deep, ink, 1)
        art('M0 -6L3 0L0 7L-3 0Z', r.hue, edge, 0.8)
        glow(0, 0, 19, r.hue, 0.6)
        star(0, 0, 5)
      })
    }))
  }
  function foreground(r = realm()) {
    const { deep, leaf } = r
    r.frame ||= sheet(480, 82, dot, () => {
      c.translate(0, -188)
      c.scale(U, U)
      c.fillStyle = fade(0, 585, 0, 720, deep + '00', deep)
      c.fillRect(0, 585, 1280, 135)
      for (let i = 0; i < 26; i++) {
        const x = ((i * 179 + 3100) % 1450) - 80
        if (x > 350 && x < 930) continue
        foliage(x, 752, 1 + seed(i) * 0.8, deep, leaf + '55', i)
      }
    })
    c.drawImage(r.frame, 0, 188, 480, 82)
  }
  function canopy(r) {
    if (rich) {
      const shift = route ? 5 * sin(route.camera / 98) : 0
      for (const d of [1, -1]) {
        at((d === 1 ? 0 : 480) - 6 * d + shift, 0, d, 1, 0, () => {
          c.drawImage(bough(r), 0, 0, 98, 94)
          glow(21, 71, 24, r.hue, 0.18 + 0.12 * sin(tick * 0.047 + d))
        })
      }
    }
  }

  // The six fighters stand on (0, 0), face right and measure about 110 px before scaling.
  // hold() turns the simulation's windup, strike and recovery into a weapon angle.
  function pose(o, god, self = o) {
    const strike = god ? o.cast : o.slash,
      t = god ? (o.charge || 0) / 11 : 1 - (o.slash || 0) / 11,
      swing = min(1, t * 2.2)
    const p = {
      run: !!o.run && !o.dash,
      air: !!o.vy,
      step: o.step || 0,
      dash: !!o.dash,
      wind: !!o.wind,
      strike: !!strike,
      swing: strike ? swing : 0,
      back: !god && o.style === 1,
      ghost: o.t !== undefined && !god,
      casting: !god && spell && spell.age < 16 && o === hero,
      hold(rest, up, down) {
        const { up: u, down: d } = this.m
        return (rest + 0.05 * sin(tick * 0.05)) * (1 - u - d) + up * u + down * d
      },
    }
    p.m = animar.of(self, p)
    return p
  }
  function legs(p, color, gap = 8) {
    for (const d of [-1, 1])
      at(gap * d, -25, 1.15, 1.1, p.run ? d * 0.85 * sin(p.step) : p.air ? d * 0.6 : p.strike ? d * -0.4 : 0.15 * d, () => {
        art('M-6 -5L-5 19Q-2 24 11 22Q14 19 6 16L7 -7', ink, ink, 3)
        art('M-5 8L6 6M-5 12L5 10', null, color, 2)
      })
  }
  function cape(p, colors, length) {
    const drop = p.run || p.air || p.dash ? 4 : 32
    colors.forEach((color, j) => {
      const path = new Path2D()
      for (let k = 0; k <= 36; k++) {
        const t = (k > 18 ? 36 - k : k) / 18,
          x = -4 - t * (length - j * 20),
          y = -60 + (drop + j * 12) * t + (9 + j * 3) * sin(5 * t - tick * 0.12 + j) * t + (k > 18 ? 0 : 26 - 6 * t)
        if (k) path.lineTo(x, y)
        else path.moveTo(x, y)
      }
      ink2(path, color, ink, 3)
    })
  }
  function bob(p) {
    return -abs(sin(p.step)) * 5 * p.m.run - (1 + sin(tick * 0.06) * 2) * (1 - p.m.run)
  }
  function eye(x, y, color) {
    disc(x, y, 4.2, 5.4, color)
    glow(x, y, 16, color, 0.85)
  }
  function fist(p, x, y, color, r = 8) {
    disc(x, y, r, r, color, ink, 3)
    if (p.wind || p.casting) {
      glow(x, y, 46, ivory, 0.9)
      star(x, y, 22)
    }
  }
  const FACE =
    'M-22 8Q-32 -19 -8 -24C11 -29 24 -19 27 -3L19 17L-2 22Z'

  const draw = [
    function atlas(p) {
      if (!p.ghost) {
        glow(0, -60, 100, '#ff8a3d', 0.35)
        at(-14, -84, 1, 1, tick * 0.004, () => {
          disc(0, 0, 47, 47, '#2a1220aa', '#ffb469', 2.5)
          for (const w of [16, 34]) disc(0, 0, w, 47, null, '#ffb469', 1.5)
          line(-47, 0, 47, 0, '#ffb469', 1.5)
          star(0, -47, 9, ivory)
        })
      }
      legs(p, '#d98a4a', 12)
      cape(p, ['#d8622c', '#8f3322'], 88)
      // Back gauntlet, torso of slate and bronze
      disc(-22, -32, 12, 12, '#7b4630', ink, 3.5)
      art('M-30 -62Q-34 -34 -26 -16L-8 -10L10 -10L26 -17Q34 -40 24 -63Z', '#51302f', ink, 4)
      art('M-22 -56Q-24 -38 -4 -34Q18 -36 20 -56Z', '#c8743c', ink, 2.5)
      art('M-20 -26L-6 -20L8 -20L22 -27M-2 -54V-36', null, gold, 2.4)
      star(0, -46, 8)
      disc(-24, -60, 14, 12, '#d98a4a', ink, 3.5)
      art('M-34 -62L-22 -70L-13 -61', null, gold, 2)
      at(0, -76, 1.08, 1.08, sin(tick * 0.05) * 0.03, () => {
        art(FACE, ink, ink, 4)
        art('M-26 14C-38 -26 4 -40 25 -16L30 -5L9 -8L-1 -2L-4 18L-17 15Z', fade(-13, -28, 4, 13, '#ffe0a8', '#d98a4a', '#7b4630'), ink, 3)
        // A broken crown of mountain rock
        art('M-25 -14L-31 -30L-20 -30L-17 -44L-5 -34L4 -48L11 -32L23 -36L21 -15Q0 -34 -25 -14Z', '#8a5647', ink, 3)
        art('M-19 -29L-15 -38M-3 -33L3 -42M12 -31L20 -33', null, '#ffb469', 2)
        art('M-6 9Q6 14 18 9L16 23L6 30L-6 24Z', '#7b4630', ink, 2.5)
        eye(10, 1, '#ffbe62')
      })
      const reach = p.strike ? 34 * sin(p.swing * PI * 0.5) : p.wind ? -20 : 0
      const lift = p.casting ? -40 : p.back && p.strike ? -18 * p.swing : 0
      at(22 + reach, -36 + lift, 1, 1, p.strike ? 0 : 0.1, () => {
        art('M-20 -9L4 -13V13L-20 8Z', '#c8743c', ink, 3)
        art('M-4 -17L12 -20L25 -10L26 9L14 19L-4 16L-9 0Z', '#9a5a3d', ink, 3.5)
        art('M0 -10L12 -13L20 -5M1 10L14 11', null, '#ffb469', 2.4)
        fist(p, 7, 0, gold, 5)
      })
    },
    function cronos(p) {
      if (!p.ghost) {
        halo(-6, -64, 62, '#c9a2ff', 12)
        glow(0, -60, 95, '#8a55e8', 0.4)
      }
      legs(p, '#a98bd8')
      cape(p, ['#9a63f2', '#5a2ba8', '#341a6e'], 112)
      art('M-17 -56Q-22 -34 -34 -18Q-22 -13 -14 -17L-8 -10L0 -17L10 -9L22 -17L15 -52Z', '#2b1c55', ink, 3.5)
      art('M-9 -50Q-8 -34 -18 -19L-3 -23L12 -20L6 -48Z', '#5636a0')
      art('M-30 -20L-14 -23L0 -21L20 -21', null, gold, 1.8)
      art('M-6 -40H8L2 -32L8 -24H-6L0 -32Z', ivory, ink, 2)
      art('M-22 -58L15 -60Q26 -54 15 -45Q0 -40 -18 -46Q-27 -51 -22 -58Z', '#8d5bea', ink, 3)
      disc(9, -48, 5.5, 5.5, gold, ink)
      at(0, -72, 1.05, 1.05, sin(tick * 0.055) * 0.04, () => {
        art('M6 -22C-14 -44 -34 -24 -60 -30Q-46 -18 -36 -16Q-50 -10 -62 -12Q-46 2 -30 0Q-38 8 -48 10Q-28 18 -12 8Z', '#e9e2ff', ink, 3.2)
        art('M-52 -27Q-30 -20 -12 -23M-52 -10Q-34 -7 -20 -9', null, '#a88fdb', 2.4)
        art(FACE, ink, ink, 4)
        art('M-23 13C-37 -26 4 -40 23 -16L30 -6L9 -9L-1 -3L-4 17L-16 12Z', fade(-13, -28, 4, 13, '#ffffff', '#ddd2fb', '#8f7ac9'), ink, 3)
        art('M-16 8L-13 -8L-5 -6L9 -14L24 -10', null, gold, 2.2)
        art('M-14 -22Q-26 -40 -14 -54Q-10 -36 2 -29ZM8 -28Q14 -48 32 -50Q22 -38 22 -22Z', gold, ink, 3)
        eye(10, 2, '#d9b3ff')
        star(0, -20, 7, '#c08bff')
      })
      at(15, -34, 1, 1, p.hold(0.1, -1.5, 1.1), () => {
        line(-14, 5, 42, -10, ink, 8)
        line(-14, 5, 42, -10, gold, 3.5)
        art('M34 -12Q66 -8 74 -40Q70 -62 46 -68Q62 -52 58 -38Q54 -24 32 -20Z', ivory, ink, 3)
        art('M40 -15Q62 -16 66 -40', null, '#b48cf5', 2)
        fist(p, 0, 0, '#6b4bb8')
      })
    },
    function prometeo(p) {
      if (!p.ghost) glow(0, -64, 95, '#2fe6d4', 0.38)
      legs(p, '#59cfc1', 7)
      cape(p, ['#23b8ad', '#0f6f78'], 104)
      art('M-15 -56Q-16 -36 -27 -17L-12 -20L-5 -11L4 -19L14 -12L18 -20L13 -54Z', '#173a4c', ink, 3.5)
      art('M-8 -50L-3 -22L9 -22L6 -49Z', '#2b6b7a')
      art('M-18 -27Q0 -20 16 -27M1 -47V-26', null, gold, 2)
      art('M-20 -57L14 -59Q22 -53 13 -45L-15 -46Q-26 -50 -20 -57Z', '#3ad6c6', ink, 3)
      at(0, -72, 1, 1, sin(tick * 0.06) * 0.04, () => {
        // Living fire instead of a helmet crest
        const a = 5 * sin(tick * 0.16),
          b = 5 * sin(tick * 0.13 + 2),
          outer = new Path2D(
            `M-24 -4Q-46 -14 ${-50 + a} -36Q-36 -30 -31 -34Q-38 -52 ${-22 + b} -66Q-20 -50 -9 -47Q-8 -64 ${8 + a} -76Q6 -56 17 -48Q24 -52 ${28 + b} -60Q34 -34 22 -14Z`,
          )
        ink2(outer, '#27c9bb', ink, 3.2)
        ink2(new Path2D(`M-18 -10Q-30 -26 ${-20 + b * 0.6} -46Q-14 -36 -5 -36Q0 -48 ${5 + a * 0.6} -56Q6 -40 15 -34Q22 -26 16 -14Z`), '#b6fff0')
        art(FACE, ink, ink, 4)
        art('M-23 13C-35 -26 4 -34 23 -15L29 -5L8 -8L-2 -2L-5 17L-16 12Z', fade(-13, -28, 4, 13, '#fff0cf', '#eec48e', '#a76d58'), ink, 3)
        art('M-19 -10Q0 -25 23 -13', null, gold, 3.4)
        star(8, -19, 6)
        eye(10, 2, '#8dfff0')
      })
      // Titan's chain, broken at the wrist
      disc(-17, -31, 6, 6, '#eec48e', ink, 2.5)
      for (let i = 0; i < 3; i++) disc(-20 - i * 3, -21 + i * 8 + sin(tick * 0.08 + i), 3, 4.5, null, '#c9d3dd', 2.4)
      at(15, -36, 1, 1, p.hold(0.05, -1.4, 1.1), () => {
        const f = 4 * sin(tick * 0.2)
        line(-14, 4, 26, -7, ink, 9)
        line(-14, 4, 26, -7, '#b87343', 4.5)
        glow(48, -18, 40, '#3dffe6', 0.7)
        ink2(new Path2D(`M22 -14Q34 -34 ${76 + f} -36Q62 -28 66 -20Q74 -20 ${82 - f} -22Q62 0 25 1Z`), '#2fd8c9', ink, 3)
        ink2(new Path2D(`M28 -10Q42 -24 ${66 + f} -29Q50 -14 ${62 - f} -14Q46 -4 28 -3Z`), '#e6fffa')
        fist(p, 0, 0, '#eec48e', 7)
      })
    },
    function ares(p) {
      glow(0, -66, 115, '#ff3b35', 0.38)
      // Broken spears planted behind his back
      for (const d of [-0.62, -0.2, 0.3])
        at(-8, -52, 1, 1, d, () => {
          line(0, 0, 0, -78, ink, 7)
          line(0, 0, 0, -78, '#8c3a35', 3)
          art('M-7 -76L0 -102L7 -76L0 -70Z', '#d6b7a0', ink, 3)
        })
      legs(p, '#c2443c', 11)
      cape(p, ['#e23a3b', '#a01b33', '#5d1028'], 126)
      art('M-28 -66Q-32 -34 -34 -15L-20 -20L-12 -8L-2 -19L9 -8L18 -20L30 -14Q32 -40 23 -66Z', '#3a1526', ink, 4)
      art('M-20 -60Q-24 -40 -6 -31Q18 -35 19 -60Z', '#a63232', ink, 3)
      art('M-14 -52L0 -44L14 -53M-12 -44L0 -37L11 -44', null, gold, 2.6)
      at(-24, -62, 1, 1, 0, () => {
        art('M-17 8L-22 -8L-8 -14L-6 -26L4 -14L14 -8L11 8Z', '#7c2430', ink, 3.5)
        art('M-13 2L-3 -5L8 1', null, gold, 2.4)
      })
      at(0, -88, 1.16, 1.16, sin(tick * 0.05) * 0.03, () => {
        const w = 4 * sin(tick * 0.1)
        ink2(new Path2D(`M18 -28Q4 -62 -30 -50Q-60 -38 ${-58 + w} 6Q-50 0 -46 4Q-48 18 ${-54 + w} 26Q-30 18 -20 -8Q-14 -24 18 -28Z`), '#e8302f', ink, 3.5)
        art('M8 -40Q-12 -52 -32 -38Q-46 -26 -48 -8M2 -33Q-16 -40 -28 -28Q-36 -18 -36 -4', null, '#ff8a5c', 2.6)
        art(FACE, ink, ink, 4)
        art('M-25 20C-38 -26 6 -44 26 -16L31 0L25 24L15 28L17 8L9 -4L-1 -3L-2 26L-14 22Z', fade(-13, -28, 6, 20, '#f2c9a0', '#b3573f', '#4d1c28'), ink, 3.2)
        art('M-17 14L-15 -6L-5 -11L10 -10L26 -6', null, gold, 2.4)
        eye(9, 4, '#ff6a4a')
      })
      // Shield on the far arm, serrated sword in front
      if (!p.strike)
        at(27, -30, 0.72, 1, 0, () => {
          disc(0, 0, 25, 25, '#7c2430', ink, 4)
          disc(0, 0, 18, 18, null, gold, 2.6)
          star(0, 0, 15, '#ffb27a')
        })
      at(18, -46, 1.12, 1.12, p.hold(-0.6, -1.25, 0.75), () => {
        art('M8 -8L60 -13L66 -21L72 -12L84 -14L90 -21L108 -2L88 9L14 9Z', fade(0, -14, 0, 9, '#ffeed8', '#c98b78', '#7a3340'), ink, 3.5)
        art('M16 0L94 -3', null, '#ff5a41', 2.6)
        art('M4 -18L13 -14V15L4 19Z', gold, ink, 3)
        line(-14, 0, 4, 0, ink, 9)
        fist(p, -3, 0, '#a63232', 9)
      })
    },
    function poseidon(p) {
      halo(-8, -78, 70, '#63e8f0', 18)
      glow(0, -60, 115, '#1fb6d8', 0.42)
      legs(p, gold)
      cape(p, ['#27a9cf', '#12608f', '#0b3560'], 124)
      art('M-24 -66Q-30 -34 -36 -16Q-24 -10 -15 -16L-6 -8L4 -16L14 -8L28 -17L22 -62Z', '#103a5c', ink, 4)
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 4; i++) disc(-13 + i * 9 + (r % 2) * 4, -44 + r * 9, 5.5, 5.5, ['#3bb3c4', '#26849f', '#1a5f80'][r], ink, 1.4)
      art('M-27 -68L20 -70Q34 -62 20 -50Q0 -44 -22 -51Q-34 -58 -27 -68Z', '#d99a4c', ink, 3.5)
      art('M-34 -62Q-32 -78 -14 -72Q-10 -58 -20 -50Q-32 -50 -34 -62Z', gold, ink, 3.5)
      star(-21, -61, 8)
      at(0, -88, 1.2, 1.2, sin(tick * 0.045) * 0.04, () => {
        art('M4 -22C-16 -40 -30 -26 -50 -34Q-42 -18 -34 -14Q-46 -8 -56 -12Q-44 6 -28 4Q-34 14 -42 16Q-20 24 -8 10Z', '#5fe3e0', ink, 3)
        art(FACE, '#08152a', ink, 4)
        art('M-23 11C-34 -26 6 -40 23 -16L29 -5L9 -8L-1 -2L-4 14L-16 12Z', fade(-13, -28, 4, 13, '#ffedb8', '#dda053', '#8b4f36'), ink, 3)
        art('M-17 -24L-22 -52L-7 -37L2 -60L10 -37L25 -50L19 -22Q2 -34 -17 -24Z', gold, ink, 3)
        disc(2, -33, 4, 5, '#9cf4ff', ink, 1.5)
        art('M-6 8Q4 14 12 9Q22 10 26 4Q30 20 22 30Q20 24 16 27Q16 40 6 46Q8 36 2 34Q-4 40 -10 38Q-4 28 -10 22Z', '#7ef3ea', ink, 3)
        art('M2 16Q6 26 4 34M12 15Q16 22 14 28', null, '#2a9fb4', 2.2)
        eye(9, 0, '#9cf4ff')
      })
      at(26, -38, 1, 1, p.hold(0.12, -0.45, 1.35), () => {
        line(0, 44, 0, -84, ink, 10)
        line(0, 44, 0, -84, gold, 4.5)
        art('M-4 -78Q-28 -82 -26 -124L-17 -108Q-14 -94 -5 -94L-6 -122L0 -142L6 -122L5 -94Q14 -94 17 -108L26 -124Q28 -82 4 -78Z', fade(0, -140, 0, -78, '#f4ffff', '#6fe6ee', '#2a8fae'), ink, 3.5)
        star(0, -84, 12)
        fist(p, 0, 0, '#d99a4c', 9)
      })
    },
    function zeus(p) {
      // He never touches the ground: the robe ends in storm cloud.
      glow(0, -64, 135, '#ffcf5a', 0.42)
      at(-4, -92, 1, 1, tick * 0.004, () => {
        disc(0, 0, 56, 56, null, gold, 2.5)
        disc(0, 0, 49, 49, null, gold, 1.2)
        for (let i = 0; i < 16; i++) {
          c.rotate(tau / 16)
          art(i % 2 ? 'M-3.5 -58L0 -72L3.5 -58Z' : 'M-5 -58L0 -88L5 -58Z', gold, ink, 2)
        }
      })
      cape(p, ['#f0b64b', '#a8683a', '#5a3557'], 118)
      art('M-25 -66Q-30 -30 -46 -6Q-30 -12 -24 2Q-14 -10 -6 6Q4 -9 12 3Q20 -10 38 -4Q28 -34 22 -66Z', '#f7ecd3', ink, 4)
      art('M-24 -60L20 -28Q26 -16 32 -9M-20 -46L10 -16M-14 -30L-18 -8', null, '#b99a86', 2.6)
      art('M-28 -66L-14 -70L24 -34L20 -22Z', '#6a4a8f', ink, 3)
      art('M-24 -25L22 -29L23 -20L-26 -16Z', gold, ink, 2.6)
      for (let i = 0; i < 6; i++)
        disc(-38 + i * 15, 4 + 3 * sin(tick * 0.05 + i * 2), 13, 9, i % 2 ? '#5b4a85' : '#77659f', ink, 2.6)
      for (let i = 0; i < 5; i++) disc(-29 + i * 15, 1 + 3 * sin(tick * 0.05 + i * 2), 11, 7, '#9c8abd')
      art('M-35 -62Q-32 -80 -13 -73Q-10 -58 -20 -51Q-33 -50 -35 -62Z', gold, ink, 3.5)
      at(0, -92, 1.2, 1.2, sin(tick * 0.045) * 0.04, () => {
        art('M2 -24C-18 -42 -38 -30 -52 -22Q-42 -16 -36 -12Q-48 -2 -54 6Q-38 6 -32 4Q-34 14 -40 22Q-18 22 -8 8Z', '#fffaf0', ink, 3)
        art('M-44 -21Q-28 -20 -14 -20M-44 2Q-30 -2 -22 -6', null, '#c7b6cf', 2.4)
        art(FACE, '#1b1130', ink, 4)
        art('M-23 11C-34 -26 6 -38 23 -16L29 -5L9 -8L-1 -2L-4 14L-16 12Z', fade(-13, -28, 4, 13, '#ffe9cb', '#dba47c', '#96604f'), ink, 3)
        // Golden laurel
        for (let i = 0; i < 7; i++)
          at(-22 + i * 7.5, -14 - 13 * sin((i + 0.6) * 0.44), 0.62, 0.62, -0.9 + i * 0.3, () => art('M0 6Q-12 -10 0 -26Q12 -10 0 6Z', gold, ink, 3.4))
        art('M-8 7Q4 13 12 8Q22 10 27 3Q34 20 25 32Q22 27 19 30Q20 46 8 58Q9 45 3 42Q-5 48 -12 44Q-5 32 -12 24Z', '#fffaf0', ink, 3)
        art('M0 17Q6 28 4 40M11 15Q17 26 14 38', null, '#c7b6cf', 2.4)
        eye(9, 0, '#fff0a0')
      })
      at(44, -46, 1, 1, p.hold(0.3, -0.12, 1.7), () => {
        glow(0, -40, 60, '#ffe270', 0.7)
        art('M-6 34L4 6L-9 8L3 -34L-9 -32L12 -92L8 -48L20 -50L7 -8L18 -10Z', '#fff6c9', ink, 3.5)
        art('M0 14L10 -10L-1 -7L9 -42L0 -40', null, '#ffb937', 3)
        fist(p, 3, -5, '#dba47c', 9)
      })
    },
  ]
  // Lía comes from Ecos del Olympo: pale helm, bronze crest and a long red veil.
  const wardrobe = {
    '': { veil: ['#ec4e4c', '#a52a40'], eye: '#9ff4ff' },
    marmol: { veil: ['#dcdce2', '#9196a4'], eye: '#ffffff' },
    oro: { veil: ['#ffcb5c', '#b46d20'], eye: '#fff3b5' },
    noche: { veil: ['#5d45d8', '#2c2080'], eye: '#ff9ed0' },
  }
  draw[LIA] = (p) => {
    const k = wardrobe[retos.look(LIA)],
      { m } = p,
      spread = max(0, min(1, (m.cape + 0.2) / 0.85))
    if (!p.ghost) glow(0, -62, 92, '#ff8fb0', 0.34)
    const art4 = piezas.lia()
    if (!art4) return
    const { image, rig, part } = art4,
      nod = 0.04 * sin(tick * 0.055) + 0.1 * m.hit - 0.12 * m.wind - 0.3 * m.rot + m.kick
    part(image, rig.boot, -7, art4.foot(p, -1) + 2, art4.swing(p, -1))
    k.veil.forEach((color, j) => {
      const path = new Path2D(),
        end = -46 - 62 * spread + j * 12,
        fall = 50 - 44 * spread - j * 5
      for (let i = 0; i <= 36; i++) {
        const back = i > 18,
          t = (back ? 36 - i : i) / 18,
          wave = (4 + 9 * t) * t * sin(5.2 * t - m.phase * 1.3 + j * 0.7),
          x = -8 + end * t + (back ? 5 * (1 - spread) : 0),
          y = -57 + fall * t ** (1.5 - spread * 0.5) + wave + (back ? 12 + 9 * t : 0)
        if (i) path.lineTo(x, y)
        else path.moveTo(x, y)
      }
      path.closePath()
      ink2(path, color, ink, 3)
    })
    part(image, rig.boot, 6, art4.foot(p, 1) + 2, art4.swing(p, 1))
    part(image, rig.tunic, -1, -36, 0.07 * m.hit + 0.08 * m.run, 1, art4.breath())
    if (art4.armour) at(0, -39, 1.15, 1, 0.07 * m.hit + 0.08 * m.run, () => ornamentos.cuirass(c, art4.armour))
    at(0, -73, 1, 1, nod, () => {
      const rush = 26 * m.run + 9 * m.fall
      part(image, rig.crest, 0, 0, 0.05 * sin(tick * 0.1) - 0.006 * rush)
      if (art4.armour) ornamentos.helm(c, art4.armour)
      else part(image, rig.lia, 0, 0, 0)
      art4.gaze(p, 9, -11, k.eye)
    })
    at(14 + (p.strike ? 7 * sin(p.swing * PI) : 0), -36, 1.08, 1.08, p.hold(0.12, -1.5, 1.15), () => {
      glow(48, -8, 30, '#ffd9a0', 0.4)
      art('M-6 -2L9 -6L42 -5Q66 -6 74 -23Q69 -2 48 2H8L-5 3Z', ivory, ink, 2.6)
      art('M14 -4L44 -3Q60 -4 69 -15', null, '#ffffff', 1.2)
      art('M10 -7L7 7M0 0L30 -1.6', null, gold, 2.6)
      part(image, rig.glove, 0, 0, 0)
    })
  }
  // A red thread that closes around someone.
  function thread(x, y, r, t) {
    for (let j = 0; j < 3; j++) {
      const p = new Path2D()
      p.ellipse(x, y + (j - 1) * r * 0.42, r, r * 0.26, 0.24 * (j - 1) + 0.12 * sin(t * 0.05 + j), t * 0.07 + j * 2, t * 0.07 + j * 2 + 4.7)
      ink2(p, null, '#5a0f2488', 3)
      ink2(p, null, j === 1 ? '#ffc0cf' : '#ff4f74', 1.3)
    }
  }
  function bind(s, t) {
    const h = hero,
      f = s.foe,
      k = min(1, t / 16),
      hx = h.x + h.dir * 8,
      hy = h.y - 20,
      x = hx + (f.x - hx) * k,
      y = hy + (f.y - 24 - hy) * k
    if (t < 62) {
      const p = new Path2D(`M${hx} ${hy}Q${(hx + x) / 2} ${(hy + y) / 2 + 16 * sin(t * 0.22) * (1 - k * 0.6)} ${x} ${y}`)
      ink2(p, null, '#5a0f2488', 3.4)
      ink2(p, null, '#ff5d80', 1.5)
      star(x, y, 8, '#ffd3dd')
    }
    if (t > 14 && t < 66) thread(f.x, f.y - 24, 30 - 10 * min(1, (t - 14) / 12), t * 2)
    for (const [i, at0] of [26, 42, 60].entries()) {
      const u = (t - at0) / 14
      if (u < 0 || u > 1) continue
      const old = c.globalAlpha
      c.globalAlpha = old * (1 - u)
      at(f.x, f.y - 24, 1, 1, [-0.7, 0.7, 0][i], () => {
        const w = (i === 2 ? 62 : 44) * (0.5 + u * 0.7)
        art(`M${-w} 0Q0 -5 ${w} 0Q0 5 ${-w} 0Z`, i === 2 ? '#fff6e2' : '#ffc0cf')
        glow(0, 0, w, '#ff6d8f', 0.6)
      })
      c.globalAlpha = old
    }
  }
  // Blades of light of her divine form.
  function crescent(w) {
    c.save()
    c.globalAlpha *= min(1, w.t / 8)
    c.globalCompositeOperation = 'lighter'
    glow(w.x, w.y - 22, 30, '#ff8fb0', 0.7)
    at(w.x, w.y - 22, w.dir, 1, 0, () => {
      art('M-10 -30Q26 0 -10 30Q8 0 -10 -30Z', '#ff9dbb')
      art('M-6 -22Q18 0 -6 22Q8 0 -6 -22Z', '#fff4e2')
    })
    c.restore()
  }
  function figure(n, o, scale) {
    const god = n > 2 && n !== LIA,
      p = pose(o, god),
      { m } = p
    at(o.x, o.y, animar.side(m) * 0.4 * scale * (1 + 0.045 * m.crouch), 0.4 * scale * (1 - 0.075 * m.crouch), 0, () => {
      c.rotate(m.rot + m.kick * 1.6)
      c.translate(11 * m.hit - 9 * m.wind + 60 * m.kick, 0)
      c.translate(0, n === 5 ? 6 * sin(tick * 0.05) : bob(p))
      if (!piezas.fighter(n, p)) draw[n](p)
    })
  }
  function fighter(n, o, scale = 1) {
    const hit = n > 2 && n !== LIA ? o.inv : o.hurt
    luz.body(o.x, o.y, 70 * scale, 74 * scale, () => figure(n, o, scale), hit > 7 ? 0.62 : hit > 4 ? 0.25 : 0)
  }

  // Draw only the distance actually travelled, even when a wall stops a dash.
  function slipstream(o, color) {
    if (!rich || !echoes.length) return
    const origin = echoes[0], dx = o.x - origin.x, dy = o.y - origin.y
    const distance = Math.hypot(dx, dy)
    if (distance < 7 || distance > 120) return
    at(o.x, o.y - 20, distance / 80, 1, Math.atan2(dy, dx), () => {
      c.globalCompositeOperation = 'lighter'
      c.globalAlpha *= min(1, echoes[echoes.length - 1].t / 6)
      const light = fade(-80, 0, 0, 0, color + '00', color + '88', ivory)
      art('M-80 -13Q-40 1 0 -7L0 6Q-37 -2 -80 13Q-53 1 -21 0Q-55 0 -80 -13Z', light)
      for (let i = 0; i < 7; i++) {
        const y = (i - 3) * 4, u = -((tick * 5 + i * 23) % 57)
        line(u - 22, y, u, y, light, 0.6)
      }
    })
  }
  // Attacks. Every shape stays within the reach that the simulation uses.
  function strike(o, color, radius, phase, style) {
    const t = 1 - phase / 11,
      a = -1.9 + t * 2,
      b = min(1.2, 0.1 + t * 3.4)
    const blade = (r, w) => {
      const p = new Path2D()
      for (let i = 0; i <= 48; i++) {
        const q = (i > 24 ? 48 - i : i) / 24,
          g = a + (b - a) * q,
          s = i > 24 ? r - w * sin(q * PI) : r
        if (i) p.lineTo(cos(g) * s, sin(g) * s * 0.72)
        else p.moveTo(cos(g) * s, sin(g) * s * 0.72)
      }
      return p
    }
    at(o.x, o.y - 21, o.dir, style === 1 ? -1 : 1, style === 2 ? -0.25 : 0, () => {
      const old = c.globalAlpha,
        tail = (tone, k) => {
          // The edge burns at the weapon and dies behind it.
          const g = c.createLinearGradient(cos(a) * radius, sin(a) * radius * 0.72, cos(b) * radius, sin(b) * radius * 0.72)
          g.addColorStop(0, tone + '00')
          g.addColorStop(k, tone + 'aa')
          g.addColorStop(1, tone)
          return g
        }
      c.globalAlpha = old * min(1, phase / 5)
      ink2(blade(radius + 2, 25), tail(ink, 0.75))
      ink2(blade(radius, 21), tail(color, 0.5))
      c.globalCompositeOperation = 'lighter'
      ink2(blade(radius, 12), tail('#fff3d2', 0.62))
      for (let i = 0; i < 4; i++) {
        const r = radius * (0.62 + i * 0.09),
          p = new Path2D()
        p.ellipse(0, 0, r, r * 0.72, 0, a + (b - a) * (0.25 + i * 0.1), b - 0.08 * i)
        ink2(p, null, color + '99', 0.9)
      }
      if (rich && o === hero) {
        // Sparks follow the arc, with a different rhythm for each weapon.
        for (let i = 0; i < 12; i++) {
          const u = (i + 0.5) / 12, angle = a + (b - a) * u
          const r = radius * (0.66 + 0.33 * seed(i * 5 + style))
          const x = cos(angle) * r, y = sin(angle) * r * 0.72
          at(x, y, 1, 1, angle, () => {
            if (id === 1) line(-5, 0, 1, 0, ivory, i % 3 ? 0.6 : 1.3)
            else if (id === 0) art('M-6 0L-2 -2L2 0L-2 2Z', color)
            else art('M0 1Q-6 -6 0 -16Q-2 -9 2 -6Z', color)
          })
        }
      }
      glow(cos(b) * radius * 0.92, sin(b) * radius * 0.66, 20, color, 0.9)
      star(cos(b) * radius * 0.96, sin(b) * radius * 0.69, 9)
      c.globalCompositeOperation = 'source-over'
      c.globalAlpha = old
    })
  }
  function shot(s) {
    if (s.wave) return furia.wave(s)
    if (s.bubble) return criaturas.bubble(s)
    const cold = chamber ? chamber.champion === champions[0] : level && level < 3,
      color = cold ? '#53daff' : '#ff5a3c',
      pale = cold ? '#dcfdff' : '#ffe3a8'
    at(s.x, s.y, 1, 1, Math.atan2(s.vy, s.vx), () => {
      const w = 2 * sin(tick * 0.4)
      glow(0, 0, 24, color, 0.75)
      if (materia.fire(5, 0, 34, cold ? 'cian' : 'fuego', -PI / 2, 0, 1.25)) {
        glow(0, 0, 9, '#ffffff', 0.9)
        return star(0, 0, 6)
      }
      ink2(new Path2D(`M8 0Q7 -8 -2 -8Q-12 -7 ${-27 + w} -8Q-17 -3 ${-32 - w} 0Q-17 3 ${-25 + w} 7Q-10 7 -2 8Q7 8 8 0Z`), color, ink, 1.4)
      ink2(new Path2D(`M6 0Q5 -5 -2 -5Q-10 -3 ${-17 + w} 0Q-10 4 -2 5Q5 5 6 0Z`), pale)
      star(0, 0, 5)
    })
  }
  function lunge(b) {
    const { t, dir } = b.lunge
    at(b.x, b.y, dir, 1, 0, () => {
      if (t > 0) {
        c.fillStyle = fade(0, 0, 171, 0, '#ff453320', '#ff352588')
        c.fillRect(0, -29, 171, 29)
        line(0, -1, 171 * (1 - t / 35), -1, gold, 2)
        for (let j = 28; j < 171; j += 28) art(`M${j} -21L${j + 9} -14L${j} -7L${j + 4} -14Z`, '#ffc79a', ink, 1)
      } else
        for (let j = 0; j < 6; j++)
          art(`M4 ${-5 - j * 7}Q-20 ${-8 - j * 7} ${-48 - j * 5} ${-4 - j * 7}Q-20 ${-4 - j * 7} 4 ${-5 - j * 7}`, j % 2 ? ivory : '#ff6d4f')
    })
  }
  function flames(m) {
    at(m.x, m.y, 1, 1, 0, () => {
      if (m.t > 0) return furia.ground(m, m.water)
      if (m.water) return whirl(m)
      glow(0, -26, 58, '#ff5a2c', 0.8)
      if (materia.usable('fuego')) {
        const k = min(1, 0.55 - m.t * 0.16)
        for (const i of [-2, 2, -1, 1, 0]) materia.fire(i * 7.5, 2, (74 - abs(i) * 17) * k, 'fuego', i * 0.05, i * 5 + 10)
        c.globalCompositeOperation = 'lighter'
        at(0, 0, 1, 0.3, 0, () => glow(0, 0, 46, '#ff8a3c', 0.7))
        c.globalCompositeOperation = 'source-over'
        return
      }
      for (let i of [-2, 2, -1, 1, 0]) {
        const h = 62 - abs(i) * 13 + 6 * sin(tick * 0.5 + i * 2),
          s = 3 * sin(tick * 0.35 + i),
          x = i * 7
        ink2(new Path2D(`M${x - 7} 0Q${x - 11} ${-h * 0.4} ${x + s} ${-h}Q${x + 2} ${-h * 0.6} ${x + 8} ${-h * 0.5}Q${x + 9} ${-h * 0.2} ${x + 6} 0Z`), '#e63a2e', ink, 1.4)
        ink2(new Path2D(`M${x - 4} 0Q${x - 6} ${-h * 0.3} ${x + s * 0.6} ${-h * 0.66}Q${x + 6} ${-h * 0.25} ${x + 4} 0Z`), i ? '#ffa43f' : '#fff0b8')
      }
    })
  }
  function whirl(m) {
    const k = min(1, 0.6 - m.t * 0.14)
    glow(0, -26, 54, '#28e4d7', 0.75)
    for (const i of [-1, 1, 0])
      if (!materia.fire(i * 7, 3, (84 - abs(i) * 24) * k, 'cian', i * 0.06, i * 5 + 9, 1.1)) ink2(new Path2D(`M${i * 7 - 7} 0Q${i * 7} -${60 * k} ${i * 7 + 7} 0Z`), '#38cfe2', ink, 1.3)
    c.save()
    c.globalCompositeOperation = 'lighter'
    // Rings of foam climb the column.
    for (let i = 0; i < 4; i++) {
      const u = (tick * 0.045 + i / 4) % 1
      c.globalAlpha = 0.8 * (1 - u)
      disc(2 * sin(tick * 0.3 + i * 2), -58 * u * k, 12 + 6 * u, 3 + u, null, '#e9ffff', 1.2)
    }
    c.restore()
    disc(0, -1, 20, 4, '#d5ffff66', '#e9ffff', 1)
  }
  function bolt(m) {
    if (m.t > 0) return furia.column(m)
    const beat = floor(frame / 3),
      spine = [],
      fork = (x, y, u, v, w, n) => {
        const p = new Path2D()
        p.moveTo(x, y)
        for (let i = 1; i <= n; i++) {
          const k = i / n,
            off = i < n ? (seed(i * 7 + beat * 13 + m.x + n) - 0.5) * 17 : 0,
            a = x + (u - x) * k + off,
            b = y + (v - y) * k
          p.lineTo(a, b)
          if (w > 1) spine.push([a, b])
        }
        ink2(p, null, '#ff8a1e2e', w * 6)
        ink2(p, null, '#ffb52e99', w * 2.4)
        ink2(p, null, '#fff3c4', w)
      }
    c.save()
    c.globalCompositeOperation = 'lighter'
    c.fillStyle = fade(m.x - 34, 0, m.x + 34, 0, '#ffb93700', '#ffb93722', '#ffb93700')
    c.fillRect(m.x - 34, -40, 68, 263)
    fork(m.x, -40, m.x, 222, 2.1, 11)
    for (const i of [2, 5, 7]) {
      const [x, y] = spine[i],
        d = i % 2 ? 1 : -1
      fork(x, y, x + d * (20 + seed(i + beat) * 18), y + 34, 0.7, 4)
    }
    at(m.x, 222, 1, 0.32, 0, () => glow(0, 0, 58, '#ffb84a', 0.6))
    glow(m.x, 212, 30, '#ffb84a', 0.45)
    star(m.x, 216, 17)
    c.restore()
  }
  // The crest is the damage line, so its height still comes from the simulation.
  function tide() {
    const t = tideClock(),
      warn = t >= -85 && t < 0,
      high = t >= 0 && t < 52,
      y = high ? 188 : warn ? 233 - (18 * (85 + t)) / 85 : 233
    if (t < -85 && route) return
    if (warn && !hero.nacre) {
      c.fillStyle = fade(0, 188, 0, 232, '#ff53534a', '#ff875511')
      c.fillRect(-8, 188, 500, 44)
      for (let i = 0; i < 34; i++) line(-8 + i * 15, 188, 1 + i * 15, 188, '#ffbc77', 1.4)
    }
    const wave = (lift, k) => {
      const p = new Path2D()
      p.moveTo(-12, 290)
      for (let x = -12; x <= 496; x += 4) p.lineTo(x, y + lift + sin(x * 0.07 + frame * 0.09 * k) * 2.4 + sin(x * 0.03 - frame * 0.06) * 2)
      p.lineTo(496, 290)
      p.closePath()
      return p
    }
    ink2(wave(-3, -1), '#0c5f8c66')
    const front = wave(0, 1)
    ink2(front, fade(0, y, 0, y + 50, '#2fe0e080', '#0b70b060', '#0a235899'))
    ink2(front, null, ink, 3.2)
    ink2(front, null, '#c9fffa', 1.5)
    for (let i = 0; high && i < 14; i++) {
      const x = ((i * 37 + frame * 0.8) % 500) - 8
      at(x, y + 2 + 2 * sin(x * 0.07), 0.24, 0.24, 0, () => art('M-34 6Q-20 -30 12 -26Q30 -20 24 -4Q14 -16 4 -8Q14 6 34 6Z', '#e6fffb', ink, 5))
    }
  }
  function clock(x, y, r, time) {
    at(x, y, r / 100, r / 100, 0, () => {
      glow(0, 0, 165, '#8a3dff', 0.7)
      disc(0, 0, 100, 100, '#1a0d4ac8', ink, 9)
      disc(0, 0, 100, 100, null, '#e3c4ff', 3.5)
      disc(0, 0, 78, 78, null, '#a679f0', 2)
      for (let i = 0; i < 12; i++) {
        c.rotate(tau / 12)
        if (i % 3 === 2) star(0, -88, 17, gold)
        else line(0, -95, 0, -82, '#e3c4ff', 4)
      }
      for (let i = 0; i < 8; i++)
        at(0, 0, 1, 1, (i * tau) / 8 + time * 0.018, () => art('M0 -68Q-11 -34 0 -14Q11 -34 0 -68Z', '#b98aff66'))
      at(0, 0, 1, 1, -time * 0.052, () => art('M0 -76L-6 -20L0 14L6 -20Z', ivory, ink, 3))
      at(0, 0, 1, 1, -2 - time * 0.008, () => art('M0 -50L-7 -14L0 12L7 -14Z', gold, ink, 3))
      disc(0, 0, 8, 8, gold, ink, 3)
    })
  }
  function phoenix(x, y, dir, age, scale) {
    at(x, y, dir * scale * 0.5, scale * 0.5, 0, () => {
      const flap = sin(age * 0.27)
      if (materia.usable('fuego')) {
        glow(0, 0, 130, '#38ffec', 0.6)
        // Fire streams from the tail and from the edge of the wings; the bird is drawn over it.
        for (const [n, d, h] of [[0, -0.3, 120], [1, 0.26, 112], [2, 0, 150]]) materia.fire(-60, 2, h, 'cian', -PI / 2 + d * (1 + 0.3 * flap), n * 5, 0.7)
        for (let n = 0; n < 4; n++) materia.fire(-16 - n * 13, -14 - (30 + n * 15) * (0.55 + 0.55 * flap), 58 - n * 5, 'cian', -0.9 - n * 0.12, n * 3, 0.9)
      }
      glow(0, 0, 110, '#38ffec', 0.75)
      art('M-10 0Q-54 -16 -104 -10Q-78 0 -112 14Q-66 14 -10 10Z', '#1fb3ae', ink, 4)
      art('M-10 3Q-50 -4 -84 -3Q-50 6 -10 8Z', '#c8fff3')
      for (const d of [0.72, 1])
        at(-4, -4, d, (0.55 + 0.55 * flap) * -d, d === 1 ? 0.12 : -0.3, () => {
          art('M20 0Q10 42 -34 92Q-32 74 -40 70Q-54 82 -70 86Q-60 66 -64 58Q-78 62 -90 60Q-58 30 -24 0Z', d === 1 ? '#35dccb' : '#157f8b', ink, 4)
          if (d === 1) art('M10 2Q-2 34 -32 66Q-34 48 -50 48Q-34 24 -16 2Z', '#c8fff3')
        })
      art('M-22 -8Q8 -24 34 -18Q42 -34 58 -28L76 -16L56 -12Q48 10 14 14Q-10 12 -22 -8Z', '#7ffbe9', ink, 4)
      art('M42 -28Q34 -46 18 -52Q30 -38 32 -26Z', gold, ink, 3)
      art('M58 -26L78 -16L57 -12Z', gold, ink, 3)
      disc(52, -20, 3.6, 3.6, ink)
    })
  }
  function rocks(s, t) {
    const rise = max(0, min(1, (t - 13) / 8, (65 - t) / 19))
    glow(s.target, s.base - 13, 90, '#ff7d20', 0.6)
    at(s.target, s.base + 1, 1, 1, 0, () => {
      for (const j of [-3, 3, -2, 2, -1, 1, 0]) {
        const h = (105 - abs(j) * 21 + sin(j * 8) * 7) * rise
        if (h < 1) continue
        if (materia.spire(j * 12, h, j)) continue
        at(j * 12, 0, 1, 1, j * 0.09, () => {
          ink2(new Path2D(`M-11 0L-9 ${-h * 0.62}L-2 ${-h}L7 ${-h * 0.7}L11 0Z`), '#7a3b35', ink, 1.8)
          ink2(new Path2D(`M-10 0L-8 ${-h * 0.6}L-2 ${-h}L-1 ${-h * 0.4}L-4 0Z`), '#c8743c')
          ink2(new Path2D(`M3 ${-h * 0.72}L0 ${-h * 0.5}L5 ${-h * 0.34}L2 ${-h * 0.12}`), null, '#ffd27a', 1.6)
        })
      }
    })
  }
  function magic(front) {
    const s = spell,
      t = s.age,
      h = hero
    c.save()
    c.globalAlpha = min(1, (powerDuration() - t) / 13, endTime ? endTime / 34 : 1)
    if (!front) {
      if (id === 0 && t < 65) rocks(s, t)
      if (id === LIA) bind(s, t)
      if (id === 1) {
        c.fillStyle = '#16093888'
        c.fillRect((route?.camera || 0) - 10, -60, 500, 340)
        clock(s.foe.x, s.foe.y - 48, min(56, 8 + t * 4), t)
        for (let j = 0; j < 22; j++) star(s.foe.x + sin(j * 3) * 76, s.foe.y - ((j * 29 + t * 0.46) % 134), 3, '#d9b8ff')
      }
      if (id === 2 && t < 55) {
        s.trail.forEach(([x, y], j) => {
          glow(x, y, 14 - j * 0.6, '#30f5f6', 0.4)
          if (j % 2) star(x, y + sin(j + t) * 9, 4)
        })
        phoenix(s.x, s.y, s.dir, t, min(1, t / 10))
      }
    } else {
      if (id === 0)
        at(h.x, h.y - 23, 1, 1, t * 0.03, () => {
          disc(0, 0, 30, 30, '#ff9a4a1c', '#ffb469', 1.4)
          for (let j = 0; j < 6; j++) {
            c.rotate(tau / 6)
            if (!materia.rock(j, 0, -30, 13 + (j % 3) * 3, j + t * 0.06, '#2a1016', '#e09a68')) art('M-4 -34L3 -36L6 -29L0 -25L-6 -28Z', '#8a5647', ink, 1.2)
          }
        })
      if (id === 2 && t >= 54) {
        const r = (t - 53) * 2.1
        glow(s.x, s.y, 50, '#29f7eb', 0.6)
        disc(s.x, s.y, r, r, null, '#62efe1', 2.4)
        star(s.x, s.y, 34 - r * 0.4)
      }
      if (t < 18) disc(h.x, h.y - 22, t * 1.9 + 5, t * 1.9 + 5, null, cast[id][1], 1.4)
    }
    c.restore()
  }
  const kit = { U, ink, ivory, gold, FACE, seed, art, ink2, at, disc, line, fade, glow, star, halo, foliage, bloom, sheet, pose, legs, cape, bob, eye, fist }
  return { picture, measure, prepare, snap, kit, realms, realm, stages, zone, within, loaded, cover, explorer, backdrop, motes, sky, platform, foreground, canopy, fighter, slipstream, strike, shot, lunge, flames, bolt, tide, clock, phoenix, magic, thread, crescent }
})()
