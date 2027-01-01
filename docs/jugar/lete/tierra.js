// La red de la Tierra. La misma luz une el amuleto de Lía, las compuertas y los ecos.
const tierra = (() => {
  const mint = '#d1e8ff', night = '#030614'
  // El atlas reúne el invernadero y el reactor. Dejamos un píxel entre las dos escenas.
  function vista(n, w = 1280, h = 720) {
    if (!n && vida.usable('tierra')) c.drawImage(vida.images.tierra, 0, 0, w, h)
    else if (n && vida.usable('sectores')) c.drawImage(vida.images.sectores, 0, n === 1 ? 0 : 628, 1254, 625, 0, 0, w, h)
    else c.drawImage(bg[n], 0, 0, w, h)
  }
  // La lechuza. Las tres piezas comparten una lámina, pero giran sobre
  // articulaciones distintas. La cola de la capa pasa por debajo de la máscara.
  const cloakCut = new Path2D('M401 958V700L635 526V110H1254V958Z')
  const faceCut = new Path2D('M0 0H636V519L412 632H0Z')
  function mask(signal = false) {
    push(0, 0, 0.111)
    c.translate(-408, -391)
    c.clip(faceCut)
    c.drawImage(vida.images.pluma, 0, 0, 637, 626, 0, 0, 637, 626)
    pop()
    const pulse = 0.55 + 0.28 * sin(time * 0.074)
    glow(15, -3, 10, '#ffc65f', pulse * 0.56)
    glow(-4, -3, signal ? 37 : 8, '#ffe192', pulse)
    if (signal) star(-4, -3, 7 + pulse * 5, ivory)
  }
  function cloak(flying) {
    push(0, -26, 0.078, 0.078, (flying ? 0.35 : 0.03) + 0.055 * sin(time * 0.085))
    c.translate(-1050, -276)
    c.clip(cloakCut)
    c.drawImage(vida.images.pluma, 402, 110, 846, 848, 402, 110, 846, 848)
    pop()
  }
  function sabre() {
    c.drawImage(vida.images.pluma, 9, 958, 1245, 245, -15, -10.6, 94, 19.5)
    glow(16, 0, 11, '#ffbe6e', 0.38)
    const glint = time % 166
    if (glint < 38) star(19 + glint * 1.48, 1 + sin(glint / 12) * 2.4, sin(PI * glint / 38) * 6)
  }
  function flight(x, y, age, k) {
    const sweep = 0.48 * cos((31 - age) * 0.18)
    glow(x, y, 143, '#c6e7ff', 0.54 * k)
    for (const d of [-1, 1]) {
      push(x + d * 3, y, d, 1, -d * sweep)
      c.globalAlpha *= k
      c.drawImage(vida.images.fauna, 625, 631, 629, 623, -8, -119, 134, 131)
      pop()
      for (let i = 0; i < 5; i++) {
        const a = i * 1.7 + age * 0.058
        push(x + d * (45 + i * 18 + (31 - age) * 1.7), y - i * 12 + 30 * sin(a), d, 1, d * a)
        c.globalAlpha *= k * 0.8
        art('M0 0Q-6 -4 -3 -12L-1 -9L-2 -16L3 -25Q9 -9 0 0Z', '#d2ecff')
        pop()
      }
    }
  }
  // Los restos de pluma siguen el rumbo de la esquiva.
  function wake(x, y, d, age) {
    push(x, y - 43, d, 1)
    for (let i = 0; i < 8; i++) {
      const s = ((12 - age + i * 3.2) % 12 + 12) % 12 / 12
      const dy = sin(i * 5 + s * 1.4) * (19 + s * 26)
      push(-12 - s * 147, dy, 0.7 + 0.45 * s, 0.8, sin(i * 5) * 0.4)
      c.globalAlpha *= sin(PI * s) * 0.87
      art('M-29 1L-14 -1L-17 -3Q-7 -5 0 0Q-5 5 -29 1', i % 3 ? '#e2efff' : '#f67370')
      line(-42, 1, -8, 0, '#d1e4ff83', 1)
      pop()
    }
    pop()
  }
  // Piedras, hierro y vegetación. La superficie pisable sigue en y = 0.
  function deck(w, ground, hue) {
    const src = vida.images.arcos
    if (!usableArch()) return rect(0, 0, w, ground ? 128 : 38, night)
    const count = Math.ceil(w / 670), segment = w / count
    for (let i = 0; i < count; i++) {
      const x = i * segment
      if (ground) {
        rect(x, 12, segment + 0.5, 57, '#040815')
        c.drawImage(src, 0, 1000, 1254, 223, x, 38, segment + 0.5, 147)
      }
      const width = Math.min(1254, Math.ceil(segment * 2.2))
      const from = floor((1254 - width) * seed(w + i))
      c.drawImage(src, from, 799, width, 166, x, -6, segment + 0.5, ground ? 99 : 81)
      rect(x, 0, segment, 10, grad(0, 0, 0, 10, hue + '60', hue + '00'))
    }
    for (let i = 0; i < w / 55; i++) {
      push(9 + seed(w + 11 * i) * (w - 18), 1, i % 2 ? 1 : -1, 0.45 + seed(33 + i))
      art('M-16 0Q-6 -1 -11 -12L-4 -5Q-4 -16 2 -19Q-1 -9 3 -5L10 -12L7 -4L17 -8L13 0Z', night)
      pop()
    }
  }
  const usableArch = () => vida.usable('arcos')
  function lilies(x, y, scale, d = 1) {
    if (!usableArch()) return
    push(x, y, scale * d, scale)
    c.drawImage(vida.images.arcos, 607, 158, 647, 555, -78, -134, 156, 135)
    glow(29, -106, 39, '#c2daff', 0.25 + 0.17 * sin(time * 0.035 + x))
    pop()
  }
  // Retrato de Mnemósine. El brillo de la semilla late al ritmo del prólogo.
  function mother(x, y, direction = 1) {
    const beat = sin(time * 0.045)
    push(x, y, direction, 1)
    glow(0, -213, 273, '#95dcfd', 0.42)
    push(-32, -282, 1, 1, time * 0.004)
    oval(0, 0, 130, 130, null, '#ede4b99e', 1)
    for (let i = 0; i < 16; i++) {
      c.rotate(PI / 8)
      star(0, 130, i % 4 ? 3 : 10, '#ffdf9a')
    }
    pop()
    if (vida.usable('madre')) {
      c.drawImage(vida.images.madre, -140, -420, 280, 420)
      glow(-73, -300, 58, '#83ffba', 0.53 + 0.16 * beat)
      glow(-19, -360, 20, '#ffd482', 0.41 + 0.26 * beat)
    } else star(0, -280, 70, ivory)
    pop()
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
    if (usableArch()) c.drawImage(vida.images.arcos, 0, 5, 606, 710, -121, -281, 242, 283)
    else oval(0, -105, 85, 118, night, hue, 2)
    for (const d of [-1, 1]) {
      lilies(d * 96, 0, 0.54, d)
      glow(2 + d * 5, -241, 15, hue, near ? 0.97 : 0.38)
    }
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
      star(0, -182, 20 + sin(time * 0.1) * 6)
    }
    pop()
  }
  // Tres planos de lluvia fina, con velocidades y paralaje independientes.
  function rain(menu) {
    push()
    for (let i = 0; i < 84; i++) {
      const z = i % 3 + 1
      const y = (seed(i + 53) * 760 + time * (2 + 1.64 * z)) % 760 - 40
      const u = seed(i * 11) * 1350 - (menu ? 0 : cam) * z * 0.26 - y * 0.13
      const x = (u % 1350 + 1350) % 1350
      if (menu && x < 673) continue
      line(x, y, x - z * 0.9, y + z * 6.9, '#c7e4ff23', 0.45 * z)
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
        push(x + sway, y + 35, 1, 1, -sway / 38)
        art('M0 -10L6 -3L4 7L0 12L-4 7L-6 -3Z', '#121a31', '#77809a', 1)
        art('M0 -5L3 -2L2 5L0 7L-2 5L-3 -2Z', '#ffe8b6')
        glow(0, 1, 28, '#ffd5a1', 0.5 + sway * 0.07)
        pop()
      }
      pop()
    }
  }
  return { vista, mask, cloak, sabre, flight, wake, deck, lilies, mother, station, scanning, cables, rain }
})()
