// La red de la Tierra. La misma luz une el visor de Lía, las compuertas y los ecos.
const tierra = (() => {
  const mint = '#85ffde', shell = '#e2fcf6', night = '#060e20'
  // El atlas reúne el invernadero y el reactor. Dejamos un píxel entre las dos escenas.
  function vista(n, w = 1280, h = 720) {
    if (!n && vida.usable('tierra')) c.drawImage(vida.images.tierra, 0, 0, w, h)
    else if (n && vida.usable('sectores')) c.drawImage(vida.images.sectores, 0, n === 1 ? 0 : 628, 1254, 625, 0, 0, w, h)
    else c.drawImage(bg[n], 0, 0, w, h)
  }
  // Traje de exploración, con una semilla viva en la antena y cristal ahumado.
  function helmet(tilt, signal) {
    push(-18, -28, 1, 1, tilt + 0.06 * sin(time * 0.046))
    art('M0 5Q-1 -8 -9 -16', null, night, 3.2)
    art('M-8 -14Q-21 -12 -24 -24Q-10 -25 -8 -14M-9 -16Q-12 -26 -3 -32Q3 -20 -9 -16', mint, night, 1.8)
    art('M-20 -21L-9 -15L-4 -28', null, '#167e83', 1)
    if (signal) glow(-8, -20, 22, mint, 0.52)
    pop()
    art('M-27 -9C-31 -26 -22 -42 -3 -43C16 -44 29 -33 29 -16Q29 2 15 9Q-4 16 -22 5Z', grad(-13, -39, 3, 10, '#ffffff', shell, '#8cb4bf', '#51677e'), night, 3.1)
    art('M-21 -27Q-7 -50 17 -31Q-5 -39 -21 -27', '#ffffff')
    art('M-19 -34Q-11 -29 -13 -16M17 -35L14 -29M-5 -42L-2 -36', null, '#6595a8', 1.3)
    art('M-9 -18Q-5 -28 15 -28Q28 -28 29 -16Q30 -1 18 5Q-7 12 -11 -4Z', '#2f6571', night, 2.4)
    art('M-8 -16Q-5 -25 15 -25Q27 -25 27 -15Q27 3 10 4Q-9 5 -8 -16Z', grad(0, -26, 0, 0, '#1b4658', '#061027', '#030916'))
    art('M-4 -18Q1 -25 16 -23Q3 -22 -4 -18', '#91e5ed')
    oval(-20, -8, 10, 12, '#557582', night, 2)
    oval(-19, -8, 7.5, 9.5, '#153347', shell, 1.6)
    art('M-19 -14L-15 -8L-19 -2L-23 -8Z', mint)
    const blink = time % 257 > 250 ? 0.15 : 1
    for (const x of [6, 21]) {
      glow(x, -10, signal ? 17 : 10, mint, signal ? 0.85 : 0.44)
      oval(x, -10, x === 6 ? 2.7 : 2, 5.8 * blink, '#defffc')
    }
    art('M-12 5Q0 11 19 6L14 12L-7 14Z', '#557585', night, 1.5)
    line(-5, 10, 5, 11, mint, 1.4)
  }
  function coat(moving) {
    const s = moving ? 1 : 0.48
    push(-10, -23, s, 1, sin(time * 0.05) * 0.07)
    art('M8 -4Q-22 8 -64 9L-48 18L-59 24L-31 27L-36 33L3 36Z', '#0d233a', night, 2)
    art('M1 3Q-16 13 -47 14Q-25 16 -4 12L-31 23L6 18Z', '#28606b')
    pop()
    art('M-11 -26Q-11 -9 -23 10L-12 8L-10 15L-3 10L6 14L18 8Q10 -9 12 -24Z', grad(-16, 0, 10, -10, '#102440', '#185262', '#358380'), night, 2.4)
    art('M-8 -13L-13 6M2 -14L0 8L6 4L11 7', null, '#71c9bb', 1.3)
    art('M-17 -32Q-3 -26 15 -31L14 -22Q0 -14 -18 -23Z', '#e03849', night, 2.2)
    art('M-14 -27Q-3 -20 11 -24Q0 -16 -14 -27', '#8e2243')
    oval(4, -21, 4, 4, shell, night, 1.4)
    star(4, -21, 3, '#358380')
  }
  // Pasarelas pintadas una sola vez por anchura en vida.slab.
  function deck(w, ground, hue) {
    const h = ground ? 128 : 43
    rect(0, 0, w, h, grad(0, 0, 0, h, '#13253a', '#030917', '#060b16'))
    for (let i = 0; i < w; i += 74) {
      const n = min(74, w - i)
      rect(i + 1, 2, n - 2, 14, grad(0, 0, 0, 16, '#6d999a', '#1b3444', '#10202b'))
      line(i, 2, i + n, 2, hue, 1.5)
      if (n < 20) continue
      line(i + 5, 17, i + n - 5, 17, '#030918', 4)
      line(i + 7, 17, i + n * 0.6, 17, hue + 'aa', 1.7)
      for (let j = 0; j < n - 9; j += 12) line(i + j + 4, 24, i + j + 8, 30, '#193245', 3)
      if (ground) {
        rect(i + 4, 37, n - 8, 62, '#0f1b28')
        line(i + 10, 40, i + n - 10, 98, '#07101e', 7)
        line(i + 1, 45, i + n - 1, 45, '#040916', 5)
      }
    }
    for (let j = 0; j < w / 82; j++) {
      const x = seed(j * 7 + w) * (w - 30) + 15
      push(x, 0, seed(j) > 0.5 ? 1 : -1, 1)
      art('M-14 3Q-4 -2 -1 -14L-1 -3Q6 -16 12 -16L5 -4L14 -6L11 3Z', '#081726')
      if (j % 3 === 0) {
        art('M0 0Q0 -36 14 -27M0 0Q-3 -25 -12 -17', null, '#1d5961', 2)
        for (const [px, py] of [[15, -25], [-12, -16]]) {
          glow(px, py, 18, hue, 0.5)
          oval(px, py, 2.5, 5, hue, '#d4fff8', 0.8, -0.5)
        }
      }
      pop()
    }
    for (let i = 0; i < w - 24; i += 103) {
      const end = min(w, i + 125), drop = 20 + 55 * seed(i + 2)
      const cable = new Path2D()
      cable.moveTo(i, h - 4)
      cable.quadraticCurveTo(i + 34, h + drop, end, h - 12)
      paint(cable, null, night, 4)
      line(i + 19, h - 4, i + 19, h + drop * 0.6, '#050e1a', 2)
      oval(i + 19, h + drop * 0.6, 2, 4, hue)
    }
  }
  function signalAt(x) {
    return scene === 'play' && !trial && !biomas.at() && abs(p.x - x) < 225 && abs(p.y - 590) < 160
  }
  function scanning() {
    return area === 0 ? signalAt(1170) || signalAt(152) : area === 1 ? signalAt(2410) : cleared && signalAt(640)
  }
  function station(x, bell, dim) {
    const hue = dim ? '#76929c' : bell ? mint : ice
    const near = signalAt(x), ready = near && !dim && abs(p.x - x) < 97 && p.ground && p.y === 590
    push(x, 590, bell ? 0.8 : 1)
    glow(0, -124, 191, hue, ready ? 0.69 : 0.28)
    art('M-92 0V-159L-48 -206H48L92 -159V0Z', '#061425', '#030812', 6)
    art('M-82 0V-152L-44 -193H44L82 -152V0M-59 0V-143L-30 -174H30L59 -143V0', null, '#35596a', 4)
    for (const d of [-1, 1]) {
      push(0, 0, d, 1)
      art('M55 0L64 -47V-127L93 -150L104 -116V0Z', grad(65, 0, 100, 0, '#0a1220', '#305261', '#0b1321'), night, 4)
      art('M80 -28V-95L92 -109M67 -136L43 -169', null, hue, 2)
      art('M96 -10L76 -29M96 -2L83 -13', null, night, 4)
      for (let i = 0; i < 4; i++) line(71, -53 - i * 7, 79, -58 - i * 7, night, 3)
      pop()
    }
    oval(0, -184, 20, 20, night, '#335061', 4)
    star(0, -184, 15, hue)
    push(0, -103)
    halo(0, 0, 49, hue, 24)
    if (bell) chimeArt(0, -27, 0.38, dim ? 0 : sin(time * 0.06) * 0.16, dim)
    else for (let i = 0; i < 2; i++) {
      push(i ? 18 : -18, 0)
      art('M0 -21L12 0L0 21L-12 0Z', bells > i ? mint : night, hue, 2)
      star(0, 0, 9, hue)
      pop()
    }
    pop()
    if (near) {
      const y = -98 + 66 * sin(time * 0.055)
      line(-58, y, 58, y, hue + 'ba', 1.6)
      glow(0, y, 45, hue, 0.45)
    }
    if (ready) {
      halo(0, -103, 62, mint, 12)
      star(0, -184, 27 + sin(time * 0.1) * 6)
    }
    pop()
  }
  // Los tendidos pasan por delante del horizonte a distinta velocidad que el suelo.
  function cables() {
    const shift = (cam * 0.48) % 755
    for (let i = -1; i < 2; i++) {
      const px = i * 755 - shift
      push(px, -36 - viewY * 0.15)
      art('M0 0Q180 337 755 0M0 0Q245 264 755 0', null, '#07132599', 3)
      art('M0 0Q290 288 755 0', null, '#07132566', 1.6)
      for (const [x, y] of [[146, 142], [358, 162], [607, 80]]) {
        const sway = 4 * sin(time * 0.023 + x)
        line(x, y - 22, x + sway, y + 31, '#07132599', 2)
        oval(x + sway, y + 35, 3.5, 6, '#acdcca')
        glow(x + sway, y + 35, 23, mint, 0.48)
      }
      pop()
    }
  }
  return { vista, helmet, coat, deck, station, scanning, cables }
})()
