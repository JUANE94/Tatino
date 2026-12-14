() => {
  function check(condition, message) {
    if (!condition) throw Error(message)
  }
  function start() {
    held.clear()
    mode = 'menu'
    select(2, 91)
  }
  function approach(index) {
    for (let i = 0; i < 10 && freeze; i++) update()
    hero.x = route.forks[index].x
    hero.y = 223
    hero.vy = 0
    update()
    check(mode === 'gift' && decision === 'fork', 'Missing fork')
    draw()
  }
  function finishFight(choice) {
    const outside = route,
      terrain = platforms,
      x = hero.x,
      y = hero.y
    select(1)
    check(!route && chamber && mode === 'play', 'Missing arena')
    for (let i = 0; i < 65; i++) update()
    check(shots.length >= 2, 'Missing miniboss attack')
    draw()
    damageEnemy(boss, boss.hp)
    for (let i = 0; i < 60 && mode === 'play'; i++) update()
    check(mode === 'gift' && decision === 'legend', 'Missing loot')
    draw()
    const hp = hero.hp
    select(choice)
    check(
      route === outside && platforms === terrain && hero.x === x && hero.y === y && hero.hp === hp,
      'Bad return',
    )
    check(!chamber && !junction && mode === 'play' && !shots.length, 'Arena state leaked')
    draw()
  }
  for (let seed = 0; seed < 1000; seed++) {
    const forks = forksFor(seed)
    check(JSON.stringify(forks) === JSON.stringify(forksFor(seed)), 'Forks changed')
    check(new Set(forks.flatMap((f) => f.prizes)).size === 4, 'Duplicate treasure')
    check(
      forks[0].champion !== forks[1].champion && forks[0].merchant !== forks[1].merchant,
      'Duplicate room',
    )
  }
  start()
  approach(0)
  select(0)
  select(1)
  check(junction.warning && !run.coins && !hero.ferry, 'Sold without funds')
  run.coins = 10
  select(0)
  check(junction.warning && run.coins === 10, 'Sold healing at full health')
  select(2)
  select(1)
  hero.inv = 0
  hurt(hero.max)
  for (let i = 0; i < 60 && mode === 'play'; i++) update()
  check(mode === 'lost', 'Missing permadeath')
  draw()
  press('r')
  check(!chamber && !junction && !run.coins && run.seed === 91 && !route.forks[0].used, 'Bad restart')
  approach(0)
  finishFight(0)
  check(run.minis === 1 && run.coins === 6 && !run.seals && hero.crown, 'Incorrect reward')
  hero.inv = 0
  const hp = hero.hp
  hurt(5)
  check(hero.hp === hp - 10, 'Missing curse')
  approach(1)
  finishFight(0)
  check(run.minis === 2 && run.coins === 12 && dashTime() === 70, 'Second reward')
  const life = hero.hp
  for (let i = 0; i < 3; i++) {
    hero.inv = 0
    hurt(5)
  }
  check(hero.hp === life - 20, 'Aegis block')
  freeze = 0
  for (const g of route.guards) damageEnemy(g, g.hp)
  hero.x = gateX
  stepRoute(false)
  draw()
  check(junction.final && decision === 'market' && shopGoods()[1].note === 'Corona solar', 'Last shop')
  select(1)
  check(run.coins === 21 && hero.crown && !afflicted('crown') && afflicted('aegis'), 'Purification order')
  stepRoute(false)
  check(route.transition && !junction, 'Blocked portal')
  start()
  const reach = hero.reach
  approach(0)
  finishFight(1)
  check(hero.jumps === 3 && hero.reach === reach + 20, 'Wings')
  hero.hp = 10
  heal(30)
  check(hero.hp === 25, 'Half healing')
  approach(1)
  finishFight(1)
  check(powerTime() === recharge + 240, 'Power curse')
  const target = route.guards[0],
    health = target.hp
  for (let i = 0; i < 4; i++) damageEnemy(target, 1, true)
  check(target.hp === health - 6, 'Fourth hit')
  start()
  approach(0)
  finishFight(2)
  check(!run.treasures.length && !run.curses.length && run.coins === 16, 'Refused treasure')
  approach(1)
  select(0)
  select(1)
  check(hero.moon && run.coins === 6 && !junction, 'Moon purchase')
  start()
  run.coins = 17
  approach(0)
  select(0)
  select(1)
  hero.hp -= 10
  damageEnemy(route.enemies[0], 1000)
  check(hero.hp === hero.max - 7 && run.coins === 10, 'Ferry purchase')
  freeze = 0
  approach(1)
  select(0)
  select(0)
  check(hero.hp === hero.max && run.coins === 3, 'Healing purchase')
  start()
  approach(0)
  return true
}
