async () => {
  for (const id of ['titans', 'olympians', 'underworld', 'celestial']) {
    const img = document.getElementById(id)
    await img.decode()
    if (!img.src.startsWith('data:image/webp') || art(id) !== img) throw Error('Missing local art ' + id)
  }
  for (let i = 0; i < 3; i++) {
    mode = 'menu'
    held.clear()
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
    if (!visions[i] || !boss.rage) throw Error('Missing god in rage ' + i)
    const matrix = c.getTransform()
    if (matrix.a !== canvas.width / 480 || matrix.d !== canvas.height / 270 || matrix.e || matrix.f)
      throw Error('Rendering changed canvas coordinates')
  }
  return true
}
