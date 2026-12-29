// Interfaz: marcador, menús y pantallas. Cada pantalla publica sus zonas activas en regions(),
// que comparten el ratón, el dedo, el teclado y el mando.
const pantallas = (() => {
  const { U, ink, ivory, gold, art, ink2, at, disc, line, fade, glow, star, halo, sheet } = arena.kit
  const { sin, cos, abs, min, max, PI } = Math,
    pale = '#e9d9c0',
    rose = '#ff9d95'

  function text(s, x, y, size, color = ivory, { face = 'Templo', weight = 700, track = 0, align = 'center', room = 0 } = {}) {
    const font = (n) => `${weight} ${n}px ${face}, Georgia, serif`
    c.font = font(size)
    c.letterSpacing = track + 'px'
    const w = room && c.measureText(s).width
    if (w > room) c.font = font((size * room) / w)
    c.textAlign = align
    c.lineJoin = 'round'
    c.strokeStyle = ink + 'd0'
    c.lineWidth = size * 0.2
    c.strokeText(s, x + (align === 'center' ? track / 2 : 0), y)
    c.fillStyle = color
    c.fillText(s, x + (align === 'center' ? track / 2 : 0), y)
    c.letterSpacing = '0px'
  }
  const say = (s, x, y, size, color, room) => text(s, x, y, size, color, { face: 'Georgia', weight: 600, room })
  function headline(s, y, size) {
    text(s, 240, y, size, fade(0, y - size, 0, y, '#fffdf2', ivory, '#ffc97a'), { track: size * 0.05, room: 440 })
  }
  function rule(x, y, r) {
    for (const d of [-1, 1]) {
      c.fillStyle = fade(x, 0, x + d * r, 0, gold, gold + '00')
      c.fillRect(d < 0 ? x - r : x, y - 0.35, r, 0.7)
    }
    star(x, y, 5.5, gold)
  }
  function plate(x, y, w, h, k = 7) {
    return new Path2D(`M${x + k} ${y}H${x + w - k}L${x + w} ${y + k}V${y + h - k}L${x + w - k} ${y + h}H${x + k}L${x} ${y + h - k}V${y + k}Z`)
  }
  function panel(x, y, w, h, on, color = gold, k = 7) {
    if (on) glow(x + w / 2, y + h / 2, max(w, h) * 0.72, color, 0.42)
    const p = plate(x, y, w, h, k)
    ink2(p, fade(0, y, 0, y + h, on ? '#26305af6' : '#151c37f2', '#080c1df6'), ink, 3.4)
    ink2(p, null, on ? ivory : gold + '99', on ? 1.4 : 0.9)
  }
  function tag(s, x, y, color = ivory) {
    c.font = '600 9px Georgia, serif'
    const w = c.measureText(s).width + 26
    panel(x - w / 2, y, w, 17, false, gold, 5)
    say(s, x, y + 11.6, 9, color)
  }
  function pill(r, i) {
    const on = focus === i && mode !== 'play'
    panel(r.x, r.y, r.w, r.h, on, gold, min(6, r.h * 0.35))
    text(r.name, r.x + r.w / 2, r.y + r.h / 2 + 3, 8.6, on ? ivory : gold, { room: r.w - 12, track: 0.3 })
  }

  // Button prompts follow the device in use.
  const padNames = { ' ': 'A', j: 'X', k: 'B', l: 'Y', u: 'LB', p: '☰', Enter: 'A', Escape: 'B', t: 'Y' },
    padColors = { A: '#7fe39a', B: '#ff8a80', X: '#7cc4ff', Y: '#ffd66e' }
  function keycap(k, x, y, size = 11) {
    if (mandos.device === 'mando') {
      const name = padNames[k] || k
      disc(x, y, size * 0.6, size * 0.6, '#141b34', padColors[name] || gold, 1)
      text(name, x, y + size * 0.24, size * 0.68, padColors[name] || gold)
      return
    }
    const name = keyName(k),
      w = max(size, name.length * size * 0.44 + 7)
    ink2(plate(x - w / 2, y - size * 0.55, w, size * 1.16, 2), '#e9dcc4', ink, 1.6)
    ink2(plate(x - w / 2 + 0.8, y - size * 0.55 + 0.6, w - 1.6, size * 0.92, 1.6), '#fffaf0')
    c.font = `700 ${size * 0.62}px Georgia, serif`
    c.textAlign = 'center'
    c.fillStyle = '#1b2140'
    c.fillText(name, x, y + size * 0.16)
  }
  function prompts(y, list) {
    if (mandos.device === 'tactil') return
    const gap = 100
    list.forEach(([k, s], i) => {
      const x = 240 + (i - (list.length - 1) / 2) * gap
      c.font = '600 8.5px Georgia, serif'
      const w = c.measureText(s).width,
        key = mandos.device === 'mando' ? 12 : max(10, keyName(k).length * 4.4 + 7)
      keycap(k, x - w / 2 - 4, y - 3, 10)
      say(s, x + key / 2, y, 8.5, pale)
    })
  }

  // Layout of every screen. The drawing and the input read the same boxes.
  const row = (y, h, items) => {
    const list = items.filter(Boolean),
      w = min(132, (440 - 8 * (list.length - 1)) / list.length),
      left = 240 - (w * list.length + 8 * (list.length - 1)) / 2
    return list.map(([name, act], i) => ({ name, act, x: left + i * (w + 8), y, w, h }))
  }
  const full = () => mandos.canFill && [mandos.filled() ? 'Salir de completa' : 'Pantalla completa', () => mandos.fill()]
  const sound = () => [muted ? 'Sonido: no' : tunes ? 'Sonido: todo' : 'Sin música', toggleSound]
  // Four titans
  const heroes = (y, h, act) => [0, 1, 2, 3].map((i) => ({ x: 20 + i * 112, y, w: 104, h, act: () => act(i) }))
  // Once inside, the map and the story belong to epopeya.js
  const cards = (y, h, act) => [0, 1, 2].map((i) => ({ x: 36 + i * 140, y, w: 128, h, act: () => act(i) }))
  function regions() {
    if (epopeya.shown()) return epopeya.regions()
    if (mode === 'title')
      return [
        { x: 57, y: 58, w: 176, h: 162, act: epopeya.enter },
        { x: 247, y: 58, w: 176, h: 162, act: openEcos },
        ...row(230, 20, [['Desafío del día', enterDaily], ['Primeros pasos', enterGuide], ['Ajustes', openControls], full() || sound()]),
      ]
    if (mode === 'menu')
      return [
        ...heroes(88, 138, choose),
        ...row(243, 19, [
          ['Elegir juego', leaveMenu],
          [story && !daily ? 'Modo: Relato' : 'Modo: Una vida', toggleStory],
          [daily ? 'Salir del desafío' : 'Desafío del día', toggleDaily],
          [practice ? 'Salir de práctica' : 'Practicar', togglePractice],
          [`Retos ${retos.total()} / 12`, openFeats],
        ]),
      ]
    if (mode === 'feats')
      return [
        ...[0, 1, 2, 3].flatMap((i) => heroes(132 + i * 25, 22, (n) => retos.wear(retos.order[n], i))),
        ...row(240, 20, [['Volver', enterTitans]]),
      ]
    if (mode === 'gift') return cards(92, 142, choose)
    if (mode === 'pause')
      return [
        ...row(205, 19, [['Continuar', resume], lesson ? ['Saltar la guía', guia.finish] : ['Repetir intento', replay], ['Salir al menú', abandon]]),
        ...row(230, 19, [['Ajustes', openControls], ['Enviar opinión', giveOpinion], full(), sound(), !lesson && ['Mapa del viaje', epopeya.open]]),
      ]
    if (mode === 'lost' || mode === 'win') return row(206, 26, [[run.daily ? 'Intentarlo otra vez' : 'Repetir esta semilla', replay], !run.practice && ['Compartir', diario.show], ['Enviar opinión', giveOpinion], ['Volver al menú', abandon]])
    if (mode === 'controls')
      return [
        ...actions.map(([k], i) => ({ x: 62, y: 57 + i * 17, w: 356, h: 15.4, act: () => listenFor(k) })),
        ...['musica', 'efectos'].map((level, i) => ({ level, name: ['Música', 'Voces y efectos'][i], x: 27 + i * 217, y: 209, w: 209, h: 18, act: () => setLevel(level, (levels[level] + 1) % 11) })),
        ...row(232, 20, [['Calidad: ' + detail, nextDetail], sound(), ['Restablecer teclas', resetKeys], ['Volver', closeControls]]),
      ]
    return [{ x: 214, y: 0, w: 52, h: 40, act: pause }]
  }

  // Two lancets on the title screen, four smaller ones for the titans.
  const sanctuary = arena.picture('santuario')
  function chapel() {
    c.fillStyle = '#040917'
    c.fillRect(0, 0, 480, 270)
    if (sanctuary.naturalWidth) c.drawImage(shrunk(sanctuary, 480, 270), 0, 0, 480, 270)
    c.fillStyle = fade(0, 0, 0, 270, '#02061640', '#06091a00', '#020416aa')
    c.fillRect(0, 0, 480, 270)
    arena.motes(arena.realms[2])
  }
  function lancet({ x, y, w, h }, on, color, fn) {
    const mid = x + w / 2, right = x + w, foot = y + h, shoulder = y + w * 0.37
    const arch = new Path2D(`M${mid} ${y}
      C${mid + w * 0.12} ${y + 13} ${right} ${y + 9} ${right} ${shoulder}
      V${foot - 6}l-6 6H${x + 6}l-6 -6V${shoulder}
      C${x} ${y + 9} ${mid - w * 0.12} ${y + 13} ${mid} ${y}Z`)
    const metal = fade(0, y, 0, foot, ivory, on ? gold : '#9d7958', on ? ivory : '#eed8a6', '#80583f', gold)
    ink2(arch, ink, ink, 5)
    ink2(arch, null, metal, on ? 3.8 : 2.6)
    c.save()
    c.clip(arch)
    fn()
    ink2(arch, null, ink, 5)
    ink2(arch, null, metal, 1)
    c.restore()
    for (const d of [-1, 1]) {
      at(mid, y, d, 1, 0, () => {
        art('M0 1Q9 8 25 6Q15 10 11 8Q16 14 29 13Q18 17 10 11Z', ink, metal, 0.6)
        art('M5 5Q15 4 20 0L15 6Z', metal)
      })
      at(mid + d * w / 2, shoulder, d, 1, 0, () => {
        art('M0 -14Q1 -6 6 -4L2 -2L0 14L-2 -2L-6 -4Q-2 -6 0 -14Z', ink, gold, 0.65)
        star(0, -4, 3.5, on ? ivory : gold)
      })
    }
    at(mid, y + 3, 1, 1, 0, () => {
      art('M0 -9L6 0L0 10L-6 0Z', ink, gold, 0.9)
      art('M0 -6L3.5 0L0 6L-3.5 0Z', on ? color : '#465275')
      if (on) {
        glow(0, 0, 18, color, 0.7)
        star(0, 0, 6 + sin(tick * 0.05))
      }
    })
  }
  function veil(top = 'c0', bottom = 'f0') {
    const { veil: v } = arena.realm()
    c.fillStyle = fade(0, 0, 0, 270, v + top, v + '80', v + bottom)
    c.fillRect(0, 0, 480, 270)
  }
  const small = new Map()
  function shrunk(image, w, h) {
    const key = image.src.slice(-60) + w + canvas.width
    if (!small.has(key))
      small.set(
        key,
        sheet(w, h, canvas.width / 480, () => {
          c.imageSmoothingQuality = 'high'
          c.drawImage(image, 0, 0, w, h)
        }),
      )
    return small.get(key)
  }
  // Cards rise and settle instead of jumping when the choice changes.
  const lifts = []
  function lift(i, on) {
    lifts[i] = (lifts[i] || 0) + ((on ? 1 : 0) - (lifts[i] || 0)) * 0.22
    return lifts[i]
  }
  function titleScreen() {
    chapel()
    const [a, b, ...rest] = regions()
    text('ELIGE TU LEYENDA', 240, 18, 8, gold, { track: 3 })
    headline('TITANOMAQUIA', 46, 32)
    rule(240, 54, 74)
    ;[a, b].forEach((r, i) => {
      const on = focus === i
      if (on) glow(r.x + r.w / 2, r.y + r.h / 2, 165, i ? '#7de9ee' : '#ff9168', 0.6)
      lancet(r, on, i ? '#7de9ee' : '#ff9168', () => {
        const image = i ? arena.cover : arena.realms[0].image
        if (image.naturalWidth) c.drawImage(shrunk(image, 288, 162), r.x - (i ? 84 : 74), r.y, 288, 162)
        c.fillStyle = fade(0, r.y + 52, 0, r.y + 126, '#060a1a00', '#060a1a77', '#060a1aff')
        c.fillRect(r.x, r.y + 52, r.w, 110)
        if (i) {
          if (arena.explorer.naturalWidth) c.drawImage(arena.explorer, r.x + 4, r.y + 9, 170, 116)
        } else {
          // Two tiers keep all three faces and weapons clear of the caption.
          for (const x of [43, 135]) {
            disc(r.x + x, r.y + 95, 23, 3, '#090b19', gold + '80', 0.6)
            glow(r.x + x, r.y + 95, 16, gold, 0.32)
          }
          disc(r.x + 83, r.y + 119, 32, 3, '#060a1a', '#c398ffa0', 0.5)
          for (const [n, x, y, dir, scale] of [[0, 43, 95, 1, 0.91], [2, 135, 95, -1, 0.9], [1, 83, 119, 1, 1.1]])
            arena.fighter(n, { x: r.x + x, y: r.y + y, dir, step: 0 }, scale)
        }
        rule(r.x + r.w / 2, r.y + 123, 75)
      })
      const x = r.x + r.w / 2
      text(i ? 'Ecos de la Tierra' : 'El asalto al Olimpo', x, r.y + 138, 15, ivory, { room: 161 })
      say(i ? 'Lía  ·  Ciencia y magia tras el Colapso' : 'Tres titanes contra tres dioses  ·  Una vida', x, r.y + 152, 8.4, pale, 164)
    })
    rest.forEach((r, i) => pill(r, i + 2))
    prompts(263, [['Enter', 'Elegir']])
    retos.draw()
  }
  function menu() {
    chapel()
    headline('EL ASALTO AL OLIMPO', 38, 25)
    rule(240, 49, 110)
    const seed = sharedSeed() === undefined ? '' : '  ·  Semilla ' + location.hash.slice(1).toUpperCase()
    say(practice ? 'Práctica del nivel II  ·  Elige tu titán' : daily ? diario.headline() : (story ? 'Relato  ·  Más vida, menos daño y dos oportunidades más' : 'Elige tu titán  ·  Una sola vida') + seed, 240, 66, 11, practice ? '#a9fff4' : daily ? gold : ivory, 430)
    regions().forEach((r, i) => {
      if (i > 3) return pill(r, i)
      const n = retos.order[i],
        shut = n === LIA && !practice && !retos.lia()
      const on = focus === i,
        x = r.x + r.w / 2,
        a = shut ? '#8f96b8' : cast[n][1]
      lancet(r, on, a, () => {
        const image = arena.realms[n === LIA ? 1 : [0, 8, 5][n]].image
        if (image.naturalWidth) c.drawImage(shrunk(image, 248, 140), x - 124, r.y, 248, 140)
        c.fillStyle = fade(0, r.y, 0, 218, ink + '50', ink + '66', '#030515')
        c.fillRect(r.x, r.y, r.w, r.h)
        const zoom = lift(i, on)
        const foot = 182
        glow(x, 146, 59, a, on ? 0.6 : 0.27)
        if (i !== 1) halo(x, 148, 32, a + '66', 16)
        c.fillStyle = fade(0, 158, 0, 187, '#04061600', '#040616')
        c.fillRect(r.x, 158, r.w, 68)
        disc(x, foot, 32, 3, '#040617', a + '99', 0.5)
        if (shut) c.globalAlpha = 0.48
        // Leave the entire figure, from helmet to boots, above the nameplate.
        const scale = [1.32, 1.12, 1.15, 1.24][i]
        arena.fighter(n, { x: x + [9, 2, 3, -3][i], y: foot, dir: 1, step: 0 }, scale + 0.05 * zoom)
        c.globalAlpha = 1
        rule(x, 188, 45)
      })
      text(cast[n][0], x, 203, 14, ivory, { track: 0.6, room: 94 })
      say(shut ? 'Termina Ecos de la Tierra' : powers[n].name, x, 216, 9.6, a, 94)
    })
    const n = retos.order[min(3, focus)]
    say(n === LIA && !practice && !retos.lia() ? 'Lía se une cuando terminas su aventura. En la práctica ya puedes probarla.' : powers[n].hint, 240, 237, 9.2, pale, 400)
    retos.draw()
  }
  // Challenges and the looks they open.
  function feats() {
    arena.sky()
    veil('d8', 'f4')
    headline('RETOS', 30, 22)
    say('Cada reto abre un aspecto para ese titán. No cambian el daño. La práctica no cuenta.', 240, 43.5, 9.2, pale, 430)
    const all = regions()
    retos.order.forEach((n, i) => {
      const x = all[i].x + all[i].w / 2,
        shut = n === LIA && !retos.lia()
      glow(x, 88, 40, cast[n][1], 0.5)
      c.save()
      if (shut) c.globalAlpha = 0.35
      arena.fighter(n, { x, y: 114, dir: 1, step: 0 }, 0.95)
      c.restore()
      text(cast[n][0], x, 61, 10.5, ivory, { track: 0.6 })
      say(shut ? 'Termina Ecos de la Tierra' : retos.record(n), x, 126, 8.2, cast[n][1], 102)
    })
    all.forEach((r, i) => {
      if (i > 15) return pill(r, i)
      const n = retos.order[i % 4],
        k = Math.floor(i / 4),
        open = retos.has(n, k) && !(n === LIA && !retos.lia()),
        worn = open && retos.look(n) === retos.looks[k].key,
        x = r.x + r.w / 2
      panel(r.x, r.y, r.w, r.h, focus === i, open ? gold : '#8f96b8', 5)
      if (worn) star(r.x + 10, r.y + 11, 9, gold)
      text(retos.looks[k].name, x, r.y + 9.6, 8.6, open ? (worn ? gold : ivory) : '#a9aec6')
      say(worn ? 'Puesto' : open ? 'Elegir' : k ? retos.goal(n, k)[0] : 'Bloqueado', x, r.y + 18.4, 7.4, open ? pale : '#a9aec6', 96)
    })
  }

  function giftScreen() {
    if (chamber) reino.chamberSky()
    else arena.sky()
    veil('d8', 'f4')
    const fork = junction && decision === 'fork',
      market = junction && decision === 'market',
      legend = junction && decision === 'legend'
    let list, header, hint
    if (!junction) {
      header = { shrine: 'Altar de Anfitrite', boss: 'Don del Olimpo', secret: 'Cámara secreta' }[decision] || 'Elige tu don'
      hint = decision === 'boss' && level === 2 ? 'El suelo tiembla. Algo enorme sube desde el abismo…' : 'Solo puedes elegir uno. Los otros se pierden.'
      list = choices.map(([name, a, b, cost, , icon]) => ({ name, line: a, note: b, tag: cost || 'Reliquia', icon, risk: false }))
    } else {
      const { merchant: m, champion: b } = junction
      header = market ? 'Bazar de ' + m.name : legend ? 'Tesoro maldito' : 'Encrucijada'
      hint = market ? 'Puedes comprar un artículo.' : legend ? 'La maldición dura hasta que la purifiques.' : 'Elige un desvío o continúa por el Tártaro.'
      list = market
        ? [
            ...shopGoods().map((g) => ({ ...g, tag: g.cost + ' óbolos', risk: run.coins < g.cost })),
            {
              name: 'Salir',
              line: junction.final ? (route.sea ? 'Hacia Poseidón' : route.first ? 'Hacia Zeus' : 'Avanza hacia Ares') : 'Vuelve a elegir',
              note: 'sin comprar',
              tag: 'Sin coste',
              icon: 'wing',
            },
          ]
        : legend
          ? [
              ...junction.prizes.map((l) => ({ name: l.name, line: l.effect, note: 'Maldición', tag: l.curse, icon: l.icon, risk: true })),
              { name: 'Óbolos', line: 'Recibe 10 óbolos', note: 'Sin objeto', tag: 'Sin maldición', icon: 'coin' },
            ]
          : [
              { name: m.name, line: 'Mercado', note: run.curses.length ? 'Compra o purifica' : 'Una compra', tag: 'Desde 7 óbolos', icon: 'merchant' },
              { name: b.name, line: b.place, note: 'Combate opcional', tag: 'Botín legendario', icon: 'champion' },
              { name: 'Seguir', line: 'Camino de Ares', note: 'Conserva tus óbolos', tag: 'Sin desvío', icon: 'wing' },
            ]
    }
    const colors = !junction
      ? ['#8fe9ff', '#ff9d8a', '#9df2b8']
      : fork
        ? [junction.merchant.color, junction.champion.color, '#a5e8bd']
        : [gold, gold, '#a5e8bd']
    say(`Vida ${hero.hp} / ${hero.max}   ·   ${run.coins} óbolos   ·   Semilla ${run.code}`, 240, 17, 8.6, gold)
    headline(header, 48, 25)
    rule(240, 58, 100)
    say(junction?.warning || hint, 240, 76, 10.4, junction?.warning ? rose : ivory, 420)
    regions().forEach((r, i) => {
      const card = list[i],
        on = focus === i,
        x = r.x + r.w / 2,
        a = colors[i],
        up = lift(i, on)
      c.save()
      c.translate(0, -3 * up)
      panel(r.x, r.y, r.w, r.h, on, a)
      if (card.icon === 'merchant') reino.merchant(junction.merchant, x, 159, 0.92)
      else if (card.icon === 'champion') reino.champion(junction.champion, x + 3, 161, 1, {}, 0.86)
      else if (card.icon === 'coin') for (let j = -1; j < 2; j++) reino.coin(x + 15 * j, 130 + sin(j + tick * 0.05) * 4, 12)
      else reino.emblem(card.icon, x, 130 + sin(tick * 0.05 + i) * 1.5, a, 1.1)
      text(card.name, x, 176, 12.5, ivory, { room: 116 })
      say(card.line, x, 191, 9.6, pale, 118)
      say(card.note, x, 203, 9.6, pale, 118)
      say(card.tag, x, 222, 9.4, card.risk ? rose : a, 118)
      c.restore()
    })
    prompts(254, [['Enter', 'Elegir']])
    if (mandos.device === 'tactil') say('Toca una carta', 240, 254, 9.4, gold)
  }

  function summary() {
    const paused = mode === 'pause'
    c.fillStyle = '#060a1ae8'
    c.fillRect(0, 0, 480, 270)
    say(`${lesson ? 'Primeros pasos   ·   ' : run.story ? 'Modo Relato   ·   ' : ''}${run.practice ? 'Práctica   ·   ' : run.daily ? 'Desafío del ' + diario.dateOf(run.daily) + '   ·   ' : ''}Semilla ${run.code}   ·   ${cast[id][0]}`, 240, 22, 9, gold)
    headline(paused ? 'PAUSA' : mode === 'win' ? (run.practice ? 'PRÁCTICA SUPERADA' : level === 3 ? 'TIFÓN HA CAÍDO' : 'OLIMPO CAÍDO') : 'HAS CAÍDO', 56, 30)
    rule(240, 67, 120)
    const stats = [
      [diario.clock(run.time), 'Tiempo'],
      ['×' + run.best, 'Mayor combo'],
      [level ? run.pearls + ' / 3' : run.seals + ' / 3', level ? 'Perlas' : 'Sellos'],
      [run.kills, 'Derrotados'],
      [run.chests + (run.practice ? ' / 2' : level ? ' / 7' : ' / 5'), 'Cofres'],
      [run.coins, 'Óbolos'],
      ...(run.practice ? [] : [[run.minis + ' / 2', 'Minijefes'], [run.forms, 'Formas']]),
    ]
    stats.forEach(([n, s], i) => {
      const x = 240 + (i - (stats.length - 1) / 2) * min(76, 448 / stats.length)
      text(String(n), x, 90, 14, ivory)
      say(s, x, 101, 8.2, gold)
    })
    const goods = [...run.items.map((r) => r[0]), ...run.goods, ...run.treasures.map((t) => t.name)]
    if (!goods.length) say('Sin reliquias', 240, 124, 9.5, pale)
    goods.forEach((name, i) => {
      const line = Math.floor(i / 6),
        cols = min(6, goods.length - line * 6)
      say(name, 240 + ((i % 6) - (cols - 1) / 2) * 76, 119 + line * 11, 8.6, run.treasures.some((t) => t.name === name) ? gold : pale, 72)
    })
    const curses = run.treasures.filter((t) => afflicted(t.key)).map((t) => t.curse)
    if (curses.length) say((curses.length === 1 ? 'Maldición' : 'Maldiciones') + '  ·  ' + curses.join('  /  '), 240, 154, 9, rose, 420)
    if (mode === 'win' && !run.practice)
      say(
        level === 3 ? 'Ni los dioses ni el padre de los monstruos pudieron contigo.' : 'Algo duerme bajo el Olimpo. Solo despierta si caen sus dos hijos, la Hidra y Talos.',
        240,
        182,
        10,
        gold,
        430,
      )
    if (!paused && run.daily) say(diario.record(), 240, 197, 9.6, '#a9fff4', 430)
    if (paused) {
      say(
        lesson
          ? 'Practica cada acción con el centinela. Aquí no puedes perder.'
        : chamber
          ? chamber.champion.hint
          : typhonFight()
            ? 'Golpea el puño cuando se clave y la cabeza cuando baje a descansar.'
          : route?.side
            ? route.side.tip + '. Reúne las tres llamas, abre el cofre y vuelve a la puerta.'
          : route?.first
            ? 'Sube cada torre y vence a su guardián. Los tres sellos abren el portal de Zeus.'
          : route?.sea
            ? 'Vence a las nereidas. Busca altura con la marea alta. Tus golpes cortan los disparos.'
            : route
              ? 'Consigue los tres sellos para abrir el portal. Tus golpes cortan los disparos.'
              : 'Al perder la mitad de la vida, el dios entra en furia.',
        240,
        173,
        10.4,
        ivory,
        420,
      )
      say(powers[id].name + '  ·  ' + powers[id].hint + (route ? '. Se recarga con tres golpes.' : ''), 240, 186, 9.2, cast[id][1], 430)
      say(forms[id].name + '  ·  ' + forms[id].hint, 240, 198, 8.8, gold, 440)
    }
    regions().forEach(pill)
    if (paused) prompts(264, [['p', 'Continuar'], ['Enter', 'Elegir']])
  }

  function controls() {
    arena.sky()
    veil('e0', 'f4')
    headline('AJUSTES', 32, 22)
    text('Teclado', 268, 52, 9, gold)
    text('Mando', 372, 52, 9, gold)
    const all = regions()
    actions.forEach(([k, name], i) => {
      const r = all[i],
        on = focus === i,
        y = r.y + r.h / 2
      panel(r.x, r.y, r.w, r.h, on, gold, 5)
      text(name, r.x + 14, y + 3, 9.6, on ? ivory : pale, { align: 'left' })
      if (listening === k) say('Pulsa una tecla…', 268, y + 3, 9.6, '#a9fff4')
      else {
        const names = bindings[k].slice(0, 2)
        names.forEach((code, j) => cap(keyLabel(code), 268 + (j - (names.length - 1) / 2) * 46, y))
      }
      const button = padNames[k]
      if (button) {
        disc(372, y, 6.6, 6.6, '#141b34', padColors[button] || gold, 1)
        text(button, 372, y + 2.7, 7.4, padColors[button] || gold)
      } else say('Palanca o cruceta', 372, y + 3, 8.6, pale)
    })
    say(
      mandos.device === 'tactil' ? 'Arrastra el pulgar izquierdo para moverte. Si el juego va lento, baja la calidad.' : 'Elige una acción para cambiar su tecla.  F: pantalla completa.  Si va lento, baja la calidad.',
      240,
      203,
      8.8,
      pale,
      430,
    )
    all.slice(actions.length).forEach((r, i) => (r.level ? volume(r, i + actions.length) : pill(r, i + actions.length)))
  }
  function volume(r, i) {
    const on = focus === i,
      y = r.y + r.h / 2,
      off = muted || (r.level === 'musica' && !tunes),
      n = off ? 0 : levels[r.level]
    panel(r.x, r.y, r.w, r.h, on, gold, 6)
    text(r.name, r.x + 9, y + 3, 8.8, on ? ivory : gold, { align: 'left' })
    for (let k = 1; k <= 10; k++) {
      c.fillStyle = k <= n ? (on ? '#ffe6a4' : gold) : '#39425f'
      c.fillRect(r.x + 90 + k * 8.6, y - 2 - k * 0.3, 6.2, 4 + k * 0.6)
    }
    text(n ? n * 10 + '' : 'No', r.x + r.w - 10, y + 3, 8, on ? ivory : gold)
  }
  function cap(name, x, y) {
    const w = max(13, name.length * 5 + 8)
    ink2(plate(x - w / 2, y - 6.4, w, 13, 2), '#cdbd9f', ink, 1.6)
    ink2(plate(x - w / 2 + 0.8, y - 5.8, w - 1.6, 10.4, 1.6), '#fffaf0')
    c.font = '700 7.4px Georgia, serif'
    c.textAlign = 'center'
    c.fillStyle = '#1b2140'
    c.fillText(name, x, y + 2)
  }

  // In-game display
  const faces = new Map()
  function face(n) {
    const key = n + retos.look(n),
      god = n > 2 && n !== LIA
    if (!faces.has(key)) {
      const still = spell
      spell = null
      faces.set(
        key,
        sheet(34, 34, 6, () => {
          disc(17, 17, 15.5, 15.5, '#141b34')
          c.save()
          c.clip(new Path2D('M17 1.5a15.5 15.5 0 1 0 .01 0Z'))
          glow(17, 17, 18, cast[n][1], 0.7)
          if (n === 6) divino.face()
          else arena.fighter(n, { x: god ? 14 : 16, y: god ? 57 : 52, dir: 1, step: 0 }, god ? 1.05 : 1.2)
          c.restore()
        }),
      )
      spell = still
    }
    return faces.get(key)
  }
  const trail = { hero: 1, boss: 1 }
  function life(side, name, o, color, picture) {
    const x = side > 0 ? 0 : 480,
      ratio = o.hp / o.max,
      who = side > 0 ? 'hero' : 'boss'
    trail[who] = trail[who] < ratio || trail[who] > 1 ? ratio : max(ratio, trail[who] - 0.006)
    at(x, 0, side, 1, 0, () => {
      const bar = (w) => new Path2D(`M38 18H${38 + w}L${34 + w} 26.5H38Z`)
      const metal = fade(0, 15, 0, 30, '#af7446', ivory, gold, '#946039')
      art('M32 16H190L206 22L190 28H32Z', ink, metal, 0.8)
      art('M183 22L194 18L204 22L194 26Z', ink, metal, 0.6)
      star(195, 22, 4, color)
      ink2(bar(152), '#0a0f22', ink, 2)
      if (trail[who] > 0.02) ink2(bar(max(4, 152 * trail[who])), '#fff3d2aa')
      if (ratio > 0) {
        ink2(bar(max(4, 152 * ratio)), fade(0, 18, 0, 26, ivory, color, color))
      }
      for (let i = 1; i < 5; i++) line(38 + i * 30.4, 18, 37 + i * 30.4, 26.5, ink + '99', 0.7)
      ink2(bar(152), null, metal, 0.8)
      art('M23 1L29 8L45 22L32 36L23 45L14 36L2 22L15 8Z', ink, metal, 1)
      disc(23, 23, 18.5, 18.5, ink, metal, 0.9)
      star(23, 42, 4, color)
    })
    at(x + side * 23, 23, side, 1, 0, () => {
      if (picture) c.drawImage(picture, -17, -17, 34, 34)
      disc(0, 0, 16.5, 16.5, null, fade(0, -16, 0, 16, ivory, gold, '#9f6147', ivory), 1.1)
    })
    if (!picture) star(x + side * 23, 23, 15, color)
    text(name, x + side * 42, 14, 10.5, ivory, { align: side > 0 ? 'left' : 'right', track: 0.4 })
    text(`${o.hp} / ${o.max}`, x + side * 188, 14, 7.8, gold, { align: side > 0 ? 'right' : 'left' })
  }
  function hud() {
    c.fillStyle = fade(0, 0, 0, 54, '#060a1ad8', '#060a1a00')
    c.fillRect(-8, -8, 496, 62)
    life(1, cast[id][0], hero, cast[id][1], face(id))
    if (lesson) guia.hud()
    else if (chamber) life(-1, chamber.champion.name.toUpperCase(), boss, chamber.champion.color)
    else if (!route) life(-1, cast[3 + level][0], boss, cast[3 + level][1], face(3 + level))
    // Dodge
    const dash = 1 - hero.rest / dashTime()
    c.fillStyle = ink
    c.fillRect(42, 29, 62, 3.2)
    c.fillStyle = dash === 1 ? '#a9fff4' : '#6c7a99'
    c.fillRect(42.6, 29.6, 60.8 * dash, 2)
    // Glory: filled by combos, it opens the divine form
    const glory = divine ? 1 - divine.t / divineTime : run.glory / 100
    c.fillStyle = ink
    c.fillRect(42, 33, 62, 4)
    c.fillStyle = divine || glory === 1 ? (tick % 20 < 10 ? ivory : gold) : '#d99a3c'
    c.fillRect(42.6, 33.6, 60.8 * glory, 2.8)
    at(240, 20, U, U, 0, () => {
      art('M0 -44L38 0L0 44L-38 0Z', '#141b34', ink, 8)
      art('M0 -44L38 0L0 44L-38 0Z', null, gold, 2)
      art('M0 -35L30 0L0 35L-30 0Z', ink, '#997453', 1.5)
      star(0, 41, 10, gold)
      star(0, -41, 10, gold)
    })
    text(['I', 'II', 'III', 'IV'][level], 240, 23.6, 10.5, gold)
    c.fillStyle = gold
    for (const x of [258, 262]) c.fillRect(x, 16, 2, 8)
    if (combo > 1 && comboTime) {
      c.save()
      c.globalAlpha = min(1, comboTime / 15)
      text('×' + combo, 26, 62, comboTime > 68 ? 21 : 17, gold)
      say('combo', 26, 72, 8, ivory)
      c.restore()
    }
    if (route) {
      reino.coin(116, 31, 4)
      text(String(run.coins), 124, 34, 8.6, gold, { align: 'left' })
    }
    for (let k = 0; k < run.breaths; k++) star(196 + 10 * k, 31, 7, '#a9fff4')
    if (run.curses.length) text('Maldición ×' + run.curses.length, 150, 34, 7.2, rose, { align: 'left' })
    if (hero.aegis) for (let k = 0; k < 3; k++) star(48 + 9 * k, 43, 5, k <= run.blocks % 3 ? '#7ceaff' : '#5b4a55')
    if (hero.chaos) for (let k = 0; k < 4; k++) star(84 + 9 * k, 43, 5, k <= run.hitCount % 4 ? gold : '#5b4a55')
    if (typhonFight() && boss.hp) {
      if (boss.open) tag(boss.act === 'fist' ? '¡Ahora!  Golpea el puño' : '¡Ahora!  Golpea la cabeza', 240, 42, gold)
      else if (boss.act === 'breath' && boss.t < 100) tag('Sube a una plataforma', 240, 42, '#ffb08a')
    }
    if (chamber && boss.wind) tag(chamber.champion.hint, 240, 42)
    if (!route && boss.rage) text('FURIA', 412, 37, 9, '#ff9d6a', { track: 1 })
    power()
    divineReady()
    if (route) journeyHud()
    else {
      const place = lesson ? 'LA ENTRADA' : chamber ? chamber.champion.place : ['EL ATRIO DE ARES', 'LA CORTE ABISAL', 'EL TRONO DEL RAYO', 'EL OLIMPO ROTO'][level]
      if (tideHud()) return
      text(place, 240, 258, 9, gold, { track: 1 })
    }
  }
  function power() {
    const a = cast[id][1],
      live = !!spell,
      ready = !cooldown && !hero.chargeHits
    const ratio = live ? 1 - spell.age / powerDuration() : hero.chargeHits ? min(1 - cooldown / powerTime(), 1 - hero.chargeHits / 3) : 1 - cooldown / powerTime()
    mandos.charge('l', ready ? 1 : max(0, ratio), a)
    mandos.charge('u', divine ? 1 - divine.t / divineTime : run.glory / 100, gold)
    mandos.charge('k', 1 - hero.rest / dashTime(), '#a9fff4')
    if (mandos.device === 'tactil') return
    const x = 25,
      y = 246
    if (ready || live) glow(x, y, 30, a, 0.7)
    disc(x, y, 14, 14, '#0d1428e8', ink, 3)
    const ring = new Path2D()
    ring.arc(x, y, 13, -PI / 2, -PI / 2 + PI * 2 * max(0.001, ratio))
    disc(x, y, 13, 13, null, '#4a4560', 2.4)
    ink2(ring, null, ready || live ? a : gold, 2.4)
    keycap('l', x, y, 13)
    text(powers[id].name, 44, 246, 8.8, ready || live ? ivory : '#b9adbd', { align: 'left' })
    const status = live ? 'Activo' : ready ? 'Listo' : hero.chargeHits ? `Acierta ${hero.chargeHits} golpes` : Math.ceil(cooldown / 60) + ' s'
    text(status, 44, 256, 7.8, ready || live ? a : gold, { align: 'left', face: 'Georgia' })
  }
  function divineReady() {
    if (mandos.device === 'tactil' || (!divine && run.glory < 100)) return
    const x = 150,
      y = 246
    glow(x, y, 25 + 3 * sin(tick * 0.12), gold, 0.75)
    disc(x, y, 11, 11, '#0d1428e8', ink, 3)
    const ring = new Path2D()
    ring.arc(x, y, 10.4, -PI / 2, -PI / 2 + PI * 2 * (divine ? max(0.001, 1 - divine.t / divineTime) : 0.9999))
    ink2(ring, null, gold, 2)
    if (divine) star(x, y, 9, cast[id][1])
    else keycap('u', x, y, 11)
    text(divine ? Math.ceil((divineTime - divine.t) / 60) + ' s' : 'Divina', 164, 249, 7.8, gold, { align: 'left' })
  }
  function tideHud() {
    const t = tideClock()
    if (t < -85 || t >= 52) return false
    const color = hero.nacre ? '#a9fff4' : t < 0 ? '#ffcd76' : '#ff9d95'
    tag(hero.nacre ? 'Nácar  ·  Marea sin daño' : t < 0 ? '¡Sube!  Marea en ' + (-t / 60).toFixed(1).replace('.', ',') + ' s' : '¡Marea alta!', 240, 245, color)
    c.fillStyle = color
    const w = 90 * (t < 0 ? (85 + t) / 85 : 1 - t / 52)
    c.fillRect(240 - w / 2, 264, w, 1.4)
    return true
  }
  function journeyHud() {
    const r = route,
      live = remaining()
    if (r.side) return mundo.chart()
    text(r.sea ? 'Perlas' : 'Sellos', 382, 18, 9.4, ivory, { align: 'right' })
    r.guards.forEach((g, i) => {
      const x = 396 + i * 22
      disc(x, 15, 7, 7, '#141b34', ink, 3)
      disc(x, 15, 7, 7, g.hp ? null : r.sea ? '#d9fff9' : '#ffb14a', gold, 1.2)
      if (!g.hp) star(x, 15, 9)
    })
    const map = (x) => 330 + (x * 132) / worldWidth
    line(330, 34, 462, 34, ink, 4)
    line(330, 34, 462, 34, gold + 'aa', 1.2)
    if (r.shrine) star(map(r.shrine), 34, 6, '#a9fff4')
    for (const f of r.forks) if (!f.used) reino.coin(map(f.x), 34, 2.8)
    for (const d of r.doors || []) if (!d.done) disc(map(d.x), 34, 2.6, 2.6, '#c9a4ff', ink, 1)
    for (const g of r.guards) if (g.hp) star(map(g.x), 34, 7, gold)
    disc(map(gateX), 34, 3.4, 3.4, live.length ? '#ff6e52' : '#70ffcf', ink, 1.4)
    disc(map(hero.x), 34, 3.6, 3.6, cast[id][1], ivory, 1.4)
    const target = live.reduce((best, e) => (!best || abs(e.x - hero.x) < abs(best.x - hero.x) ? e : best), null),
      dest = target ? target.x : gateX
    if (dest < r.camera || dest > r.camera + 480) {
      const d = dest < r.camera ? -1 : 1
      at(240 + d * (222 + 2 * sin(tick * 0.1)), 122, d * U, U, 0, () => art('M-14 -22L18 0L-14 22L-5 0Z', gold, ink, 5))
    }
    if (!tideHud()) {
      const k = hero.x < 810 ? 0 : hero.x < 1610 ? 1 : 2
      text((r.sea ? ['ROMPEOLAS', 'CIUDAD HUNDIDA', 'EL PALACIO'] : r.first ? mundo.names.map((n) => n.toUpperCase()) : ['EL TÁRTARO', 'LAS CATACUMBAS', 'LA FORJA DE ARES'])[k], 240, 258, 9, gold, { track: 1 })
    }
    if (r.timer || !frame) tag(r.notice, 240, hero.y < 111 ? (r.sea ? 170 : 202) : 44)
  }
  return { feats, face, pill, text, say, panel, keycap, tag, regions, title: titleScreen, menu, gift: giftScreen, summary, controls, hud }
})()
