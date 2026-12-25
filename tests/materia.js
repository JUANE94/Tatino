() => {
  // Particles, painted fire and stone: always bounded, always finite, and blind to the dice of the run.
  for (const f of ['piedra', 'cofres', 'fuego', 'humo']) if (!materia.usable(f)) throw Error('Missing picture: ' + f)
  held.clear()
  daily = ''
  practice = false
  mode = 'menu'
  route = chamber = junction = null
  select(0, 91)
  level = 0
  resetFight()
  if (materia.floorUnder(240, 200) !== 223) throw Error('The floor is not under the hero')
  let most = 0
  const kinds = new Set()
  for (let i = 0; i < 500; i++) {
    hero.inv = 9
    hero.hp = hero.max
    if (i === 0) press(' ') // later jumps would leave the hero on a ledge, out of reach
    held.clear()
    const d = boss.x - hero.x
    if (Math.abs(d) > hero.reach - 14) held.add(d > 0 ? 'd' : 'a')
    else if (i % 4 === 0) press('j')
    advance()
    for (const b of materia.move()) {
      kinds.add(b.kind)
      if (![b.x, b.y, b.vx, b.vy, b.size].every(Number.isFinite)) throw Error('Lost particle: ' + b.kind)
    }
    most = Math.max(most, materia.move().length)
    if (i % 10 === 0) draw()
  }
  held.clear()
  if (most > 260) throw Error('Too many particles: ' + most)
  for (const k of ['humo', 'chispa', 'piedra', 'golpe']) if (!kinds.has(k)) throw Error('Never seen: ' + k)
  const state = () => JSON.stringify([hero, boss, run, shots, marks])
  const before = state()
  materia.strike(200, 200, 30, true, '#ffffff', 1)
  materia.souls(200, 200, 12, '#ffffff')
  for (let i = 0; i < 90; i++) {
    materia.watch()
    draw()
  }
  if (state() !== before) throw Error('Effects change the fight')
  return true
}
