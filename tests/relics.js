() => {
  // The relics that change how you fight: each does what its card says, and nothing without it.
  const check = (ok, message) => {
    if (!ok) throw Error(message)
  }
  const duel = (name) => {
    held.clear()
    practice = false
    story = false
    daily = ''
    mode = 'menu'
    select(1, 91)
    level = 0
    if (name) relics.find((r) => r[0] === name)[4]()
    resetFight()
    freeze = 0
    boss.hp = boss.max = 9999
    boss.x = 200
    hero.x = 150
  }
  const lost = () => 9999 - boss.hp
  // Only the relics move, so the numbers are exact.
  const steps = (n) => {
    for (let i = 0; i < n; i++) {
      run.time++
      reliquias.step()
    }
  }
  const both = (name, act, expected) => {
    for (const owned of [false, true]) {
      duel(owned && name)
      act()
      check(lost() === (owned ? expected : 0), `${name}: ${lost()}`)
    }
  }
  both('Onda sísmica', () => ((hero.style = 2), reliquias.swung(), steps(40)), 10)
  both('Onda sísmica', () => ((hero.style = 1), reliquias.swung(), steps(40)), 0)
  both('Espejo', () => (reliquias.parried({ x: 160, y: 200 }), steps(80)), 14)
  both('Meteoro', () => (reliquias.landed(9), reliquias.landed(9)), 12)
  both('Meteoro', () => reliquias.landed(7.1), 0)
  both('Tormenta', () => (dash(), hurt(20)), 24)
  both('Danza de filos', () => ((hero.x = boss.x), dash(), steps(6)), 14)
  both('Rastro ígneo', () => {
    hero.x = boss.x
    hero.y = 223
    hero.dash = 3
    steps(1)
    hero.dash = 0
    steps(110)
  }, 30)
  for (const owned of [false, true]) {
    duel(owned && 'Garra de arpía')
    Object.assign(hero, { vy: 2, jumps: 0 })
    reliquias.struck()
    check(owned === (hero.vy < 0 && hero.jumps === 1), 'Harpy claw')
    duel(owned && 'Garra de arpía')
    hero.vy = 2
    damageEnemy(boss, 10, true)
    check(lost() === (owned ? 16 : 10), 'Blow in the air')
    duel(owned && 'Icor')
    cooldown = 300
    hero.chargeHits = 2
    hurt(5)
    check(owned === (!cooldown && !hero.chargeHits), 'Ichor')
  }
  // Two risks add up, and a new arena starts clean.
  duel('Danza de filos')
  relics.find((r) => r[0] === 'Prisa')[4]()
  hurt(10)
  check(hero.max - hero.hp === 18, 'Risks do not add up')
  duel('Espejo')
  reliquias.parried({ x: 160, y: 200 })
  resetFight()
  check(!reliquias.all().darts.length, 'Shots cross arenas')
  // A closed foe, such as Typhon out of reach, is never hurt.
  duel('Meteoro')
  boss.open = false
  reliquias.landed(9)
  check(!lost(), 'Closed foe')
  // Every offer has three different cards, and the same seed gives the same ones.
  const list = (seed) => {
    mode = 'menu'
    select(1, seed)
    const out = []
    for (let i = 0; i < 9; i++) {
      offer('chest')
      const names = choices.map((r) => r[0])
      check(new Set(names).size === 3 && choices.every((r) => !run.items.includes(r)), 'Repeated card')
      out.push(names.join())
      select(i % 2)
    }
    return out.join('|')
  }
  let fresh = 0
  for (let seed = 1; seed <= 60; seed++) {
    const a = list(seed)
    check(a === list(seed), 'The seed does not repeat its gifts')
    if (relics.filter((r) => r[6]).some((r) => a.split('|').slice(0, 2).join().includes(r[0]))) fresh++
  }
  // Full pictures with everything on, in a route and in a duel
  for (const stage of [0, 2]) {
    held.clear()
    mode = 'menu'
    select(1, 91)
    if (stage) {
      level = stage
      resetFight()
    }
    for (const r of relics) if (r[6]) r[4]()
    for (let i = 0; i < 400 && mode === 'play'; i++) {
      hero.inv = Math.max(hero.inv, 2)
      held.add('d')
      if (i % 15 === 0) press('j')
      if (i % 60 === 0) press('k')
      if (i % 37 === 0) press(' ')
      tick++
      update()
      if (i % 5 === 0) draw()
    }
  }
  held.clear()
  mode = 'title'
  return fresh
}
