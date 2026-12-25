async () => {
  await arena.loaded()
  const states = []
  for (let god = 0; god < 3; god++)
    for (let titan = 0; titan < 3; titan++) {
      mode = 'menu'
      practice = false
      held.clear()
      select(titan, 91)
      level = god
      resetFight()
      boss.hp = Math.floor(boss.max / 2)
      // Drawing must not alter the fight.
      const before = () => JSON.stringify([hero, boss, shots, marks, platforms, spell, cooldown, frame, run])
      press('l')
      press('j')
      const seen = new Set()
      for (let i = 0; i < 420 && mode === 'play'; i++) {
        tick++
        hero.hp = hero.max
        update()
        for (const m of marks) seen.add((m.flame ? 'flame' : 'bolt') + (m.t > 0))
        if (shots.length) seen.add('shot')
        if (boss.lunge) seen.add('lunge')
        if (spell) seen.add('spell')
        if (i % 7 === 0) {
          const state = before()
          draw()
          if (state !== before()) throw Error('Drawing changed the simulation')
        }
      }
      const needs = [['flametrue', 'flamefalse', 'shot', 'lunge'], ['shot'], ['bolttrue', 'boltfalse']][god]
      for (const item of [...needs, 'spell']) if (!seen.has(item)) throw Error('Not drawn: ' + god + titan + item)
      states.push(god + '-' + titan)
    }
  mode = 'play'
  for (let i = 0; i < 200; i++) watchPace(40)
  if (canvas.width !== 960 || c.getTransform().a !== 2) throw Error('Slow devices keep the full resolution')
  // The routes, their creatures and the chambers are drawn without touching the run either.
  const state = () => JSON.stringify([hero, boss, route, shots, marks, platforms, run, frame, tick])
  const check = (name) => {
    const old = state()
    draw()
    if (old !== state()) throw Error('Drawing changed the run: ' + name)
  }
  for (const sea of [false, true]) {
    practice = sea
    mode = 'menu'
    held.clear()
    select(1, 91)
    if (route.sea !== sea && !!route.sea !== sea) throw Error('Wrong route')
    const kinds = new Set()
    for (let x = 60; x < worldWidth - 60; x += 130) {
      hero.x = x
      hero.y = 223
      hero.vy = 0
      hero.hp = hero.max
      hero.inv = 9
      for (let i = 0; i < 6 && mode === 'play'; i++) {
        tick++
        update()
      }
      for (const e of route.enemies) kinds.add(e.type ?? e.kind)
      check('route ' + sea + x)
      mode = 'play'
      junction = null
    }
    if (kinds.size < 2) throw Error('Missing creatures')
  }
  practice = false
  for (const n of [0, 1]) {
    mode = 'menu'
    select(n, 91)
    junction = route.forks[n]
    branchMenu('fork')
    check('fork')
    select(1)
    for (let i = 0; i < 260 && mode === 'play'; i++) {
      tick++
      hero.hp = hero.max
      update()
      if (i % 9 === 0) check('chamber')
    }
  }
  return states.length
}
