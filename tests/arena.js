async () => {
  await Promise.all(arena.realms.map((r) => r.image.decode()))
  const states = []
  for (let god = 0; god < 3; god++)
    for (let titan = 0; titan < 3; titan++) {
      mode = 'menu'
      practice = false
      held.clear()
      select(titan, 91)
      level = god
      resetFight()
      if (!arena.active()) throw Error('Duel without illustrated arena')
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
  mode = 'menu'
  held.clear()
  select(0, 91)
  if (arena.active()) throw Error('The route must keep its own scenery')
  return states.length
}
