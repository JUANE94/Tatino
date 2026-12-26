// Ascenso shares movement and encounters with free practice. Only its completed
// rooms update the save slot. Eclipse is a separate three-duel challenge.
const altarKey = 'lete.ascenso.1'
const gifts = [
  {
    name: 'Marea de Ceto',
    short: 'Marea',
    color: '#67f6ff',
    line: 'Una ola te eleva, golpea a ambos lados y rompe proyectiles.',
    story: '«El río se tragó su voz. Ahora irá contigo.»',
  },
  {
    name: 'Sueño de Morfeo',
    short: 'Sueño',
    color: '#ffa9ee',
    line: 'Frena a los enemigos y sus proyectiles durante tres segundos.',
    story: '«Busca en el instante que separa dos latidos.»',
  },
  {
    name: 'Juicio de Helios',
    short: 'Juicio',
    color: '#ffcd6b',
    line: 'Tres rayos buscan al rival más cercano y abrasan su entorno.',
    story: '«Por fin, Lía.» Era la voz de mi madre.',
  },
]
let ascent = null,
  storageAvailable = true
function readAltar() {
  try {
    const slot = JSON.parse(localStorage.getItem(altarKey))
    if (
      slot &&
      Number.isInteger(slot.next) &&
      slot.next >= 0 &&
      slot.next <= 6 &&
      Number.isInteger(slot.guard) &&
      slot.guard >= 0 &&
      slot.guard <= 2
    )
      return slot
  } catch {
    storageAvailable = false
  }
  return { next: 0, guard: 0 }
}
let altar = readAltar()
function writeAltar(next, guard) {
  altar = { next, guard }
  try {
    localStorage.setItem(altarKey, JSON.stringify(altar))
    storageAvailable = true
  } catch {
    storageAvailable = false
  }
}
function openAscent() {
  ascent = { eclipse: false }
  if (altar.next === 6) {
    beginTrial(5)
    boss.hp = 0
    scene = 'victory'
  } else {
    beginTrial(altar.next)
    scene = 'invitation'
  }
}
function enterStage(index, retry = false) {
  beginTrial(index, retry)
  if (ascent?.eclipse) tell('Eclipse   ·   Duelo ' + (area + 1) + ' de 3', 100)
}
function outfit() {
  const count = !ascent || ascent.eclipse ? 3 : floor(trial.index / 2)
  trial.divine = { count, selected: count ? count - 1 : 0, cool: 0, effect: null }
  if (ascent) {
    trial.immortal = false
    if (!ascent.eclipse && trial.duel) p.guard = trial.startGuard = altar.guard
    if (ascent.eclipse) {
      p.guard = trial.startGuard = 0
      boss.hp = boss.max = Math.ceil(boss.max * 1.35)
    }
  } else trial.divine.selected = area
  document.body.classList.toggle('blessed', !!count)
}
function ascentKey(k, ok) {
  if (k === 'q') {
    quitTrial()
    return true
  }
  if (scene === 'play') {
    if (k === 'r') {
      enterStage(trial.index, true)
      return true
    }
    return ['i', '1', '2', '3', '4', '5', '6'].includes(k)
  }
  if (k === 'escape' && scene === 'invitation') {
    quitTrial()
    return true
  }
  if (scene === 'confirmRestart') {
    if (k === 'escape' || k === 'r') scene = 'victory'
    if (k === 'enter') {
      writeAltar(0, 0)
      openAscent()
    }
    return true
  }
  if (k === 'r' && scene === 'victory' && trial.index === 5) {
    scene = 'confirmRestart'
    return true
  }
  if (!ok && k !== 'escape') return true
  if (scene === 'victory') {
    if (trial.index === 5) {
      ascent.eclipse = true
      enterStage(1)
    } else enterStage(trial.index + (ascent.eclipse ? 2 : 1))
  } else if (scene === 'dead') enterStage(trial.index, true)
  else if (scene === 'invitation' || scene === 'pause') scene = 'play'
  keys = {}
  pressed = {}
  return true
}
function ascentPointer(x, y) {
  if (scene === 'confirmRestart') {
    if (y >= 596) tap('escape')
    else if (y >= 493) tap('enter')
    return
  }
  if (y >= 596) tap(scene === 'victory' && trial.index === 5 && x < 640 ? 'r' : 'q')
  else if (y >= 482 && y < 596) tap('enter')
}
function asleep() {
  return trial?.divine.effect?.id === 1
}
function nearestMark() {
  let best = null,
    dist = Infinity
  for (const enemy of targets()) {
    const [x, y] = hitZone(enemy)
    const r = hypot(x - p.x, y - p.y + 45)
    if (enemy.hp && r < dist && x >= cam - 35 && x <= cam + 1315 && y > viewY - 60 && y < viewY + 780) {
      best = { x, y }
      dist = r
    }
  }
  return best || { x: clamp(p.x + 200 * p.dir, cam + 45, cam + 1235), y: p.y - 60 }
}
function divineStep() {
  const d = trial.divine
  if (!d.count) return
  if (d.cool) d.cool--
  if (pressed.g && d.count > 1) {
    d.selected = (d.selected + 1) % d.count
    note(659, 0.22)
    tell(gifts[d.selected].name, 52)
  }
  if (pressed.f && !d.cool) {
    const id = d.selected,
      gift = gifts[id]
    d.cool = 360
    d.effect = { id, age: 0, x: p.x, y: p.y - 36, hit: new Set(), marks: [] }
    ring(p.x, p.y - 40, gift.color, 180)
    burst(p.x, p.y - 40, gift.color, 28, 8)
    note([78, 493, 164][id], 0.7, 0.24, 'triangle', 0, [390, 110, 740][id])
    if (id === 0) {
      p.rope = null
      p.floor = null
      p.dash = p.coyote = 0
      p.ground = false
      p.vy = -18
      p.extra = true
      p.inv = max(p.inv, 20)
    }
    if (id === 1) {
      for (const [i, f] of [392, 587, 784, 988].entries()) note(f, 2.4, 0.15, 'sine', i * 0.112)
    }
  }
  const a = d.effect
  if (!a) return
  const { age, id } = a
  if (id === 0) {
    const reach = age * 16 + 35
    for (const enemy of targets()) {
      const [x, y, rx, ry] = hitZone(enemy)
      if (!a.hit.has(enemy) && abs(x - a.x) < reach + rx && abs(y - a.y + 69) < ry + 160) {
        a.hit.add(enemy)
        wound(enemy, 7, x, y)
      }
    }
    shots = shots.filter((s) => {
      if (s.reflected || abs(s.x - a.x) > reach || abs(s.y - a.y + 69) > 160) return true
      burst(s.x, s.y, ice, 9)
      return false
    })
  }
  if (id === 2) {
    if (age % 15 === 0 && age < 45) a.marks.push({ ...nearestMark(), start: age })
    for (const mark of a.marks)
      if (age === mark.start + 9) {
        const { x, y } = mark
        note(234, 0.4, 0.28, 'triangle', 0, 42)
        ring(x, y, gold, 148)
        burst(x, y, gold, 20)
        for (const e of targets()) {
          const [ex, ey, rx, ry] = hitZone(e)
          if (abs(ex - x) <= rx + 102 && abs(ey - y) <= ry + 218) wound(e, 5, ex, ey)
        }
      }
  }
  if (++a.age >= [39, 180, 62][id]) d.effect = null
}
function sigil(id, x, y, scale = 1) {
  const col = gifts[id].color
  push(x, y, scale)
  glow(0, 0, 66, col, 0.47)
  oval(0, 0, 32, 32, ink, col, 1.8)
  if (id === 0) {
    art('M-25 9Q-14 8 -10 -8C-5 -27 20 -24 21 -4Q7 -14 5 -4Q2 8 24 6Q10 22 -6 15L-15 12Z', col)
    art('M-16 9Q-7 5 -5 -8Q-4 5 10 10Q-4 13 -16 9', ivory)
  } else if (id === 1) {
    art('M8 -24A24 24 0 1 0 21 15Q-10 15 8 -24Z', col)
    star(13, -6, 11, ivory)
  } else {
    for (let i = 0; i < 8; i++) {
      c.rotate(PI / 4)
      art('M-5 -13L0 -29L5 -13Z', col)
    }
    oval(0, 0, 10, 10, ivory)
  }
  pop()
}
function giftArt() {
  const a = trial.divine.effect
  if (!a) return
  const { age, x, y, id } = a
  if (id === 0) {
    for (const dir of [-1, 1]) {
      alpha(u((39 - age) / 10))
      push(x + dir * age * 16, y + 25, dir, 1)
      glow(0, -95, 194, jade, 0.48)
      art(
        'M-290 6Q-133 -10 -103 -139C-66 -283 77 -218 44 -115Q22 -173 -9 -146Q-56 -94 51 -2Z',
        grad(0, -210, 0, 20, ice, '#138bdadd', '#183e9b05'),
      )
      art(
        'M-235 -5Q-122 -20 -99 -149C-47 -266 66 -205 44 -115Q43 -192 -12 -179Q-67 -172 -71 -101L-74 -133Q-107 -12 -235 -5Z',
        ivory,
      )
      for (let j = 0; j < 20; j++)
        oval(-155 * seed(j) + 25, -244 * seed(j + 1) - sin(j + age * 0.3) * 19, 2 + seed(j) * 4, 4, ice)
      pop()
      pop()
    }
  } else if (id === 1) {
    alpha(min(age / 14, (180 - age) / 15, 1))
    rect(cam, viewY, 1280, 720, '#41176b42')
    push(p.x, p.y - 55, 1, 1, -age * 0.012)
    for (const r of [187, 200, 325]) oval(0, 0, r, r, null, violet + '9c', 1.8)
    for (let j = 0; j < 24; j++) {
      c.rotate(PI / 12)
      line(0, 187, 0, 200, violet, 2)
      if (j % 3 === 0) star(0, 200, 10)
      star(0, 325, 6, violet)
    }
    pop()
    for (const e of targets()) {
      const [ex, ey, , ry] = hitZone(e)
      sigil(1, ex, ey - ry - 25, 0.54)
    }
    pop()
  } else {
    for (const mark of a.marks) {
      const life = age - mark.start
      if (life > 29) continue
      alpha(u((29 - life) / 12))
      const { x, y } = mark
      if (life < 10) {
        oval(x, y, 87 - life * 5, 87 - life * 5, null, gold, 3)
        ray(x, viewY, x, y, 2, gold)
        star(x, y, 14)
      } else {
        beam(x, y + 100, PI / 2, 46, gold)
        for (let i = 0; i < 5; i++) star(x + sin(i + age) * 100, y - 15 * life * seed(i), 12, gold)
      }
      pop()
    }
  }
}
function giftHud() {
  const d = trial.divine
  if (!d.count) {
    text('Ascenso   ·   1 / 3', 1126, 102, 18, gold)
    return
  }
  const gift = gifts[d.selected],
    ready = !d.cool
  inset(1126, 129, 244, 74, '#030e20db', gift.color + '9e', 15)
  sigil(d.selected, 1040, 129, 0.8)
  text((touch ? '' : teclas.name('f') + '   ·   ') + gift.short, 1149, 113, 19, ready ? ivory : '#c4bccc', 'Georgia')
  rect(1084, 129, 134, 3, '#567692')
  rect(1084, 129, 134 * (1 - d.cool / 360), 3, gift.color)
  const action = d.count > 1 ? (touch ? 'Toca para cambiar' : teclas.name('g') + '   Cambiar') : 'Listo'
  const seconds = Math.ceil(d.cool / 60)
  text(
    ready ? action : seconds + ' s' + (d.count > 1 ? '   ·   ' + action : ''),
    1150,
    148,
    16,
    gift.color,
    'Georgia',
  )
}
function ascentMenu() {
  const won = scene === 'victory',
    lost = scene === 'dead',
    pause = scene === 'pause'
  const { duel, index } = trial
  const gift = gifts[area],
    color = gift.color
  const confirm = scene === 'confirmRestart',
    eclipse = ascent.eclipse
  const prize = won && duel && !eclipse
  const end = won && index === 5
  const next = won ? arenas[index + (eclipse ? 2 : 1)] : arenas[index]
  const x = 828
  t = time / 60
  rect(0, 0, 1280, 720, grad(0, 0, 1280, 0, '#03081b9b', '#030b1bf9', '#050a1afb'))
  glow(216, 350, 460, color, 0.38)
  push(220, 351, 1, 1, time * 0.002)
  for (const r of [211, 242, 285]) oval(0, 0, r, r, null, color + '61', 2)
  for (let i = 0; i < 32; i++) {
    c.rotate(PI / 16)
    star(0, 242, i % 4 === 0 ? 13 : 5, color)
  }
  pop()
  const bob = sin(2 * t) * 9
  if (area === 0) ceto(231, 330 + bob, 0.7, 0.24 + 0.12 * sin(2 * t), 1, -0.15)
  if (area === 1) dream(196, 355 + bob, 0.68, 0.85 + 0.14 * sin(t), 0.1 * sin(t))
  if (area === 2) {
    push(204, 552 + bob, 1.52)
    lance = 0.24
    warden({ x: 0, y: 0, dir: 1, stage: 'rest' })
    pop()
  }
  rect(0, 0, 1280, 720, grad(0, 0, 0, 720, '#02091da6', '#04072100', '#02051400', '#020819fa'))
  rect(304, 0, 976, 720, grad(304, 0, 1280, 0, '#03091a00', '#040a1ad9', '#040a1af7', '#020817fc'))
  text(arenas[area * 2 + 1], 210, 611, 31, ivory, 'Templo', 5)
  text(
    ['La guardiana del río', 'El tejedor de sueños', 'El último amanecer'][area],
    210,
    652,
    21,
    color,
    'Georgia',
    0.5,
    400,
  )
  const tag = confirm
    ? 'Nuevo ascenso'
    : eclipse
      ? 'Eclipse'
      : prize
        ? 'Poder robado'
        : lost
          ? 'El río te reclama'
          : pause
            ? 'Pausa'
            : 'Ecos del Olympo'
  text(tag, x, 76, 21, color, 'Templo', 4)
  const heading = confirm
    ? '¿Volver al inicio?'
    : prize
      ? gift.name
      : end
        ? 'Eclipse superado'
        : lost || pause
          ? arenas[index]
          : won
            ? 'Hacia ' + next
            : altar.next
              ? 'Continúa el ascenso'
              : 'Ascenso'
  text(heading, x, 141, heading.length > 18 ? 40 : 48, ivory, 'Templo', 1)
  rule(x, 190, 228)
  let line1, line2, label
  if (confirm) {
    line1 = 'Perderás el progreso del Ascenso y el acceso a Eclipse.'
    line2 = 'Vuelve a vencer a los tres guardianes para recuperar sus dones.'
    label = 'Empezar de nuevo'
  } else if (prize) {
    line1 = gift.story
    line2 = gift.line
    label = end ? 'Jugar Eclipse' : area === 0 ? 'Ir al Jardín del sueño' : 'Ir al Reloj del cielo'
  } else if (end) {
    line1 = 'El río guarda tres nombres más. El tuyo sigue en la orilla.'
    line2 = 'Has vencido a los tres guardianes en su forma más fuerte.'
    label = 'Repetir Eclipse'
  } else if (won) {
    line1 = eclipse
      ? 'El siguiente guardián ya te espera.'
      : '«Lía, acércate.» La voz viene del otro lado del umbral.'
    line2 = eclipse
      ? 'Conservas los tres dones.'
      : 'Ecos   ' + trial.gems.size + ' / 3      ·      Escudos para el duelo   ' + p.guard
    label = 'Desafiar a ' + next
  } else if (lost || pause) {
    line1 =
      pause && trial.divine.count
        ? gifts[trial.divine.selected].line
        : lost
          ? 'El río te devuelve a tu último punto de control.'
          : 'Cruza los tres biomas y roba el poder de sus guardianes.'
    line2 = touch
      ? 'Doble salto para volar. Usa el Velo para esquivar.'
      : teclas.line(['w2', 'Alas'], ['e', 'Gancho'], ['k', 'Velo'], ['j', 'Corte'], ['l', 'Alba'])
    label = lost ? 'Reintentar' : 'Continuar'
  } else {
    line1 = altar.next
      ? 'Tu hilo sigue intacto. Los poderes que robaste te acompañan.'
      : 'Tres guardianes custodian la voz de tu madre.'
    line2 = 'Véncelos, roba sus dones y úsalos contra el siguiente.'
    label = altar.next ? 'Continuar   ·   ' + next : 'Entrar al Atrio'
  }
  text(line1, x, 238, 23, ivory, 'Georgia', 0, 400)
  text(line2, x, 277, 22, color, 'Georgia')
  const count = eclipse ? 3 : floor((index + Number(won)) / 2)
  for (let i = 0; i < 3; i++) {
    const dx = x + (i - 1) * 188
    if (i < 2) line(dx + 45, 363, dx + 141, 363, i + 1 < count ? gold : '#45516a', 1.8)
    alpha(i < count ? 1 : 0.42)
    if (i === area && prize) glow(dx, 363, 92, color, 0.44 + 0.12 * sin(4 * t))
    sigil(i, dx, 363, i === area && prize ? 1.32 : 1)
    text(gifts[i].short, dx, 420, 17, i < count ? ivory : '#c6d3e2', 'Templo', 2)
    pop()
  }
  const controls =
    count === 1
      ? touch
        ? 'Pulsa Don para usar la Marea'
        : teclas.name('f') + '   ·   Usar la Marea'
      : touch
        ? 'Pulsa Don para usarlo. Toca su icono para cambiar.'
        : teclas.name('f') + '   Usar el don      ·      ' + teclas.name('g') + '   Cambiar de don'
  let caption = count ? controls : 'Busca las estrellas del mapa para obtener escudos.'
  if (end) caption = 'Eclipse   ·   Tres duelos más difíciles con todos los dones'
  if (!won && !lost && !pause && !confirm)
    caption = storageAvailable
      ? 'El avance se guarda en este navegador al superar cada zona.'
      : 'Guardado local no disponible. El avance dura esta sesión.'
  if (confirm) caption = 'Esta acción reemplaza la partida guardada.'
  text(caption, x, 464, 19, '#c7dded', 'Georgia', 0, 400)
  inset(x, 544, 660, 72, '#14283d', color, 36)
  for (const side of [-1, 1]) star(x + side * 290, 544, 10 + sin(3 * t) * 2, color)
  text(label + (touch ? '' : '   ·   Intro'), x, 545, 23, ivory, 'Templo', 0.5)
  if (end) text((touch ? '' : 'R   ·   ') + 'Nuevo ascenso', 574, 631, 19, ivory, 'Georgia')
  text(
    confirm ? (touch ? 'Cancelar' : 'Esc   ·   Cancelar') : (touch ? '' : 'Q   ·   ') + 'Volver al título',
    end ? 1010 : x,
    631,
    20,
    ivory,
    'Georgia',
  )
}
