// Encargos de los titanes: seis retos cortos en sus antiguas prisiones, con recompensas que se quedan.
const encargos = (() => {
  // The first of each titan gives an amulet; the second one wakes up its weapon.
  const list = [
    {
      id: 'a1', titan: 0, kind: 'stars', name: 'Las siete estrellas',
      ask: [0, 'Se me cayeron siete estrellas cuando solté el cielo. Alguien las echará de menos. ¿Me las traes?'],
      rule: 'Recoge las siete estrellas de Los Hombros del Mundo, en el orden que quieras.',
      thanks: [[0, 'Siete. Las he contado dos veces. Bueno, tres.'], ['lia', '¿Las vas a poner donde estaban?'], [0, 'Donde estaban no. Donde te alumbren a ti.']],
      gift: ['Amuleto de Atlas', 'Ganas un punto de vida'],
      spots: [[595, 350], [1070, 118], [1570, -118], [1120, -352], [820, 760], [1370, 1030], [680, 1290]],
    },
    {
      id: 'c1', titan: 1, kind: 'race', name: 'Contra la hora', time: 75,
      ask: [1, 'La torre todavía cree que manda ella. Crúzala antes de que dé la hora y dejará de creérselo.'],
      rule: 'Toca los siete relojes de La Torre de las Horas, en orden, antes de que se acabe el tiempo.',
      thanks: [[1, 'La hora ha sonado cuando tú ya no estabas. Nadie le había hecho eso.'], ['lia', 'He corrido, nada más.'], [1, 'Correr es discutir con el tiempo. Y has ganado.']],
      gift: ['Amuleto de Cronos', 'El Velo descansa menos entre usos'],
      spots: [[375, 470], [845, 235], [1350, 0], [1870, -236], [2305, 0], [2700, 590], [3400, 590]],
    },
    {
      id: 'p1', titan: 2, kind: 'flame', name: 'Que no se apague', time: 24,
      ask: [2, 'Te presto una llama. Solo una. Lleva luz a los cinco pebeteros de mi roca y no dejes que se muera por el camino.'],
      rule: 'Enciende los cinco pebeteros de La Roca del Fuego. La llama se consume y cada golpe la debilita.',
      thanks: [[2, '¡Cinco! Desde aquí parece una ciudad.'], ['lia', 'Casi se me apaga en el tercero.'], [2, 'A mí también, la primera vez. No se lo digas a nadie.']],
      gift: ['Amuleto de Prometeo', 'Entras en cada zona con media energía'],
      spots: [[640, 590], [560, 352], [845, 0], [1420, -310], [2155, 60]],
    },
    {
      id: 'a2', titan: 0, kind: 'waves', name: 'El peso de tres noches',
      ask: [0, 'Las criaturas vuelven a mi prisión cada noche. Aguanta tres noches allí y sabrán que ya no está vacía.'],
      rule: 'Vence a las tres oleadas de criaturas en Los Hombros del Mundo.',
      thanks: [[0, 'Se oye el silencio desde aquí. Buen trabajo.'], ['lia', 'El mazo pesaba menos al final.'], [0, 'No pesa menos. Ya sabes llevarlo.']],
      gift: ['Mazo despierto', 'Su tercer golpe hace más daño y su poder deja energía'],
    },
    {
      id: 'c2', titan: 1, kind: 'last', name: 'Cuarenta segundos', time: 40,
      ask: [1, 'Te voy a soltar encima cuarenta segundos que guardé de una mala época. No luches contra ellos. Déjalos pasar.'],
      rule: 'Resiste cuarenta segundos en La Torre de las Horas. No hay nada a lo que golpear.',
      thanks: [[1, 'Cuarenta exactos. Los he vivido contigo, uno a uno.'], ['lia', '¿De qué época eran?'], [1, 'De cuando construía el reloj y nadie me pidió que parase.']],
      gift: ['Guadaña despierta', 'Su tercer golpe hace más daño y su poder deja energía'],
    },
    {
      id: 'p2', titan: 2, kind: 'jailers', name: 'Los tres carceleros',
      ask: [2, 'Los tres carceleros se han juntado para llorar sus penas. En MI roca. Ve a darles otra.'],
      rule: 'Vence a Talos, a la Hidra y a Aelo, uno detrás de otro. Entre combates recuperas algo de vida.',
      thanks: [[2, 'He oído los golpes desde la hoguera. He aplaudido con una mano, pero he aplaudido.'], ['lia', 'La Hidra ha preguntado por ti.'], [2, 'Dile que estoy muy ocupado siendo libre.']],
      gift: ['Antorcha despierta', 'Su tercer golpe hace más daño y su poder deja energía'],
    },
  ]
  const last = [
    [0, 'Seis encargos. Ya no nos debes ninguno.'],
    [1, 'No era una deuda. Era una excusa para que volviera.'],
    [2, 'Lo has dicho en voz alta, Cronos. Siéntate, que te dará algo.'],
    ['madre', 'Lía. Los he oído reír desde aquí. Dame tu espada un momento.'],
    ['madre', 'La forjé para recordar. Desde hoy también sabe quién la lleva.'],
  ]
  const done = new Set()
  let now = null,
    card = null,
    at = 0
  const next = (n) => list.find((q) => q.titan === n && !done.has(q.id))
  const has = (id) => !trial && done.has(id)
  const active = () => (trial ? null : now)
  const roman = ['I', 'II', 'III']

  function offer(n) {
    const quest = next(n)
    if (!quest) return
    card = { quest, mode: 'offer' }
    at = 0
    scene = 'encargo'
    keys = {}
  }
  function begin(quest) {
    arsenal.gather()
    const { titan, kind, time, spots } = quest,
      arena = !spots
    biomas.visit(historia.places[titan], arena ? 2760 : 96)
    biomas.hush()
    foes = arena ? [] : foes
    arrival = 0
    now = { quest, kind, left: (time || 0) * 60, got: new Set(), stage: 0, wait: 80, flash: 0, arena }
    guia.say(quest.name, 120)
    chime()
  }
  const stop = () => (now = null)
  function lose(text) {
    card = { quest: now.quest, mode: 'lost', text }
    now = null
    at = 0
    scene = 'encargo'
    keys = {}
    note(220, 1, 0.2, 'triangle', 0, 90)
  }
  function win() {
    const { quest } = now
    now = null
    shots = []
    foes = []
    p.inv = 200
    chime()
    historia.say(quest.thanks, () => {
      done.add(quest.id)
      if (quest.id[1] === '2') arsenal.has.woke.add(quest.titan + 1)
      if (quest.id === 'a1') p.hp = life()
      arsenal.earn(60)
      arsenal.gather()
      historia.save()
      card = { quest, mode: 'won' }
      at = 0
      scene = 'encargo'
    })
  }
  function home(quest) {
    card = null
    historia.enterRefuge(historia.gates[quest.titan] + 90)
    if (done.size < list.length || arsenal.has.woke.has(0)) return
    historia.say(last, () => {
      arsenal.has.woke.add(0)
      historia.save()
      card = { mode: 'won', quest: { titan: 'madre', name: 'Los seis encargos', gift: ['Filo despierto', 'Su tercer golpe hace más daño y su poder deja energía'] }, end: true }
      scene = 'encargo'
      chime()
    })
  }
  const options = () =>
    card.mode === 'won'
      ? [['Volver al Refugio', () => (card.end ? ((card = null), (scene = 'play')) : home(card.quest))]]
      : card.mode === 'lost'
        ? [['Reintentar', () => begin(card.quest)], ['Volver al Refugio', () => home(card.quest)]]
        : [['Aceptar', () => begin(card.quest)], ['Ahora no', () => ((card = null), (scene = 'play'))]]
  const place = (i, n) => [640 + (i - (n - 1) / 2) * 360, 596, 330, 66]
  function key(k) {
    const all = options()
    if (k === 'a' || k === 'd') {
      at = (at + 1) % all.length
      note(587, 0.25, 0.07)
    } else if (['enter', 'e', 'j', 'w'].includes(k)) all[at][1]()
    else if (k === 'escape') all[all.length - 1][1]()
  }
  function pointer(x, y) {
    options().forEach(([, fn], i, all) => {
      const [u, v, w, h] = place(i, all.length)
      if (card && abs(x - u) < w / 2 && abs(y - v) < h / 2 + 6) fn()
    })
  }

  // ---- Every step
  function foe(x, y, fly, elite) {
    const e = { x, y, ox: x, oy: y, hp: fly ? 3 : 4, fly, dir: -1, wind: 0, cool: 60, hit: 0, phase: x % 53 }
    if (elite) {
      e.elite = true
      e.hp = e.max = fly ? 5 : 7
    }
    foes.push(e)
    burst(x, y - 40, historia.places[now.quest.titan].hue, 24, 7)
  }
  const nights = [
    [[2620, 590], [3320, 590], [3050, 400, true]],
    [[2560, 590], [3400, 590], [2800, 390, true], [3240, 380, true]],
    [[2600, 590], [3380, 590, false, true], [3000, 390, true, true], [3200, 590]],
  ]
  // What is left to touch: only the next one when they go in order
  const pending = () => {
    if (!now?.quest.spots) return []
    const left = now.quest.spots.map((s, i) => [...s, i]).filter(([, , i]) => !now.got.has(i))
    return now.kind === 'stars' ? left : left.slice(0, 1)
  }
  function step() {
    if (!active()) return
    if (now.flash) now.flash--
    if (now.arena) p.x = clamp(p.x, 2440, 3560)
    if (now.over) return --now.over ? undefined : win()
    if (now.left && !--now.left) return now.kind === 'last' ? finish() : lose(now.kind === 'race' ? 'La hora ha sonado antes que tú.' : 'La llama se ha apagado.')
    if (now.kind === 'flame' && time % 4 === 0) vida.embers(p.x - p.dir * 12, p.y - 104, 1, historia.places[2].hue, 5)
    for (const [x, y, i] of pending()) {
      if (abs(p.x - x) > 48 || abs(p.y - y) > 96) continue
      now.got.add(i)
      now.flash = 24
      if (now.kind === 'flame') now.left = now.quest.time * 60
      vida.sparks(x, y - 56, 30, gold, 0, 1.1)
      note(520 * 2 ** ((now.got.size * 2) / 12), 0.8, 0.22, 'sine', 0, 1040)
      if (now.got.size === now.quest.spots.length) return finish()
    }
    if (now.kind === 'waves' && !foes.length && !--now.wait) {
      if (now.stage === 3) return finish()
      nights[now.stage++].forEach((q) => foe(...q))
      now.wait = 70
      guia.say('Noche ' + roman[now.stage - 1], 80)
    }
    if (now.kind === 'last') storm(now.quest.time * 60 - now.left)
    if (now.kind === 'jailers' && !boss && !--now.wait) historia.wake(now.stage++, 0.6)
  }
  function storm(t) {
    const hard = t > 1300
    if (t > 60 && t % (hard ? 104 : 124) === 0) for (const d of hard ? [0, 210, -210] : [0, p.dir * 200]) historia.drop(clamp(p.x + d, 2450, 3550), 590)
    if (t > 500 && t % 330 === 150) historia.wave(p.x < 3000 ? 3560 : 2440, p.x < 3000 ? -1 : 1)
    if (t > 900 && t % 250 === 40) {
      const x = p.x < 3000 ? 3540 : 2460,
        a = Math.atan2(p.y - 42 - 330, p.x - x)
      for (const d of [-0.16, 0.16]) shots.push({ x, y: 330, vx: cos(a + d) * 5.4, vy: sin(a + d) * 5.4, t: 200 })
      burst(x, 330, violet, 16, 5)
    }
  }
  function finish() {
    shots = []
    historia.calm()
    now.left = 0
    now.over = 50
    chime()
  }
  function felled(b) {
    arsenal.scatter(b.x, b.y - 90, 20)
    p.hp = min(life(), p.hp + 2)
    now.wait = 90
    if (now.stage === 3) finish()
  }
  // A blow takes light from the flame.
  function hurt() {
    if (active()?.kind === 'flame' && !now.over) now.left = max(1, now.left - 300)
  }

  // ---- Drawing
  const count = () =>
    now.quest.spots ? now.got.size + ' / ' + now.quest.spots.length : now.kind === 'waves' ? 'Noche ' + max(1, now.stage) + ' / 3' : now.kind === 'jailers' ? 'Carcelero ' + max(1, now.stage) + ' / 3' : 'Resiste'
  function world() {
    if (!active()) return
    const { hue } = historia.places[now.quest.titan]
    if (now.kind === 'flame') {
      now.quest.spots.forEach(([x, y], i) => {
        const lit = now.got.has(i)
        art(`M${x - 5} ${y}L${x - 9} ${y - 44}H${x + 9}L${x + 5} ${y}Z`, '#5c4636', ink, 4)
        art(`M${x - 28} ${y - 58}H${x + 28}L${x + 14} ${y - 40}H${x - 14}Z`, '#b98a4e', ink, 4)
        if (lit) vida.fire(x, y - 50, 84, 'cian', 0, i * 3)
      })
      // The flame she carries
      const k = now.left / (now.quest.time * 60)
      vida.fire(p.x - p.dir * 12, p.y - 98, 26 + 44 * k, 'cian', clamp(-p.vx * 0.05, -0.6, 0.6), 2)
    }
    for (const [x, y, i] of pending()) {
      const v = y - 60 + 6 * sin(time * 0.06 + i)
      glow(x, v, 110, now.kind === 'flame' ? hue : gold, 0.75)
      if (now.kind === 'race') {
        push(x, v)
        oval(0, 0, 36, 36, '#0c1026d8', ink, 9)
        oval(0, 0, 36, 36, null, gold, 4)
        for (let j = 0; j < 12; j++) {
          c.rotate(PI / 6)
          line(0, -30, 0, -25, ivory, 2.4)
        }
        c.rotate(time * 0.09)
        line(0, 0, 0, -22, ivory, 3.4)
        c.rotate(1.9 - time * 0.08)
        line(0, 0, 0, -14, gold, 4)
        pop()
      } else if (now.kind === 'stars') {
        push(x, v, 1, 1, time * 0.01 + i)
        star(0, 0, 40, gold)
        star(0, 0, 25, ivory)
        pop()
      } else star(x, v - 34, 17, ivory)
    }
    arrow()
  }
  // Where the next one is, when it does not fit on the screen
  function arrow() {
    const near = pending().sort((a, b) => hypot(a[0] - p.x, a[1] - p.y) - hypot(b[0] - p.x, b[1] - p.y))[0]
    if (!near) return
    const dx = near[0] - p.x,
      dy = near[1] - 30 - (p.y - 50)
    if (abs(near[0] - cam - 640) < 590 && abs(near[1] - viewY - 370) < 280) return
    const a = Math.atan2(dy, dx)
    push(p.x + cos(a) * 118, p.y - 50 + sin(a) * 118, 1, 1, a)
    art('M-16 -17L20 0L-16 17L-7 0Z', gold, ink, 5)
    pop()
  }
  function chart(dot) {
    for (const [x, y] of pending()) dot(x, y, gold, 1.3)
  }
  function hud() {
    if (!active()) return
    const s = Math.ceil(now.left / 60),
      low = now.left && s <= 10
    marco.plate(640, 122, now.left ? 236 : 190, 44, now.flash > 0, low ? rose : gold, 10)
    if (now.left) marco.say(`${floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 588, 123, 25, low ? rose : gold)
    marco.say(count(), now.left ? 690 : 640, 123, 21, ivory, { room: now.left ? 110 : 170 })
  }
  const target = () => (now.arena ? now.quest.name : { stars: 'Recoge las estrellas', race: 'Sigue los relojes', flame: 'Enciende los pebeteros' }[now.kind])
  // Above each titan of the Refuge: something to ask for, or a weapon already awake
  function sign(n, x, y) {
    const quest = next(n)
    if (!quest) return
    glow(x, y, 44, gold, 0.8)
    marco.plate(x, y + 3 * sin(time * 0.06 + n), 34, 40, false, gold, 9)
    marco.say('!', x, y + 1 + 3 * sin(time * 0.06 + n), 28, gold)
  }
  function screen() {
    const { quest, mode } = card,
      won = mode === 'won',
      own = quest.titan === 'madre',
      hue = own ? '#ffe9a8' : historia.places[quest.titan].hue,
      weapon = own ? 0 : quest.id[1] === '2' ? quest.titan + 1 : null
    rect(0, 0, 1280, 720, '#060a1ae6')
    glow(260, 330, 380, hue, 0.45)
    if (own) star(250, 330, 120 + 8 * sin(time * 0.05), ivory)
    else historia.titan(quest.titan, 250, 530, 0.98)
    marco.plate(800, 330, 800, 390, false, hue, 24)
    const lines = (s, y, size, col) => historia.wrap(s, 700, size).forEach((l, i) => marco.say(l, 800, y + i * size * 1.4, size, col, { face: 'Georgia' }))
    marco.say(won ? 'Encargo cumplido' : mode === 'lost' ? 'Casi' : own ? '' : 'Encargo ' + roman[quest.id[1] - 1] + ' de ' + ['Atlas', 'Cronos', 'Prometeo'][quest.titan], 800, 176, 23, hue, { track: 2 })
    marco.headline(quest.name, 800, 226, 48, 720)
    if (won) {
      if (weapon !== null) {
        push(745, 340, 1.7, 1.7, -0.3)
        arsenal.blade(weapon, true)
        pop()
      } else medal(800, 336, hue)
      marco.say(quest.gift[0], 800, 424, 30, hue)
      lines(quest.gift[1] + (own ? '' : '   ·   60 ecos'), 468, 22, ivory)
    } else {
      lines(mode === 'lost' ? card.text : '«' + quest.ask[1] + '»', 286, 23, ivory)
      lines(quest.rule, 390, 21, '#c6cbe0')
      marco.say('Recompensa:  ' + quest.gift[0] + '  y 60 ecos', 800, 486, 22, gold, { room: 740 })
    }
    options().forEach(([name], i, all) => marco.pill(name, ...place(i, all.length), i === at))
    marco.prompts(684, options().length > 1 ? [['A / D', 'Elegir'], ['Intro', 'Confirmar']] : [['Intro', 'Continuar']])
  }
  function medal(x, y, hue) {
    glow(x, y, 130, hue, 0.9)
    line(x - 40, y - 74, x, y - 36, gold, 4)
    line(x + 40, y - 74, x, y - 36, gold, 4)
    oval(x, y, 44, 44, '#141b34', ink, 9)
    oval(x, y, 44, 44, null, hue, 6)
    star(x, y, 32, ivory)
  }
  return {
    list, done, next, has, active, offer, begin, stop, step, felled, hurt, world, chart, hud, target, sign, screen, key, pointer, options,
    retry: () => begin(now.quest),
    reset: () => done.clear(),
    get now() {
      return now
    },
    get card() {
      return card
    },
  }
})()
