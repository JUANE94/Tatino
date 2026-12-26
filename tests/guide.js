() => {
  // The guided room, the counterattack, the story mode and the quality setting.
  const check = (ok, message) => {
    if (!ok) throw Error(message)
  }
  const fresh = (titan, seed) => {
    held.clear()
    practice = false
    daily = ''
    mode = 'menu'
    select(titan, seed)
  }
  const map = () => JSON.stringify([run.seed, platforms, route.enemies, route.chests, hero, run.glory, run.kills, run.time])
  const { abs } = Math
  for (const titan of [0, 1, 2]) {
    held.clear()
    learned = false
    mode = 'menu'
    choose(titan)
    check(lesson && mode === 'play' && !route, 'The first game does not start in the guide')
    let steps = 0
    for (; lesson && steps < 5000; steps++) {
      const l = lesson,
        gap = boss.x - hero.x,
        to = (x) => abs(x - hero.x) > 8 && held.add(x > hero.x ? 'd' : 'a'),
        shot = shots[0],
        close = (n) => shot && shot.x > hero.x && shot.x - hero.x < n
      held.clear()
      if (!l.praise) {
        if (l.i === 0) to(215)
        if (l.i === 1) {
          if (abs(hero.x - 240) > 12) to(240)
          else if (hero.y === 223 || (hero.vy > 0 && hero.jumps && hero.y > 142)) press(' ')
        }
        if (l.i === 2 || l.i === 4) {
          to(boss.x - 36)
          if (gap < 49 && steps % 4 === 0) press('j')
        }
        if (l.i === 3 || l.i === 5) {
          if (hero.x > 200) held.add('a')
          else {
            hero.dir = 1
            if (l.i === 3 && close(50) && !hero.rest) press('k')
            if (l.i === 5 && close(46) && steps % 3 === 0) press('j')
          }
        }
        if (l.t % 40 === 30 && l.i === 6) press('l')
        if (l.t % 40 === 30 && l.i === 7) press('u')
      }
      tick++
      update()
      if (steps % 25 === 0) draw()
      check(hero.hp === hero.max, 'The guide hurts')
    }
    check(!lesson && learned && route, 'The guide does not end: ' + titan)
    const after = map(),
      { seed } = run
    fresh(titan, seed)
    check(after === map(), 'The guide changes the route')
    enterGuide()
    check(lesson && !lesson.go, 'The guide cannot be repeated')
    pause()
    draw()
    pantallas.regions()[1].act()
    check(!lesson && mode === 'menu', 'The guide cannot be skipped')
  }
  // A dodge at the last moment opens a counterattack. A hit just taken does not.
  const duel = () => {
    fresh(1, 91)
    level = 0
    resetFight()
    freeze = 0
  }
  duel()
  hero.counter = 0
  dash()
  hurt(20)
  check(run.perfects === 1 && hero.answer > 0 && hero.hp === hero.max, 'No perfect dodge')
  hurt(20)
  check(run.perfects === 1, 'One dodge counts twice')
  let hp = boss.hp
  damageEnemy(boss, 10, true)
  check(hp - boss.hp === 28 && run.answers === 1 && !hero.answer, 'No counterattack')
  hp = boss.hp
  damageEnemy(boss, 10, true)
  check(hp - boss.hp === 10, 'The counterattack repeats')
  duel()
  hurt(20)
  dash()
  hurt(20)
  check(!run.perfects, 'Protection after a hit counts as a dodge')
  // Story: more life, less damage and two more chances. Never in the daily challenge.
  story = true
  duel()
  check(hero.max === 165 && run.story && run.breaths === 2, 'Story life')
  hurt(20)
  check(hero.hp === 153, 'Story damage')
  for (let i = 0; i < 3; i++) {
    check(!endTime, 'Defeat too soon')
    hero.inv = 0
    hero.hp = 1
    hurt(20)
  }
  check(endTime && !hero.hp && run.rose === 2, 'Endless story')
  draw()
  daily = diario.today()
  mode = 'menu'
  select(1)
  check(!run.story && hero.max === 110, 'The challenge is not the same for everyone')
  daily = ''
  story = false
  duel()
  check(hero.max === 110 && !run.breaths, 'Classic mode changed')
  // Quality
  for (const [name, light, size] of [['baja', false, 0.6], ['media', false, 1], ['alta', true, 1], ['auto', true, 1]]) {
    setDetail(name)
    check(rich === light && quality === size, 'Quality ' + name)
    draw()
  }
  mode = 'title'
  return true
}
