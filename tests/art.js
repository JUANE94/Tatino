() => {
  for (let i = 0; i < 3; i++) {
    held.clear()
    mode = 'menu'
    practice = true
    select(i, 91)
    for (const x of [100, 805, 1600, 2210]) {
      hero.x = x
      route.camera = x - 100
      draw()
    }
    level = i
    resetFight()
    boss.hp = boss.max / 2
    hero.x = 150
    press('d')
    press('j')
    press('l')
    for (let j = 0; j < 165 && mode === 'play'; j++) {
      tick++
      update()
      if (j % 15 === 0) draw()
    }
    if (!boss.rage) throw Error('Missing god in rage ' + i)
    const matrix = c.getTransform()
    const off = Math.abs(matrix.a - canvas.width / 480) + Math.abs(matrix.d - canvas.height / 270)
    if (off > 1e-6 || matrix.e || matrix.f)
      throw Error('Rendering changed canvas coordinates')
  }
  return true
}
