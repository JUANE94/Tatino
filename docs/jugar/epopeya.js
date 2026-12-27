// La historia de El asalto al Olimpo: el prólogo que continúa Ecos del Olympo, el mapa del viaje,
// lo que se dicen titanes y dioses y los finales. Solo dibuja y cuenta: nunca cambia la partida.
const epopeya = (() => {
  const { ink, ivory, gold, art, ink2, at, disc, line, fade, glow, star, halo, sheet, seed } = arena.kit
  const { text, say, panel, pill } = pantallas
  const { sin, cos, min, max, floor, PI } = Math,
    clamp = (v) => max(0, min(1, v)),
    soft = (t) => 1 - (1 - t) ** 3,
    red = '#ff5470',
    pale = '#e9d9c0',
    slot = 'titanomaquia-historia'
  const shown = () => mode === 'prologo' || mode === 'viaje'

  // A blow still being pressed when the fight ends must not turn the page.
  const ready = () => shown() && tick - (mode === 'viaje' ? walk : tale).since > 40

  // ---- Pictures of the story
  function cloth(realm, dark, pan = 0) {
    const image = arena.realms[realm].image
    c.fillStyle = '#070c1e'
    c.fillRect(0, 0, 480, 270)
    if (image.naturalWidth) {
      const w = max(500, (270 * image.naturalWidth) / image.naturalHeight),
        slide = (w - 480) * clamp((tick - tale.since) / 800 + pan)
      c.drawImage(image, -slide, 0, w, 270)
    }
    c.fillStyle = dark
    c.fillRect(0, 0, 480, 270)
    c.fillStyle = fade(0, 130, 0, 270, '#060a1a00', '#060a1ad0', '#060a1a')
    c.fillRect(0, 130, 480, 140)
  }
  function hill(color, base, high, wide, shift) {
    const p = new Path2D()
    p.moveTo(-8, 280)
    for (let i = 0; i * wide <= 500; i++) p.lineTo(i * wide - 8, base - high * (0.35 + 0.65 * seed(i + shift)))
    p.lineTo(500, 280)
    ink2(p, color)
  }
  function dial(x, y, r, still) {
    glow(x, y, r * 2, gold, still ? 0.3 : 0.6)
    disc(x, y, r, r, '#0e1734', ink, 5)
    disc(x, y, r, r, null, gold, 2)
    disc(x, y, r * 0.8, r * 0.8, null, gold + '88', 0.8)
    for (let i = 0; i < 12; i++) at(x, y, 1, 1, (i * PI) / 6, () => line(0, -r * 0.92, 0, -r * (i % 3 ? 0.84 : 0.74), i % 3 ? gold : ivory, i % 3 ? 1.4 : 2.6))
    for (const [k, v, w] of [[0.62, 0.9, 3], [0.72, -0.7, 2.4]]) at(x, y, 1, 1, still ? v : tick * 0.01 * v, () => line(0, r * 0.12, 0, -r * k, gold, w))
    // The crack that silenced it
    if (still) for (const [w, color] of [[3.4, ink], [1.4, '#8fe9ff']]) for (const [a, b, d, e] of [[-0.1, -1, 0.12, -0.5], [0.12, -0.5, -0.1, -0.1], [-0.1, -0.1, 0.22, 0.3], [0.22, 0.3, 0.1, 0.95]]) line(x + a * r, y + b * r, x + d * r, y + e * r, color, w)
    star(x, y, r * 0.16, ivory)
  }
  function fire(x, y, k = 1) {
    glow(x, y - 8, 70 * k, '#ff9a3c', 0.6 + 0.1 * sin(tick * 0.13))
    if (materia.usable('fuego')) for (const i of [-1, 1, 0]) materia.fire(x + i * 5 * k, y + 1, (44 - 12 * i * i) * k, 'fuego', i * 0.05, i * 5 + 10)
    else for (const [w, h, color] of [[9, 30, '#e2501f'], [6, 20, '#ff9a3c'], [4, 13, '#fff0b0']]) ink2(new Path2D(`M${x - w * k} ${y}Q${x - w * k} ${y - h * 0.5 * k} ${x} ${y - h * k}Q${x + w * k} ${y - h * 0.4 * k} ${x + w * k} ${y}Z`), color)
    for (const d of [-1, 1]) line(x - 11 * k * d, y + 2, x + 9 * k * d, y - 3, '#5a3420', 3.4 * k)
  }
  const stand = (n, x, y, dir, s) => arena.fighter(n, { x, y, dir, step: 0, hurt: 0, inv: 0 }, s)
  const pack = [[318, 150, 1.5], [452, 146, 1.6], [368, 120, 1.2], [420, 108, 1.1], [342, 184, 2], [402, 176, 2.2], [462, 190, 2.4]].map(([x, y, k], i) => ({ kind: 'shade', x: 0, y: 0, u: x, v: y, k, left: i * 9, hp: 36, max: 36, inv: 0, dir: -1, wind: 0 }))
  function shades() {
    const old = frame
    frame = tick
    for (const e of pack) at(e.u, e.v, -0.375 * e.k, 0.375 * e.k, 0, () => piezas.beast('shade', e))
    frame = old
  }
  // A throne of dark marble; `lit` is the colour of whoever sits on it
  function seat(lit) {
    const back = 'M-25 0V-66Q-30 -74 -33 -86L-20 -77L-13 -92L0 -106L13 -92L20 -77L33 -86Q30 -74 25 -66V0Z'
    art(back, '#3b3358', ink, 4)
    art(back, null, gold, 1.4)
    art('M-17 -8V-62Q0 -84 17 -62V-8Z', '#1a1430', gold, 1)
    for (const d of [-1, 1]) {
      line(d * 9, -14, d * 9, -62, lit + '66', 0.9)
      art(d < 0 ? 'M-33 0V-32H-20V0Z' : 'M33 0V-32H20V0Z', '#564c78', ink, 2.4)
      art(d < 0 ? 'M-36 -32H-18V-37H-36Z' : 'M36 -32H18V-37H36Z', gold, ink, 1.6)
    }
    art('M-20 -8H20V-20H-20Z', '#6a5f8e', ink, 2)
    art('M-39 0H39V6H-39ZM-46 6H46V13H-46Z', '#4a4168', ink, 2)
    star(0, -88, 7, lit)
    star(0, -45, 5, gold)
  }
  function throne(x, y, hue, n, s = 1) {
    glow(x, y - 45, 72 * s, hue, 0.55)
    at(x, y, s, s, 0, () => {
      seat(hue)
    })
    stand(n, x, y, -1, 1.15 * s)
    disc(x, y + 1, 32 * s, 3.4, '#05030d99')
  }
  function dawn(x, y, r, color) {
    glow(x, y, r * 2.4, color, 0.7)
    for (let i = 0; i < 16; i++) at(x, y, 1, 1, (i * PI) / 8 + tick * 0.002, () => art('M-3 -34L0 -210L3 -34Z', color + '2c'))
    disc(x, y, r, r, fade(x, y - r, x, y + r, '#fffbe6', color))
  }

  // ---- Prologue: it begins where Ecos del Olympo ends
  const others = (n) => [0, 1, 2, LIA].filter((i) => i !== n)
  const prologue = [
    ['El reloj del cielo ha callado.', 'Quemaba un recuerdo cada amanecer. Lía lo detuvo y liberó a los tres titanes que movían sus agujas.', () => {
      cloth(3, '#0a123088')
      dial(240, 84, 50, true)
      hill('#0b1230', 205, 22, 46, 2)
      ;[[0, 112, 1], [1, 178, 1], [2, 302, -1], [LIA, 366, -1]].forEach(([n, x, d]) => stand(n, x, 192, d, 1.3))
      fire(240, 194, 1.1)
    }],
    ['Pero Helios solo obedecía.', 'Ares guardó las cadenas. Poseidón, las aguas del olvido. Y Zeus, sentado en lo más alto, dio la orden.', () => {
      cloth(2, '#12082a90', 0.3)
      hill('#150f2c', 210, 14, 60, 5)
      throne(104, 192, '#ff6255', 3, 1)
      throne(376, 192, '#53daff', 4, 1)
      throne(240, 178, '#ffe270', 5, 1.28)
      if (tick % 170 < 8) {
        c.fillStyle = '#ffffff33'
        c.fillRect(0, 0, 480, 270)
      }
    }],
    ['Zeus quiso que volvieran a olvidar.', 'Mandó sus sombras al Refugio. Esta vez los titanes no se escondieron.', () => {
      cloth(4, '#061826a0')
      glow(130, 170, 170, '#ff9a3c', 0.5)
      hill('#0a1226', 206, 14, 52, 9)
      shades()
      stand(LIA, 62, 192, 1, 1.2)
      stand(1, 104, 192, 1, 1.35)
      fire(140, 194, 0.8)
      stand(0, 178, 192, 1, 1.5)
      stand(2, 232, 192, 1, 1.4)
    }],
    ['Solo un camino sube hasta los tronos.', 'Cruza el Tártaro, donde estuvieron encadenados. Atraviesa el mar. Y trepa por la ladera del Olimpo.', () => {
      ;[[3, '#ff9168', 'TÁRTARO'], [7, '#8ff5ee', 'EL MAR'], [10, '#ffd36b', 'EL OLIMPO']].forEach(([r, hue, name], i) => {
        const k = soft(clamp((tick - tale.since - i * 16) / 34)),
          x = i * 160,
          { image } = arena.realms[r]
        c.save()
        c.globalAlpha = k
        c.beginPath()
        c.moveTo(x + (i ? 14 : -20), 0)
        c.lineTo(x + (i < 2 ? 174 : 500), 0)
        c.lineTo(x + (i < 2 ? 146 : 500), 270)
        c.lineTo(x - (i ? 14 : 20), 270)
        c.clip()
        if (image.naturalWidth) c.drawImage(image, x - 120 - 14 * k, 0, 400, 225)
        c.fillStyle = fade(0, 60, 0, 215, '#060a1a22', '#060a1a')
        c.fillRect(x - 30, 0, 260, 270)
        c.restore()
        text(name, x + 80, 166, 11, hue, { track: 2 })
      })
      for (const x of [160, 320]) for (const [w, color] of [[4, ink], [1.4, gold]]) line(x + 14, 0, x - 14, 270, color, w)
      c.fillStyle = fade(0, 170, 0, 270, '#060a1a00', '#060a1a')
      c.fillRect(0, 170, 480, 100)
    }],
    ['Uno subirá. Los demás sostendrán el mundo.', 'Alguien debe aguantar el cielo, contar las horas y cuidar el fuego. ¿Quién irá al Olimpo?', () => {
      cloth(2, '#0a0e2688', 0.5)
      halo(240, 104, 78, gold + '99', 24)
      glow(240, 110, 150, gold, 0.5)
      hill('#0b1024', 208, 12, 64, 4)
      const who = floor((tick - tale.since) / 70) % 4
      ;[0, 1, 2, LIA].forEach((n, i) => {
        const on = i === who
        if (on) glow(96 + i * 96, 156, 62, cast[n][1], 0.85)
        stand(n, 96 + i * 96, 192, i < 2 ? 1 : -1, on ? 1.7 : 1.45)
      })
    }],
  ]

  // ---- Endings
  const vows = {
    0: ['Atlas deja el rayo en el suelo.', 'Durante mil años sostuvo el cielo por castigo. Hoy lo sostiene porque quiere, y pesa menos.'],
    1: ['Cronos pone el reloj en hora.', 'Ya no cuenta los recuerdos que se queman. Cuenta los que faltan por vivir.'],
    2: ['Prometeo enciende el trono.', 'El fuego que robó una noche alumbra ahora todas las casas, y nadie tiene que esconderlo.'],
    7: ['Lía corta el hilo rojo.', 'La trajo desde la orilla del Lete hasta el trono. Ya no necesita que nadie le señale el camino.'],
  }
  const crown = (n) => {
    cloth(2, '#1a0c2a66', 0.4)
    dawn(240, 92, 26, '#ffd98a')
    hill('#150f2c', 212, 14, 60, 5)
    at(344, 190, 1.05, 1.05, 0.42, () => seat('#8f96b8'))
    stand(n, 226, 194, 1, 2.1)
  }
  function finale() {
    const n = id,
      whole = level === 3
    return [
      whole
        ? ['Tifón vuelve a dormir.', 'El padre de los monstruos se hunde en su lava. La montaña deja de temblar por primera vez en siglos.', () => {
            cloth(9, '#2a061099', 0.4)
            glow(330, 190, 190, '#ff5a24', 0.7)
            const sink = clamp((tick - tale.since) / 260)
            at(330, 110 + 70 * sink, -1.9, 1.9, 0.12 * sink, () => divino.mask(1 - sink))
            hill('#1a0710', 214, 30, 40, 3)
            stand(n, 104, 194, 1, 1.7)
          }]
        : ['El trono está vacío.', 'Zeus cae, y con él la orden de olvidar. Los nombres prohibidos vuelven a decirse en voz alta.', () => {
            cloth(2, '#12082a66', 0.3)
            glow(330, 120, 150, '#ffe270', 0.6)
            hill('#150f2c', 210, 14, 60, 5)
            at(340, 180, 1.35, 1.35, 0, () => seat('#ffe270'))
            for (let i = 0; i < 12; i++) {
              const t = (tick * 0.5 + i * 23) % 200
              text('ΑΤΚΡΜΛΘΗ'[i % 8], 150 + ((i * 67) % 260), 200 - t, 12, gold + (t < 150 ? 'cc' : '55'))
            }
            stand(n, 150, 194, 1, 1.8)
          }],
      [...vows[n], () => crown(n)],
      whole
        ? ['Nadie volverá a olvidar.', 'En el Refugio arde el fuego, y esta noche se sientan todos. Falta mucho por contar.', () => {
            cloth(10, '#0a123066', 0.3)
            dawn(240, 70, 20, '#ffd98a')
            hill('#0b1230', 208, 16, 50, 2)
            ;[[0, 100, 1], [1, 168, 1], [2, 312, -1], [LIA, 380, -1]].forEach(([k, x, d]) => stand(k, x, 192, d, 1.45))
            fire(240, 194, 1.3)
          }]
        : ['Pero algo respira bajo la montaña.', 'La Hidra y Talos guardaban un sueño muy viejo. Si caen los dos en el mismo viaje, despertará su padre.', () => {
            cloth(9, '#12040ed0', 0.5)
            glow(240, 190, 170, '#ff5a24', 0.3 + 0.2 * sin(tick * 0.04))
            hill('#12060f', 160, 60, 60, 6)
            hill('#1c0913', 222, 26, 36, 12)
            const wink = tick % 190 < 12 ? 0.1 : 1
            for (const d of [-1, 1]) at(240 + d * 34, 178, d, wink, 0.2, () => {
              art('M-15 0Q-2 -12 16 -5Q6 8 -15 0Z', '#ffb14a', ink, 2)
              art('M1 -8L4 -2L1 4L-2 -2Z', ink)
            })
          }],
    ]
  }

  // ---- The page on screen
  let tale = { pages: prologue, page: 0, since: 0, then: 'menu' }
  function tell(pages, then) {
    held.clear()
    tale = { pages, page: 0, since: tick, then }
    show('prologo')
  }
  // First visit from the cover: the story, and then the choice of titan.
  function enter() {
    let told = false
    try {
      told = !!localStorage.getItem(slot)
    } catch {}
    if (told) return enterTitans()
    beep(330)
    tell(prologue, 'menu')
  }
  function turn() {
    sound(392 + 40 * tale.page, 0.7, 0.1, 'sine', 392 + 40 * tale.page)
    if (tale.page + 1 >= tale.pages.length) return leave()
    tale.page++
    tale.since = tick
    focus = 0
  }
  function leave() {
    if (mode === 'viaje') return close()
    if (tale.pages === prologue)
      try {
        localStorage.setItem(slot, 'si')
      } catch {}
    if (tale.then === 'menu') return enterTitans()
    if (tale.then === 'viaje') return show('viaje')
    show(tale.then)
  }
  function lines(s, width, size) {
    c.font = `600 ${size}px Georgia, serif`
    c.letterSpacing = '0px'
    const out = ['']
    for (const w of s.split(' ')) {
      const next = (out[out.length - 1] + ' ' + w).trim()
      if (c.measureText(next).width > width && out[out.length - 1]) out.push(w)
      else out[out.length - 1] = next
    }
    return out
  }
  const button = () => (tale.page + 1 < tale.pages.length ? 'Continuar' : tale.then === 'menu' ? 'Elegir titán' : tale.then === 'win' ? 'Ver el resultado' : 'Volver al mapa')
  function page() {
    const [first, rest, picture] = tale.pages[tale.page],
      t = tick - tale.since
    c.save()
    picture()
    c.restore()
    c.fillStyle = `rgba(4,7,18,${1 - clamp(t / 26)})`
    c.fillRect(0, 0, 480, 270)
    c.fillStyle = '#04060f'
    c.fillRect(0, 0, 480, 13)
    c.fillStyle = fade(0, 186, 0, 270, '#04060f00', '#04060fe0', '#04060f')
    c.fillRect(0, 186, 480, 84)
    c.save()
    c.globalAlpha = clamp((t - 8) / 26)
    text(first, 240, 217, 15, fade(0, 203, 0, 218, '#fffdf2', ivory, '#ffc97a'), { room: 440 })
    const all = lines(rest, 420, 9.6)
    all.forEach((l, i) => say(l, 240, 231 + i * 11.6, 9.6, ivory))
    c.restore()
    tale.pages.forEach((_, i) => star(240 + (i - (tale.pages.length - 1) / 2) * 11, 6.5, i === tale.page ? 4.6 : 2.6, i <= tale.page ? gold : '#45516a'))
    regions().forEach((r, i) => r.name && pill(r, i)) // on a touch screen the whole page is also a button
  }

  // ---- The journey, from the Refuge to the thrones
  const L = (x, y, name, realm, face) => ({ x, y, name, realm, face })
  const road = [
    L(28, 150, 'El Refugio', 3, LIA),
    L(44, 200, 'El Tártaro', 3), L(94, 208, 'Las Catacumbas', 4), L(136, 178, 'La Forja', 5), L(96, 132, 'Ares', 0, 3),
    L(178, 140, 'Rompeolas', 6), L(196, 204, 'Ciudad Hundida', 7), L(256, 208, 'El Palacio', 8), L(274, 152, 'Poseidón', 1, 4),
    L(326, 198, 'Las Hespérides', 10), L(382, 166, 'La Cumbre Helada', 11), L(340, 122, 'Ciudad de Helios', 12), L(402, 86, 'Zeus', 2, 5),
    L(442, 205, 'Tifón', 9, 6),
  ]
  const chapters = [
    ['PRIMER VIAJE', 'Romper las cadenas', 'Ares forjó las cadenas de los titanes. Sin él, no habrá quien vuelva a cerrarlas.'],
    ['SEGUNDO VIAJE', 'El mar que hace olvidar', 'El Lete nace en los dominios de Poseidón. Mientras reine, el río seguirá llevándose nombres.'],
    ['TERCER VIAJE', 'La subida al Olimpo', 'Solo queda Zeus. Las estaciones de su montaña se han vuelto contra quien sube.'],
    ['ÚLTIMO VIAJE', 'Lo que dormía debajo', 'Han caído la Hidra y Talos, y Zeus con ellos. Su padre, Tifón, acaba de abrir los ojos.'],
  ]
  let walk = { from: 0, to: 0, since: 0, then: 'play' },
    stretch = 1 // the last stretch of road trodden, also while inside a door or a chamber
  function here() {
    if (level === 3) return 13
    if (!route) return chamber ? stretch : 4 * level + 4
    if (route.side) return stretch
    return 4 * level + (hero.x < 810 ? 1 : hero.x < 1610 ? 2 : 3)
  }
  // A new journey begins. Practice and the daily challenge go straight to the fight.
  function march() {
    if (mode !== 'play' || run.practice || run.daily) return
    held.clear()
    walk = { from: level === 3 ? 12 : 4 * level, to: here(), since: tick, then: 'play' }
    show('viaje')
    sound(330, 1.1, 0.12, 'triangle', 494)
  }
  function open() {
    const to = here()
    walk = { from: to, to, since: tick, then: 'pause' }
    show('viaje')
  }
  function close() {
    show(walk.then)
    beep(440)
  }
  let land = null,
    drawn = 0
  // A piece of the map cut out of the painting of its realm
  function painted(d, realm, [x, y, w, h], [u, v, k], tint, edge) {
    const p = new Path2D(d),
      { image } = arena.realms[realm]
    c.save()
    c.clip(p)
    if (image.naturalWidth) c.drawImage(image, image.naturalWidth * u, image.naturalHeight * v, h * (w / h) * k * (image.naturalHeight / 270), k * image.naturalHeight * (h / 270), x, y, w, h)
    c.fillStyle = tint
    c.fillRect(x, y, w, h)
    c.restore()
    ink2(p, null, ink, 3.4)
    ink2(p, null, edge, 1)
  }
  function country() {
    const { image } = arena.realms[11]
    c.fillStyle = fade(0, 0, 0, 270, '#14244f', '#51558f', '#a8708a', '#16203f')
    c.fillRect(0, 0, 480, 270)
    if (image.naturalWidth) {
      c.globalAlpha = 0.34
      c.drawImage(image, -10, 10, 500, 260)
      c.globalAlpha = 1
    }
    for (let i = 0; i < 46; i++) star((i * 83) % 480, 34 + ((i * 29) % 90), 0.7 + 1.1 * seed(i), i % 6 ? '#ffffffaa' : gold)
    glow(404, 84, 130, '#ffd98a', 0.6)
    // The mountain of the gods: gardens at its foot, ice, gold and the temple in the light
    painted('M284 280V236L304 176L322 128L350 104L372 62L390 48H416L434 64L450 104L474 138L490 160V280Z', 11, [284, 44, 210, 240], [0.1, 0, 1], fade(0, 44, 0, 240, '#fff6e299', '#9d95d455', '#2a2f6699'), '#fff3d2aa')
    art('M372 62L390 48H416L434 64L420 74L410 64L398 78L386 66Z', '#fffaf0')
    painted('M284 280V214Q306 176 338 182T410 206L416 280Z', 10, [284, 172, 134, 108], [0.3, 0.3, 1.2], '#2a0c3a55', '#ffb6e8aa')
    at(403, 47, 0.62, 0.62, 0, () => {
      art('M-26 0V-5H26V0ZM-22 -5V-22H-17V-5ZM-8 -5V-22H-3V-5ZM3 -5V-22H8V-5ZM17 -5V-22H22V-5ZM-28 -22L0 -36L28 -22Z', '#fff3d2', ink, 2.4)
    })
    // The burnt land of Ares over the caves of Tartarus
    painted('M-8 124L16 112L40 120L64 100L92 110L118 96L146 126L162 166L172 280H-8Z', 0, [-8, 92, 180, 188], [0.24, 0.1, 1], fade(0, 96, 0, 240, '#7a1e2a55', '#1c0b1ca0'), '#ffb27aaa')
    painted('M-8 186Q30 162 70 172Q118 150 160 170L172 280H-8Z', 4, [-8, 148, 180, 132], [0.2, 0.2, 1.1], '#1a0612a0', '#ff916877')
    for (const [x, y, r] of [[22, 226, 34], [146, 208, 28]]) glow(x, y, r, '#ff6a2c', 0.4)
    // The sea that comes between
    painted('M156 158Q180 146 206 155T258 153T304 166L292 280H172Z', 7, [152, 142, 156, 138], [0.2, 0.12, 1], fade(0, 146, 0, 240, '#58c9d877', '#06143a77'), '#c9f8ff')
    // What sleeps under the mountain
    painted('M400 238Q408 176 444 174T490 214V280H400Z', 9, [398, 172, 94, 108], [0.3, 0.4, 1], '#2a0612aa', '#ff7a3caa')
    glow(444, 208, 44, '#ff5a24', 0.45)
  }
  function medal(q, i, state) {
    const r = q.face !== undefined && i ? 13 : 9.5,
      { x, y } = q,
      { image, hue } = arena.realms[q.realm]
    glow(x, y, r * 2.2, hue, state === 'off' ? 0.12 : state === 'now' ? 0.95 : 0.45)
    disc(x, y, r + 2, r + 2, '#0a1024', ink, 2)
    c.save()
    c.beginPath()
    c.arc(x, y, r, 0, 2 * PI)
    c.clip()
    if (q.face !== undefined) c.drawImage(pantallas.face(q.face), x - r, y - r, 2 * r, 2 * r)
    else if (image.naturalWidth) c.drawImage(image, image.naturalWidth * 0.3, 0, image.naturalHeight, image.naturalHeight, x - r, y - r, 2 * r, 2 * r)
    if (state === 'off') {
      c.fillStyle = '#0a1024b8'
      c.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    c.restore()
    disc(x, y, r + 0.4, r + 0.4, null, state === 'off' ? '#66718f' : state === 'done' ? gold : hue, 1.5)
    if (state === 'done') star(x + r * 0.8, y - r * 0.8, 5.4, gold)
  }
  function curve(a, b, color, w, dash) {
    c.save()
    c.lineCap = 'round'
    c.setLineDash(dash || [])
    c.strokeStyle = color
    c.lineWidth = w
    c.beginPath()
    c.moveTo(a.x, a.y)
    c.quadraticCurveTo((a.x + b.x) / 2, max(a.y, b.y) + 8, b.x, b.y)
    c.stroke()
    c.restore()
  }
  function goal() {
    if (chamber) return 'Vence a ' + chamber.champion.name + ' y vuelve al camino'
    if (!route) return level === 3 ? 'Golpea el puño cuando se clave y la cabeza cuando descanse' : 'Vence a ' + road[4 * level + 4].name
    if (route.side) return 'Reúne las tres llamas, abre el cofre y vuelve a la puerta'
    return ['Consigue los tres sellos y abre la puerta de Ares', 'Vence a las nereidas y llega ante Poseidón', 'Vence al guardián de cada torre y llega ante Zeus'][level]
  }
  function map() {
    const t = tick - walk.since,
      { from, to } = walk,
      grown = from === to ? 1 : clamp((t - 26) / 60),
      wild = level === 3 || (run.minis === 2 && !run.practice)
    if (!land || drawn !== canvas.width) {
      drawn = canvas.width
      land = sheet(480, 270, canvas.width / 480, country)
    }
    c.drawImage(land, 0, 0, 480, 270)
    for (let i = 0; i < 6; i++) {
      c.save()
      c.globalAlpha = 0.16
      disc(((i * 97 + tick * 0.05) % 580) - 50, 92 + ((i * 31) % 40), 50, 7, '#ffffff')
      c.restore()
    }
    for (let i = 1; i < road.length; i++) {
      if (i === 13 && !wild) continue
      const a = road[i - 1],
        b = road[i],
        fresh = i === to && from !== to
      curve(a, b, '#0a1024b0', 4.4)
      curve(a, b, '#ffffff77', 1.4, [0.6, 4.4])
      if (i > to) continue
      const dash = fresh ? [190 * grown, 400] : null
      curve(a, b, ink, 3.8, dash)
      curve(a, b, red, 2, dash)
    }
    road.forEach((q, i) => {
      const asleep = i === 13 && !wild,
        state = i === to ? 'now' : i < to ? 'done' : 'off'
      if (asleep) {
        disc(q.x, q.y, 11, 11, '#12050f', '#7a4a52', 1.4)
        text('?', q.x, q.y + 5, 14, '#d8a08a')
        for (const [k, d] of [[0, -6], [1, 6]]) disc(q.x + d, q.y + 17, 2.4, 2.4, run.minis > k ? '#ff9a51' : '#2a1220', '#d8a08a', 0.8)
        return
      }
      medal(q, i, state)
      say(q.name, q.x, q.y + (q.face !== undefined && i ? 23 : 19), i % 4 || !i ? 7.4 : 8.6, state === 'off' ? '#c9cfe4' : state === 'now' ? ivory : gold)
    })
    // The titan on the way
    const a = road[from],
      b = road[to],
      k = grown * grown * (3 - 2 * grown),
      x = a.x + (b.x - a.x) * k,
      y = a.y + (b.y - a.y) * k - 24 + 1.5 * sin(tick * 0.08) - (from === to ? 0 : 12 * sin(PI * k)),
      hue = cast[id][1]
    ink2(new Path2D(`M${x - 4} ${y + 8}H${x + 4}L${x} ${y + 14}Z`), hue, ink, 1.4)
    glow(x, y, 22, hue, 0.8)
    disc(x, y, 10.4, 10.4, '#0a1024', ink, 2)
    c.drawImage(pantallas.face(id), x - 9.5, y - 9.5, 19, 19)
    disc(x, y, 9.8, 9.8, null, hue, 1.3)
    // Chapter and what comes next
    const [over, name, words] = chapters[level]
    c.fillStyle = fade(0, 0, 0, 46, '#060a1af4', '#060a1a00')
    c.fillRect(0, 0, 480, 46)
    text(over, 240, 11, 7.4, gold, { track: 2 })
    text(name, 240, 28, 16, fade(0, 14, 0, 28, '#fffdf2', ivory, '#ffc97a'), { room: 300 })
    panel(8, 238, 464, 28, false, gold, 5)
    say(words, 16 + 176, 249.5, 8.6, ivory, 344)
    say('Ahora:  ' + goal(), 16 + 176, 260.5, 8.2, gold, 344)
    regions().forEach(pill)
  }
  function regions() {
    if (mode === 'viaje')
      return [
        { name: walk.then === 'play' ? 'En marcha' : 'Volver', x: 374, y: 242, w: 92, h: 20, act: close },
        { name: 'Ver el prólogo', x: 392, y: 6, w: 80, h: 15, act: () => tell(prologue, 'viaje') },
      ]
    return [
      { name: button(), x: 378, y: 249, w: 94, h: 17, act: turn },
      ...(tale.page + 1 < tale.pages.length ? [{ name: 'Saltar', x: 8, y: 249, w: 62, h: 17, act: leave }] : []),
      { x: 0, y: 14, w: 480, h: 232, name: '', act: turn, quiet: true },
    ].filter((r) => !r.quiet || mandos.device === 'tactil')
  }

  // ---- What is said along the way. The fight never waits for it.
  const duels = [
    {
      god: '¿Un titán suelto? Yo mismo cerré esos grilletes.',
      0: 'Los cerraste mal. Aún me queda fuerza para el cielo y para ti.',
      1: 'Los conté uno a uno, Ares. Hoy se te acaban los golpes.',
      2: 'Forjaste cadenas con mi fuego. Vengo a que me lo devuelvas.',
      7: 'Son de mi familia. No vuelvas a tocarlos.',
    },
    {
      god: 'Nadie recuerda lo que el mar se lleva.',
      0: 'He sostenido cosas más pesadas que tu mar.',
      1: 'Toda marea tiene su hora. La tuya baja.',
      2: 'Dicen que el agua apaga el fuego. Vamos a comprobarlo.',
      7: 'Tu río se llevó la voz de mi madre. Yo la recuerdo.',
    },
    {
      god: 'Os di un castigo y lo llamasteis injusticia. De rodillas.',
      0: 'Si me arrodillo, se te cae el techo encima.',
      1: 'Fui tu padre y tu prisionero, Zeus. Ya no soy ninguna de las dos cosas.',
      2: 'Un águila cada mañana, Zeus. Yo también las he contado.',
      7: 'No he subido hasta aquí para mirar al suelo.',
    },
    {
      god: 'Matasteis a mis hijos. Y luego me quitasteis a mi enemigo.',
      0: 'La montaña se cae. Bien. Llevo toda la vida ensayando.',
      1: 'Eres más viejo que mi reloj. Tranquilo, también sé pararte.',
      2: 'Tanto fuego dentro y nadie te enseñó a usarlo.',
      7: 'Entonces no estás enfadado. Estás solo. Pero tengo que pasar.',
    },
  ]
  const steps = [
    ['Aquí estuvieron las cadenas. El hierro sigue caliente.', 'Los que duermen aquí tenían nombre. Alguien los raspó de las tumbas.', 'De esta forja salieron nuestros grilletes. Ares está al otro lado.'],
    ['Donde rompe la ola termina la tierra. Desde aquí manda Poseidón.', 'Una ciudad entera, y nadie arriba recuerda que se hundió.', 'Las nereidas guardan la última puerta. El rey del mar está cerca.'],
    ['El jardín de las manzanas de oro. Demasiado tranquilo.', 'Hace frío para ser la casa de un dios. Zeus sabe que venimos.', 'Helios vivía aquí antes de vender el sol. Solo queda el último tramo.'],
  ]
  const guards = { Hidra: ['La Hidra, hija de Tifón. ¿Quién la ha dejado aquí?', '#63ffd9'], Talos: ['Talos, el gigante de bronce. También lleva la sangre de Tifón.', '#ff9a51'] }
  let heard = null, // what this attempt has already said
    queue = []
  function tellOnce(key, ...talk) {
    if (heard.said.has(key)) return
    heard.said.add(key)
    queue = talk
  }
  function step() {
    if (mode !== 'play' || lesson) return
    if (heard?.run !== run) {
      heard = { run, said: new Set() }
      queue = []
    }
    if (route && !route.side && !chamber) stretch = here()
    const now = queue[0]
    if (now && ++now.t > now.end) queue.shift()
    if (route?.transition || endTime) return
    const line = (who, words, wait = 0) => ({ who, words, t: -wait, end: 90 + words.length * 2 })
    if (chamber) {
      const [words] = guards[chamber.champion.name] || []
      if (words) tellOnce(chamber.champion.name, line(id, words, 70))
    } else if (!route) tellOnce('duel' + level, line(3 + level, duels[level].god, 100), line(id, duels[level][id]))
    else if (!route.side) tellOnce('road' + stretch, line(id, steps[level][(stretch - 1) % 4], 90))
  }
  function hud() {
    const now = queue[0]
    if (!now || now.t < 0 || mode !== 'play') return
    const k = min(1, now.t / 10, (now.end - now.t) / 14),
      god = now.who > 2 && now.who !== LIA,
      hue = cast[now.who][1]
    c.font = '600 9.4px Georgia, serif'
    c.letterSpacing = '0px'
    const w = min(330, c.measureText(now.words).width + 50),
      x = 292 - w / 2
    c.save()
    c.globalAlpha = max(0, k)
    panel(x, 240, w, 24, false, hue, 5)
    disc(x + 14, 252, 12, 12, '#0a1024', ink, 2)
    c.drawImage(pantallas.face(now.who), x + 3, 241, 22, 22)
    disc(x + 14, 252, 11.4, 11.4, null, hue, 1.2)
    say(now.words, x + 14 + w / 2, 255.4, 9.4, god ? '#ffd9c8' : ivory, w - 42)
    c.restore()
  }
  // After the last blow: the ending, and then the result.
  function ending() {
    if (mode !== 'win' || run.practice || run.daily || heard?.ended === run) return
    heard = { ...heard, run, said: heard?.said ?? new Set(), ended: run }
    tell(finale(), 'win')
  }
  const draw = () => (mode === 'viaje' ? map() : page())
  return { shown, ready, enter, turn, leave, draw, regions, march, open, close, step, hud, ending, here, finale, prologue, road, get tale() { return tale }, get walk() { return walk }, get queue() { return queue } }
})()
