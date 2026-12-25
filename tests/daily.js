async () => {
  const check = (ok, message) => {
    if (!ok) throw Error(message)
  }
  const slot = 'titanomaquia-diario',
    begin = (titan = 1) => {
      held.clear()
      mode = 'title'
      route = chamber = junction = null
      enterDaily()
      select(titan)
      return JSON.stringify([run.seed, platforms, route.enemies, route.chests, route.forks])
    },
    die = () => {
      hero.hp = 1
      hero.inv = 0
      hurt(12)
      for (let i = 0; i < 60 && mode === 'play'; i++) advance()
      check(mode === 'lost', 'Missing death')
    }
  localStorage.removeItem(slot)
  // One seed per date, well spread, and the same route for every titan.
  const seeds = new Set()
  for (let i = 0; i < 1000; i++) seeds.add(diario.seedOf('day' + i))
  check(seeds.size === 1000 && [...seeds].every((n) => n >= 0 && n < 2 ** 32), 'Bad seeds')
  check(diario.seedOf('2026-01-01') === diario.seedOf('2026-01-01'), 'Seed changes')
  check(begin(0) === begin(2) && run.daily === diario.today(), 'The route depends on the titan')
  const seed = run.seed
  die()
  let saved = JSON.parse(localStorage.getItem(slot))
  check(saved.tries === 1 && saved.streak === 1 && saved.best.rank === 0, 'First attempt not kept')
  draw()
  press('r')
  check(run.seed === seed && run.daily, 'The retry left the challenge')
  level = 1
  resetFight()
  die()
  begin()
  die()
  saved = JSON.parse(localStorage.getItem(slot))
  check(saved.tries === 3 && saved.best.short === 'Caí ante Poseidón', 'The best attempt was lost')
  // Yesterday's record starts a streak; an older one does not.
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const date = [yesterday.getFullYear(), yesterday.getMonth() + 1, yesterday.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
  for (const [day, streak] of [[date, 5], ['2020-02-02', 1]]) {
    localStorage.setItem(slot, JSON.stringify({ ...saved, day, streak: 4 }))
    begin()
    die()
    check(JSON.parse(localStorage.getItem(slot)).streak === streak, 'Bad streak')
  }
  localStorage.setItem(slot, '{broken')
  begin()
  die()
  // The picture and its text leave the run as it was.
  const state = () => JSON.stringify([hero, boss, route, run, spell, divine, rich, mode])
  const old = state(),
    screen = c
  const page = diario.paint()
  check(page.width === 1080 && page.height === 1350 && old === state() && c === screen, 'The picture changed the run')
  check(diario.words().includes('Desafío del') && diario.words().includes('Tártaro'), 'Bad text')
  // An ordinary run never counts.
  localStorage.removeItem(slot)
  abandon()
  leaveMenu()
  enterTitans()
  select(1, 91)
  check(!run.daily && run.seed === 91, 'Still in the challenge')
  die()
  check(!localStorage.getItem(slot), 'Ordinary run recorded')
  // A blow cuts the shot in front, not the one behind.
  mode = 'menu'
  route = null
  select(1, 91)
  level = 0
  resetFight()
  boss.x = 460
  Object.assign(hero, { x: 200, dir: 1, slash: 9 })
  for (const x of [225, 160]) shots.push({ x, y: 205, vx: 0, vy: 0 })
  update()
  check(shots.length === 1 && shots[0].x === 160 && run.parries === 1 && hero.hp === hero.max, 'The blow does not cut shots')
  return true
}
