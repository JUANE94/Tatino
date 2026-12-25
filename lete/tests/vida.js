() => {
  // The visual layer only looks: with and without it, the same fight ends in the same place.
  for (const f in vida.images) if (!vida.usable(f)) throw Error('Missing picture: ' + f)
  const state = () => JSON.stringify([p, foes, boss, shots, trial.seconds, trial.combo, trial.record, trial.defeated], (k, v) => (v instanceof Set ? v.size : k === 'floor' ? 0 : v))
  const kinds = new Set()
  let most = 0,
    falls = 0
  const run = (index, seen) => {
    const parts = ['step', 'hit', 'sparks'],
      real = parts.map((k) => vida[k])
    if (!seen) for (const k of parts) vida[k] = () => {}
    beginTrial(index)
    trial.active = true
    for (let i = 0; i < 420; i++) {
      p.hp = 8
      const e = boss || foes.slice().sort((a, b) => abs(a.x - p.x) - abs(b.x - p.x))[0],
        d = e ? hitZone(e)[0] - p.x : 1
      keys = abs(d) > 95 ? { [d > 0 ? 'd' : 'a']: true } : {}
      if (i % 5 === 0) pressed.j = true
      if (i % 70 === 30) pressed.w = true
      if (i === 200) pressed.l = true
      update()
      pressed = {}
      if (seen) {
        const all = vida.all()
        most = max(most, all.bits.length)
        falls += all.fallen.length
        for (const b of all.bits) {
          kinds.add(b.kind)
          if (![b.x, b.y, b.vx, b.vy].every(Number.isFinite)) throw Error('Lost particle: ' + b.kind)
        }
        for (const q of [...Object.values(all.pose), ...all.veil.flat().flatMap((n) => [n.x, n.y])]) if (!Number.isFinite(q)) throw Error('Broken veil')
        if (i % 12 === 0) draw()
      }
    }
    parts.forEach((k, i) => (vida[k] = real[i]))
    return state()
  }
  for (let i = 0; i < 6; i++) if (run(i, true) !== run(i, false)) throw Error('Effects change trial ' + i)
  if (most > 300) throw Error('Too many particles: ' + most)
  if (!falls) throw Error('Nobody falls')
  for (const k of ['humo', 'chispa', 'golpe', 'alma', 'gota', 'petalo', 'brasa', 'piedra', 'burbuja']) if (!kinds.has(k)) throw Error('Never seen: ' + k)
  keys = {}
  quitTrial()
  return true
}
