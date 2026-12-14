function campaign(finalChoice) {
  let log = [],
    route = []
  function report() {
    log.push([
      route.length,
      scene,
      area,
      Math.round(p.x),
      Math.round(p.y),
      p.hp,
      p.ground,
      boss?.hp,
      boss?.stage,
      bells,
    ])
  }
  function go(next, n = 1) {
    for (let i = 0; i < n; i++) {
      route.push(next)
      for (const k of Object.keys(keys)) if (!next.includes(k)) keys[k] = false
      for (const k of next) if (!keys[k]) tap(k)
      update()
      pressed = {}
    }
  }
  function walk(x, key = 'dj') {
    for (let j = 0; j < 320 && scene === 'play' && (key.includes('d') ? p.x < x : p.x > x); j++) go(key)
    report()
  }
  go('e')
  go('', 85)
  go('e')
  go('', 55)
  walk(1490)
  go('dwj', 39)
  walk(1980)
  go('', 17)
  go('e')
  go('', 37)
  walk(423)
  go('dwj', 29)
  walk(700)
  go('dwj', 29)
  walk(1600)
  go('dwj', 29)
  walk(1870)
  go('dwj', 29)
  walk(2370)
  go('', 14)
  report()
  go('e')
  go('', 60)
  go('e')
  go('', 32)
  report()
  walk(791, 'a')
  go('aw', 15)
  go('awk', 13)
  walk(189, 'a')
  go('', 10)
  go('e')
  go('', 65)
  go('e')
  go('', 33)
  report()
  walk(1100, 'd')
  go('', 10)
  go('e')
  go('', 36)
  report()
  for (let i = 0; boss && i < 3000 && scene === 'play'; i++) {
    const dx = boss.x - p.x
    let m = (abs(dx) > 110 ? (dx > 0 ? 'd' : 'a') : '') + 'j'
    if ((boss.stage === 'aim' && boss.t < 12) || boss.stage === 'rush') {
      m += 'w'
      if (boss.stage === 'rush' && abs(dx) < 160) m += 'k'
    }
    if (boss.stage === 'stars' || boss.stage === 'fall') {
      const pos = boss.marks[0],
        dir = pos > 640 ? -1 : 1
      if (dir * (p.x - pos) < 99) m = (dir === 1 ? 'd' : 'a') + 'j'
      else m = 'j'
    }
    go(m)
    if (i % 70 === 0) report()
  }
  report()
  if (cleared) {
    walk(640, p.x > 640 ? 'a' : 'd')
    go('', 17)
    go('e')
    go('', 20)
    report()
    go(finalChoice ? 'd' : 'a')
    go('e')
    report()
  }
  return { log, scene, ending, bells, cleared }
}
