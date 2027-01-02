// Las tres cámaras están en el camino de las campanas. Cada una tiene su propia
// geografía, una máquina que abre el paso y un vigía que protege su recuerdo.
const vigias = (() => {
  const chambers = [
    {
      name: 'El vivero de cristal', area: 1, hue: '#ff94bf',
      who: 'Dalia', title: 'La última jardinera', hp: 16, gift: 'Velo de espinas',
      skill: 'Atraviesa enemigos con el Velo para herirlos. También corta las barreras de espinas.',
      intro: ['El reactor pidió leña y le dimos los bosques. Ahora quiere mis semillas.', 'No vengo a quemarlas. Busco la voz de una niña.', 'La guardé en una rosa para que nadie pudiera llevársela.'],
      peace: ['Reconozco ese hilo. Se lo até a mi hija antes de que cerraran las puertas.', 'Llevaré su voz conmigo. ¿Qué quieres que le diga?', 'Que su rosa ha florecido. Toma mi Velo y cruza el abismo del oeste.'],
      clue: 'Sube hasta el capullo dorado y haz que florezca.',
      lever: [1070, 290, 'Abrir el capullo'], secret: [2790, 194],
      letter: 'En el herbario hay una huella diminuta. «Hoy mi hija ha inventado un nombre para el color de la lluvia».',
      tiles: [[0,590,400],[490,500,195],[730,397,184],[970,290,215],[735,590,775],[823,492,143],[1610,526,168],[1800,590,380],
        [2270,487,185],[2500,381,172],[2710,282,181],[2680,590,310],[3090,488,192],[3380,401,165],[3630,590,250]],
      foes: [[560,500],[1250,590],[2350,477,true],[2850,590],[3490,394,true]],
      traps: [1320,2810,3150], gate: 1450,
    },
    {
      name: 'La estación de bombeo', area: 0, hue: '#72ebff',
      who: 'Bronce', title: 'El buzo de la línea nueve', hp: 21, gift: 'Impulso de marea',
      skill: 'Puedes volver a saltar en el aire. Salta sobre un surtidor azul para subir todavía más.',
      intro: ['No abras la esclusa. Todavía oigo a los pasajeros al otro lado.', 'La línea nueve lleva siete generaciones bajo el agua.', 'Cada noche cuento sus golpes en la tubería. Esta noche hay uno más.'],
      peace: ['Los golpes eran mi propio corazón. Tu madre lo conectó a las bombas.', '¿Por eso aún respira la ciudad?', 'Sí. Llévate un poco de presión. En el Archivo, los surtidores aún recuerdan mi pulso.'],
      clue: 'Usa el Velo contra las espinas rojas. Baja por la rejilla hasta la válvula.',
      lever: [1100, 836, 'Drenar la cámara'], secret: [2540, 220],
      letter: 'El último billete lleva dos nombres. Bronce mandó a su hermano en el tren de evacuación y se quedó a cerrar las puertas.',
      tiles: [[0,590,660],[850,590,695],[733,700,193],[971,836,262],[1270,729,180],[1610,492,180],[1800,590,370],
        [2240,490,160],[2450,385,181],[2450,590,366],[3000,590,270],[3360,506,185],[3630,590,250]],
      foes: [[929,590],[1160,836],[1690,492],[2310,481,true],[3100,590],[3490,476,true]],
      traps: [1510,3170], thorns: [380,2570,3680], gate: 1500,
    },
    {
      name: 'El archivo de las horas', area: 1, hue: '#d3acff',
      who: 'El Archivista', title: 'El que tachó su nombre', hp: 26, gift: 'Eco del filo',
      skill: 'El tercer golpe de cada combo libera un segundo corte de luz y causa dos puntos de daño extra.',
      intro: ['Nombre, fecha de nacimiento y primer recuerdo. Es el precio de la entrada.', '¿Cuánto pagó Mnemósine?', 'Todo. Me pidió que borrara tu nombre del registro antes de que Helios lo leyera.'],
      peace: ['Guardé una copia de tu nombre. Lo escribí donde Helios jamás miraría.', 'En la página en blanco que llevas sobre el corazón.', 'Ya es tuya. Que tu espada repita lo que el sol intente borrar.'],
      clue: 'Salta en el surtidor azul y busca el péndulo en lo alto.',
      lever: [1270, 15, 'Parar el péndulo'], secret: [3110, -56],
      letter: 'En el margen, con la letra de Mnemósine, alguien ha escrito «Un recuerdo compartido siempre deja dos copias».',
      tiles: [[0,590,360],[410,545,220,'tide'],[727,164,218],[1085,15,320],[610,590,1036],[836,475,185],[1005,345,140],[1800,590,370],
        [2240,490,198],[2600,316,230],[2790,280,171,'tide'],[3010,38,195],[3000,590,253],[3510,491,155],[3660,590,220]],
      foes: [[800,164],[1320,590],[2310,463,true],[2720,316],[3100,590],[3570,433,true]],
      traps: [1375,2315,3120], thorns: [1570,3680], gate: 1660,
    },
  ]
  const flag = (name, i) => historia.told.has(name + i)
  const mark = (name, i) => historia.told.add(name + i)
  const has = i => !trial && flag('don', i)
  const current = () => !trial && biomas.at()?.chamber !== undefined ? biomas.at() : null
  const checkpoint = i => flag('duelo', i) ? 3920 : flag('faro', i) ? 1930 : 126
  const letters = () => chambers.filter((q, i) => flag('carta', i)).length
  const lifeBonus = () => !trial && letters() === 3 ? 1 : 0
  const summary = () => chambers.filter((q, i) => has(i)).map(q => q.gift).join('   ·   ')
  let waves = [], notice = '', timer = 0, echo = null
  function enter(i, back = false, station) {
    const src = chambers[i], tiles = [...src.tiles, [3880,590,1280]]
    // Estos índices no desplazan los de las prisiones en partidas antiguas.
    const q = { ...src, chamber: i, n: 12 + i, w: 5160, tiles, land: tiles, voices: [], prizes: [], hunters: src.foes,
      flavor: src.area, look: biomas.places[[2,1,2][i]].look, image: vida.images.camaras }
    const spawn = station ?? (back ? checkpoint(i) : 126)
    biomas.visit(q, spawn)
    if (spawn > 126) foes = foes.filter(e => e.x > spawn)
    historia.save()
  }
  function resume(save) {
    // Las campanas ya sintonizadas siguen siendo válidas en partidas anteriores.
    if (bells) mark('don', 0)
    if (bells === 2) {
      mark('don', 1)
      if (save.camara === undefined || historia.told.has('refugio')) mark('don', 2)
    }
    const i = save.camara
    if (Number.isInteger(i) && chambers[i] && (i === bells || has(i))) enter(i, true)
    else if (bells === 2 && has(2)) biomas.visit(historia.refuge, 330)
    else room(0, bells ? 970 : 930)
  }
  function reset() {
    reward = null
    waves = []
    notice = ''
    timer = 0
    echo = null
  }
  function leave(i) {
    if (has(i) && has(2)) return historia.enterRefuge()
    if (i === 0) room(1, 2410)
    else room(0, i === 1 ? 152 : 1170)
    historia.save()
  }
  function interact() {
    const q = current()
    if (!q || boss || !p.ground) return
    const i = q.chamber, [x, y, name] = q.lever
    if (has(i) && p.x >= 3740 && p.x <= 4060 && p.y === 590) return [has(2) ? 'Regresar al Refugio' : 'Salir de la cámara', () => leave(i)]
    if (p.x < 174 && p.y === 590) return ['Salir de la cámara', () => leave(i)]
    if (!flag('llave', i) && abs(p.x - x) < 93 && p.y === y)
      return [name, () => {
        mark('llave', i)
        light('Paso abierto   ·   Sigue hacia el este', x, y)
      }]
  }
  function light(s, x, y) {
    notice = s
    timer = 145
    p.hp = life()
    chime()
    burst(x, y - 64, gold, 32, 8)
    historia.save()
  }
  function target(q) {
    return !flag('llave', q.chamber) ? q.lever[2] : p.x < 3720 ? 'Hacia el vigía   ›' : q.who
  }
  function tip(q) {
    if (timer) return notice
    const i = q.chamber
    if (!flag('llave', i)) {
      if (p.x > q.gate - 155) return 'El paso sigue cerrado   ·   ' + q.lever[2] + ' al oeste'
      if (i === 1 && p.x > 790) return (touch ? 'Bajar' : teclas.down()) + '   ·   Desciende hasta la válvula bajo tus pies'
      return q.clue
    }
    if (p.x < 1720) return 'El faro del este guardará tu progreso'
    if (p.x < 3000 && !flag('carta', i)) return 'Hay una carta oculta en las alturas'
    return q.thorns && p.x < 3800 ? 'Cruza los sellos rojos con el Velo' : 'Sigue al este hasta la sala del vigía'
  }
  function story(q, lines, then) {
    const script = lines.map((line, n) => [n === 1 ? 'lia' : 'vigia' + q.chamber, line])
    if (lines === q.peace && q.chamber === 1) script.push(['madre', 'Lía, el reactor quema un recuerdo con cada amanecer. Un día te olvidé la cara. Ayer, tu nombre.'])
    historia.say(script, then)
  }
  function awaken(q) {
    const i = q.chamber
    foes = []
    shots = []
    const fight = () => {
      boss = { x: 4800, y: 590, dir: -1, hp: q.hp, max: q.hp, name: q.who, hue: q.hue, vigia: i,
        hit: 0, stage: 'rest', t: 60, turn: 0, marks: [], song: [1,0,2][i] }
      arrival = 0
      p.inv = 47
    }
    if (flag('visto', i)) return fight()
    mark('visto', i)
    story(q, q.intro, fight)
  }
  function defeated(b) {
    const i = b.vigia, q = current()
    boss = null
    waves = []
    shots = []
    chime()
    story(q, q.peace, () => {
      if (has(i)) return leave(i)
      mark('don', i)
      bells = min(2, i + 1)
      arsenal.scatter(p.x, p.y - 78, 35)
      arsenal.gather()
      if (i === 2) biomas.visit(historia.refuge, 330)
      else {
        // La salida desemboca junto a la misma campana, con un espacio seguro.
        room(i===0 ? 1 : 0, i===0 ? 2410 : 152)
        foes = foes.filter(e => abs(e.x-p.x)>230 || abs(e.y-p.y)>130)
        p.dir = i===0 ? -1 : 1
      }
      historia.save()
      const key = touch ? 'Velo' : teclas.name('k')
      reward = i
      read([q.gift, q.skill, [
        'Salta y pulsa ' + key + ' en el aire para cruzar el abismo del oeste.',
        'Has recuperado las dos voces. Entra por el sello de la ciudad y sube por los surtidores.',
        'El Refugio está abierto. Salva a los tres titanes para detener el reactor.',
      ][i]], () => {
        reward = null
        if (i===2) historia.enterRefuge()
        else {
          scene = 'play'
          guia.say(i===0 ? 'Vuelve al oeste por la vía o la línea nueve' : 'Puente de la Ciudad restaurado',142)
        }
      })
    })
  }
  // La lechuza del correo. El descubrimiento se guarda en la historia, pero
  // su posición y recarga sólo pertenecen a la sala en la que vuela.
  const awake = () => !trial && historia.told.has('lumbre')
  const delivery = () => historia.inRefuge() && !awake() && letters() === 3
  function deliver() {
    historia.say([
      ['lia', 'Mamá, he encontrado tres cartas. ¿Por qué nadie las entregó?'],
      ['madre', 'La última cartera era una lechuza de cobre. Cuando se le agotó la pila dejé de oír las alas en la ventana.'],
      ['lia', 'Mi semilla da luz de sobra. ¿Y si le presto un poco?'],
      ['madre', 'Mira, Lía. Ya te sigue. Se llama Lumbre.'],
    ], () => {
      historia.told.add('lumbre')
      historia.save()
      chime()
      read(['Lumbre', 'La lechuza de cobre intercepta un proyectil que vaya a herirte. Necesita ocho segundos para volver a hacerlo.', 'Cuando sus ojos vuelvan a brillar, estará lista para protegerte.'], () => scene = 'play')
    })
  }
  function follow() {
    if (!awake()) return
    const a = p.lumbre ||= { x:p.x, y:p.y - 115, cool:0 }
    const x = p.x - p.dir * 62, y = p.y - 110 + 8 * sin(clock * 0.063)
    if (hypot(a.x - x, a.y - y) > 370) {
      a.x = x
      a.y = y
    }
    a.x += (x - a.x) * 0.122
    a.y += (y - a.y) * 0.105
    if (a.cool && !--a.cool) burst(a.x, a.y, gold, 8, 3)
  }
  function protect(s) {
    const a = p.lumbre
    if (!a || a.cool || trial || s.reflected || p.dash || p.inv || scene !== 'play') return false
    a.cool = 480
    a.x = s.x
    a.y = s.y
    burst(a.x, a.y, gold, 22)
    note(1175, 0.5)
    guia.say('Lumbre   ·   Proyectil detenido', 75)
    return true
  }
  function owl(x, y, scale, lit) {
    const brass = '#efb96a', flame = lit ? '#9cffe2' : '#634e54'
    push(x, y, scale)
    if (lit) glow(0, 0, 55, flame, 0.44)
    for (const d of [-1,1]) {
      push(d * 7, 0, d, 1, d * (0.32 + sin(clock * 0.32) * 0.69))
      art('M0 5Q17 5 31 -17Q21 -14 12 -16L14 -13L2 -15L-3 -6Z', '#284761', ink, 2)
      art('M0 -7L30 -17L23 -9L10 -6L14 -5L0 0Z', '#fdf0cd', '#bc733b', 1)
      pop()
    }
    art('M-13 -2Q-13 12 0 23Q12 13 13 -2L0 -16Z', '#142541', brass, 2)
    art('M0 6C-11 0 -18 -3 -14 -17Q-1 -16 0 -11Q2 -16 14 -17C18 -3 10 0 0 6Z', '#fff1cb', ink, 2)
    for (const d of [-1,1]) {
      oval(d * 6, -7, 6, 6, ink, brass, 1)
      oval(d * 6, -7, 3.2, 3.2, flame)
    }
    star(0, 11, 6, flame)
    pop()
  }
  function companion() {
    if (trial) return
    if (delivery()) {
      owl(476, 478 + 4 * sin(clock * 0.04), 1.28, true)
      marco.say('Correo', 476, 404, 22, gold)
    }
    const a = p.lumbre
    if (a) {
      owl(a.x, a.y, 0.88, !a.cool)
      if (a.cool > 454) {
        const r = 9 + (480 - a.cool) * 2.8
        oval(a.x, a.y, r, r, null, gold, 2)
      }
    }
  }
  function step() {
    if (trial || scene !== 'play') return
    follow()
    if (timer) timer--
    if (echo && !--echo.t) echo = null
    if (p.dash && has(0)) {
      for (const e of boss ? [boss] : foes) {
        if (e.hp && abs(e.x - p.x) < 52 && abs(e.y - p.y) < 106 && clock - (e.thorn ?? -100) > 16) {
          e.thorn = clock
          harm(e, 2)
          if (scene !== 'play') return
        }
      }
    }
    const q = current()
    if (!q) return
    const i = q.chamber
    if (boss) {
      p.x = clamp(p.x, 3930, 5110)
      return
    }
    if (!flag('llave', i)) p.x = min(p.x, q.gate - 26)
    for (const x of q.thorns || []) {
      if (abs(p.x - x) > 28 || flag('corte', x + i * 10000)) continue
      if (p.dash && has(0)) {
        mark('corte', x + i * 10000)
        burst(x, p.y - 35, rose, 24)
        note(645, 0.4)
      } else p.x = x - 29
    }
    for (const x of q.traps) {
      const t = phase(x)
      const y = floorAt(q, x)
      if (t >= 100 && t < 142 && abs(p.x - x) < 39 && p.y > y - 79 && p.y <= y + 6) damage(x)
    }
    if (scene !== 'play') return
    if (p.y > 1030) return damage(p.x, true)
    for (const [k, x] of [['faro',1930],['duelo',3920]]) {
      if (p.x >= x && !flag(k, i)) {
        mark(k, i)
        p.safe = [x, 590]
        light('Faro encendido   ·   Partida guardada', x, 590)
      }
    }
    const [sx, sy] = q.secret
    if (!flag('carta', i) && hypot(p.x - sx, p.y - 55 - sy) < 72) {
      mark('carta', i)
      p.hp = life()
      historia.save()
      chime()
      read(['Carta de ' + q.who, q.letter, letters() === 3 ? 'Tu vida máxima aumenta en uno. Lleva las tres cartas al Correo del Refugio.' : 'Cartas encontradas   ·   ' + letters() + ' / 3'], () => scene = 'play')
    }
    if (p.x >= 4100 && p.ground && p.y === 590) awaken(q)
  }
  function strike(e, chain) {
    if (chain !== 3 || !has(2)) return 0
    echo = { x: e.x, y: e.y - 65, t: 15 }
    burst(e.x, e.y - 50, '#d3acff', 16)
    return 2
  }
  const phase = x => (clock + x) % 178
  const floorAt = (q, x) => q.tiles.find(([a, , w]) => x >= a && x <= a + w)[1]
  function combat(b) {
    if (b.hit) b.hit--
    const i = b.vigia
    if (!b.enraged && b.hp <= b.max / 2 && b.stage === 'rest') {
      b.enraged = true
      b.stage = 'cry'
      b.t = 68
      waves = []
      shots = []
      burst(b.x, 430, b.hue, 40, 10)
      shake = 9
      note(170, 1, 0.2, 'triangle', 0, 55)
    }
    const fast = b.enraged
    for (const w of waves) {
      w.x += w.dx
      if (abs(p.x - w.x) < 28 && p.y > 532) damage(w.x)
    }
    waves = waves.filter(w => w.x > 3880 && w.x < 5160)
    if (--b.t > 0) {
      if (b.stage === 'rest') {
        b.dir = p.x < b.x ? -1 : 1
        if (abs(b.x - p.x) > 120) b.x += b.dir * (i === 1 ? 2 : 3.2)
      }
      if (b.stage === 'charge') {
        b.x = clamp(b.x + b.dir * 15, 3990, 5050)
        if (abs(p.x - b.x) < 78 && p.y > 495) damage(b.x)
        if (!(b.t % 3)) vida.puff(b.x, 590, 1, -b.dir, 42)
      }
      if (b.stage === 'strike') for (const x of b.marks)
        if (abs(p.x - x) < 48 && (i === 2 || p.y > 480)) damage(x)
      return
    }
    if (b.stage === 'rest' || b.stage === 'cry') {
      b.dir = p.x < b.x ? -1 : 1
      const patterns = [['charge','roots'], ['wave','charge','wave'], ['beam','pages']]
      b.action = patterns[i][b.turn++ % patterns[i].length]
      b.stage = 'warning'
      b.t = fast ? 40 : 57
      b.marks = (fast ? [-260,-130,0,130,260] : [-180,0,180]).map(dx => p.x + dx).filter(x => x > 3900 && x < 5130)
      note(284, 0.36, 0.13, 'triangle', 0, 600)
    } else if (b.stage === 'warning') {
      shake = 6
      note(180, 0.45, 0.25, 'triangle', 0, 47)
      if (b.action === 'charge') {
        b.stage = 'charge'
        b.t = fast ? 38 : 28
      } else if (b.action === 'wave') {
        for (const d of [-1, 1]) waves.push({ x: b.x, dx: d * (fast ? 11 : 8) })
        if (fast) for (const x of b.marks) shots.push({x,y:150,vx:0,vy:4,t:122})
        b.stage = 'recover'
        b.t = 50
      } else if (b.action === 'pages') {
        const a = Math.atan2(p.y - 43 - 439, p.x - b.x)
        for (let j = -2; j <= 2; j++) {
          const angle = a + j * 0.27
          shots.push({ x:b.x, y:439, vx:cos(angle) * 6, vy:sin(angle) * 6, t:200 })
        }
        b.x = p.x > 4520 ? 4100 : 4940
        b.stage = 'recover'
        b.t = 43
      } else {
        b.stage = 'strike'
        b.t = 18
      }
    } else {
      b.stage = 'rest'
      b.t = fast ? 49 : 68
    }
  }
  // La lámina de Bronce incluye el ancla a la derecha del libro del Archivista.
  const cuts = ['M0 0H481V1010H0Z','M482 0H1031V480H1060V1010H482Z','M1032 0H1536V1010H1063V480H1032Z'].map(s => new Path2D(s))
  function figure(i, x, y, height, d = -1, angle = 0) {
    const s = height / 892
    push(x, y, -d * s, s, angle)
    c.translate(-[243,774,1284][i], -957)
    c.clip(cuts[i])
    c.drawImage(vida.images.vigias, 0, 0)
    pop()
  }
  function portrait(i, x, y) {
    glow(x, y - 190, 258, chambers[i].hue, 0.53)
    figure(i, x, y, 392, -1, sin(time * 0.038) * 0.019)
  }
  function face(i) {
    glow(45, 45, 55, chambers[i].hue, 0.59)
    figure(i, [62,73,55][i], [172,170,181][i], 171)
  }
  function hazard(x, y, active, hue, high = false) {
    push(x, y)
    const h = high ? 730 : 100
    oval(0, 0, 51, 10, hue + '68', ivory, 1.6)
    if (active) {
      if (high) rect(-45, -h, 90, h, grad(-45, 0, 45, 0, hue + '63', ivory, hue + '63'))
      else for (let j = -1; j <= 1; j++) {
        push(j * 26, 0, 0.89, j ? 0.81 : 1)
        art('M-21 0Q-1 -45 -6 -110Q15 -70 19 0', grad(0, -110, 0, 0, ivory, hue, '#39122e'), ink, 2)
        pop()
      }
      glow(0, -44, 99, hue, 0.72)
    } else {
      rect(-42, -h, 84, h, hue + '33')
      star(0, -34, 15 + 7 * sin(clock * 0.27), rose)
    }
    pop()
  }
  function drawBoss(b) {
    const i = b.vigia, warn = b.stage === 'warning'
    if ((warn || b.stage === 'strike') && ['beam','roots'].includes(b.action))
      for (const x of b.marks) hazard(x, 590, !warn, b.hue, i === 2)
    if (warn && b.action === 'charge') {
      line(b.x, 562, b.x + b.dir * (b.enraged ? 550 : 400), 562, rose, 4)
      for (let j = 0; j < 5; j++) star(b.x + b.dir * (j * 80 + clock * 4 % 80), 562, 8)
    }
    for (const w of waves) {
      glow(w.x, 553, 69, ice, 0.68)
      oval(w.x, 555, 22, 27, '#179dac', ivory, 3)
      star(w.x, 555, 14)
    }
    const bob = i === 2 ? 17 + 10 * sin(clock * 0.045) : 1
    glow(b.x, 460, 190, b.hue, warn ? 0.72 : 0.28)
    figure(i, b.x, b.y - bob, [247,304,285][i], b.dir, b.stage === 'charge' ? b.dir * 0.29 : warn ? -b.dir * 0.1 : 0.028 * sin(clock * 0.06))
    if (warn || b.hit || b.stage === 'cry') star(b.x, 384, warn ? 22 : 42, warn ? rose : ivory)
  }
  function hud() {
    if (boss?.vigia === undefined) return
    const action = { charge:'Salta sobre la embestida', wave:'Salta la onda', roots:'Esquiva las raíces', beam:'Sal de los haces', pages:'Desvía las páginas con el sable' }
    if (boss.stage === 'warning') hint(action[boss.action], 640, 142, 21)
    if (boss.stage === 'cry') hint('Segunda fase   ·   ' + chambers[boss.vigia].title, 640, 154, 23)
  }
  function barrier(x, hue, thorns) {
    push(x, 590)
    rect(-24, -1200, 48, 1200, grad(-24, 0, 24, 0, hue + '00', hue + '8a', hue + '00'))
    for (let i = 0; i < 21; i++) {
      push(0, -i * 60, i % 2 ? -1 : 1, 1)
      art('M0 0Q-17 -31 0 -60Q-6 -25 0 0M-8 -25L-25 -50L-4 -34', hue)
      if (thorns) art('M-7 -26L19 -46L-6 -18Z', '#f95274')
      pop()
    }
    star(0, -98, 21, hue)
    pop()
  }
  function world() {
    if (echo) {
      push(echo.x, echo.y, 1, 1, -0.75)
      c.globalAlpha *= echo.t / 15
      art('M-109 0L-5 -6L125 0L8 6Z', '#ddbbff')
      star(0, 0, 26)
      pop()
    }
    const q = current()
    if (!q) return
    const i = q.chamber, [x, y] = q.lever
    for (const a of [1930, 3920]) {
      const col = flag(a === 1930 ? 'faro' : 'duelo', i) ? gold : q.hue
      glow(a, 480, 91, col, 0.46)
      push(a, 590)
      art('M-31 0L-9 -30L0 -107L9 -30L31 0Z', ink, col, 2)
      halo(0, -108, 27, col, 12)
      star(0, -108, 19, col)
      pop()
    }
    if (!flag('llave', i)) barrier(q.gate, '#ffcc67', false)
    for (const a of q.thorns || []) if (!flag('corte', a + i * 10000)) barrier(a, rose, true)
    for (const a of q.traps) {
      const t = phase(a)
      if (t >= 53 && t < 142) hazard(a, floorAt(q, a), t >= 100, rose)
    }
    const hue = flag('llave', i) ? ice : '#ffcc67'
    glow(x, y - 65, 92, hue, 0.35)
    halo(x, y - 65, 41, hue, 16)
    const open = flag('llave', i)
    push(x, y - 65, 1, 1, open ? 0 : clock * 0.016)
    if (i === 2) {
      pop()
      push(x, y - 197, 1, 1, open ? 0 : 0.17 * sin(clock * 0.048))
      line(0, -380, 0, 133, hue, 4)
      for (let j = -6; j < 5; j++) oval(0, j * 24, 4, 12, null, '#dfad6e', 2)
      c.translate(0, 132)
      art('M0 -43L21 0L0 43L-21 0Z', '#35174c', hue, 3)
    } else for (let j = 0; j < 6; j++) {
      c.rotate(PI / 3)
      if (!i) art('M0 0C-30 -18 -4 -28 0 -49C4 -28 30 -18 0 0', open ? '#145967' : '#9d2751', hue, 2)
      else {
        line(0, 0, 0, 35, hue, 5)
        oval(0, 37, 6, 6, ink, hue, 2)
      }
    }
    star(0, 0, 16, hue)
    pop()
    if (!flag('carta', i)) {
      const [a, b] = q.secret
      push(a, b + sin(clock * 0.06) * 7)
      glow(0, 0, 67, gold, 0.48)
      art('M-22 -15H22V15H-22ZM-22 -15L0 4L22 -15', ivory, '#9d6835', 2)
      star(0, 1, 10, rose)
      pop()
    }
    for (const [a, b, w, kind] of q.tiles) if (kind === 'tide') winds(a, b, w)
    if (!boss && p.x > 3200) {
      glow(4800, 427, 160, q.hue, 0.39)
      figure(i, 4800, 590, 275)
    }
  }
  function chart(dot, q) {
    const i = q.chamber
    if (!flag('llave', i)) dot(q.lever[0], q.lever[1] - 60, '#ffcc67', 1.35)
    if (!flag('carta', i)) dot(...q.secret, ivory, 1)
    for (const x of [1930,3920]) dot(x, 560, ice, 1)
    dot(4800, 510, rose, 1.4)
  }
  // El diario se puede leer desde cualquier pausa. En el Refugio también es
  // el punto de partida para recuperar cartas o volver a disputar un duelo.
  let page = 0
  const canTravel = () => historia.inRefuge() && has(page)
  function open() {
    page = current()?.chamber ?? min(bells, 2)
    scene = 'diario'
  }
  function key(k) {
    if (['escape','tab','q'].includes(k)) scene = 'pause'
    else if (['a','d','w','s'].includes(k)) {
      page = (page + (k === 'a' || k === 'w' ? 2 : 1)) % 3
      note(530, 0.18)
    } else if (canTravel() && ['enter','e','j'].includes(k)) {
      historia.told.delete('faro' + page)
      historia.told.delete('duelo' + page)
      historia.told.delete('visto' + page)
      enter(page)
    }
  }
  function pointer(x, y) {
    if (y > 583) return key(x < 550 ? 'escape' : 'enter')
    if (y > 108 && y < 215) page = clamp(floor((x - 34) / 404), 0, 2)
  }
  function lines(s, x, y, width, size, hue) {
    historia.wrap(s, width, size).forEach((l, n) => marco.say(l, x, y + n * (size + 8), size, hue, { face:'Georgia', room:width }))
  }
  function progress() {
    marco.plate(192, 166, 314, 128, false, '#bed7ed')
    marco.say('Los tres vigías', 192, 126, 19, ivory, { track:2 })
    chambers.forEach((v, n) => {
      const x = 102 + n * 90
      push()
      if (!has(n) && n > bells) c.globalAlpha *= 0.42
      marco.medal(x, 179, 'vigia' + n, has(n) ? gold : v.hue, () => face(n), 29)
      pop()
      if (has(n)) star(x + 24, 199, 11, '#ffd486')
    })
  }
  function journal() {
    const q = chambers[page], cleared = has(page), known = cleared || flag('visto', page)
    c.drawImage(vida.images.camaras, 0, page * 540 + 2, 971, 535, 0, 0, 1280, 720)
    rect(0, 0, 1280, 720, grad(0, 0, 1280, 0, '#05081d8f', '#06091de8', '#050713ef'))
    marco.headline('Diario de los vigías', 640, 61, 43)
    chambers.forEach((v, n) => {
      const x = 236 + n * 404
      marco.plate(x, 154, 376, 64, n === page, v.hue)
      marco.say(v.name, x, 154, 21, n === page ? ivory : v.hue, { room:338 })
      if (has(n)) star(x, 187, 12, gold)
    })
    glow(270, 382, 223, q.hue, 0.42)
    figure(page, 264, 586, 364, 1)
    marco.headline(q.who, 833, 254, 42)
    marco.say(q.title, 833, 300, 22, q.hue, { track: 2 })
    marco.say(cleared ? q.gift : 'Don pendiente', 833, 363, 27, gold)
    lines(cleared ? q.skill : known ? q.intro[0] : ['Sigue el hilo hasta la campana del invernadero.', 'Cruza el abismo del oeste con el Velo.', 'Entra por la esclusa de la ciudad tras recuperar ambas voces.'][page], 833, 410, 726, 22, ivory)
    lines(flag('carta', page) ? q.letter : 'Carta oculta   ·   Encuentra el sobre en las alturas.', 833, 514, 726, 21, '#ddc8ab')
    marco.pill('Volver', 246, 637, 260, 52, false)
    if (delivery()) marco.say('Lleva las cartas al Correo, junto a la hoguera.', 834, 577, 19, gold)
    if (canTravel()) marco.pill('Volver a la cámara', 834, 637, 402, 52, true)
    else marco.say(awake() ? 'Lumbre   ·   Intercepta un proyectil cada ocho segundos.' : 'Desde el Refugio puedes volver a las cámaras superadas.', 834, 637, 21, ivory, { face:'Georgia', room:710 })
    marco.say((touch ? 'Toca una cámara' : 'A / D   Cambiar     ·     Esc   Volver') + '       Cartas   ' + letters() + ' / 3', 640, 696, 18, gold)
  }
  let reward = null
  function prize() {
    const q = chambers[reward]
    rect(0, 0, 1280, 720, '#030516cd')
    marco.plate(640, 360, 1112, 502, false, q.hue, 33)
    glow(319, 360, 218, q.hue, 0.5)
    halo(315, 348, 162, q.hue, 28)
    figure(reward, 308, 552, 387, 1)
    marco.say('DON OBTENIDO', 820, 195, 21, q.hue, { track:5 })
    marco.headline(q.gift, 820, 262, 48, 651)
    lines(q.skill, 820, 343, 630, 24, ivory)
    lines(dialog[2], 820, 453, 630, 22, q.hue)
    marco.say('35 ecos   ·   ' + (touch ? 'Toca para continuar' : 'E   Continuar'), 820, 553, 20, gold)
  }
  return { protect, companion, delivery, deliver, open, key, pointer, progress, journal, prize, awarding: () => reward !== null, chambers, current, enter, resume, has, letters, lifeBonus, summary, reset, interact, target, tip,
    step, strike, combat, defeated, portrait, face, drawBoss, hud, world, chart }
})()
