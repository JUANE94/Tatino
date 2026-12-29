// Interfaz de Ecos de la Tierra: el mismo marco, los mismos botones y el mismo marcador que El asalto al Olimpo.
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
  // x, y: its center. Selected plates are lit, as in El asalto al Olimpo.
  function plate(x, y, w, h, on = false, edge = gold, k = min(18, h * 0.3)) {
    if (on) glow(x, y, max(w, h) * 0.7, edge, 0.36)
    const q = shape(x, y, w, h, k)
    paint(q, grad(0, y - h / 2, 0, y + h / 2, on ? '#26305af6' : '#151c37f2', '#080c1df6'), ink, h > 24 ? 8 : 5)
    paint(q, null, on ? ivory : edge.length === 7 ? edge + '99' : edge, on ? 3.4 : 2.2)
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
      page.ready = vida.usable('heroes')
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
    rect(0, 0, 90, 90, '#173a56')
    const at = time
    time = 20
    lia(42, 122, 1, 0.98)
    time = at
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
    push(640, 53)
    const d = 'M0 -39L34 0L0 39L-34 0Z'
    art(d, '#141b34', ink, 8)
    art(d, null, gold, 3)
    pop()
    say(roman[n] || 'I', 640, 54, 27, gold)
    for (const x of [688, 700]) {
      rect(x - 1, 41, 8, 24, ink)
      rect(x, 42, 6, 22, gold)
    }
  }
  const onPause = (x, y) => x > 590 && x < 730 && y < 104
  // `top`: life; `power`: 0 to 1, or null when there is none
  function marker({ top, power, chapter, foe }) {
    rect(0, 0, 1280, 143, grad(0, 0, 0, 143, '#060a1ad8', '#060a1a00'))
    const step = min(32, 292 / top)
    for (let i = 0; i < top; i++) {
      const full = i < p.hp
      push(123 + step * i, 44, min(1, step / 30))
      if (full) glow(0, 0, 25, ice, 0.33)
      art('M0 -19Q2 -9 11 -2Q14 10 0 17Q-14 10 -11 -2Q-2 -9 0 -19Z', full ? ice : '#12253d', ink, 3)
      art('M0 -9Q14 5 0 12Q-10 5 0 -9Z', full ? '#4ca8af' : ink)
      if (full) star(0, 1, 8)
      pop()
    }
    say(p.hp + ' / ' + top, 129 + step * top, 45, 20, ivory, { align: 'left' })
    medal(56, 54, 'lia', ice, liaFace)
    const ready = trial || bells
    if (ready) thin(67, p.dash ? 0 : 1 - (p.dashWait || 0) / 29, p.dashWait ? '#6c7a99' : '#a9fff4')
    if (power !== null) thin(ready ? 79 : 67, power, power >= 1 ? (time % 40 < 20 ? ivory : gold) : '#d99a3c')
    badge(chapter)
    if (foe) {
      bar(-1, foe.name.toUpperCase(), foe.hp, foe.max, foe.hue)
      medal(1162, 54, foe.name, foe.hue, () => {
        glow(45, 45, 50, foe.hue, 0.8)
        if (!bestias.portrait(foe.name)) star(45, 45, 32, ivory)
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
  const again = () => (encargos.active() ? encargos.retry() : biomas.at() ? biomas.begin(biomas.at().n) : room(area, [930, 108, 170][area]))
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
      if (saved) row('Continuar', () => (historia.resume(), viaje.open()), true)
      row(saved ? (sure ? '¿Borrar la partida? Pulsa otra vez' : 'Nueva partida') : 'Empezar la historia', () => {
        if (saved && !sure) return (sure = true)
        sure = false
        guia.begin(viaje.begin)
      }, !saved)
      row(altar.next === 6 ? 'Eclipse' : altar.next ? 'Continuar ascenso' : 'Ascenso', () => guia.begin(openAscent))
      row('Probar los poderes', () => beginTrial(0))
      if (mandos.embedded || selectorURL) {
        list.push(['Ajustes', settings, 268, y, 220, 56])
        list.push(['Elegir juego', leave, 508, y, 220, 56])
      } else row('Ajustes', settings)
      return list
    }
    const low = [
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
  function title() {
    atmosphere(true)
    rect(0, 0, 860, 720, grad(0, 0, 860, 0, '#0207195c', '#02071985', '#060a1a00'))
    push(0, 32)
    ledge(656, 590, 790)
    for (let i = 0; i < 9; i++) foliage(1040 + i * 31, 590, 1.3 + seed(i), ink, '#32626b', i)
    glow(897, 486, 226, ice, 0.21)
    lia(905, 590, -1, historia.saved()?.freed?.length ? 1.79 : 2.12)
    historia.companions()
    pop()
    foreground()
    const mid = 388, pale = '#ddfff9'
    push(mid, 198)
    for (const d of [-1, 1]) {
      push(0, 0, d, 1)
      art('M20 0Q105 1 257 -1L225 2H27M72 2Q150 20 195 2Q160 24 72 2', '#a8e7e1')
      art('M135 9Q146 15 163 16Q149 22 135 9M182 6Q197 5 205 11Q193 13 182 6', '#a8e7e1')
      star(221, 0, 9, pale)
      pop()
    }
    oval(0, 0, 17, 17, null, '#b0eee6', 1.2)
    art('M0 10Q-3 -5 -12 -9Q0 -11 0 5Q0 -10 12 -12Q11 -2 0 4', '#85ffde')
    pop()
    glow(mid, 143, 200, '#82dcdb', 0.13)
    say('ECOS DE LA', mid, 86, 34, pale, { track: 12 })
    say('TIERRA', mid, 147, 91, grad(0, 115, 0, 183, '#ffffff', '#defff7', '#93cbcb'), { track: 8, room: 564 })
    say(historia.saved() ? historia.summary() : 'La última señal de mi madre brotó de una semilla.', mid, 258, 22, '#c6e7ea', { face: 'Georgia', room: 602 })
    fresh()
    items().forEach(([name, , x, y, w, h], i) => {
      const on = i === at
      if (on) {
        rect(x - w / 2, y - 25, w, 51, grad(x - w / 2, 0, x + w / 2, 0, '#69ebe400', '#69ebe42b', '#69ebe400'))
        for (const d of [-1, 1]) {
          push(x + d * (w * 0.43 + sin(time * 0.07) * 4), y, d, 1)
          art('M-16 0Q-2 -2 7 -10L4 -3L19 0L4 3L7 10Q-2 2 -16 0', pale)
          star(26, 0, 5, ice)
          pop()
        }
      }
      say(name, x, y, i === 0 ? 28 : 23, on ? '#f3fff9' : '#b5cfd7', { track: on ? 2 : 1, room: w * 0.75 })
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
    buttons()
    prompts(694, [['Intro', 'Elegir']])
  }
  return { say, headline, plate, pill, medal, bar, marker, keycap, prompts, stats, title, pause, key, pointer, reset, mine, items, onPause, liaFace, again }
})()
