;() => {
  const log = []
  function step(input) {
    for (const k of Object.keys(keys)) if (!input.includes(k)) keys[k] = false
    for (const k of input) if (!keys[k]) tap(k)
    update()
    pressed = {}
  }
  function report(msg) {
    if (scene !== 'play' || !p.ground || Math.abs(p.x - msg) > 20)
      throw Error('Missed landing at ' + msg + ' in ' + area)
    if ((p.y < 0 && viewY >= 0) || (p.y > 950 && viewY < 200)) throw Error('Camera')

    draw()
  }
  function check(lower) {
    if (
      relics.size !== 1 ||
      !relics.has(area * 2 + Number(lower)) ||
      (lower && p.y > 600) ||
      (!lower && p.y >= 0)
    )
      throw Error('Missing relic or return in ' + area)
    log.push([zone().name, lower ? 'abajo' : 'arriba', Math.round(p.y)])
  }
  function move(x, op = 'jump') {
    let n = 0
    if (keys.w || keys.s) step('j')
    do {
      const dx = x - p.x
      let k = abs(dx) > 12 ? (dx > 0 ? 'd' : 'a') : ''
      if (op === 'down' && n === 0) k += 's'
      if (op === 'jump' && (n < 19 || (trial && n >= 21 && n < 41))) k += 'w'
      if (op === 'wind' && n < 24) k += 'w'
      if (trial && p.energy >= 100 && n === 6) k += 'l'
      step(k + 'j')
      n++
    } while (n < 255 && scene === 'play' && (!p.ground || abs(x - p.x) > 16 || freeze))
    report(x)
  }
  for (const id of [0, 1, 2]) {
    beginTrial(id * 2)
    tap('tab')
    draw()
    tap('tab')
    for (const x of [
      [145, 415, 744, 1074, 1530],
      [145, 420, 751, 429, 858],
      [145, 394, 729, 1009, 1358],
    ][id])
      move(x)
    check(false)
    beginTrial(id * 2)
    move(145, 'down')
    for (const x of [
      [360, 578, 802, 1202],
      [305, 491, 770, 1188],
      [303, 578, 924],
    ][id])
      move(x, 'walk')
    if (!id) move(1390, 'walk')
    for (const x of [
      [1799, 2111, 2455],
      [1453, 1842, 2006],
      [1301, 1707, 2105, 2408],
    ][id])
      move(x)
    move([2455, 2006, 2408][id], 'wind')
    check(true)
  }
  for (const id of [0, 1]) {
    for (const lower of [false, true]) {
      start()
      tap('e')
      if (id) room(1, 108)
      if (!lower) {
        for (const x of [
          [900, 1090, 909, 1100, 1325, 1465, 1590, 1654, 1800, 1880],
          [146, 359, 182, 400, 657, 744, 891, 1121, 1212, 1419, 1490],
        ][id]) {
          move(x, [1465, 1654, 744, 1212, 1880, 1490].includes(x) ? 'walk' : 'jump')
        }
      } else {
        move(p.x, 'down')
        move(id ? 335 : 1070, 'walk')
        move(id ? 335 : 1070, 'down')
        move(id ? 769 : 1362, 'walk')
        move(id ? 917 : 1443, 'walk')
        move(id ? 1099 : 1577)
        move(id ? 1165 : 1648, 'walk')
        move(id ? 1326 : 1802)
        move(p.x, 'wind')
      }
      check(lower)
    }
  }
  return log
}
