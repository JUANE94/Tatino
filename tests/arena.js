async () => {
  await arena.loaded()
  // The fallback drawing must not hide an incomplete art bundle.
  for (const file of ['corazas', 'yelmos']) {
    const [image, parts] = piezas.figure(file) || []
    if (!image || parts.length !== 6) throw Error('Missing armour: ' + file)
    for (const [x, y, w, h] of parts) {
      if (x + w > image.naturalWidth || y + h > image.naturalHeight) throw Error('Clipped piece: ' + file)
    }
  }
  for (const file of ['aurora', 'tierra', 'exploradora', 'rosal', 'atrio', 'abismo', 'eclipse', 'santuario', 'puente']) {
    if (!arena.picture(file).naturalWidth) throw Error('Missing scenery: ' + file)
  }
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
  const sharp = canvas.width
  for (let i = 0; i < 200; i++) watchPace(40)
  if (canvas.width >= sharp || Math.abs(c.getTransform().a - canvas.width / 480) > 1e-5) throw Error('Slow devices keep the full resolution')
  if (canvas.width * 9 !== canvas.height * 16) throw Error('The picture lost its proportions')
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
  // Playing through the real step, with every effect, must give exactly the same run.
  const play = (full) => {
    practice = false
    mode = 'menu'
    held.clear()
    select(0, 91)
    level = 1
    resetFight()
    tick = 0
    for (let i = 0; i < 500 && mode === 'play'; i++) {
      if (i % 40 === 0) press('j')
      if (i % 70 === 0) press(' ')
      held.clear()
      held.add(i % 160 < 80 ? 'd' : 'a')
      if (full) {
        advance()
        const old = state()
        efectos.screens()
        efectos.between(0.4, draw)
        efectos.curtain(16)
        if (old !== state()) throw Error('An effect changed the run')
      } else {
        tick++
        update()
      }
    }
    return JSON.stringify([hero.x, hero.y, hero.hp, boss.x, boss.hp, frame, mode])
  }
  if (play(true) !== play(false)) throw Error('The effects changed the outcome')
  return states.length
}
