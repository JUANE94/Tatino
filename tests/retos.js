() => {
  // Lía, the challenges and the looks. Everything here is earned, and none of it changes the game.
  const check = (ok, message) => {
    if (!ok) throw Error(message)
  }
  const start = (titan, stage = 0) => {
    held.clear()
    practice = false
    mode = 'menu'
    select(titan, 91)
    level = stage
    resetFight()
  }
  const run_ = (n, each) => {
    for (let i = 0; i < n && mode === 'play'; i++) {
      each?.(i)
      advance()
      if (i % 20 === 0) draw()
    }
  }
  const slot = 'titanomaquia-retos'
  // She is closed at first, open in practice, and joins at the end of her own story.
  check(!retos.lia(), 'Lía is free')
  practice = false
  mode = 'menu'
  choose(3)
  epopeya.shown() && epopeya.leave() // the map of the journey
  check(mode === 'menu', 'A locked titan can be chosen')
  practice = true
  choose(3)
  epopeya.shown() && epopeya.leave() // the map of the journey
  check(mode === 'play' && id === LIA && run.practice, 'Lía is missing from the practice')
  abandon()
  window.dispatchEvent(new MessageEvent('message', { data: 'titanomaquia:lia' }))
  check(!retos.lia(), 'Any page can open Lía')
  localStorage.setItem('titanomaquia-lia', 'si')
  retos.look4lia()
  check(retos.lia() && JSON.parse(localStorage.getItem(slot)).lia, 'Lía does not join')
  choose(3)
  epopeya.shown() && epopeya.leave() // the map of the journey
  check(mode === 'play' && id === LIA && !!route, 'Lía cannot be chosen')
  // Her power: three cuts and some life back.
  start(LIA)
  boss.hp = boss.max = 9999
  hero.hp = 50
  invoke()
  run_(140, () => (hero.inv = 50))
  check(boss.hp === 9999 - 42 && hero.hp === 55 && !spell, 'Red thread ' + boss.hp + ' ' + hero.hp)
  // Her form: each blow throws one blade, and each blade hits once.
  start(LIA)
  boss.hp = boss.max = 9999
  boss.x = 200
  hero.x = 60
  run.glory = 100
  press('u')
  waves.push({ x: 100, y: 223, dir: 1, t: 26, met: [] })
  const before = boss.hp
  for (let i = 0; i < 30; i++) {
    boss.x = 200
    advanceDivine()
  }
  check(before - boss.hp === 9 && !waves.length, 'Blade ' + (before - boss.hp))
  // Challenges: never in practice; once each; the looks are kept.
  start(1)
  run.practice = true
  run.perfects = 3
  retos.watch()
  check(!retos.has(1, 3), 'Practice counts')
  run.practice = false
  retos.watch()
  check(retos.has(1, 3) && retos.total() === 1, 'Challenge lost')
  retos.wear(1, 2)
  check(retos.look(1) === '', 'A closed look can be worn')
  retos.wear(1, 3)
  check(retos.look(1) === 'noche' && JSON.parse(localStorage.getItem(slot)).wear[1] === 'noche', 'Look not kept')
  // The same game with any look.
  const play = () => {
    start(1)
    run_(500, (i) => {
      held[i % 90 < 50 ? 'add' : 'delete']('d')
      if (i % 25 === 0) press('j')
    })
    return JSON.stringify([hero, boss, shots, run])
  }
  const dark = play()
  retos.wear(1, 0)
  check(dark === play(), 'A look changes the game')
  // Records
  mode = 'lost'
  retos.finish()
  check(retos.record(1).startsWith('1 partida'), 'Record ' + retos.record(1))
  for (const m of ['feats', 'menu', 'title']) {
    mode = m
    draw()
    check(pantallas.regions().every((r) => r.x >= 0 && r.x + r.w <= 480 && r.y + r.h <= 270), 'Outside the screen: ' + m)
  }
  mode = 'title'
  localStorage.removeItem(slot)
  localStorage.removeItem('titanomaquia-lia')
  return true
}
