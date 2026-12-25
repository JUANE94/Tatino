() => {
  const check = (ok, message) => {
    if (!ok) throw Error(message)
  }
  const start = (titan, stage) => {
    held.clear()
    practice = false
    mode = 'menu'
    select(titan, 91)
    level = stage
    resetFight()
  }
  const run_ = (n, each) => {
    for (let i = 0; i < n && mode === 'play'; i++) {
      tick++
      each?.(i)
      update()
    }
  }
  const state = () => JSON.stringify([hero, boss, shots, marks, platforms, run, frame, divine, twins])
  // The bar fills with blows, opens the form once, and the form ends by itself.
  const gains = []
  for (let titan = 0; titan < 3; titan++) {
    start(titan, 0)
    press('u')
    check(!divine, 'Free form')
    boss.hp = boss.max = 9999
    combo = 0
    for (let i = 0; i < 40; i++) damageEnemy(boss, hero.power, true)
    check(run.glory === 100, 'The bar does not fill: ' + titan)
    press('u')
    check(divine && run.glory === 0 && run.forms === 1, 'No transformation')
    const speed = hero.x
    hero.x = 200
    boss.x = 240
    const hp = boss.hp
    freeze = 0
    hero.cd = hero.dash = 0
    press('j')
    run_(60, () => {
      hero.hp = hero.max
      if (divine && tick % 5 === 0) {
        const old = state()
        draw()
        check(old === state(), 'Drawing changed the form')
      }
    })
    gains.push(hp - boss.hp)
    check(hp - boss.hp > hero.power, 'The form adds nothing: ' + titan)
    hero.inv = 0
    spell = null
    hero.hp = 50
    hurt(20)
    check(hero.hp === 40, 'The form does not protect')
    run_(520, () => (hero.hp = hero.max))
    check(!divine, 'Endless form')
  }
  // Zeus gives way to Typhon only after both champions.
  const afterZeus = (minis) => {
    start(0, 2)
    run.minis = minis
    damageEnemy(boss, boss.hp, true)
    run_(80)
    return mode
  }
  check(afterZeus(1) === 'win', 'Typhon woke too early')
  draw()
  check(afterZeus(2) === 'gift', 'Typhon stays asleep')
  draw()
  select(0)
  check(typhonFight() && mode === 'play', 'No Typhon')
  // Closed: untouchable by hand. Open: it can be hurt. Each phase breaks the floor.
  const seen = new Set()
  const phases = {}
  run_(3200, (i) => {
    hero.hp = hero.max
    if (!boss.open) {
      const hp = boss.hp
      if (boss.act !== 'roar') wish.hit = 5
      seen.add('closed')
      phases.last = hp
    } else seen.add(boss.act)
    for (const m of marks) seen.add(m.snake ? 'snake' : m.rock ? 'rock' : 'flame')
    phases[boss.phase] ??= platforms.length
    if (i === 900) boss.hp = 420
    if (i === 1900) boss.hp = 205
    if (i % 8 === 0) {
      const old = state()
      draw()
      check(old === state(), 'Drawing changed Typhon')
    }
  })
  for (const k of ['fist', 'breath', 'snake', 'rock', 'flame']) check(seen.has(k), 'Typhon never does: ' + k)
  check(phases[1] === 4 && phases[2] === 3 && phases[3] === 4, 'The arena does not break')
  // Falling into the lava hurts and returns to firm ground.
  hero.inv = 0
  hero.hp = hero.max
  Object.assign(hero, { x: 198, y: 240, vy: 2 })
  boss.safe = 100
  let fell = false
  run_(30, () => (fell ||= hero.hp < hero.max && hero.x === 100))
  check(fell && platforms.some(([x, , w]) => hero.x > x && hero.x < x + w), 'The pit does not return')
  boss.open = true
  damageEnemy(boss, boss.hp, true)
  run_(200, () => tick % 9 || draw())
  check(mode === 'win', 'Typhon does not fall')
  draw()
  // A new attempt starts clean.
  press('r')
  check(!divine && run.glory === 0 && level === 0 && !!route, 'The next run is not clean')
  return gains
}
