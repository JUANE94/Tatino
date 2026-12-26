() => {
  function check(condition, message) {
    if (!condition) throw Error(message)
  }
  function begin(training) {
    practice = training
    mode = 'menu'
    held.clear()
    select(1, 91)
  }
  function defeatBoss() {
    damageEnemy(boss, boss.hp)
    for (let i = 0; i < 60 && mode === 'play'; i++) update()
    draw()
  }
  begin(true)
  const map = JSON.stringify([platforms, route.guards, route.chests])
  const hp = hero.hp
  frame = 359
  press('l')
  for (let i = 0; i < 30; i++) update()
  check(tideClock() === -1 && hero.hp === hp, 'Cronos did not freeze the tide')
  for (let i = 0; i < 150; i++) update()
  check(hero.hp === hp - 16, 'One surge must inflict a single hit')
  frame = 359
  hero.y = 165
  update()
  check(hero.hp === hp - 16, 'Hit above high water')
  hero.y = 223
  hero.x = route.shrine
  update()
  check(decision === 'shrine' && mode === 'gift', 'Missing shrine')
  draw()
  select(0)
  hero.inv = 0
  update()
  check(hero.nacre && !route.shrine && hero.hp === hp - 16, 'Broken tide protection')
  hero.x = gateX
  update()
  check(!route.transition && !route.finalShop && remaining().length === 3, 'Unsealed portal')
  for (const e of route.guards) damageEnemy(e, e.max)
  check(run.pearls === 3 && !run.seals && run.coins === 21, 'Wrong counters')
  for (let i = 0; i < 10 && mode === 'play'; i++) update()
  check(junction?.final && decision === 'market', 'Missing port merchant')
  select(2)
  for (let i = 0; i < 50 && route; i++) update()
  check(!route && level === 1 && hero.nacre, 'Missing Poseidon')
  boss.hp = 120
  update()
  check(boss.rage && boss.awe, 'No roar at half health')
  for (let i = 0; i < 90 && boss.awe; i++) {
    update()
    if (boss.awe) check(tideClock() < 0 && !shots.length && !marks.length, 'Attack during the roar')
  }
  hero.hp = hero.max
  let wait = 0
  while (tideClock() < 0 && wait++ < 130) update()
  check(boss.rage && wait >= 86 && wait < 130, `No tide during rage: ${wait} ${mode} ${boss.rush} ${boss.awe}`)
  draw()
  defeatBoss()
  check(mode === 'win' && run.practice, 'Practice must end at Poseidon')
  press('r')
  check(route.sea && run.practice && !hero.nacre && !run.pearls, 'Practice retry')
  hero.hp = 1
  frame = 359
  for (let i = 0; i < 50 && mode === 'play'; i++) update()
  check(mode === 'lost', 'Tide death')
  select(0)
  check(mode === 'menu' && !practice, 'Practice leaked into campaign')

  begin(false)
  run.coins = 23
  run.seals = 3
  hero.hp = 47
  hero.crown = true
  run.curses.push('crown')
  resetFight()
  defeatBoss()
  select(2)
  check(route.sea && run.coins === 23 && hero.hp === 74 && hero.crown && afflicted('crown'), 'Lost build')
  check(JSON.stringify([platforms, route.guards, route.chests]) === map, 'Campaign and practice maps differ')
  shrineOffer()
  select(1)
  press('k')
  const target = route.guards[0]
  damageEnemy(target, 1, true)
  damageEnemy(target, 1, true)
  check(target.max - target.hp === 30, 'Surge should boost just one hit')
  resetFight()
  defeatBoss()
  check(mode === 'gift' && level === 1, 'Campaign ended at Poseidon')
  select(0)
  check(level === 2 && route.first === 10 && hero.surge, 'Missing the climb')
  resetFight()
  check(!route, 'Missing Zeus')
  defeatBoss()
  check(mode === 'win', 'Missing campaign victory')
  press('r')
  check(!run.practice && !route.sea && !hero.surge && !run.pearls && !run.seals, 'Campaign retry')

  begin(true)
  hero.hp = 20
  shrineOffer()
  select(2)
  check(hero.hp === 60, 'Spring healing')
  begin(false)
  for (let j = 0; j < 9; j++) {
    offer('chest')
    if (choices.some((r) => !r || run.items.includes(r))) throw Error('Missing or duplicate relic')
    select(0)
  }
  return true
}
