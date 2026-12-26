// Reliquias que cambian la forma de luchar: sus reglas y su dibujo.
// Las que solo suman números están en index.html, junto a la lista completa.
const reliquias = (() => {
  const { ink, ivory, gold, at, glow, star, art, ink2, disc, line, seed } = arena.kit
  const { sin, cos, abs, min, max, hypot, PI } = Math
  let fires = [], // trail of a dodge
    waves = [], // third blow, along the ground
    darts = [], // shots sent back
    bolts = [], // only for the picture
    rings = [],
    crossed = [],
    quake = 0
  function clear() {
    fires = []
    waves = []
    darts = []
    bolts = []
    rings = []
    crossed = []
    quake = 0
  }
  // Those that can be hurt right now
  const foes = () => (route ? route.enemies : [boss]).filter((e) => e.hp && (e.open ?? true))
  const near = (x, y, w, h) => foes().filter((e) => abs(e.x - x) < w && abs(e.y - y) < h)
  function closest(x, y, range) {
    let best = null,
      least = range
    for (const e of foes()) {
      const d = hypot(e.x - x, e.y - y)
      if (d < least) [best, least] = [e, d]
    }
    return best
  }
  // A soft blow: no combo, no glory, and never after the fight is decided.
  function touch(e, amount) {
    if (e.hp && !endTime) damageEnemy(e, amount, false, true)
  }

  // Moments of the game
  function dashed() {
    crossed = []
  }
  function parried(s) {
    if (hero.mirror) darts.push({ x: s.x, y: s.y, vx: hero.dir * 5, vy: 0, t: 70 })
  }
  function swung() {
    if (hero.surf && hero.style === 2) {
      waves.push({ x: hero.x, y: hero.y, dir: hero.dir, t: 30, met: [] })
      sound(120, 0.4, 0.2, 'triangle', 48)
    }
  }
  function struck() {
    if (!hero.talon || !hero.vy) return
    hero.vy = -4.4
    hero.jumps = max(1, hero.jumps)
  }
  function landed(vy) {
    if (!hero.meteor || vy < 7.8 || quake) return
    quake = 40
    rings.push({ x: hero.x, y: hero.y, t: 0 })
    shake = 4
    sound(90, 0.5, 0.3, 'triangle', 30)
    for (const e of near(hero.x, hero.y, 54, 36)) touch(e, 12)
  }
  function dodged() {
    if (!hero.storm) return
    const e = closest(hero.x, hero.y, 230)
    if (!e) return
    bolts.push({ x: e.x, y: e.y, t: 16 })
    sound(1500, 0.35, 0.16, 'sawtooth', 120)
    touch(e, 24)
  }
  function wounded() {
    if (!hero.ichor || spell) return
    cooldown = 0
    hero.chargeHits = 0
  }
  function step() {
    if (quake) quake--
    for (const list of [bolts, rings]) for (const o of list) o.t += list === rings ? 1 : -1
    bolts = bolts.filter((b) => b.t > 0)
    rings = rings.filter((r) => r.t < 22)
    if (hero.dash) {
      if (hero.trail && hero.dash % 3 === 0) {
        const floor = platforms.some(([x, y, w]) => abs(hero.y - y) < 2 && hero.x >= x && hero.x <= x + w)
        if (floor) fires.push({ x: hero.x, y: hero.y, t: 100 })
      }
      if (hero.dance)
        for (const e of near(hero.x, hero.y, 22, 40))
          if (!crossed.includes(e)) {
            crossed.push(e)
            touch(e, 14)
          }
    }
    // The fires of one trail burn together, so standing on several is not worse.
    if (fires.length && tick_() % 20 === 0) {
      const burnt = new Set()
      for (const f of fires) for (const e of near(f.x, f.y, 17, 30)) burnt.add(e)
      for (const e of burnt) touch(e, 6)
    }
    for (const f of fires) f.t--
    fires = fires.filter((f) => f.t > 0)
    for (const w of waves) {
      w.t--
      w.x += w.dir * 6
      for (const e of near(w.x, w.y, 20, 34))
        if (!w.met.includes(e)) {
          w.met.push(e)
          touch(e, 10)
        }
    }
    waves = waves.filter((w) => w.t > 0)
    for (const d of darts) {
      d.t--
      const e = closest(d.x, d.y, 420)
      if (e) {
        const u = e.x - d.x,
          v = e.y - 20 - d.y,
          r = hypot(u, v) || 1
        d.vx += ((u / r) * 6 - d.vx) * 0.2
        d.vy += ((v / r) * 6 - d.vy) * 0.2
        if (r < 16) {
          d.t = 0
          touch(e, 14)
        }
      }
      d.x += d.vx
      d.y += d.vy
    }
    darts = darts.filter((d) => d.t > 0)
  }
  // Counts the steps of the run, not those of the screen: the result never depends on the picture.
  const tick_ = () => run.time

  function world() {
    c.save()
    for (const f of fires) {
      const k = min(1, f.t / 25, (102 - f.t) / 8)
      glow(f.x, f.y - 8, 24, '#ff8a3a', 0.4 * k)
      if (!materia.fire(f.x, f.y + 1, 34 * k, 'fuego', 0, f.x)) art(`M${f.x - 7} ${f.y}Q${f.x - 4} ${f.y - 14 * k} ${f.x} ${f.y - 26 * k}Q${f.x + 5} ${f.y - 12 * k} ${f.x + 7} ${f.y}Z`, '#ff9a3c')
    }
    for (const w of waves) {
      const k = min(1, w.t / 10)
      glow(w.x, w.y - 8, 34, gold, 0.55 * k)
      for (let i = 0; i < 4; i++) {
        const x = w.x - w.dir * i * 9,
          h = (24 - i * 5) * k
        if (!materia.rock(i + (w.t >> 3), x, w.y - h * 0.45, h * 1.25 + 3, w.t * 0.12 * w.dir + i, '#2a1016', '#ffcf8a')) at(x, w.y, w.dir, 1, 0, () => art(`M-6 1L-1 ${-h}L5 ${-h * 0.45}L8 1Z`, i % 2 ? '#8a5a48' : '#c99a6a', ink, 1.6))
      }
      art(`M${w.x - 16} ${w.y}Q${w.x + 14 * w.dir} ${w.y - 34 * k} ${w.x + 20 * w.dir} ${w.y}Z`, '#ffe6ac66')
    }
    for (const r of rings) {
      c.globalAlpha = 1 - r.t / 22
      disc(r.x, r.y - 1, 10 + r.t * 3, 3 + r.t * 0.5, null, gold, 2.4)
      for (let i = 0; i < 6; i++) line(r.x + (i - 2.5) * (6 + r.t * 2.4), r.y, r.x + (i - 2.5) * (7 + r.t * 2.8), r.y - 14 * sin((r.t / 22) * PI), ivory, 1.4)
      c.globalAlpha = 1
    }
    c.globalCompositeOperation = 'lighter'
    for (const d of darts) {
      glow(d.x, d.y, 22, '#9df1ff', 0.8)
      line(d.x - d.vx * 4, d.y - d.vy * 4, d.x, d.y, '#9df1ff', 3)
      star(d.x, d.y, 11, ivory)
    }
    for (const b of bolts) {
      c.globalAlpha = min(1, b.t / 8)
      const p = new Path2D()
      p.moveTo(b.x + 14, -40)
      for (let i = 1; i < 9; i++) p.lineTo(b.x + (seed(i * 5 + b.t) - 0.5) * 26 * (1 - i / 9), -40 + ((b.y + 20) * i) / 9)
      p.lineTo(b.x, b.y - 18)
      ink2(p, null, '#7fd8ff55', 9)
      ink2(p, null, '#e9fbff', 2.4)
      glow(b.x, b.y - 18, 46, '#8fdcff', 0.8)
    }
    c.restore()
  }
  const all = () => ({ fires, waves, darts })
  return { clear, step, dashed, parried, swung, struck, landed, dodged, wounded, world, all }
})()
