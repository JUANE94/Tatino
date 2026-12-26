() => {
  // Every creature, god and champion moves through all its states without breaking or jumping.
  const seen = new Set()
  const look = (o, god) => {
    const m = animar.of(o, arena.kit.pose(o, god))
    for (const k in m) if (!Number.isFinite(m[k]) || (k !== 'phase' && Math.abs(m[k]) > 45)) throw Error('Bad motion: ' + k + m[k])
    if (Math.abs(animar.side(m)) < 0.3) throw Error('A turn makes the body vanish')
    return m
  }
  const begin = (titan) => {
    held.clear()
    daily = ''
    mode = 'menu'
    route = chamber = junction = null
    select(titan, 91)
  }
  for (const sea of [false, true]) {
    practice = sea
    begin(1)
    route.forks.forEach((f) => (f.used = true))
    route.chests.forEach((f) => (f.open = true))
    route.shrine = 0
    for (const kind of new Set(route.enemies.map((e) => e.kind))) {
      const e = route.enemies.find((q) => q.kind === kind)
      for (let i = 0; i < 320; i++) {
        hero.x = e.x - 26
        hero.y = Math.min(223, e.y)
        hero.vy = 0
        hero.hp = hero.max
        hero.inv = 9
        advance()
        look(e, true)
        if (e.wind) seen.add(kind + 'wind')
        if (e.swing) seen.add(kind + 'swing')
        if (i % 5 === 0) draw()
      }
      const before = animar.fallen().length
      damageEnemy(e, 999)
      for (let i = 0; i < 8; i++) advance()
      if (animar.fallen().length <= before) throw Error('Nobody falls: ' + kind)
      draw()
      for (let i = 0; i < 40; i++) advance()
      if (animar.fallen().length) throw Error('The fallen never leave: ' + kind)
    }
    practice = false
  }
  for (const kind of ['shade', 'guard', 'wing', 'crab', 'jelly', 'nereid'])
    for (const act of ['wind', 'swing']) if (!seen.has(kind + act)) throw Error('Not seen: ' + kind + act)
  // The weapon stays with its trail during the blow and swings past its rest afterwards.
  begin(1)
  level = 0
  resetFight()
  hero.x = 100
  boss.x = 460
  for (let i = 0; i < 5; i++) advance()
  press('j')
  held.clear()
  let low = 0,
    passed = false
  for (let i = 0; i < 60; i++) {
    hero.hp = hero.max
    advance()
    const m = look(hero, false)
    look(boss, true)
    if (hero.slash) low = Math.max(low, m.down)
    else if (low > 0.9 && m.down < -0.005) passed = true
  }
  if (low < 0.95 || !passed) throw Error('The blow has no follow-through ' + low)
  return true
}
