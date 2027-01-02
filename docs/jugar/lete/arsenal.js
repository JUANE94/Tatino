// Armas, habilidades, ecos y cofres de la historia de Ecos de la Tierra.
const arsenal = (() => {
  // reach: how much further than the blade; cut: damage of the three blows; wait: steps between blows
  const weapons = [
    { name: 'Filo de Mnemósine', short: 'Filo', hue: '#a8ffff', reach: 0, cut: [1, 1, 2], wait: 25, line: 'Equilibrado y rápido', power: 'Luz del alba', use: 'Lanza una onda de luz que atraviesa' },
    { name: 'Mazo de Atlas', short: 'Mazo', hue: '#ffb066', reach: 14, cut: [2, 2, 4], wait: 38, line: 'Lento. Rompe escudos y aturde', power: 'Seísmo', use: 'Sacude el suelo y te da un escudo' },
    { name: 'Guadaña de Cronos', short: 'Guadaña', hue: '#c9a2ff', reach: 58, cut: [1, 2, 2], wait: 29, line: 'Llega lejos y ralentiza', power: 'Tiempo detenido', use: 'Detiene a los enemigos' },
    { name: 'Antorcha de Prometeo', short: 'Antorcha', hue: '#5ff2dc', reach: 6, cut: [1, 1, 1], wait: 21, line: 'La más rápida. Quema', power: 'Fénix', use: 'Lanza tres llamas y te cura' },
  ]
  // One column for each weapon. The ones of a titan open when the titan is free.
  const skills = [
    [['corazon', 'Corazón hilado', 'Ganas un punto de vida', 30], ['alba', 'Luz del alba', 'Desbloquea el poder del Filo', 50], ['eco', 'Hilo codicioso', 'Las criaturas sueltan el doble de ecos', 60]],
    [['marmol', 'Piel de mármol', 'Entras en cada zona con un escudo', 30], ['caida', 'Caída del cielo', 'En el aire, abajo y corte: golpeas el suelo', 50], ['mano', 'Mano de gigante', 'Tu tercer golpe hace más daño', 80]],
    [['velo', 'Velo doble', 'Usa el Velo dos veces antes de tocar el suelo', 30], ['instante', 'Instante', 'La esquiva perfecta detiene a los enemigos', 50], ['aliento', 'Segundo aliento', 'Te levantas una vez en cada zona', 80]],
    [['estela', 'Estela ardiente', 'El Velo quema a quien cruzas', 30], ['chispa', 'Chispa', 'Tus golpes llenan antes la energía', 50], ['ceniza', 'Ceniza viva', 'Al vencer, una llama busca a otro enemigo', 80]],
  ]
  // area or place, x, y. The key never changes: it is what the saved game remembers.
  const chests = [
    ['a1', 0, 1590, -154], ['a2', 0, 860, 839], ['j1', 1, 640, -33], ['j2', 1, 420, 1088],
    ['e1', 3, 1370, -236], ['e2', 3, 1385, 0], ['n1', 4, 1360, 1040], ['n2', 4, 810, 760],
    ['l1', 5, 1450, -155], ['l2', 5, 720, 215], ['f1', 6, 1560, 114], ['f2', 6, 980, 840],
    ['p1', 7, 1830, -236], ['p2', 7, 940, 1160], ['p3', 7, 1320, 0], ['c1', 8, 1870, -236], ['c2', 8, 1010, 1160], ['c3', 8, 1350, 0],
    ['r1', 9, 325, 235], ['r2', 9, 1180, 1290], ['r3', 9, 1430, -310],
    ['m1', 10, 1755, -118], ['m2', 10, 1190, 1160], ['m3', 10, 2015, 0],
  ]
  const blank = () => ({ ecos: 0, spent: 0, got: new Set(), arms: new Set([0]), arm: 0, energy: 0, open: new Set(), woke: new Set() })
  let has = blank(),
    motes = [],
    flames = [],
    quakes = [],
    waves = [],
    stop = 0,
    rows = 0,
    cols = 0,
    back = 'play',
    msg = '',
    gain = 0
  const arm = () => weapons[has.arm]
  const awake = (n) => !trial && has.woke.has(n)
  const knows = (id) => !trial && has.got.has(id)
  const cofres = new Image()
  cofres.src = '../arte/cofres.webp'
  const enemies = () => [...foes, ...(boss ? [boss] : [])].filter((e) => e.hp > 0)
  const heart = (e) => [e.x, e.y - (e === boss ? 100 : 36)]

  function reset() {
    has = blank()
    motes = []
  }
  // Called for every new room of the story.
  function enter() {
    motes = []
    flames = []
    quakes = []
    waves = []
    stop = 0
    if (trial) return
    p.energy = has.energy = max(has.energy, encargos.has('p1') ? 50 : 0)
    if (knows('marmol')) p.guard = max(1, p.guard)
    dress()
  }
  // The touch buttons that the story needs
  function dress() {
    document.body.classList.toggle('armado', !trial && (has.arms.size > 1 || has.got.has('alba')))
    const name = document.querySelector('[data-k=l] span')
    if (name) name.textContent = trial ? 'Alba' : 'Poder'
  }
  function earn(n) {
    has.ecos += n
    gain = 50
  }
  function scatter(x, y, n) {
    if (knows('eco')) n *= 2
    const count = min(14, n)
    for (let i = 0; i < count; i++) {
      const a = -PI * (0.15 + 0.7 * rnd())
      motes.push({ x, y, vx: cos(a) * (2 + 4 * rnd()), vy: sin(a) * (4 + 4 * rnd()), t: 0, n: floor(n / count) + (i < n % count ? 1 : 0) })
    }
  }
  // Lía takes with her whatever is still in the air.
  function gather() {
    for (const m of motes) has.ecos += m.n
    motes = []
  }
  function fallen(e) {
    scatter(e.x, e.y - 40, e.elite ? 12 : 3)
    if (knows('ceniza')) flame(e.x, e.y - 50, 1)
  }
  function flame(x, y, n) {
    for (let i = 0; i < n; i++) flames.push({ x, y, vx: (i - (n - 1) / 2) * 5 + p.dir * 2, vy: -7, t: 150 })
  }
  // After a blow with the weapon. `third`: it closes the chain.
  function struck(e, third) {
    p.energy = min(100, (p.energy || 0) + (knows('chispa') ? 20 : 11))
    has.energy = p.energy
    if (e.hp <= 0) return
    if (has.arm === 1 && e !== boss) {
      e.wind = 0
      e.cool = max(e.cool || 0, 40)
    }
    if (has.arm === 2) e.slow = 110
    if (has.arm === 3) e.burn = max(e.burn || 0, third ? 121 : 81)
  }
  const cut = (chain) => arm().cut[chain - 1] + (chain === 3 && knows('mano') ? (has.arm === 1 ? 2 : 1) : 0) + (chain === 3 && awake(has.arm) ? 1 : 0)
  function change() {
    const list = [...has.arms].sort()
    if (list.length < 2) return
    has.arm = list[(list.indexOf(has.arm) + 1) % list.length]
    p.chain = p.chainTimer = 0
    guia.say(arm().name, 70)
    note(520 + has.arm * 120, 0.3, 0.13, 'triangle', 0, 900)
    burst(p.x + p.dir * 20, p.y - 44, arm().hue, 14, 5)
    historia.save()
  }
  function power() {
    if (!has.arm && !knows('alba')) return has.arms.size > 1 ? guia.say('Aprende Luz del alba para usar este poder', 90) : undefined
    if ((p.energy || 0) < 100) return guia.say('Golpea para llenar la energía', 60)
    p.energy = has.energy = awake(has.arm) ? 35 : 0
    golpes.raise()
    p.wait = 26
    p.hit = new Set(enemies())
    p.inv = max(p.inv, 30)
    shake = 8
    freeze = 4
    mandos.buzz(35, 0.6)
    ;[330, 494, 660, 988].forEach((v, i) => note(v * (1 + has.arm * 0.06), 0.8, 0.1, 'sine', i * 0.05))
    if (has.arm === 0) waves.push({ x: p.x, y: p.y - 50, vx: p.dir * 17, t: 60, hit: new Set() })
    if (has.arm === 1) {
      quakes.push({ x: p.x, y: p.y, t: 0, r: 420, n: 5, hit: new Set() })
      p.guard = min(3, p.guard + 1)
    }
    if (has.arm === 2) {
      stop = 190
      if (boss) boss.held = 100
    }
    if (has.arm === 3) {
      flame(p.x, p.y - 70, 3)
      p.hp = min(life(), p.hp + 1)
    }
  }
  // Enemies that time does not let move
  const holds = (e) => !trial && (e === boss ? e.held > 0 : stop > 0) || (!trial && e.slow > 0 && clock % (e === boss ? 4 : 2) === 0)
  function slam() {
    quakes.push({ x: p.x, y: p.y, t: 0, r: 190, n: 2 + Number(has.arm === 1), hit: new Set() })
    p.plunge = false
    p.inv = max(p.inv, 16)
    shake = 9
    vida.rubble(p.x, p.y, 8)
    note(120, 0.5, 0.32, 'triangle', 0, 38)
  }
  const tremble = (x) => quakes.push({ x, y: p.y, t: 0, r: 130, n: 1, hit: new Set(p.hit) })
  function perfect() {
    if (knows('instante')) stop = max(stop, 95)
  }
  function lift() {
    if (!knows('aliento') || p.breath) return false
    p.breath = true
    p.hp = Math.ceil(life() / 2)
    p.inv = 140
    guia.say('Segundo aliento', 110)
    note(330, 1.2, 0.2, 'sine', 0, 990)
    burst(p.x, p.y - 45, weapons[2].hue, 40, 9)
    return true
  }
  function step() {
    if (trial) return
    if (gain) gain--
    if (stop) stop--
    if (boss?.held) boss.held--
    if (pressed.g) change()
    if (pressed.l) power()
    if (p.dash && knows('estela'))
      for (const e of enemies()) {
        const [x, y] = heart(e)
        if (abs(x - p.x) < 60 && abs(y - p.y + 45) < 90 && !(e.burn > 20)) e.burn = 121
      }
    for (const e of enemies()) {
      if (e.slow) e.slow--
      if (!e.burn) continue
      if (time % 6 === 0) vida.embers(...heart(e), 1, weapons[3].hue, 24)
      if (--e.burn % 60 === 0) harm(e, 1)
    }
    for (const m of motes) {
      m.t++
      if (m.t < 26) {
        m.vy += 0.45
        m.x += m.vx
        m.y += m.vy
        continue
      }
      const dx = p.x - m.x,
        dy = p.y - 45 - m.y,
        r = hypot(dx, dy) || 1,
        v = min(r, 5 + (m.t - 26) * 0.7)
      m.x += (dx / r) * v
      m.y += (dy / r) * v
      if (r < 26) {
        m.n && earn(m.n)
        m.n = 0
        m.gone = true
        note(880 + 40 * (has.ecos % 7), 0.12, 0.05)
      }
    }
    motes = motes.filter((m) => !m.gone)
    for (const f of flames) {
      f.t--
      const e = enemies().sort((a, b) => hypot(a.x - f.x, a.y - f.y) - hypot(b.x - f.x, b.y - f.y))[0]
      if (e && f.t < 136) {
        const [x, y] = heart(e),
          r = hypot(x - f.x, y - f.y) || 1
        f.vx += ((x - f.x) / r) * 1.5
        f.vy += ((y - f.y) / r) * 1.5
        if (r < (e === boss ? 90 : 42)) {
          f.t = 0
          harm(e, 2)
        }
      }
      f.vx *= 0.93
      f.vy *= 0.93
      f.x += f.vx
      f.y += f.vy
    }
    flames = flames.filter((f) => f.t > 0)
    for (const q of quakes) {
      const r = (q.r * ++q.t) / 16
      if (q.t % 3 === 0) for (const d of [-1, 1]) vida.puff(q.x + d * r, q.y, 1, d * 2, 50)
      for (const e of enemies()) {
        if (q.hit.has(e) || abs(e.x - q.x) > r + 30 || abs(e.y - q.y) > 130) continue
        q.hit.add(e)
        if (e !== boss) e.cool = max(e.cool || 0, 60)
        harm(e, q.n)
      }
    }
    quakes = quakes.filter((q) => q.t < 16)
    for (const w of waves) {
      w.x += w.vx
      w.t--
      for (const e of enemies()) {
        const [x, y] = heart(e)
        if (w.hit.has(e) || abs(x - w.x) > 60 || abs(y - w.y) > (e === boss ? 170 : 110)) continue
        w.hit.add(e)
        harm(e, 3)
      }
      for (const s of shots) if (abs(s.x - w.x) < 50 && abs(s.y - w.y) < 110) s.t = 0
    }
    waves = waves.filter((w) => w.t > 0)
  }
  // ---- Chests
  const here = () => chests.filter(([, place]) => place === biomas.slot())
  function interact() {
    const q = !trial && here().find(([id, , x, y]) => !has.open.has(id) && p.ground && abs(p.y - y) < 4 && abs(p.x - x) < 70)
    return q && ['Abrir', () => openChest(q)]
  }
  function openChest([id, , x, y]) {
    has.open.add(id)
    scatter(x, y - 50, 25)
    p.energy = has.energy = 100
    burst(x, y - 50, gold, 30, 8)
    chime()
    guia.say('Cofre   ·   ' + (knows('eco') ? 50 : 25) + ' ecos y energía llena', 120)
    historia.save()
  }

  // ---- Drawing
  function eco(x, y, r) {
    glow(x, y, r * 2.6, ice, 0.8)
    push(x, y, r / 10)
    art('M0 -11Q8 -2 7 4Q6 11 0 11Q-6 11 -7 4Q-8 -2 0 -11Z', ice, ink, 3)
    art('M0 -4Q3 1 2.6 4Q2 7 0 7Q-2 7 -2.6 4Q-3 1 0 -4Z', ivory)
    pop()
  }
  // The weapon in Lía's hand: grip at (0, 0), point to the right
  function blade(n = has.arm, lit = awake(n)) {
    if (lit) glow([44, 70, 88, 72][n], -6, [44, 50, 50, 56][n], weapons[n].hue, 0.6 + 0.2 * sin(time * 0.07))
    if (n === 1) {
      art('M-10 -4L58 -7L59 3L-9 5Z', '#7a4a2c', ink, 3)
      art('M8 -5L9 4M20 -6L21 4M32 -6L33 3', null, gold, 2.4)
      art('M50 -30L84 -33L93 -14L92 14L82 27L49 26L43 10L43 -14Z', grad(44, -30, 92, 26, '#ffdca0', '#b9743a', '#5a3320'), ink, 4)
      art('M56 -19L80 -21L84 -8V8L78 16L56 15L52 5V-9Z', null, '#ffe3a8', 2)
      star(68, -2, 14, ivory)
    } else if (n === 2) {
      art('M-22 1L88 -9L89 -3L-21 8Z', '#d9b36a', ink, 3)
      art('M-22 1L-31 5L-21 8Z', gold, ink, 2)
      art('M82 -13C104 -14 112 8 103 38C98 22 88 8 74 3Z', grad(76, -12, 108, 34, '#fffaff', '#c9a2ff', '#6b3fc0'), ink, 3.6)
      art('M88 -6Q102 2 102 22', null, ivory, 2.4)
      oval(82, -5, 6, 6, violet, ink, 2)
    } else if (n === 3) {
      art('M-9 -4L48 -8L49 2L-8 5Z', '#5c4636', ink, 3)
      art('M42 -14L62 -17L66 9L44 8Z', '#d8a45c', ink, 3)
      vida.usable('fuego') ? (push(60, 6, 1, 1, PI / 2 - 0.25), vida.fire(0, 6, 70, 'cian', 0, 3), pop()) : glow(74, -4, 34, weapons[3].hue, 1)
      glow(76, -4, 40, weapons[3].hue, 0.7)
    } else if (vida.usable('pluma')) tierra.sabre()
    else {
      art('M-7 -4L14 -5L56 -8L77 -17L64 -2L22 4H-7Z', '#d2fffb', ink, 2.8)
      art('M15 2L22 -3L58 -6L69 -11L59 -3Z', '#39b8bc')
      art('M9 -11L17 -6L21 6L10 9Z', '#214255', ink, 1.8)
      star(15, -1, 5, ice)
    }
  }
  function world() {
    if (trial) return
    for (const [id, , x, y] of here()) {
      if (abs(x - cam - 640) > 760 || abs(y - viewY - 360) > 520) continue
      const open = has.open.has(id)
      if (!open) glow(x, y - 40, 110, gold, 0.5 + 0.1 * sin(time * 0.06))
      if (cofres.naturalWidth) c.drawImage(cofres, open ? 172 : 0, 0, 168, 150, x - 50, y - 86, 100, 89)
      if (!open) star(x, y - 108 + 4 * sin(time * 0.07), 15, gold)
    }
    for (const q of quakes) {
      const k = q.t / 16
      alpha(1 - k)
      push(q.x, q.y - 4, 1, 0.22)
      oval(0, 0, q.r * k, q.r * k, null, weapons[1].hue, 16 * (1 - k) + 3)
      oval(0, 0, q.r * k * 0.7, q.r * k * 0.7, null, ivory, 6 * (1 - k) + 1)
      pop()
      pop()
    }
    for (const w of waves) {
      alpha(min(1, w.t / 14))
      push(w.x, w.y, sin(1.57) * (w.vx > 0 ? 1 : -1), 1)
      glow(0, 0, 170, ice, 0.6)
      art('M-20 -104C70 -70 70 70 -20 104C26 50 26 -50 -20 -104Z', grad(-20, 0, 50, 0, ice + '30', ice, ivory))
      pop()
      pop()
    }
    for (const f of flames) {
      glow(f.x, f.y, 60, weapons[3].hue, 0.8)
      vida.fire(f.x, f.y + 26, 64, 'cian', clamp(-f.vx * 0.06, -0.9, 0.9), 3)
    }
    if (stop) {
      alpha(min(0.8, stop / 20))
      push(p.x, p.y - 50, 1, 1, -time * 0.01)
      for (const r of [150, 168, 280]) oval(0, 0, r, r, null, violet + 'aa', 2.4)
      for (let j = 0; j < 12; j++) {
        c.rotate(PI / 6)
        line(0, 150, 0, 168, ivory, 3)
      }
      pop()
      pop()
    }
    for (const e of enemies()) {
      if (e.burn) vida.fire(e.x, e.y + 4, 52, 'cian', 0, e.x)
      if (e.slow || holds(e)) oval(...heart(e), 46 + 3 * sin(time * 0.1), 46 + 3 * sin(time * 0.1), null, violet + 'aa', 2.4)
    }
    for (const m of motes) eco(m.x, m.y, 8)
  }
  function hud() {
    eco(119, 105, 9 + (gain > 40 ? 3 : 0))
    marco.say(has.ecos, 138, 106, 25, gold, { align: 'left' })
    // The weapon, below the life bar: touching it changes it.
    if (has.arms.size > 1) {
      marco.plate(262, 107, 118, 36, false, arm().hue, 8)
      marco.say(arm().short, 262, 108, 19, ivory, { room: 100 })
      if (!touch) marco.keycap(teclas.name('g'), 345, 107, 22)
    }
    if (touch || !(has.arm || knows('alba'))) return
    const k = (p.energy || 0) / 100,
      on = k >= 1
    push(70, 650)
    if (on) glow(0, 0, 76, arm().hue, 0.8)
    oval(0, 0, 37, 37, '#141b34', ink, 9)
    c.beginPath()
    c.arc(0, 0, 35, -PI / 2, -PI / 2 + tau * k)
    c.strokeStyle = on ? ivory : arm().hue
    c.lineWidth = 6
    c.stroke()
    pop()
    marco.keycap(teclas.name('l'), 70, 650, 30)
    marco.say(arm().power, 126, 636, 23, ivory, { align: 'left' })
    marco.say(on ? 'Listo' : 'Golpea para cargarlo', 126, 664, 20, arm().hue, { align: 'left', face: 'Georgia' })
  }
  const onHud = (x, y) => has.arms.size > 1 && x > 190 && x < 330 && y > 78 && y < 134
  function touchState() {
    if (!p) return
    mandos.charge('l', (p.energy || 0) / 100, arm().hue)
  }

  // ---- Screen: a column for each weapon, its skills below
  function open(from = scene) {
    back = from
    rows = 0
    cols = has.arm
    msg = ''
    scene = 'equipo'
    keys = {}
  }
  const cell = (i, j) => [178 + i * 308, j ? 308 + (j - 1) * 98 : 193, 290, j ? 86 : 112]
  const unlocked = (i) => has.arms.has(i)
  const status = (i, j) => {
    const [id, , , cost] = skills[i][j]
    return !unlocked(i) ? 'locked' : has.got.has(id) ? 'got' : j && !has.got.has(skills[i][j - 1][0]) ? 'later' : has.ecos >= cost ? 'buy' : 'poor'
  }
  function choose() {
    if (!rows) {
      if (!unlocked(cols)) return (msg = 'Libera a su titán para conseguirla')
      has.arm = cols
      dress()
      historia.save()
      msg = 'Llevas el arma: ' + weapons[cols].name
      return chime()
    }
    const [id, name, , cost] = skills[cols][rows - 1],
      s = status(cols, rows - 1)
    msg = { locked: 'Libera antes a su titán', got: 'Ya conoces esta habilidad', later: 'Aprende antes la habilidad de arriba', poor: `Te faltan ${cost - has.ecos} ecos` }[s] || ''
    if (s !== 'buy') return note(180, 0.25, 0.12)
    has.ecos -= cost
    has.spent += cost
    has.got.add(id)
    if (id === 'corazon' && p && back !== 'dead') p.hp++
    if (id === 'marmol' && p) p.guard = max(1, p.guard)
    dress()
    historia.save()
    msg = 'Has aprendido ' + name
    chime()
  }
  function key(k) {
    if (k === 'escape' || k === 'q' || k === 'o') return (scene = back)
    if (k === 'enter' || k === 'e' || k === 'j') return choose()
    if (k === 'a' || k === 'd') cols = (cols + (k === 'd' ? 1 : 3)) % 4
    else if (k === 'w' || k === 's') rows = (rows + (k === 's' ? 1 : 3)) % 4
    else return
    msg = ''
    note(587, 0.25, 0.07)
  }
  function pointer(x, y) {
    if (y > 652 && x > 960) return (scene = back)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const [u, v, w, h] = cell(i, j)
        if (abs(x - u) > w / 2 || abs(y - v) > h / 2) continue
        // On touch, the first tap shows what it does and the second one confirms.
        const again = cols === i && rows === j
        cols = i
        rows = j
        msg = ''
        note(587, 0.25, 0.07)
        return again || !j ? choose() : undefined
      }
    if (y > 585 && y < 645) choose()
  }
  function screen() {
    rect(0, 0, 1280, 720, '#060a1aee')
    marco.headline('Armas y habilidades', 640, 62, 48)
    rule(640, 104, 290)
    eco(1130, 62, 15)
    marco.say(has.ecos, 1156, 63, 34, gold, { align: 'left' })
    for (let i = 0; i < 4; i++) {
      const w = weapons[i],
        free = unlocked(i)
      for (let j = 0; j < 4; j++) {
        const [x, y, W, H] = cell(i, j),
          on = cols === i && rows === j,
          s = j ? status(i, j - 1) : free ? 'got' : 'locked'
        alpha(s === 'locked' || s === 'later' ? 0.62 : 1)
        marco.plate(x, y, W, H, on, s === 'got' ? w.hue : gold)
        if (!j) {
          if (free) {
            push(x - 40, y - 18, 0.95, 0.95, -0.2)
            blade(i)
            pop()
            if (awake(i)) for (const d of [-1, 1]) star(x + d * (W / 2 - 22), y + 36, 9, gold)
            marco.say(w.name, x, y + 36, 20, has.arm === i ? w.hue : ivory, { room: W - 24 })
            if (has.arm === i) star(x + W / 2 - 20, y - H / 2 + 20, 14, w.hue)
          } else {
            star(x, y - 14, 26, '#6b7891')
            marco.say('Prisión de ' + ['', 'Atlas', 'Cronos', 'Prometeo'][i], x, y + 32, 20, pale())
          }
        } else {
          const [, name, , cost] = skills[i][j - 1]
          marco.say(name, x, y - 14, 21, s === 'got' ? w.hue : ivory, { room: W - 24 })
          if (s === 'got') marco.say('Aprendida', x, y + 18, 18, w.hue, { face: 'Georgia' })
          else {
            eco(x - 24, y + 17, 8)
            marco.say(cost, x + 8, y + 18, 20, s === 'buy' ? gold : '#c08d86', {})
          }
        }
        pop()
      }
    }
    const w = weapons[cols],
      text = rows ? skills[cols][rows - 1][2] : `${w.line}.  Poder: ${w.power}. ${w.use}.`
    marco.plate(640, 614, 1180, 56, false, w.hue)
    marco.say(msg || text, 640, 615, 23, msg ? gold : ivory, { face: 'Georgia', room: 1130 })
    if (touch) marco.pill('Volver', 1110, 682, 240, 52, false)
    else marco.prompts(684, [['Flechas', 'Moverte'], ['Intro', rows ? 'Aprender' : 'Llevar'], ['Esc', 'Volver']])
  }
  const pale = () => '#c6cbe0'
  const summary = () => arm().name + '   ·   ' + arm().line + (has.arm || has.got.has('alba') ? '   ·   Poder: ' + arm().power : '')
  function give(n) {
    has.arms.add(n)
    has.arm = n
    dress()
  }
  const pack = () => ({ ecos: has.ecos + motes.reduce((a, m) => a + m.n, 0), spent: has.spent, got: [...has.got], arms: [...has.arms], arm: has.arm, energy: has.energy, open: [...has.open], woke: [...has.woke] })
  function unpack(o) {
    has = blank()
    const known = skills.flat().map(([id]) => id)
    has.ecos = max(0, floor(o.ecos) || 0)
    has.spent = floor(o.spent) || 0
    for (const id of o.got) if (known.includes(id)) has.got.add(id)
    for (const n of o.arms) if (weapons[n]) has.arms.add(n)
    if (has.arms.has(o.arm)) has.arm = o.arm
    has.energy = clamp(Number(o.energy) || 0, 0, 100)
    for (const id of o.open) has.open.add(id)
    for (const n of o.woke || []) if (weapons[n]) has.woke.add(n)
  }
  return {
    translate(dx) {
      for (const group of [motes, flames, quakes, waves]) for (const item of group) item.x += dx
    },
    weapons, skills, chests, awake, tremble, reset, enter, arm, knows, scatter, gather, fallen, struck, cut, holds, slam, perfect, lift, step, interact, openChest,
    blade, world, hud, onHud, touchState, open, key, pointer, screen, summary, give, pack, unpack, eco, dress, earn,
    get has() {
      return has
    },
  }
})()
