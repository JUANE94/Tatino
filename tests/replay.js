() => {
  const initial = JSON.stringify([platforms, route.enemies, route.chests])
  const results = []
  for (let j = 0; j < 2; j++) {
    const picks = []
    for (let i = 0; i < 7; i++) {
      offer('chest')
      if (choices.some((r) => !r || run.items.includes(r))) throw Error('duplicate relic')
      picks.push(choices.map((r) => r[0]))
      select(i % 2)
    }
    const code = run.code
    hero.inv = 0
    hero.hp = 1
    hurt(12)
    for (let i = 0; i < 50 && mode === 'play'; i++) update()
    if (mode !== 'lost') throw Error('missing death')
    draw()
    press('r')
    if (
      run.code !== code ||
      hero.hp !== cast[id][3] ||
      run.items.length ||
      initial !== JSON.stringify([platforms, route.enemies, route.chests])
    )
      throw Error('replay changed')
    results.push(JSON.stringify(picks))
  }
  return results[0] === results[1]
}
