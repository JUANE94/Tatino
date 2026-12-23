;() => {
  function check(v, msg) {
    if (!v) throw Error(msg)
  }
  function step(input = '') {
    for (const k in keys) if (!input.includes(k)) keys[k] = false
    for (const k of input) if (!keys[k]) tap(k)
    update()
    pressed = {}
  }
  // An opaque document has no persistent storage. Exercise the save adapter
  // with a test double that survives leaving the title and re-reading the slot.
  const data = new Map()
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      setItem: (k, v) => data.set(k, v),
      getItem: (k) => data.get(k) || null,
    },
  })
  quitTrial()
  tap('h')
  draw()
  check(scene === 'invitation', 'missing invitation')
  tap('enter')
  tap('6')
  tap('i')
  check(!trial.immortal && !trial.divine.count && trial.index === 0, 'bypass')
  const wins = []
  for (const index of [0, 1, 2, 3, 4, 5, 1, 3, 5]) {
    const eclipse = wins.length >= 6
    check(trial.index === index && scene === 'play' && ascent.eclipse === eclipse, 'wrong room ' + index)
    check(trial.divine.count === (eclipse ? 3 : floor(index / 2)), 'powers')
    const result = (trial.duel ? window.duels : window.platforms)(true)[0]
    check(result.scene === 'victory', 'failed ' + JSON.stringify(result))
    wins.push(index)
    draw()
    check(readAltar().next === (eclipse ? 6 : index + 1), 'lost save')
    if (!eclipse && index === 1) {
      tap('q')
      altar = readAltar()
      tap('h')
      draw()
      check(trial.index === 2 && trial.divine.count === 1, 'resume')
      tap('enter')
      for (let i = 0; i < 8; i++) damage(p.x, true)
      check(scene === 'dead', 'death')
    }
    tap('enter')
  }
  tap('q')
  tap('h')
  tap('r')
  draw()
  check(scene === 'confirmRestart' && readAltar().next === 6, 'overwrite')
  tap('escape')
  tap('r')
  tap('enter')
  check(scene === 'invitation' && readAltar().next === 0, 'restart')
  tap('q')
  tap('t')
  check(!ascent && trial.divine.count === 3, 'practice')
  shots.push({ x: p.x + 20, y: p.y - 42, vx: 0, vy: 0, t: 61 })
  step('f')
  check(p.vy < 0 && p.extra && !shots.length, 'wave')
  for (let i = 0; i < 29; i++) step()
  check(!foes.some((e) => e.ox === 465), 'wave damage')
  const cool = trial.divine.cool
  step('gf')
  check(trial.divine.cool === cool - 1 && trial.divine.selected === 1, 'shared cooldown')
  beginTrial(3)
  step('f')
  for (let i = 0; i < 29; i++) step()
  check(boss.t === 58 && asleep(), 'time dilation')
  beginTrial(5)
  step('f')
  for (let i = 0; i < 60; i++) step()
  check(boss.hp === boss.max - 15, 'three bolts')
  check(readAltar().next === 0, 'practice overwrote save')
  return wins
}
