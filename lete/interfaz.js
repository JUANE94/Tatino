// Interfaz de Ecos de la Tierra.
const marco = (() => {
  const { round } = Math,
    pale = '#e9d9c0'
  function say(s, x, y, size, color = ivory, { face = 'Templo', weight = face === 'Templo' ? 700 : 600, track = 0, align = 'center', room = 0 } = {}) {
    s = mandos.device === 'mando' ? forPad(String(s)) : String(s)
    push()
    const font = (n) => `${weight} ${n}px ${face}, Georgia, serif`
    c.font = font(size)
    c.letterSpacing = track + 'px'
    const w = room && c.measureText(s).width
    if (w > room) c.font = font((size * room) / w)
    c.textAlign = align
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    c.strokeStyle = '#080c1dd0'
    c.lineWidth = size * 0.2
    c.strokeText(s, x, y)
    c.fillStyle = color
    c.fillText(s, x, y)
    pop()
  }
  function headline(s, x, y, size, room = 1120) {
    say(s, x, y, size, grad(0, y - size * 0.5, 0, y + size * 0.42, '#fffdf2', '#fff3d2', '#ffc97a'), { track: size * 0.05, room })
  }
  const shapes = new Map()
  function shape(x, y, w, h, k) {
    const key = [x, y, w, h, k].map(round).join()
    if (!shapes.has(key)) {
      if (shapes.size > 300) shapes.clear()
      const [l, t, r, b] = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]
      shapes.set(key, new Path2D(`M${l + k} ${t}H${r - k}L${r} ${t + k}V${b - k}L${r - k} ${b}H${l + k}L${l} ${b - k}V${t + k}Z`))
    }
    return shapes.get(key)
  }
  // El centro y las dimensiones coinciden con el área táctil.
  function plate(x, y, w, h, on = false, edge = gold, k = min(18, h * 0.3)) {
    if (on) glow(x, y, max(w, h) * 0.7, edge, 0.36)
    const q = shape(x, y, w, h, k * 0.73)
    paint(q, grad(0, y - h / 2, 0, y + h / 2, on ? '#334262f6' : '#152036ef', '#040818f6'), ink, h > 24 ? 8 : 5)
    const trim = on ? ivory : edge === gold ? '#a4b9d1' : edge
    paint(q, null, trim, on ? 2.2 : 1.2)
    if (h >= 36 && w >= 100) for (const d of [-1, 1]) {
      push(x + d * w / 2, y, d, min(1.2, h / 46))
      art('M-7 0Q0 -4 0 -18Q1 -5 7 0Q1 4 0 18Q0 5 -7 0', trim)
      art('M-3 0L0 -5L3 0L0 5Z', ink)
      pop()
    }
  }
  function pill(name, x, y, w, h, on) {
    plate(x, y, w, h, on)
    say(name, x, y + 1, min(24, h * 0.42), on ? ivory : gold, { room: w - 30, track: 0.8 })
  }

  // ---- Marker
  const faces = new Map()
  function face(name, fn) {
    // A face drawn before its sheet arrives is not kept.
    if (!faces.has(name) || !faces.get(name).ready) {
      const page = document.createElement('canvas'),
        screen = c
      page.width = page.height = 180
      c = page.getContext('2d')
      try {
        c.scale(2, 2)
        c.beginPath()
        c.arc(45, 45, 40, 0, tau)
        c.clip()
        rect(0, 0, 90, 90, '#141b34')
        fn()
      } finally {
        c = screen
      }
      page.ready = cuerpo.ready() && bestias.ready()
      faces.set(name, page)
    }
    return faces.get(name)
  }
  function medal(x, y, name, hue, fn, r = 41) {
    oval(x, y, r + 3, r + 3, '#141b34', ink, 6)
    c.drawImage(face(name, fn), x - r - 3, y - r - 3, 2 * r + 6, 2 * r + 6)
    oval(x, y, r, r, null, grad(0, y - r, 0, y + r, ivory, gold, '#9e6936', ivory), 3.5)
    oval(x, y, r + 6, r + 6, null, hue, 1.4)
    star(x, y + r + 4, 9, hue)
  }
  const liaFace = () => {
    rect(0, 0, 90, 90, '#18253d')
    push(54, 53, 1.32)
    tierra.mask()
    pop()
  }
  // One bar for each side: `side` 1 grows to the right, -1 to the left.
  function bar(side, name, hp, top, hue, notches) {
    const x0 = side > 0 ? 108 : 1110,
      w = 372,
      X = (d) => x0 + side * d,
      quad = (a, b, t, h) => new Path2D(`M${X(a)} ${t}L${X(b)} ${t}L${X(b - h * 0.5)} ${t + h}L${X(a)} ${t + h}Z`)
    paint(quad(-6, w + 6, 37, 26), ink)
    paint(quad(-3, w + 3, 39, 22), '#2a2036', gold, 2)
    const k = clamp(hp / top, 0, 1)
    if (k) paint(quad(0, max(12, w * k), 41, 18), grad(0, 41, 0, 59, ivory, hue, hue))
    if (notches > 1) for (let i = 1; i < notches; i++) line(X((w * i) / notches), 41, X((w * i) / notches - 6), 59, '#080c1dcc', 3)
    say(name, X(4), 23, 25, ivory, { align: side > 0 ? 'left' : 'right', track: 1, room: 260 })
    if (side > 0) say(`${hp} / ${top}`, X(w - 2), 24, 20, ivory, { align: 'right' })
  }
  function thin(y, k, col, w = 190) {
    rect(108, y, w + 4, 9, ink)
    rect(110, y + 2, w * clamp(k, 0, 1), 5, col)
  }
  const roman = ['I', 'II', 'III', 'IV', 'V', '✦']
  function badge(n) {
    const silver = '#d1dff2'
    quills(640, 46, 0.81, silver)
    oval(640, 46, 24, 27, '#080d1ef2', silver, 1.7)
    say(roman[n] || 'I', 640, 48, 23, ivory)
    for (const x of [634, 642]) rect(x, 77, 4, 13, silver)
  }
  const onPause = (x, y) => x > 590 && x < 730 && y < 104
  // `top`: life; `power`: 0 to 1, or null when there is none
  function marker({ top, power, chapter, foe }) {
    rect(0, 0, 1280, 143, grad(0, 0, 0, 143, '#060a1ad8', '#060a1a00'))
    const step = min(32, 292 / top)
    for (let i = 0; i < top; i++) {
      const full = i < p.hp
      push(123 + step * i, 44, min(1, step / 30))
      if (full) glow(0, 0, 25, '#bde0ff', 0.45)
      art('M-8 17C-3 10 -21 -7 11 -20Q10 -12 7 -9L11 -11Q11 4 1 6L6 5Q2 12 -8 17Z', full ? '#f5faff' : '#142339', ink, 3)
      art('M-10 21Q-6 -1 7 -14Q-3 -1 -4 13Z', full ? '#73a2c6' : '#55647c')
      if (full) star(1, -3, 5)
      pop()
    }
    say(p.hp + ' / ' + top, 129 + step * top, 45, 20, ivory, { align: 'left' })
    medal(56, 54, 'lia', '#edcc98', liaFace, 38)
    const ready = trial || bells
    if (ready) thin(67, p.dash ? 0 : 1 - (p.dashWait || 0) / 29, p.dashWait ? '#6c7a99' : '#a9fff4')
    if (power !== null) thin(ready ? 79 : 67, power, power >= 1 ? (time % 40 < 20 ? ivory : gold) : '#d99a3c')
    badge(chapter)
    if (foe) {
      bar(-1, foe.name.toUpperCase(), foe.hp, foe.max, foe.hue)
      medal(1162, 54, foe.name, foe.hue, () => {
        glow(45, 45, 50, foe.hue, 0.8)
        if (foe.vigia !== undefined) vigias.face(foe.vigia)
        else if (!bestias.portrait(foe.name)) star(45, 45, 32, ivory)
      })
    }
    for (let i = 0; i < p.guard; i++) {
      push(318 + 26 * i, 78)
      art('M0 -13L11 -9V0Q9 9 0 14Q-9 9 -11 0V-9Z', ink, gold, 2.4)
      star(0, 0, 8, gold)
      pop()
    }
  }
  // A key, or a gamepad button, drawn as in the other game
  function keycap(s, x, y, size = 28) {
    const pad = mandos.device === 'mando',
      name = pad ? forPad(s) : s,
      w = max(size, name.length * size * 0.44 + 16)
    if (pad) {
      oval(x, y, w * 0.56, size * 0.6, '#141b34', gold, 2.4)
      say(name, x, y + 1, size * 0.6, gold)
      return w
    }
    paint(shape(x, y, w, size * 1.1, 4), '#fffaf0', ink, 5)
    push()
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `700 ${size * 0.6}px Georgia, serif`
    c.fillStyle = '#1b2140'
    c.fillText(name, x, y + 1)
    pop()
    return w
  }
  function prompts(y, list) {
    if (touch) return
    list.forEach(([k, s], i) => {
      const x = 640 + (i - (list.length - 1) / 2) * 250
      c.font = '600 21px Georgia, serif'
      const w = c.measureText(s).width / 2,
        cap = keycap(k, x - w - 14, y, 24)
      say(s, x + cap / 2, y + 1, 21, pale, { face: 'Georgia' })
    })
  }

  // ---- Menus: title, pause and defeat of the story
  let at = 0,
    shown = '',
    sure = false
  const onTitle = () => scene === 'title' || (scene === 'ajustes' && guia.back === 'title')
  const again = () => subsuelo.inside() ? subsuelo.restore(p.camp) : linea.current() ? linea.enter(linea.current().rail, true) : vigias.current() ? vigias.enter(vigias.current().chamber, true) : (encargos.active() ? encargos.retry() : biomas.at() ? biomas.begin(biomas.at().n) : room(area, [930, 108, 170][area]))
  const settings = () => guia.open()
  function items() {
    if (onTitle()) {
      const list = [],
        saved = historia.saved()
      let y = saved ? 330 : 372
      const row = (name, fn, big) => {
        list.push([name, fn, 388, y, big ? 500 : 460, big ? 74 : 60])
        y += big ? 80 : 70
      }
      if (saved) row('Continuar', () => historia.resume(), true)
      row(saved ? (sure ? '¿Borrar la partida? Pulsa otra vez' : 'Nueva partida') : 'Empezar la historia', () => {
        if (saved && !sure) return (sure = true)
        sure = false
        start(true)
      }, !saved)
      row(altar.next === 6 ? 'Eclipse' : altar.next ? 'Continuar ascenso' : 'Ascenso', () => guia.begin(openAscent))
      row('Probar los poderes', () => beginTrial(0))
      if (mandos.embedded || selectorURL) {
        list.push(['Ajustes', settings, 268, y, 220, 56])
        // The landing page shows the game on its own, so leaving returns to the page.
        list.push([window.name.includes('portada') ? 'Salir' : 'Elegir juego', leave, 508, y, 220, 56])
      } else row('Ajustes', settings)
      return list
    }
    const low = [
      ...(!encargos.active() && scene === 'pause' ? [['Diario de vigías', vigias.open]] : []),
      ['Ajustes', settings],
      ['Enviar opinión', () => guia.giveOpinion()],
      ...(encargos.active() ? [['Dejar el encargo', () => historia.enterRefuge(historia.gates[encargos.now.quest.titan] + 90)]] : []),
      ...(mandos.canFill ? [['Pantalla completa', () => mandos.fill()]] : []),
    ]
    const top =
      scene === 'dead'
        ? [['Reintentar', again], ['Habilidades', () => arsenal.open()], ['Volver al título', quitTrial]]
        : [['Continuar', () => (scene = 'play')], ['Mapa del viaje', () => viaje.open()], ['Armas y habilidades', () => arsenal.open()], ['Volver al título', quitTrial]]
    const spread = (list, y, w, h) => list.map(([name, fn], i) => [name, fn, 640 + (i - (list.length - 1) / 2) * (w + 24), y, w, h])
    return [...spread(top, 560, top.length > 3 ? 286 : 350, 62), ...spread(low, 636, low.length > 3 ? 280 : 300, 54)]
  }
  const mine = () => scene === 'title' || (!trial && (scene === 'pause' || scene === 'dead'))
  function fresh() {
    const name = scene + (trial ? 1 : 0)
    if (shown !== name) {
      shown = name
      at = 0
      sure = false
    }
    at = min(at, items().length - 1)
  }
  const reset = () => (shown = '')
  function key(k) {
    fresh()
    const list = items(),
      [, , x, y] = list[at]
    if (k === 'enter' || k === 'e' || k === 'j') {
      note(587, 0.25, 0.07)
      list[at][1]()
      return true
    }
    if (scene === 'pause' && k === 'escape') return (scene = 'play')
    const go = { a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] }[k]
    if (!go) return false
    const [u, v] = go
    let best = null,
      least = Infinity
    list.forEach(([, , a, b], i) => {
      const along = (a - x) * u + (b - y) * v,
        off = abs((a - x) * v) + abs((b - y) * u)
      if (i !== at && along > 4 && along + off * 0.7 < least) {
        least = along + off * 0.7
        best = i
      }
    })
    // Past the end it goes back to the other side.
    if (best === null) best = (at + (u + v > 0 ? 1 : list.length - 1)) % list.length
    at = best
    sure = false
    note(587, 0.25, 0.07)
    return true
  }
  function pointer(x, y) {
    fresh()
    const i = items().findIndex(([, , a, b, w, h]) => abs(x - a) < w / 2 && abs(y - b) < h / 2 + 4)
    if (i < 0) return
    if (i !== at) sure = false
    at = i
    key('enter')
  }
  function buttons() {
    fresh()
    items().forEach(([name, , x, y, w, h], i) => pill(name, x, y, w, h, i === at))
  }
  // Filigrana común al blasón y al indicador de capítulo.
  function quills(x, y, size, hue) {
    for (const d of [-1, 1]) {
      push(x, y, size * d, size)
      art('M11 3C27 -19 40 -1 76 -19Q70 -7 33 -5Q54 -1 63 -6Q56 2 32 0Q41 4 48 4Q38 9 23 3Q13 1 11 3', hue)
      art('M5 11Q12 1 26 7Q56 20 85 -7Q55 24 24 9Q14 5 5 11', hue)
      pop()
    }
  }
  function title() {
    atmosphere(true)
    rect(0, 0, 835, 720, grad(0, 0, 835, 0, '#02041369', '#03061898', '#060a1a00'))
    push(0, 32)
    ledge(656, 590, 790)
    tierra.lilies(1186, 590, 1.18, -1)
    tierra.lilies(729, 590, 0.61)
    glow(897, 434, 244, '#c2ebff', 0.37)
    lia(905, 590, -1, historia.saved()?.freed?.length ? 1.79 : 2.55)
    historia.companions()
    pop()
    foreground()
    const mid = 388, pale = '#e2efff'
    glow(mid, 145, 226, '#b7d4ff', 0.16)
    quills(mid, 56, 1.27, pale)
    push(mid, 56)
    art('M0 22C-1 8 -24 7 -14 -12Q-5 -11 0 -4Q5 -11 14 -12C24 7 1 8 0 22Z', pale)
    art('M-12 -6Q-3 -6 -2 6Q-11 5 -12 -6M12 -6Q3 -6 2 6Q11 5 12 -6', ink)
    star(0, -16, 11, '#ffe0a2')
    pop()
    say('ECOS', mid + 6, 135, 120, grad(0, 90, 0, 175, '#ffffff', '#edf5ff', '#adc6e1'), { track: 12, room: 525 })
    say('DE LA TIERRA', mid + 4, 209, 39, pale, { track: 8, room: 463 })
    for (const d of [-1, 1]) {
      push(mid, 237, d, 1)
      art('M9 0Q119 -3 268 0Q113 1 9 0M22 1Q80 13 145 1Q79 17 22 1M63 6Q71 12 95 14Q67 15 63 6', '#bad0e6')
      star(207, 0, 6, pale)
      pop()
    }
    star(mid, 237, 11, '#ffdc9b')
    say(historia.saved() ? historia.summary() : 'La última señal de mi madre brotó de una semilla.', mid, 277, 21, '#d4e0ef', { face: 'Georgia', room: 609 })
    fresh()
    items().forEach(([name, , x, y, w], i) => {
      const on = i === at
      if (on) {
        rect(x - w / 2, y - 25, w, 51, grad(x - w / 2, 0, x + w / 2, 0, '#badfff00', '#b7dfff27', '#badfff00'))
        for (const d of [-1, 1]) {
          push(x + d * (w * 0.43 + sin(time * 0.07) * 4), y, d, 1)
          art('M-21 0Q3 -3 24 -14Q16 -3 5 -2L19 -3Q9 4 -1 3L12 8Q3 9 -21 0', pale)
          star(-17, 0, 8, '#ffe5ae')
          pop()
        }
      }
      say(name, x, y, i === 0 ? 28 : 23, on ? '#fff7df' : '#cddcec', { track: on ? 2 : 1, room: w * 0.75 })
    })
    if (relato) say('Modo Relato', 1150, 684, 20, pale)
  }
  function stats(list, y) {
    list.forEach(([value, name], i) => {
      const x = 640 + (i - (list.length - 1) / 2) * (list.length > 6 ? 164 : 176)
      say(value, x, y, 36, ivory)
      say(name, x, y + 34, 21, gold, { face: 'Georgia' })
    })
  }
  function pause() {
    const dead = scene === 'dead'
    rect(0, 0, 1280, 720, '#060a1ae0')
    say(zoneTitle(), 640, 62, 24, gold, { track: 2 })
    headline(dead ? 'El río te reclama' : 'Pausa', 640, 132, 72)
    rule(640, 190, 310)
    stats(historia.stats(), 250)
    if (dead) say(relato ? 'Conservas tus ecos, armas y habilidades.' : 'Conservas tus ecos, armas y habilidades. El modo Relato, en Ajustes, da más vida.', 640, 366, 24, ivory, { face: 'Georgia', room: 1100 })
    else {
      say(historia.goal(), 640, 352, 25, ivory, { face: 'Georgia', room: 1100 })
      say(arsenal.summary(), 640, 394, 23, arsenal.arm().hue, { face: 'Georgia', room: 1100 })
      say(touch ? 'Toca el arma del marcador para cambiarla' : teclas.line(['j', 'Cortar'], ['k', 'Velo'], ['e', 'Usar'], ['l', 'Poder'], ['g', 'Cambiar de arma'], ['tab', 'Mapa']), 640, 446, 21, pale, { face: 'Georgia', room: 1180 })
    }
    if (!trial) say('Engranajes   ' + linea.total() + ' / 9     Cartas   ' + vigias.letters() + ' / 3      ' + vigias.summary(), 640, 490, 19, '#c2eaff', { room: 1140 })
    buttons()
    prompts(694, [['Intro', 'Elegir']])
  }
  return { say, headline, plate, pill, medal, bar, marker, keycap, prompts, stats, title, pause, key, pointer, reset, mine, items, onPause, liaFace, again }
})()
