(sea = false) => {
  const maps = new Set(),
    variants = new Set(),
    edges = new Map()
  function reach(tiles, start, dir) {
    let seen = new Set([start]),
      todo = [start]
    while (todo.length) {
      let u = todo.pop(),
        [x, y, w] = tiles[u]
      for (let delta = 3; delta < w; delta += 8)
        for (const double of [0, 12, 19, 24, 31]) {
          if (delta >= w) continue
          let px = x + (dir === 1 ? w - delta : delta),
            py = y,
            vy = -7.1
          for (let t = 0; t < 100; t++) {
            if (t && t === double) vy = -7.1
            vy += 0.32
            px += dir * 2
            let v = tiles.findIndex(([a, b, c]) => px >= a && px <= a + c && py <= b && py + vy >= b)
            if (v >= 0) {
              if (!seen.has(v)) {
                seen.add(v)
                todo.push(v)
              }
              break
            }
            py += vy
            if (py < 68) {
              py = 68
              vy = 0
            }
            if (py > 242) break
          }
        }
    }
    return seen
  }
  for (let i = 0; i < 1000; i++) {
    mode = 'menu'
    practice = sea
    select(0, sea ? Math.imul(i, 2654435761) >>> 0 : i)
    variants.add(route.guards.map((g) => g.trait.name + g.y).join(','))
    const key = JSON.stringify(sea?platforms:run.rooms)
    if (!maps.has(key)) {
      maps.add(key)
      const home = platforms.findIndex(([x]) => !x),
        end = platforms.findIndex(([x]) => x === (sea?1840:1968))
      const forward = reach(platforms, home, 1),
        back = reach(platforms, end, -1)
      if (!forward.has(end) || !back.has(home)) throw Error('no path ' + i)
      edges.set(key, forward)
    }
    for (let e of [...route.guards, ...route.chests.filter((c) => c.type !== 'secret')]) {
      if (
        ![...edges.get(key)].some((j) => {
          const [x, y, w] = platforms[j]
          return e.x >= x && e.x <= x + w && e.y === y
        })
      )
        throw Error('unreachable ' + i + ' ' + JSON.stringify(e))
    }
  }
  practice = false
  return [maps.size, variants.size]
}
