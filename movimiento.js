// Inercia de los personajes: anticipación, seguimiento, giro, retroceso y capa.
// Guarda para cada uno el paso anterior y el actual, y solo se usa para dibujar.
const animar = (() => {
  const { min, max, abs, sign, sin, PI } = Math,
    states = new WeakMap()
  let fallen = []
  const clamp = (n, a, b) => max(a, min(b, n))

  // Where every part wants to be, given what the character is doing.
  function aims(o, p, vx = 0, vy = 0) {
    const hit = p.strike ? 1 : 0,
      wind = p.wind ? 1 : 0,
      cut = p.back ? 1 - p.swing : p.swing,
      last = hit && o.style === 2 ? 1 : 0
    return {
      run: p.run ? 1 : 0,
      air: p.air ? 1 : 0,
      rush: p.dash ? 1 : 0,
      hit,
      wind,
      // Weapon: weights of the raised and the lowered position
      up: p.casting ? 0.7 : wind ? (p.back ? 0 : 1) : hit ? 1 - cut : 0,
      down: p.casting ? 0 : wind ? (p.back ? 1 : 0) : hit ? cut : 0,
      push: hit ? 34 * sin((p.swing * PI) / 2) : wind ? -20 : 0,
      rot: p.dash ? 0.27 : hit ? 0.08 + 0.1 * last : wind ? -0.09 : clamp(abs(vx) * 0.028, 0, 0.07) + (p.air ? clamp(vy * 0.012, -0.06, 0.08) : 0),
      crouch: wind ? 1 : hit ? -0.75 : p.casting ? -0.6 : 0,
      cape: clamp(-0.16 + abs(vx) * 0.17 + (p.air ? 0.14 + vy * 0.075 : 0) + (p.dash ? 0.16 : 0), -0.34, 0.8),
      fall: p.air ? clamp(vy, -6, 7) : 0,
      turn: o.dir || 1,
      phase: tick * 0.09,
      kick: 0,
    }
  }
  // Stiffness and damping: lower damping lets a part swing past its place and come back.
  const springs = { rot: [0.24, 0.7], crouch: [0.3, 0.66], cape: [0.09, 0.82], up: [0.2, 0.68], down: [0.2, 0.68], push: [0.3, 0.62], kick: [0.2, 0.74] },
    blends = { run: 0.24, air: 0.3, rush: 0.4, hit: 0.45, wind: 0.36, fall: 0.3 }
  function follow(o, p, hurt) {
    let s = states.get(o)
    if (!s || abs(o.x - s.x) + abs(o.y - s.y) > 40) {
      const now = aims(o, p)
      states.set(o, (s = { now, past: { ...now }, v: {}, x: o.x, y: o.y, hurt }))
    }
    const vx = o.x - s.x,
      vy = o.y - s.y,
      goal = aims(o, p, vx, vy),
      { now, v } = s
    s.past = { ...now }
    for (const k in blends) now[k] += (goal[k] - now[k]) * blends[k]
    if (hurt > s.hurt) v.kick = -0.13
    for (const k in springs) {
      const [stiff, damp] = springs[k]
      // The blow itself is exact, so the weapon and its trail stay together.
      if (p.strike && (k === 'up' || k === 'down')) {
        v[k] = clamp(goal[k] - now[k], -0.22, 0.22)
        now[k] = goal[k]
        continue
      }
      v[k] = ((v[k] || 0) + (goal[k] - now[k]) * stiff) * damp
      now[k] += v[k]
    }
    now.turn += clamp(goal.turn - now.turn, -0.42, 0.42)
    now.phase += 0.09 + min(0.15, abs(vx) * 0.045 + abs(vy) * 0.016)
    Object.assign(s, { x: o.x, y: o.y, hurt, t: tick })
  }
  function step() {
    if (mode !== 'play' || freeze) return
    follow(hero, arena.kit.pose(hero, false), hero.hurt)
    fallen = fallen.filter((f) => f.route === route && ++f.t < 26)
    if (spell && id === 1) return // the others are stopped in time
    if (!route) return follow(boss, arena.kit.pose(boss, true), boss.inv)
    for (const e of route.enemies) {
      const old = states.get(e)
      if (e.hp && abs(e.x - hero.x) < 420) follow(e, guise(e), e.inv || 0)
      else if (!e.hp && old && !old.gone) {
        old.gone = true
        fallen.push({ e: { ...e, hp: 1, inv: 0 }, t: 0, route, way: sign(e.x - hero.x) || 1 })
      }
    }
  }
  const guise = (e) => arena.kit.pose({ ...e, cast: e.swing > 0, charge: 12 - e.swing, run: e.run && !e.wind && !e.swing }, true, e)
  // Values for this very picture, between two steps. Portraits and echoes take the pose as it is.
  function of(o, p) {
    const s = states.get(o)
    if (!s || !s.t || s.t - tick > 1 || tick - s.t > 2) return aims(o, p)
    const k = clamp(tick - s.t + 1, 0, 1),
      m = {}
    for (const n in s.now) m[n] = s.past[n] + (s.now[n] - s.past[n]) * k
    return m
  }
  // A turn passes through a thin profile, never through nothing.
  const side = (m) => (m.turn < 0 ? -1 : 1) * max(0.34, abs(m.turn))
  // A copy of the character, such as the ones of Cronos, keeps its movement.
  function copy(from, to) {
    const s = states.get(from)
    if (s) to.motion = { ...s.now }
    return to
  }
  return { step, of: (o, p) => o.motion || of(o, p), side, copy, guise, fallen: () => fallen }
})()
