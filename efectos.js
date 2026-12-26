// Fluidez e impacto: movimiento interpolado, cámara, cifras de daño, transiciones y rótulos.
// Observa la partida después de cada paso. Nunca cambia la simulación.
const efectos = (() => {
  const { U, ink, ivory, gold, at, disc, line, fade, glow, star, art } = arena.kit
  const { abs, min, max, sin, cos, sign, PI } = Math
  const soft = (t) => t * t * (3 - 2 * t)

  // The game advances 60 times per second. The picture is drawn between two steps, so it
  // moves evenly on 60, 90, 120 and 144 Hz screens.
  let push = 0, // a blow brings the camera closer for a moment
    near = 0 // and the last one of a duel stays close
  const was = new Map()
  let view = null,
    lead = 0
  const movers = () => [hero, boss, ...(route ? route.enemies : []), ...shots, ...dust, ...(spell ? [spell] : [])]
  function before() {
    was.clear()
    if (mode !== 'play') return
    for (const o of movers()) if (o) was.set(o, [o.x, o.y])
    view = { route, camera: route?.camera, lift: route?.lift, zoom, center }
  }
  function between(k, paint) {
    const back = [],
      mix = (a, b) => a + (b - a) * k,
      old = { tick, zoom, center, camera: route?.camera, lift: route?.lift, route }
    if (mode === 'play') {
      for (const [o, [x, y]] of was) {
        const far = abs(o.x - x) + abs(o.y - y)
        if (!far || far > 34) continue // still, or placed somewhere else
        back.push([o, o.x, o.y])
        o.x = mix(x, o.x)
        o.y = mix(y, o.y)
      }
      if (view && !route) {
        zoom = mix(view.zoom, zoom)
        center = mix(view.center, center)
      }
    }
    if (mode !== 'pause') tick += k - 1
    if (route) {
      const cam = (view?.route === route ? mix(view.camera, route.camera) : route.camera) + lead,
        dot = canvas.width / 480
      if (route.lift && view?.route === route) route.lift = Math.round(mix(view.lift, route.lift) * dot) / dot
      route.camera = Math.round(min(worldWidth - 480, max(0, cam)) * dot) / dot
    }
    try {
      paint()
    } finally {
      for (const [o, x, y] of back) {
        o.x = x
        o.y = y
      }
      tick = old.tick
      zoom = old.zoom
      center = old.center
      if (old.route) Object.assign(old.route, { camera: old.camera, lift: old.lift })
    }
  }

  // Landing and jumping bend the bodies. Heavier hits show larger numbers.
  let life = new Map(),
    fall = new WeakMap(),
    squash = new WeakMap(),
    numbers = [],
    rings = [],
    pain = 0,
    card = null,
    place = '',
    lastRun = null,
    lastArena = ''
  const names = {
    sea: ['Rompeolas', 'Ciudad Hundida', 'El Palacio'],
    land: ['El Tártaro', 'Las Catacumbas', 'La Forja de Ares'],
    up: mundo.names,
    duel: ['El atrio de Ares', 'La corte abisal', 'El trono del rayo', 'El Olimpo roto'],
  }
  function watchPlace() {
    if (lesson) return (card = null)
    const zone = hero.x < 810 ? 0 : hero.x < 1610 ? 1 : 2,
      duel = !route && !chamber,
      here = chamber ? 'c' + chamber.champion.name : route ? (route.side ? 'm' + route.side.name : (route.sea ? 's' : route.first ? 'o' : 't') + zone) : 'd' + level
    if (here === place && run === lastRun) return
    place = here
    lastRun = run
    card = {
      t: 0,
      over: chamber ? chamber.champion.place : duel ? names.duel[level] : route.side ? 'Tras la puerta' : route.first ? 'La subida al Olimpo' : route.sea ? 'El reino de las mareas' : 'El descenso',
      name: chamber ? chamber.champion.name : duel ? cast[3 + level][0] : route.side ? route.side.name : names[route.sea ? 'sea' : route.first ? 'up' : 'land'][zone],
      color: chamber ? chamber.champion.color : duel ? cast[3 + level][1] : arena.realm().hue,
      long: duel || !!chamber,
    }
  }
  let told = [],
    cheer = null
  function after() {
    if (cheer && ++cheer.t > 48) cheer = null
    for (const n of numbers) n.t++
    for (const r of rings) r.t++
    numbers = numbers.filter((n) => n.t < 46)
    rings = rings.filter((r) => r.t < r.end)
    if (pain) pain--
    if (card && ++card.t > (card.long ? 125 : 110)) card = null
    if (mode !== 'play') return
    const scene = `${level}${!!route}${chamber?.champion.name}`
    if (scene !== lastArena) {
      lastArena = scene
      numbers = []
      rings = []
      life = new Map()
      lead = 0
    }
    watchPlace()
    push *= 0.9
    // A perfect dodge slows the picture for an instant. The steps of the game stay the same.
    const kept = [run, run.perfects, run.answers, run.rose]
    if (told[0] === run) {
      const word = run.rose > told[3] ? 'TE LEVANTAS' : run.answers > told[2] ? 'CONTRAATAQUE' : run.perfects > told[1] ? 'ESQUIVA PERFECTA' : ''
      if (word) {
        cheer = { word, t: 0, x: hero.x, y: hero.y - 62 }
        rings.push({ x: hero.x, y: hero.y - 22, t: 0, end: 24, r: word === 'TE LEVANTAS' ? 90 : 52, color: '#a9fff4' })
        materia.sparks(hero.x, hero.y - 22, 16, '#a9fff4', 0, 1.1)
      }
      if (run.perfects > told[1]) calm = performance.now() + 260
      if (run.answers > told[2]) push = 0.07
    }
    told = kept
    if (divine && divine.t === 1) {
      push = 0.08
      materia.sparks(hero.x, hero.y - 22, 40, cast[id][1], 0, 1.4)
      materia.puff(hero.x, hero.y, 6, 0, 26)
    }
    const falling = !route && endTime && !boss.hp ? 1 : 0
    near += (falling * 0.14 - near) * 0.09
    animar.step()
    furia.step()
    if (boss?.awe === 61 && furia.wild()) {
      push = 0.09
      calm = performance.now() + 320
      card = { t: 0, over: 'Segunda fase', name: furia.names[level], color: furia.hues[level], long: false }
    }
    materia.watch()
    divino.track()
    if (divine && divine.t < 3 && card?.divine !== run.forms)
      card = { t: 0, over: 'Forma divina', name: forms[id].name, color: cast[id][1], long: false, divine: run.forms }
    const goal = hero.run > 0 ? 34 : hero.run < 0 ? -52 : lead * 0.985
    lead += (goal - lead) * 0.035
    const now = new Map()
    for (const o of [hero, boss, ...(route ? route.enemies : [])]) {
      if (!o || (route && o === boss)) continue
      now.set(o, o.hp)
      const old = life.get(o)
      if (old === undefined || old === o.hp) continue
      const d = o.hp - old,
        mine = o === hero,
        y = o.y - (mine ? 46 : 52)
      // Later numbers push the previous ones up, so they never cover each other.
      for (const n of numbers) if (abs(n.x - o.x) < 26 && n.t < 24) n.y -= 13
      numbers.push({ x: o.x + ((numbers.length * 7) % 9) - 4, y, t: 0, n: d, mine, big: abs(d) >= 30 })
      if (d > 0) continue
      if (mine) {
        pain = 26
        materia.sparks(o.x, o.y - 20, 14, '#ff5a6e', 0, 0.9)
        rings.push({ x: o.x, y: o.y - 20, t: 0, end: 14, r: 30, color: '#ff5a6e' })
      } else {
        push = min(0.075, push + (o.hp ? min(0.022, -d * 0.0006) : 0.055))
        materia.strike(o.x, o.y - 24, -d, !o.hp, o.hp ? cast[id][1] : gold, hero.dir)
        if (!o.hp) materia.souls(o.x, o.y - 22, route ? 7 : 16, cast[id][1])
        rings.push({ x: o.x, y: o.y - 24, t: 0, end: o.hp ? 13 : 26, r: o.hp ? 26 + min(22, -d * 0.5) : 74, color: o.hp ? cast[id][1] : gold })

        musica.hit(-d, !o.hp)
      }
    }
    life = now
    const vy = fall.get(hero) || 0
    if (vy > 3 && !hero.vy) {
      squash.set(hero, { t: 0, k: min(0.24, vy * 0.03) })
      musica.step(vy)
    }
    fall.set(hero, hero.vy)
    const s = squash.get(hero)
    if (s && ++s.t > 14) squash.delete(hero)
  }
  function bend(o) {
    const s = squash.get(o)
    let k = o.vy ? -min(0.13, abs(o.vy) * 0.016) : 0
    if (s) k = s.k * (1 - s.t / 14) * cos(s.t * 0.42)
    return k
  }
  function fighter(n, o, r) {
    const k = bend(o)
    if (abs(k) < 0.004) return arena.fighter(n, o, r)
    at(o.x, o.y, 1 + k, 1 - k, 0, () => {
      c.translate(-o.x, -o.y)
      arena.fighter(n, o, r)
    })
  }
  function lens(left) {
    const k = push + near
    if (mode !== 'play' || k < 0.001) return
    const z = route ? 1 : zoom,
      o = near > 0.01 ? { x: (hero.x + boss.x) / 2, y: 170 } : hero,
      x = o.x * z - left,
      y = 223 * (1 - z) + (o.y - 20) * z
    c.translate(x, y)
    c.scale(1 + k, 1 + k)
    c.translate(-x, -y)
  }
  // Drawn in world coordinates, over the fighters.
  function world() {
    for (const r of rings) {
      const t = r.t / r.end,
        e = 1 - (1 - t) ** 3
      luz.impact(r.x, r.y, r.r * 1.15, t, r.color)
      c.globalAlpha = (1 - t) * 0.8
      disc(r.x, r.y, r.r * e, r.r * e * 0.86, null, r.color, 2 * (1 - t) + 0.2)
    }
    for (const n of numbers) {
      const t = n.t / 46,
        pop = n.t < 7 ? 1.5 - n.t * 0.07 : 1
      c.globalAlpha = min(1, (1 - t) * 2.4)
      pantallas.text(
        n.n > 0 ? '+' + n.n : String(-n.n),
        n.x,
        n.y - 22 * (1 - (1 - t) ** 3),
        (n.big ? 15 : n.mine ? 12 : 10.5) * pop,
        n.n > 0 ? '#8dffb0' : n.mine ? '#ff8a94' : n.big ? gold : ivory,
      )
    }
    c.globalAlpha = 1
    // Time left to strike back.
    if (hero.answer && hero.hp) {
      const k = hero.answer / 90
      glow(hero.x, hero.y - 22, 46, '#a9fff4', 0.35 + 0.35 * k)
      disc(hero.x, hero.y - 22, 20 + 16 * k, 20 + 16 * k, null, '#d9fffa', 1 + k)
    }
    if (cheer) {
      const t = cheer.t / 48
      c.globalAlpha = min(1, (1 - t) * 3)
      pantallas.text(cheer.word, max(70, min(route ? worldWidth - 70 : 410, cheer.x)), max(60, cheer.y) - 12 * t, 12 * (cheer.t < 7 ? 1.5 - cheer.t * 0.07 : 1), '#c9fff8', { track: 1 })
      c.globalAlpha = 1
    }
  }
  // Drawn over the scene and below the counters.
  function screen() {
    const low = hero.hp > 0 && hero.hp < hero.max * 0.28 ? 0.16 + 0.1 * sin(tick * 0.09) : 0,
      a = max(low, (pain / 26) * 0.34)
    if (a > 0.01) {
      c.globalAlpha = a
      for (const d of [0, 1]) {
        c.fillStyle = d ? fade(480, 0, 370, 0, '#ff2440', '#ff244000') : fade(0, 0, 110, 0, '#ff2440', '#ff244000')
        c.fillRect(d ? 370 : 0, 0, 110, 270)
      }
      c.globalAlpha = 1
    }
    if (card && mode === 'play') title(card)
  }
  function title({ t, over, name, color, long }) {
    const end = long ? 125 : 110,
      show = soft(min(1, t / 16)) * soft(min(1, (end - t) / 22)),
      y = long ? 104 : 96
    c.save()
    c.globalAlpha = show
    c.fillStyle = fade(60, 0, 420, 0, '#060a1a00', '#060a1ad0', '#060a1ad0', '#060a1a00')
    c.fillRect(60, y - 30, 360, 46)
    const w = 150 * soft(min(1, t / 26))
    for (const d of [-1, 1]) {
      c.fillStyle = fade(240, 0, 240 + d * w, 0, color, color.slice(0, 7) + '00')
      for (const u of [y - 30, y + 15.3]) c.fillRect(d < 0 ? 240 - w : 240, u, w, 0.7)
    }
    pantallas.text(over, 240, y - 17, 8, color, { track: 1.5 })
    pantallas.text(name.toUpperCase(), 240, y + 7, 20, ivory, { track: 5 - 2 * show, room: 330 })
    c.restore()
  }

  // Screens open with a sweep of ink and gold. Input is never delayed.
  let seen = 'title',
    sweep = 0,
    kind = 1
  function screens() {
    if (mode === seen) return
    const light = [mode, seen].includes('pause') || [mode, seen].includes('controls')
    kind = light ? 0 : 1
    sweep = 1
    if (mode === 'gift') musica.gift()
    seen = mode
  }
  const open = () => (sweep = kind = 1)
  function curtain(ms) {
    if (!sweep) return
    const t = 1 - sweep
    sweep = max(0, sweep - ms / (kind ? 460 : 170))
    if (!kind) {
      c.fillStyle = '#060a1a'
      c.globalAlpha = 0.75 * (1 - t)
      c.fillRect(0, 0, 480, 270)
      c.globalAlpha = 1
      return
    }
    const x = -150 + 790 * (1 - (1 - t) ** 3),
      edge = (d, color, w) => {
        c.fillStyle = color
        c.beginPath()
        c.moveTo(x + 70 + d, 0)
        c.lineTo(x + 70 + d + w, 0)
        c.lineTo(x - 70 + d + w, 270)
        c.lineTo(x - 70 + d, 270)
        c.fill()
      }
    edge(0, '#060a1a', 900)
    edge(-5, gold, 1.6)
    edge(-11, gold + '66', 0.8)
  }
  // The fight waits for the curtain, and its last blow is shown at a slower pace.
  let calm = 0
  const pace = () => (mode === 'play' && performance.now() < calm ? 0.3 : mode === 'play' && kind && sweep > 0.35 ? 0 : mode === 'play' && endTime > 12 && !route && !(hero.hp && boss.hp) ? 0.38 : 1)
  return { sweep: open, lens, before, between, after, fighter, world, screen, screens, curtain, pace }
})()
