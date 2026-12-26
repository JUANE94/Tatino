() => {
  // Every island, guardian, chest and flame can be reached from the door, and back.
  function reach(tiles, start) {
    const seen = new Set([start]),
      todo = [start]
    while (todo.length) {
      const u = todo.pop(),
        [x, y, w] = tiles[u]
      for (const dir of [1, -1])
        for (let delta = 3; delta < w; delta += 9)
          for (const double of [0, 12, 19, 24, 31]) {
            let px = x + (dir === 1 ? w - delta : delta),
              py = y,
              vy = -7.1
            for (let t = 0; t < 110; t++) {
              if (t && t === double) vy = -7.1
              vy += 0.32
              px += dir * 2
              const v = tiles.findIndex(([a, b, c]) => px >= a && px <= a + c && py <= b && py + vy >= b)
              if (v >= 0) {
                if (!seen.has(v)) {
                  seen.add(v)
                  todo.push(v)
                }
                break
              }
              py += vy
              if (py > 242) break
            }
          }
    }
    return seen
  }
  const on = (e, seen, slack = 0) => [...seen].some((j) => { const [x, y, w] = platforms[j]; return e.x >= x - slack && e.x <= x + w + slack && abs(e.y - y) < 32 }),
    abs = Math.abs,
    worlds = new Set(),
    climbs = new Set(),
    check = (ok, what) => { if (!ok) throw Error(what) }
  for (let i = 0; i < 40; i++) {
    mode = 'menu'
    practice = false
    select(0, Math.imul(i, 2654435761) >>> 0)
    const first = JSON.stringify(platforms)
    const found = []
    const visit = () => {
      check(route.doors.length === 2, 'doors ' + i)
      for (const d of route.doors) {
        const [outer, tiles] = [route, platforms]
        check(platforms.some(([x, y, w]) => y === d.y && d.x > x + 12 && d.x < x + w - 12), 'door in the air ' + i + ' ' + d.x)
        found.push(d.to)
        mundo.enter(d)
        worlds.add(d.to)
        const seen = reach(platforms, platforms.findIndex(([x, y]) => !x && y === 223))
        check(seen.size === platforms.length, 'lost island ' + i + ' ' + d.to + ' ' + seen.size + '/' + platforms.length)
        for (const l of route.lights) check(on({ x: l.x, y: l.y + 26 }, seen), 'lost flame ' + i + ' ' + d.to)
        check(route.lights.length === 3 && route.hidden, 'flames')
        const map = JSON.stringify(platforms)
        mundo.leave()
        check(route === outer && platforms.length === tiles.length && worldWidth === 2480 && hero.x === d.x, 'way back')
        mundo.enter(d)
        check(JSON.stringify(platforms) === map, 'the world changed')
        mundo.leave()
      }
    }
    visit()
    level = 1
    resetFight()
    startSea()
    visit()
    level = 2
    resetFight()
    mundo.climb()
    climbs.add(JSON.stringify(platforms))
    const seen = reach(platforms, platforms.findIndex(([x]) => !x))
    check(seen.size === platforms.length, 'climb: lost island ' + i + ' ' + seen.size + '/' + platforms.length)
    for (const e of [...route.guards, ...route.chests]) check(on(e, seen), 'climb: unreachable ' + i)
    check(route.guards.length === 3 && route.guards.every((g) => g.y < 0), 'towers are low')
    visit()
    check(new Set(found).size === 6, 'a world repeats ' + found)
    mode = 'menu'
    select(0, Math.imul(i, 2654435761) >>> 0)
    check(JSON.stringify(platforms) === first, 'the first route changed')
  }
  return [worlds.size, climbs.size]
}
