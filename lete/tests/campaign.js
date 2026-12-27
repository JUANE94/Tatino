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
  historia.forget()
  scene = 'title'
  // The prologue, page by page, and the map where the story begins
  go('e')
  for (let i = 0; i < viaje.pages; i++) {
    if (scene !== 'prologo' || viaje.page !== i) throw Error('no prologue ' + scene)
    go('', 20)
    draw()
    go('e')
  }
  const travel = (n) => {
    if (scene !== 'viaje' || viaje.chapter() !== n) throw Error('no journey ' + [scene, viaje.chapter(), n])
    go('', 90)
    draw()
    go('e')
  }
  travel(0)
  go('', 55)
  walk(1490)
  go('dwj', 39)
  walk(1980)
  go('', 17)
  go('e')
  travel(1)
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
  travel(2)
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
  travel(3)
  go('', 33)
  report()
  walk(1100, 'd')
  go('', 10)
  go('e')
  go('', 2)
  // The Refuge: the prisons have their own test, so here the titans are already free.
  if (!historia.inRefuge() || scene !== 'charla') throw Error('no refuge ' + JSON.stringify([scene, bells, area, p.x, p.y, p.hp, log]))
  go(['escape'])
  for (const n of [0, 1, 2]) historia.freed.add(n)
  walk(1770, 'd')
  go('', 10)
  go('e')
  if (scene !== 'charla') throw Error('no council ' + scene)
  go(['escape'])
  travel(4)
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
