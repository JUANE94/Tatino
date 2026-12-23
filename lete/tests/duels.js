;(currentOnly = false) => {
  let result = []
  for (let idx of currentOnly ? [trial.index] : [1, 3, 5]) {
    if (!currentOnly) beginTrial(idx)
    const stages = new Set()
    let frames = 0
    for (; frames < 2000 && scene === 'play'; frames++) {
      const dx = hitZone(boss)[0] - p.x
      let m =
        (abs(dx) > (area === 0 ? 174 : 112) || Math.sign(dx) !== p.dir ? (dx > 0 ? 'd' : 'a') : '') + 'j'
      if (p.energy >= 100 && abs(dx) < 820) m += 'l'
      if (
        (area === 1 && p.ground && abs(dx) < 304) ||
        (area === 0 && ((boss.stage === 'breath' && boss.t < 9) || boss.stage === 'beam'))
      )
        m += 'w'
      if ((boss.stage === 'aim' && boss.t < 10) || boss.stage === 'rush' || boss.stage === 'charge') m += 'w'
      if ((boss.stage === 'rush' || boss.stage === 'charge') && abs(dx) < 164) m += 'k'
      if (ascent?.eclipse && !trial.divine.cool) m += 'f'
      for (const k of Object.keys(keys)) if (!m.includes(k)) keys[k] = false
      for (const k of m) if (!keys[k]) tap(k)
      stages.add(boss.stage)
      update()
      pressed = {}
      if (frames % 23 === 0) draw()
    }
    result.push({
      stage: idx,
      scene,
      hp: p.hp,
      frames,
      reflected: trial.reflected,
      record: trial.record,
      attacks: [...stages],
    })
  }
  return result
}
