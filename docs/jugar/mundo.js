// Exploración de El asalto al Olimpo: la subida al Olimpo, los mundos tras las puertas,
// lo que hace distinto a cada bioma y sus tres criaturas. Todo sale de la semilla sin gastar tiradas.
const mundo = (() => {
  const { ink, ivory, gold, U, seed, art, ink2, at, disc, line, fade, glow, star, halo } = arena.kit
  const { sin, cos, min, max, abs, sign, floor, round, PI } = Math
  const clamp = (n, a, b) => max(a, min(b, n))
  // realm: its picture in arena.js; trick: what changes in the way of moving; foes: who lives there
  const biomes = {
    jardin: { realm: 10, name: 'Jardín de las Hespérides', trick: 'wind', below: 'nubes', foes: ['satyr', 'wing'], tip: 'Las corrientes de aire te elevan' },
    hielo: { realm: 11, name: 'La Cumbre Helada', trick: 'ice', below: 'nubes', foes: ['golem', 'shade'], tip: 'El hielo resbala  ·  Frena con tiempo' },
    oro: { realm: 12, name: 'La Ciudad de Helios', trick: 'gears', below: 'nubes', foes: ['spark', 'satyr'], tip: 'Los engranajes mueven las plataformas' },
    hundida: { realm: 7, name: 'Los Jardines Sumergidos', trick: 'water', below: 'agua', foes: ['crab', 'jelly'], tip: 'Bajo el agua flotas y saltas más alto' },
    forja: { realm: 5, name: 'La Fragua de Hefesto', trick: 'fire', below: 'lava', foes: ['shade', 'golem'], tip: 'El suelo avisa antes de arder' },
    catacumbas: { realm: 4, name: 'Las Criptas sin Luz', trick: 'dark', below: 'agua', foes: ['shade', 'wing'], tip: 'Sigue el brillo de las llamas' },
    palacio: { realm: 8, name: 'El Palacio de las Perlas', trick: 'spring', below: 'agua', foes: ['jelly', 'crab'], tip: 'Las conchas te lanzan hacia arriba' },
  }
  const stagesUp = ['jardin', 'hielo', 'oro']
  // Its own dice: the same seed always builds the same worlds.
  function dice(n) {
    let s = (run.seed ^ Math.imul(n + 1, 0x9e3779b1)) >>> 0
    return () => {
      s = (s + 0x6d2b79f5) >>> 0
      let t = Math.imul(s ^ (s >>> 15), 1 | s)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  // ---- Building
  // A staircase of islands between two limits. Every step can be reached with one jump and a little air.
  function tower(roll, tiles, { x, y = 223, from, to, steps, dir = 1, trick, bits }) {
    const made = []
    let w = 40
    for (let i = 0; i < steps; i++) {
      const last = i === steps - 1
      let nw = last ? 132 : 70 + floor(roll() * 34),
        gap = 16 + floor(roll() * 34)
      let nx = dir > 0 ? x + w + gap : x - gap - nw
      if (nx + nw > to || nx < from) {
        dir = -dir
        nx = clamp(dir > 0 ? x + w - 14 : x + 14 - nw, from, to - nw)
      }
      const spring = trick === 'spring' && i % 3 === 1,
        rise = spring ? 124 : trick === 'water' ? 72 + floor(roll() * 12) : 50 + floor(roll() * 13)
      if (spring) bits.springs.push({ x: x + w / 2, y, t: 0, tile: made.at(-1) })
      y -= rise
      const tile = [round(nx), round(y), nw]
      if (trick === 'gears' && i && !last && i % 2) bits.movers.push({ tile, x: tile[0], reach: 26, turn: roll() * 6.28 })
      tiles.push(tile)
      made.push(tile)
      x = nx
      w = nw
    }
    return made
  }
  const empty = () => ({ springs: [], movers: [], vents: [], lights: [] })
  function foe(kind, tile, k = 0.6) {
    const [x, y, w] = tile,
      e = enemy(x + w * k, y, kind, x + 12, x + w - 12)
    return e
  }
  // The third journey climbs to Olympus: garden, ice and gold, with a guardian on top of each tower.
  function climb() {
    const roll = dice(77),
      bits = empty()
    platforms = [
      [0, 223, 430],
      [520, 223, 270],
      [868, 223, 330],
      [1268, 223, 316],
      [1660, 223, 300],
      [2036, 223, 444],
    ]
    const traits = [...affixes],
      enemies = [],
      guards = [],
      chests = []
    const plans = [
      { x: 210, from: 120, to: 760 },
      { x: 930, from: 880, to: 1560 },
      { x: 1700, from: 1670, to: 2330 },
    ]
    plans.forEach((plan, i) => {
      const biome = biomes[stagesUp[i]],
        steps = tower(roll, platforms, { ...plan, steps: 5 + i, dir: 1, trick: biome.trick, bits }),
        top = steps.at(-1),
        mid = steps[2]
      const g = foe('guard', top, 0.7)
      g.trait = traits.splice(floor(roll() * traits.length), 1)[0]
      g.hp = g.max = 100 + i * 14
      guards.push(g)
      // A second way, on the far side of the summit, leads to a chest.
      const side = top[0] + 330 < plan.to + 90 ? 1 : -1,
        spur = [side > 0 ? top[0] + top[2] + 38 : top[0] - 38 - 92, top[1] + 26, 92]
      platforms.push(spur)
      chests.push({ x: spur[0] + 46, y: spur[1] })
      if (biome.trick !== 'gears') enemies.push(foe(biome.foes[1], mid, 0.5))
      else enemies.push(foe('spark', mid, 0.5))
    })
    for (const [x, l, r, k] of [[640, 540, 770, 'satyr'], [1090, 890, 1180, 'golem'], [1440, 1290, 1560, 'golem'], [1840, 1680, 1940, 'satyr'], [2200, 2060, 2330, 'spark']])
      enemies.push(enemy(x, 223, k, l, r))
    bits.vents.push({ x: 475, top: 60 }, { x: 828, top: 40 })
    chests.push({ x: 1545, y: 223 })
    route = {
      first: 10,
      deep: 'nubes',
      camera: 0,
      lift: 0,
      forks: [],
      enemies: [...guards, ...enemies],
      guards,
      chests,
      hidden: false,
      safe: 65,
      transition: 0,
      high: min(...platforms.map((t) => t[1])) - 95,
      notice: 'La subida al Olimpo  ·  Los guardianes esperan en lo alto',
      timer: 190,
      ...bits,
    }
    criaturas.crown()
    doors()
    held.clear()
  }
  // Two doors in every journey, each to a different world. No world repeats during a run.
  function doors() {
    const order = Object.keys(biomes),
      roll = dice(5)
    for (let i = order.length - 1; i; i--) {
      const j = floor(roll() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    // The third journey already crosses the first three.
    const other = order.filter((k) => !stagesUp.includes(k)),
      up = order.filter((k) => stagesUp.includes(k)),
      list = [up[0], other[0], up[1], other[1], other[2], other[3]]
    route.doors = [route.sea ? [330, 1405] : route.first ? [360, 1330] : [330, 1248]][0].map((x, i) => ({ x, y: 223, to: list[level * 2 + i], n: level * 2 + i }))
  }
  function build(door) {
    const roll = dice(100 + door.n),
      biome = biomes[door.to],
      bits = empty(),
      width = 1180,
      water = biome.trick === 'water'
    platforms = [
      [0, 223, 270],
      [356, 223, 190],
      [636, 223, 196],
      [918, 223, 262],
    ]
    const left = tower(roll, platforms, { x: 200, from: 60, to: 620, steps: 6, dir: 1, trick: biome.trick, bits }),
      right = tower(roll, platforms, { x: 900, from: 660, to: 1140, steps: 4, dir: 1, trick: biome.trick, bits }),
      tops = [left.at(-1), right.at(-1)]
    // A bridge between both summits, for those who do not want to come down.
    const [a, b] = tops,
      ax = a[0] + a[2],
      far = b[0] - ax
    if (far > 60) {
      const n = Math.ceil(far / 125)
      for (let i = 1; i < n; i++) platforms.push([round(ax + (far * i) / n - 34), round(a[1] + ((b[1] - a[1]) * i) / n), 68])
    }
    const place = ([x, y, w], k = 0.5) => ({ x: x + w * k, y: y - 26, got: false })
    bits.lights.push(place(left.at(-1), 0.75), place(right.at(-1), 0.75), { x: 1130, y: 197, got: false })
    if (biome.trick === 'wind') bits.vents.push({ x: 313, top: 20 }, { x: 591, top: -60 }, { x: 875, top: 0 })
    const [k1, k2] = biome.foes,
      enemies = [
        enemy(450, 223, k1, 372, 532),
        enemy(735, 223, k2, 652, 816),
        enemy(1040, 223, k1, 940, 1100),
        foe(k2, left[2], 0.5),
        foe(k1, left.at(-1), 0.35),
        foe(k2, right.at(-1), 0.4),
      ]
    for (const e of enemies) if (e.kind === 'jelly' || e.kind === 'wing' || e.kind === 'spark') e.home = e.y -= 30
    // One of the inhabitants of the summit is stronger.
    enemies[4].elite = true
    enemies[4].hp = enemies[4].max = round(enemies[4].max * 1.7)
    const side = { ...biome, width, water }
    return {
      side,
      deep: biome.below,
      camera: 0,
      lift: 0,
      forks: [],
      guards: [],
      enemies,
      chests: [{ x: 128, y: 223, type: 'secret' }],
      hidden: true,
      safe: 65,
      transition: 0,
      hint: true,
      high: min(...platforms.map((t) => t[1])) - 95,
      notice: biome.name + '  ·  Reúne las tres llamas',
      timer: 170,
      told: {},
      ...bits,
    }
  }
  function enter(door) {
    const outer = { route, platforms, x: door.x, frame, door }
    held.clear()
    resetFight([])
    const inside = build(door)
    route = inside
    route.outer = outer
    worldWidth = inside.side.width
    hero.x = 46
    hero.inv = 40
    run.worlds = (run.worlds || 0) + 1
    sound(260, 1, 0.22, 'sine', 780)
  }
  function leave() {
    const { outer, chests } = route,
      done = chests[0].open
    held.clear()
    resetFight(outer.platforms)
    route = outer.route
    frame = outer.frame
    outer.door.done = done
    Object.assign(hero, { x: outer.x, y: 223, inv: 55 })
    route.camera = clamp(hero.x - 191, 0, worldWidth - 480)
    announce(done ? 'Mundo completado' : 'La puerta sigue abierta', 90)
    sound(780, 0.8, 0.18, 'sine', 260)
  }

  // ---- Rules
  const tricks = (x) => (route?.side ? route.side.trick : route?.first ? biomes[stagesUp[x < 810 ? 0 : x < 1610 ? 1 : 2]].trick : '')
  const under = () => platforms.find(([x, y, w]) => hero.y === y && hero.x >= x && hero.x <= x + w)
  // How much of the wanted movement becomes real. Ice remembers the last direction.
  function stride(move) {
    if (!route || tricks(hero.x) !== 'ice') return (hero.slide = move)
    const grip = hero.vy ? 0.14 : 0.075
    hero.slide = (hero.slide || 0) + (move - (hero.slide || 0)) * grip
    return abs(hero.slide) < 0.02 ? (hero.slide = 0) : hero.slide
  }
  function weigh(h) {
    if (!route) return void (h.vy += 0.32)
    h.vy += route.side?.water ? 0.2 : 0.32
    if (route.side?.water) h.vy = min(h.vy, 3.2)
    const v = route.vents?.find((v) => abs(v.x - h.x) < 27 && h.y > v.top && h.y < 262)
    if (v) h.vy = max(-5.4, h.vy - 0.72)
  }
  const ceiling = () => route.high ?? 68
  function step(stopped) {
    const r = route,
      h = hero
    if (r.high !== undefined) {
      const goal = min(0, h.y - 132)
      r.lift += (goal - r.lift) * 0.12
    }
    if (!stopped) {
      for (const m of r.movers || []) {
        const old = m.tile[0],
          on = h.y === m.tile[1] && !h.vy && h.x >= old && h.x <= old + m.tile[2]
        m.tile[0] = m.x + m.reach * sin(frame * 0.022 + m.turn)
        if (on) h.x = clamp(h.x + m.tile[0] - old, 11, worldWidth - 11)
        for (const e of r.enemies)
          if (e.home === m.tile[1] && e.x >= old && e.x <= old + m.tile[2]) {
            const d = m.tile[0] - old
            e.x += d
            e.left += d
            e.right += d
          }
      }
      if (tricks(h.x) === 'fire' && frame % 170 === 60 && !h.vy) {
        eruption(h.x, h.y, 54)
        eruption(h.x + h.dir * 62, h.y, 66)
      }
    }
    for (const s of r.springs || []) {
      if (s.t) s.t--
      const x = s.tile ? s.tile[0] + s.tile[2] / 2 : s.x
      if (h.y === s.y && !h.vy && abs(h.x - x) < 13 && !s.t) {
        h.vy = -10.2
        h.jumps = maxJumps() - 1
        s.t = 26
        burst(h.x, h.y, '#e3b1ff', 16)
        sound(420, 0.4, 0.14, 'triangle', 1260)
      }
    }
    for (const l of r.lights || []) {
      if (l.got || abs(h.x - l.x) > 17 || abs(h.y - 20 - l.y) > 27) continue
      l.got = true
      const n = r.lights.filter((q) => q.got).length
      burst(l.x, l.y, gold, 30)
      gainGlory(8)
      heal(5)
      run.coins += 2
      sound(520 + n * 130, 0.7, 0.15, 'sine', 1040 + n * 260)
      if (n === 3) {
        r.hidden = false
        announce('¡El cofre se abre!  ·  Vuelve junto a la puerta', 150)
      } else announce('Llama perdida  ·  ' + n + ' / 3', 90)
    }
    if (r.first && !r.side) {
      const k = h.x < 810 ? 0 : h.x < 1610 ? 1 : 2
      r.shown ||= []
      if (!r.shown[k] && r.timer < 2) {
        r.shown[k] = true
        announce(biomes[stagesUp[k]].tip, 130)
      }
    }
    if (r.side && !r.shown && r.timer < 2) {
      r.shown = true
      announce(r.side.tip, 140)
    }
  }
  // A blow opens the door, unless someone is close enough to receive it.
  const standing = (d) => abs(hero.x - d.x) < 24 && abs(hero.y - d.y) < 12
  const exit = { x: 34, y: 223 }
  function near() {
    if (!route || route.transition || nearest(95, 60)) return null
    if (route.side) return standing(exit) ? exit : null
    return route.doors?.find((d) => !d.done && standing(d)) || null
  }
  function knock() {
    const d = near()
    if (!d) return false
    d === exit ? leave() : enter(d)
    return true
  }

  // ---- Creatures. Each one warns before its blow and leaves a gap after it.
  const own = ['satyr', 'golem', 'spark']
  function turn(e, dx, dy) {
    if (!own.includes(e.kind)) return false
    const far = abs(dx)
    if (e.rest) e.rest--
    if (e.kind === 'spark') {
      e.y = e.home + sin(frame * 0.05 + e.left) * 9
      e.dir = sign(dx) || 1
      if (e.swing) {
        if (--e.swing === 8) fireAt(e, 0, 3.4)
        if (!e.swing) {
          // It jumps to the other end of its place, as a spark would.
          burst(e.x, e.y - 20, '#ffe08a', 12)
          e.x = e.x - e.left > e.right - e.x ? e.left : e.right
          e.rest = 78
          burst(e.x, e.y - 20, '#ffe08a', 12)
        }
      } else if (e.wind) {
        if (!--e.wind) {
          fireAt(e, 0, 3.4)
          e.swing = 18
          sound(1100, 0.2, 0.09, 'sawtooth', 300)
        }
      } else if (!e.rest && far < 210 && abs(dy) < 130) e.wind = 40
      return true
    }
    if (e.inv && e.kind === 'satyr' && !e.elite) return true
    if (e.kind === 'satyr') {
      if (e.swing) {
        e.swing--
        e.x = clamp(e.x + e.dir * 4.3, e.left, e.right)
        e.step += 0.5
        if (far < 25 && abs(dy) < 34) hurt(14)
        if (!e.swing || e.x === e.left || e.x === e.right) {
          e.swing = 0
          e.rest = 66
        }
        return true
      }
      if (e.wind) {
        if (!--e.wind) {
          e.swing = 34
          sound(190, 0.3, 0.13, 'sawtooth', 90)
        }
        return true
      }
      e.run = true
      if (far < 185 && abs(dy) < 44) {
        e.dir = sign(dx) || e.dir
        if (!e.rest && far > 34) {
          e.wind = 34
          e.run = false
          return true
        }
      }
    } else {
      if (e.swing) e.swing--
      if (e.wind) {
        if (!--e.wind) {
          e.swing = 14
          e.rest = 96
          shake = 4
          for (const d of [-1, 1]) shots.push({ x: e.x + d * 16, y: e.y - 11, vx: d * 2.5, vy: 0, wave: true })
          if (far < 42 && abs(dy) < 36) hurt(16)
          sound(95, 0.5, 0.26, 'triangle', 30)
        }
        return true
      }
      if (e.swing) return true
      e.run = true
      if (far < 128 && abs(dy) < 50) {
        e.dir = sign(dx) || e.dir
        e.run = far > 30
        if (!e.rest) {
          e.wind = 44
          e.run = false
          return true
        }
      }
    }
    if (e.run) {
      if (e.x <= e.left) e.dir = 1
      if (e.x >= e.right) e.dir = -1
      e.step += 0.17
      e.x = clamp(e.x + e.dir * (e.kind === 'golem' ? 0.42 : 0.8), e.left, e.right)
    }
    return true
  }

  // They stand on (0, 0) facing right, about 110 px high.
  const eye = (x, y, color) => {
    glow(x, y, 15, color, 0.9)
    art(`M${x - 8} ${y - 3}L${x + 8} ${y}L${x - 6} ${y + 5}Z`, color)
  }
  function satyr(e) {
    const s = sin(e.step * 2.1),
      low = e.wind ? 1 : 0,
      rush = e.swing ? 1 : 0
    glow(0, -50, 78, '#c9ff8a', 0.34)
    for (const d of [-1, 1])
      at(-6 + d * 9, -34, 1, 1, (e.run || rush ? d * s * 0.55 : 0) + low * 0.12, () => {
        art('M-11 -8Q-16 12 -4 18L-9 30H9L6 16Q14 4 11 -8Z', d < 0 ? '#3b2a30' : '#5b3d38', ink, 4)
        art('M-10 27H10L12 36H-12Z', '#e8c98a', ink, 3)
      })
    at(-2 + rush * 6, -44 + low * 7, 1, 1, low * 0.42 + rush * 0.62, () => {
      art('M-22 8Q-32 -26 -14 -42Q8 -50 20 -32Q28 -6 16 12Q-4 20 -22 8Z', fade(0, -46, 0, 14, '#c98a5c', '#7a4a3d', '#3b2a30'), ink, 4)
      art('M-20 -6Q-30 -30 -14 -42Q-20 -20 -10 8Z', '#5f8a45', ink, 3)
      art('M-14 -38Q2 -26 18 -32L14 -22Q0 -18 -12 -28Z', '#8fbf5a', ink, 2.4)
      at(16, -50, 1, 1, low * 0.3, () => {
        art('M-20 8Q-26 -20 -2 -26Q24 -24 26 -4L34 6Q28 16 14 14Q-4 22 -20 8Z', fade(0, -26, 0, 16, '#e0a878', '#8a5540'), ink, 4)
        for (const d of [0, 1]) {
          const horn = d ? 'M4 -22Q0 -52 30 -54Q50 -50 46 -30Q38 -42 28 -38Q16 -34 18 -20Z' : 'M-8 -20Q-18 -48 10 -56Q28 -56 32 -44Q14 -46 8 -36Q4 -28 6 -20Z'
          art(horn, d ? '#fff0c8' : '#b9a27c', ink, 3.6)
        }
        art('M-18 -6L-34 -14L-20 4Z', '#8a5540', ink, 3)
        art('M8 12Q14 28 24 26Q20 18 24 12Z', '#3b2a30', ink, 3)
        eye(14, -6, e.wind ? '#ff6a4a' : '#d6ff7a')
      })
    })
    if (e.wind) for (let i = 0; i < 3; i++) disc(-26 - i * 9 - (tick % 9), -4 - i * 3, 5 - i, 4 - i, '#d8c7a466')
  }
  function golem(e) {
    const up = e.wind ? min(1, (44 - e.wind) / 26) : 0,
      hit = e.swing ? 1 : 0,
      s = e.run ? sin(e.step * 2) * 5 : 0,
      hot = arena.realm().kind === 'forge',
      [pale, mid, dark, core] = hot ? ['#e0a06a', '#7a4a3a', '#2c1a1e', '#ffb04d'] : ['#f2f8ff', '#8fb0dc', '#2f4476', '#7de9ff']
    const body = fade(0, -96, 0, 0, pale, mid, dark)
    glow(0, -54, 92, core, 0.4)
    for (const d of [-1, 1]) art(`M${d * 8 - 13} ${-30}L${d * 14 - 15} ${s * d - 1}H${d * 14 + 13}L${d * 8 + 12} -30Z`, mid, ink, 4.5)
    const arm = (x, k, back) =>
      at(x, -66, 1, 1, back - up * 2.3 * (x > 0 ? 1 : 0.86) + hit * 0.35, () => {
        art('M-12 -10L12 -12L16 24L10 34L22 46L14 66L-16 64L-20 44L-10 32L-14 20Z', k, ink, 4.5)
        art('M-8 -4L6 -6L8 20L-6 16ZM-10 44L8 42L6 56L-8 56Z', pale + '88')
      })
    arm(-28, mid, 0.18)
    at(0, hit * 5 - up * 4, 1, 1, 0, () => {
      art('M-36 -72L-18 -100L22 -98L40 -70L32 -34L8 -22L-22 -26L-38 -46Z', body, ink, 5)
      art('M-30 -70L-14 -94L4 -92L-6 -66ZM12 -92L32 -70L16 -60Z', pale + 'a0')
      art('M-8 -62L6 -70L16 -54L4 -42L-10 -48Z', core, ink, 3)
      glow(3, -56, 26 + 12 * up, core, 0.9)
      art('M-14 -96L-20 -118L2 -128L22 -116L18 -94Z', body, ink, 4.5)
      art(hot ? 'M-18 -118L-10 -138L0 -122L12 -140L20 -116Z' : 'M-20 -116L-16 -140L-6 -124L2 -150L10 -124L24 -138L22 -114Z', pale, ink, 3.4)
      eye(10, -107, e.wind ? '#ff6a4a' : core)
    })
    arm(30, body, -0.12)
  }
  function spark(e) {
    const charge = e.wind ? 1 - e.wind / 40 : 0,
      hue = e.wind ? '#fff3b0' : '#ffd05c'
    glow(0, -48, 92 + 36 * charge, '#ffb93d', 0.55)
    for (let i = 0; i < 3; i++)
      at(0, -48, 1, 0.34 + 0.3 * i, tick * 0.03 * (i % 2 ? 1 : -1) + i * 1.1, () => {
        disc(0, 0, 47 - i * 7, 47 - i * 7, null, ink, 7)
        disc(0, 0, 47 - i * 7, 47 - i * 7, null, i === 1 ? '#a86b40' : gold, 3.4)
        star(47 - i * 7, 0, 9, ivory)
      })
    for (const d of [-1, 1])
      at(0, -48, d, 1, 0.12 * sin(tick * 0.16), () => art('M14 -8L60 -34L48 -12L70 -8L48 4L58 18L16 10Z', d < 0 ? '#a86b40' : '#f3b84e', ink, 4))
    disc(0, -48, 23, 23, fade(0, -71, 0, -25, '#fff6d0', '#f0a838', '#7a3a2a'), ink, 4.5)
    art('M-14 -54H18L12 -42H-10Z', ink)
    eye(6, -49, e.wind ? '#ff6a4a' : hue)
    art('M-8 -70L0 -92L8 -70Z', gold, ink, 3)
    if (e.wind) {
      const a = Math.atan2((hero.y - 18 - (e.y - 18)) / 1, (hero.x - e.x) * e.dir)
      c.save()
      c.globalAlpha *= 0.25 + 0.6 * charge
      line(0, -48, cos(a) * 330, -48 + sin(a) * 330, '#ffdf7a', 2.4)
      c.restore()
    }
  }
  Object.assign(reino.kinds, { satyr, golem, spark })
  Object.assign(reino.heights, { satyr: 50, golem: 60, spark: 50 })

  // ---- Scenery
  // Ruins of the middle distance for the three new realms.
  function middle(kind, x, j, r, i) {
    if (kind === 'garden') {
      // An overgrown colonnade, with garlands of golden apples between its columns
      materia.column(x - 30, 34 + j * 40, 24, r, i % 3 === 2)
      const y = 58 + j * 46
      for (const [w, sag, far] of [[128, 34, 0], [96, 52, 14]]) {
        ink2(new Path2D(`M${x - 34 + far} ${y}Q${x + 28} ${y + sag * 2} ${x - 34 + far + w} ${y + 6}`), null, r.deep + 'cc', 1.8)
        for (let k = 1; k < 17; k++) {
          const t = k / 17,
            u = x - 34 + far + w * t,
            v = y + sag * 4 * t * (1 - t) + 6 * t
          at(u, v, 1, 1, seed(k + i * 5) * 6, () => ink2(new Path2D('M-6 0Q0 -5 6 0Q0 4 -6 0Z'), fade(0, -4, 0, 4, r.leaf, r.deep), r.deep, 0.5))
          if (k % 5 === 2) {
            glow(u, v + 6, 11, gold, 0.55)
            disc(u, v + 6, 2.5, 2.7, fade(u, v + 3, u, v + 9, '#ffe9a0', '#d98a2e'), r.deep, 0.6)
          }
        }
      }
      return true
    }
    if (kind === 'ice') {
      materia.column(x - 34, 52 + j * 60, 22, r, i % 3 !== 1)
      for (let k = 0; k < 6; k++) {
        const u = x - 14 + k * 13 + seed(k + i * 4) * 9,
          h = 26 + seed(k * 5 + i * 3) * 62,
          lean = (seed(k * 3 + i) - 0.5) * 22
        ink2(new Path2D(`M${u - 9} 240L${u + lean - 5} ${240 - h * 0.8}L${u + lean} ${240 - h}L${u + 1} 240Z`), fade(0, 240 - h, 0, 236, '#d5e6fbcc', r.stone[1] + 'aa', r.stone[2] + '66'))
        ink2(new Path2D(`M${u + lean} ${240 - h}L${u + lean + 5} ${240 - h * 0.78}L${u + 10} 240H${u + 1}Z`), fade(0, 240 - h, 0, 236, '#86a5d8cc', r.stone[2] + '88'))
      }
      return true
    }
    if (kind === 'gold') {
      at(x + 34, 96 + j * 60, 1, 1, j * 3, () => {
        const R = 24 + j * 14,
          gear = new Path2D()
        for (let k = 0; k < 24; k++) {
          const a = (k * PI) / 12,
            q = k % 2 ? R : R + 7
          gear.lineTo(cos(a - 0.07) * q, sin(a - 0.07) * q)
          gear.lineTo(cos(a + 0.07) * q, sin(a + 0.07) * q)
        }
        gear.closePath()
        ink2(gear, fade(0, -R, 0, R, r.stone[0], r.stone[2]), ink, 1.4)
        disc(0, 0, R * 0.68, R * 0.68, r.deep + 'aa', r.hue + '88', 1)
        for (let k = 0; k < 6; k++) line(0, 0, R * 0.68 * cos((k * PI) / 3), R * 0.68 * sin((k * PI) / 3), r.stone[1], 4)
        disc(0, 0, 6, 6, r.hue, ink, 1.2)
      })
    }
    return false
  }
  const visible = (x, y = 0) => x > route.camera - 60 && x < route.camera + 540 && y > (route.lift || 0) - 60
  function portal(d, open = true, name = '') {
    const r = d.to ? arena.realms[biomes[d.to].realm] : arena.realm(),
      hue = open ? r.hue : '#8f96b8'
    glow(d.x, d.y - 34, 62, hue, open ? 0.75 : 0.2)
    at(d.x, d.y, U, U, 0, () => {
      art('M-50 0V-92Q-50 -152 0 -152Q50 -152 50 -92V0Z', '#1a1530', ink, 6)
      const inside = new Path2D('M-34 0V-90Q-34 -134 0 -134Q34 -134 34 -90V0Z')
      ink2(inside, fade(0, -134, 0, 0, open ? r.mist : '#1a1530', open ? hue : '#0b0719', open ? '#fffbe8' : '#0b0719'), ink, 4)
      c.save()
      c.clip(inside)
      if (open && r.image.naturalWidth) {
        const k = 0.5 + 0.02 * sin(tick * 0.04)
        c.globalAlpha *= 0.85
        c.drawImage(r.image, r.image.naturalWidth * 0.33, 0, r.image.naturalHeight * 0.55, r.image.naturalHeight, -70 * k * 1.3, -140, 140 * k * 1.3, 144)
        c.globalAlpha = 1
        for (let i = 0; i < 7; i++) {
          const t = (tick * 0.8 + i * 23) % 140
          star(sin(i * 4 + t * 0.04) * 26, -t, 5 + (i % 3) * 2, ivory)
        }
      }
      c.restore()
      for (const s of [-1, 1]) {
        art(`M${s * 36} 0V-94H${s * 52}V0Z`, r.stone[1], ink, 4)
        line(s * 42, -88, s * 42, -4, hue + '99', 1.6)
        art(`M${s * 31} -94H${s * 57}V-104H${s * 31}Z`, gold, ink, 3)
      }
      art('M-14 -156L0 -174L14 -156L0 -142Z', hue, ink, 3.4)
    })
    if (open && name && abs(hero.x - d.x) < 60 && abs(hero.y - d.y) < 40) pantallas.tag(name, clamp(d.x, route.camera + 62, route.camera + 418), d.y - 88)
  }
  function wind(v) {
    if (!visible(v.x)) return
    c.save()
    c.globalCompositeOperation = 'lighter'
    c.fillStyle = fade(0, v.top, 0, 240, '#d6ffb000', '#d6ffb02e')
    c.fillRect(v.x - 26, v.top, 52, 240 - v.top)
    for (let i = 0; i < 15; i++) {
      const u = (tick * 0.013 + seed(i)) % 1,
        y = 242 - (242 - v.top) * u,
        x = v.x + (seed(i + 20) - 0.5) * 44 + 5 * sin(tick * 0.05 + i)
      c.globalAlpha = 0.8 * sin(u * PI)
      if (i % 3) line(x, y, x, y + 13, '#eaffd0', 0.9)
      else at(x, y, 1, 1, tick * 0.09 + i, () => art('M-4 0Q0 -4 4 0Q0 3 -4 0Z', '#ffb2da'))
    }
    c.restore()
  }
  function shell(s) {
    const x = s.tile ? s.tile[0] + s.tile[2] / 2 : s.x
    if (!visible(x, s.y)) return
    const k = s.t ? s.t / 26 : 0
    glow(x, s.y - 6, 27, '#e3b1ff', 0.7)
    at(x, s.y, U * (1 + k * 0.3), U * (1 - k * 0.55), 0, () => {
      art('M-44 0Q-48 -34 -24 -44Q0 -56 24 -44Q48 -34 44 0Q0 12 -44 0Z', fade(0, -50, 0, 4, '#fff2ff', '#c99bea', '#5a3a92'), ink, 4)
      for (let i = -2; i <= 2; i++) line(i * 5, 0, i * 17, -42 + abs(i) * 5, '#5a3a92aa', 3)
      disc(0, -10, 9, 9, ivory, ink, 3)
    })
    for (let i = 0; i < 2; i++) at(x, s.y - 30 - i * 9 - 3 * sin(tick * 0.1), 0.3, 0.3, 0, () => art('M-22 10L0 -10L22 10L0 0Z', '#f2d6ff'))
  }
  function flame(l) {
    if (l.got || !visible(l.x, l.y)) return
    const y = l.y + 2 * sin(tick * 0.06 + l.x)
    glow(l.x, y, 42, gold, 0.85)
    halo(l.x, y, 15, gold + 'cc', 9)
    if (!materia.fire(l.x, y + 11, 30)) star(l.x, y, 12, gold)
    star(l.x, y, 6 + sin(tick * 0.1), ivory)
  }
  // Behind the characters, in world units
  function world() {
    if (!route) return
    for (const v of route.vents || []) wind(v)
    for (const m of route.movers || []) {
      const x = m.tile[0] + m.tile[2] / 2,
        y = m.tile[1] + 13
      if (visible(x, y))
        at(x, y, U, U, frame * 0.022 * m.reach * 0.05 + m.tile[0] * 0.06, () => {
          for (let i = 0; i < 8; i++) at(0, 0, 1, 1, (i * PI) / 4, () => art('M-6 -28H6L8 -18H-8Z', '#f3b84e', ink, 3))
          disc(0, 0, 21, 21, '#a86b40', ink, 4)
          disc(0, 0, 12, 12, gold, ink, 3)
        })
    }
    for (const s of route.springs || []) shell(s)
    if (route.side) {
      portal(exit, true, 'Golpea para salir')
      const { x, y } = route.chests[0]
      if (route.hidden) {
        materia.chest(x, y, false, true)
        glow(x, y - 12, 26, '#8f96b8', 0.4)
        route.lights.forEach((l, i) => {
          disc(x + (i - 1) * 11, y - 38, 3.6, 3.6, l.got ? gold : '#141b34', ink, 1.4)
          if (l.got) star(x + (i - 1) * 11, y - 38, 6)
        })
      }
    } else for (const d of route.doors || []) if (visible(d.x)) portal(d, !d.done, 'Golpea para entrar')
    for (const l of route.lights || []) flame(l)
  }
  // Over the scene, in screen units
  function air() {
    if (!route) return
    const trick = tricks(route.camera + 240)
    if (trick === 'ice') {
      const n = rich ? 80 : 30
      for (let i = 0; i < n; i++) {
        const far = 0.5 + seed(i) * 0.9,
          x = ((((i * 91 - tick * 1.1 * far - route.camera * far) % 500) + 500) % 500) - 10,
          y = (i * 47 + tick * 0.9 * far - route.lift * far * 0.8 + 5400) % 280
        c.globalAlpha = 0.35 + 0.4 * seed(i + 9)
        disc(x, y, far * 1.3, far * 1.3, '#ffffff')
      }
      c.globalAlpha = 1
    }
    if (trick === 'water') {
      c.fillStyle = '#0b5f8c26'
      c.fillRect(-8, -8, 496, 286)
      for (let i = 0; i < 26; i++) {
        const x = ((((i * 83 - route.camera * 0.8) % 500) + 500) % 500) - 10,
          y = 280 - ((i * 61 + tick * (0.5 + seed(i))) % 300)
        disc(x + 4 * sin(tick * 0.04 + i), y, 1 + seed(i) * 2.6, 1 + seed(i) * 2.6, null, '#c9fffa88', 0.7)
      }
    }
    if (trick === 'dark') {
      const x = hero.x - route.camera,
        y = hero.y - 24 - route.lift,
        n = 118 + 4 * sin(tick * 0.09),
        g = c.createRadialGradient(x, y, 26, x, y, n * 1.5)
      g.addColorStop(0, '#02060c00')
      g.addColorStop(0.55, '#02060c80')
      g.addColorStop(1, '#02060ce6')
      c.fillStyle = g
      c.fillRect(-10, -10, 500, 290)
      c.save()
      c.globalCompositeOperation = 'lighter'
      for (const l of route.lights) if (!l.got && visible(l.x, l.y)) glow(l.x - route.camera, l.y - route.lift, 34, gold, 0.8)
      for (const e of route.enemies)
        if (e.hp && visible(e.x, e.y)) glow(e.x - route.camera + e.dir * 4, e.y - 28 - route.lift, 13, e.wind ? '#ff5a3c' : '#ff9a7a', 0.7)
      c.restore()
    }
  }
  // The clouds under the third journey
  function clouds(left) {
    c.fillStyle = fade(0, 170, 0, 240, '#ffffff00', arena.realm().light + '40')
    c.fillRect(left, 170, 502, 70)
    for (const [y, k, a, size] of [[240, 0.5, 0.45, 30], [251, 0.8, 0.8, 36]])
      for (let i = 0; i < 13; i++) {
        const x = left - 30 + ((((i * 47 - left * k + tick * 0.12 * k) % 570) + 570) % 570)
        c.globalAlpha = a
        disc(x, y + 5 * sin(i * 3), size, size * 0.46, fade(0, y - 16, 0, y + 16, arena.realm().light, arena.realm().mist, arena.realm().deep))
      }
    c.globalAlpha = 1
  }
  function chart() {
    const { text, panel } = pantallas,
      w = 128,
      h = 46,
      left = 340,
      top = 26,
      high = route.high + 60,
      mx = (x) => left + 5 + (x / worldWidth) * (w - 10),
      my = (y) => top + 5 + ((y - high) / (240 - high)) * (h - 10)
    text('Llamas', 392, 18, 9.4, ivory, { align: 'right' })
    route.lights.forEach((l, i) => {
      const x = 406 + i * 20
      disc(x, 15, 6.4, 6.4, l.got ? '#ffb14a' : '#141b34', ink, 3)
      disc(x, 15, 6.4, 6.4, null, gold, 1.2)
      if (l.got) star(x, 15, 8)
    })
    panel(left, top, w, h, false, gold, 5)
    for (const [x, y, n] of platforms) line(mx(x), my(y), mx(x + n), my(y), y === 223 ? ivory : '#c6c1ae', y === 223 ? 1.5 : 1)
    for (const l of route.lights) if (!l.got) star(mx(l.x), my(l.y) - 1, 5, gold)
    disc(mx(34), my(223) - 2, 1.8, 1.8, '#70ffcf')
    if (!route.chests[0].open) disc(mx(128), my(223) - 2, 1.8, 1.8, route.hidden ? '#8f96b8' : gold)
    disc(mx(hero.x), my(hero.y) - 1.5, 2.6, 2.6, cast[id][1], ivory, 1)
    text(route.side.name.toUpperCase(), 240, 258, 9, gold, { track: 1 })
    if (route.timer || !frame) pantallas.tag(route.notice, 240, hero.y - route.lift < 111 ? 202 : 88)
  }
  const where = () => (route.side ? 'en ' + route.side.name : 'subiendo al Olimpo')
  return { biomes, climb, doors, enter, leave, build, stride, weigh, ceiling, step, knock, near, turn, own, middle, world, air, clouds, chart, where, tricks, stagesUp, names: ['Las Hespérides', 'La Cumbre Helada', 'La Ciudad de Helios'] }
})()
