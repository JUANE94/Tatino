() => {
  // First steps, perfect dodge, Relato and settings.
  const check = (ok, message) => {
    if (!ok) throw Error(message)
  }
  const go = (input = '', n = 1) => {
    for (let i = 0; i < n; i++) {
      for (const k of Object.keys(keys)) if (!input.includes(k)) keys[k] = false
      for (const k of input) if (!keys[k]) tap(k)
      update()
      pressed = {}
      if (time % 9 === 0) draw()
    }
  }
  const rest = (n) => go('', n)
  if (trial) quitTrial()
  scene = 'title'

  // The room opens once, teaches the eight steps and goes on to the chosen game.
  historia.forget()
  marco.reset()
  learned = false
  const next = altar.next
  altar.next = 0
  tap('enter')
  check(trial?.lesson && scene === 'play', 'The first game does not open the room')
  const seen = []
  for (let i = 0; i < 4000 && trial?.lesson; i++) {
    const l = trial.lesson,
      e = foes[0],
      dx = e.x - p.x,
      near = Math.abs(dx) < 105,
      to = dx > 0 ? 'd' : 'a'
    if (!seen.includes(l.at)) seen.push(l.at)
    if (l.done) rest(1)
    else if (l.at === 0) go(i % 200 < 100 ? 'd' : 'a')
    else if (l.at === 1) go(p.ground || p.vy > -2 ? (i % 2 ? 'w' : '') : 'w')
    else if (l.at === 2 || l.at === 5) go((near ? '' : to) + (i % 3 ? 'j' : ''))
    else if (l.at === 3) go('k')
    else if (l.at === 4) go(e.wind && e.wind < 20 ? 'k' : '')
    else if (l.at === 6) {
      const s = shots.find((s) => !s.reflected)
      go(s && Math.abs(s.x - p.x) < 130 ? 'j' : p.dir === Math.sign(dx) ? '' : to)
    } else go('l')
  }
  check(seen.length === 8, 'Steps: ' + seen)
  check(scene === 'story' && !trial && learned, 'The room does not end')
  draw()
  tap('e')
  check(scene === 'prologo' && viaje.page === 0, 'The story does not follow the room')
  tap('escape')
  draw()
  check(scene === 'viaje', 'The journey does not open')
  tap('e')
  check(scene === 'play' && !trial && p.hp === 5, 'The story does not start')
  scene = 'title'
  historia.forget()
  tap('enter')
  check(!trial, 'The room opens twice')
  // It can be paused, skipped and left.
  for (const [k, ends] of [
    ['r', () => scene === 'title' && !trial],
    ['q', () => scene === 'title' && !trial],
    ['enter', () => scene === 'play' && trial.lesson],
  ]) {
    guia.school(() => (scene = 'title'))
    tap('escape')
    draw()
    check(scene === 'pause', 'The room cannot be paused')
    tap(k)
    check(ends(), 'Room menu: ' + k)
  }
  quitTrial()
  altar.next = next

  // Perfect dodge: only just after the Velo begins, once, and never by touching an idle body.
  const duel = () => {
    beginTrial(1)
    freeze = 0
  }
  duel()
  const before = p.hp
  tap('k')
  update()
  pressed = {}
  damage(p.x, false, true)
  check(!p.answer && p.hp === before, 'An idle body gives a perfect dodge')
  damage(p.x)
  check(p.answer === 90 && p.hp === before, 'No perfect dodge')
  p.answer = 0
  damage(p.x)
  check(!p.answer, 'Two perfect dodges in one Velo')
  duel()
  p.inv = 60
  tap('k')
  update()
  pressed = {}
  damage(p.x)
  check(!p.answer, 'Perfect dodge while already safe')
  duel()
  tap('k')
  for (let i = 0; i < 10; i++) {
    update()
    pressed = {}
  }
  damage(p.x)
  check(!p.answer, 'Perfect dodge too late')
  // The answer adds damage once.
  for (const [ready, lost] of [
    [0, 1],
    [90, 5],
  ]) {
    duel()
    p.answer = ready
    boss.x = p.x + 60
    boss.y = p.y - 45
    strike()
    p.slash = 12
    trialCombat()
    check(boss.max - boss.hp === lost && !p.answer, `Answer: ${boss.max - boss.hp}`)
  }

  // Relato: more life, soft falls and two more chances in each zone.
  scene = 'title'
  tap('o')
  check(scene === 'ajustes', 'Settings do not open')
  tap('d')
  check(relato, 'Relato does not turn on')
  draw()
  for (let i = 0; i < 8; i++) {
    tap('s')
    draw()
  }
  const old = detail
  tap('escape')
  check(scene === 'title', 'Settings do not close')
  duel()
  check(p.hp === 12 && full() === 12, 'Relato life')
  damage(p.x, true)
  check(p.hp === 12, 'A fall hurts in Relato')
  let hits = 0
  while (scene === 'play' && hits < 99) {
    p.inv = p.dash = 0
    damage(p.x)
    hits++
  }
  check(scene === 'dead' && hits === 24, 'Relato hits: ' + hits)
  draw()
  tap('o')
  tap('a')
  draw()
  tap('escape')
  check(scene === 'dead' && !relato, 'Settings from the defeat screen')
  tap('enter')
  check(p.hp === 8, 'Normal life')
  // Quality and music from the pause
  tap('escape')
  tap('o')
  tap('s')
  for (const q of ['alta', 'media', 'baja', 'auto', 'alta', 'media', 'baja', 'auto']) {
    tap('d')
    draw()
    if (old === 'auto') check(detail === q, 'Quality ' + detail)
  }
  tap('s')
  for (let i = 0; i < 12; i++) tap('a')
  check(!songs && !levels.musica, 'Music')
  draw()
  for (let i = 0; i < 12; i++) tap('d')
  check(songs && levels.musica === 10, 'Music back')
  tap('escape')
  check(scene === 'pause', 'Back to the pause')
  tap('q')

  // The story: the Velo also works on the ground after the garden bell, with a rest between two.
  room(0, 930)
  bells = 0
  tap('k')
  update()
  pressed = {}
  check(!p.dash, 'Velo before the bell')
  bells = 1
  let dashes = 0
  for (let i = 0; i < 50; i++) {
    keys = {}
    tap('k')
    const was = p.dash
    update()
    pressed = {}
    if (p.dash > was) dashes++
  }
  check(dashes === 2, 'Velo on the ground: ' + dashes)
  bells = 0
  scene = 'title'
  keys = {}
  return seen.length
}
