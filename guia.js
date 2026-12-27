// Primeros pasos: una sala con un centinela que enseña cada acción usándola.
// No gasta números de la semilla: la partida que empieza después es la misma con guía o sin ella.
const guia = (() => {
  const { U, ink, ivory, gold, at, glow, star, disc } = arena.kit
  const { abs, sin, min, max, sign } = Math
  const far = 'Aléjate un poco del centinela'
  const steps = [
    { keys: ['a', 'd'], say: () => 'Corre hasta la luz', spot: [215, 223], done: () => abs(hero.x - 215) < 16 },
    { keys: [' '], say: () => 'Salta, y salta otra vez en el aire', spot: [240, 142], done: () => hero.y === 142 && !hero.vy },
    { keys: ['j'], say: () => 'Baja y golpea tres veces al centinela', done: (from) => boss.hp <= from.hp - hero.power * 3 },
    {
      keys: ['k'],
      shoots: true,
      say: () => (near() ? far : 'Espera al disparo y esquiva en el último instante'),
      done: (from) => run.perfects > from.perfects,
    },
    { keys: ['j'], say: () => '¡Contraataca! Golpea mientras brillas', done: (from) => run.answers > from.answers },
    { keys: ['j'], shoots: true, say: () => (near() ? far : 'Corta el disparo golpeando a tiempo'), done: (from) => run.parries > from.parries },
    { keys: ['l'], say: () => 'Usa tu poder: ' + powers[id].name, ready: () => ((cooldown = 0), (hero.chargeHits = 0)), done: () => spell?.age > 24 },
    { keys: ['u'], say: () => 'Barra dorada llena: toma tu forma divina', ready: () => (run.glory = 100), done: () => divine?.t > 50 },
    { keys: [], say: () => 'Estás listo. Acaba con los dioses.', done: () => lesson.t > 110 },
  ]
  const near = () => abs(boss.x - hero.x) < 95
  const mark = () => ({ hp: boss.hp, perfects: run.perfects, answers: run.answers, parries: run.parries })
  function start(titan, go) {
    newRun()
    id = titan
    level = 0
    equip()
    resetFight([
      [0, 223, 480],
      [190, 142, 100],
    ])
    boss = { ...enemy(345, 223, 'guard', 345, 345), max: 9999, hp: 9999, trait: { name: 'CENTINELA', color: '#8fe9ff' } }
    lesson = { i: 0, t: 0, fire: 60, praise: 0, go, from: null }
    lesson.from = mark()
  }
  function step(stopped) {
    const l = lesson,
      now = steps[l.i]
    l.t++
    boss.dir = sign(hero.x - boss.x) || 1
    if (l.praise) {
      l.praise--
      return
    }
    if (l.i === 4) hero.answer = max(hero.answer, 40)
    if (!stopped && now.shoots && !near() && !shots.length) {
      l.fire--
      boss.wind = l.fire < 34 ? l.fire : 0
      if (l.fire <= 0) {
        l.fire = 70
        fireAt(boss, 0, 2.7)
        sound(330, 0.3, 0.1, 'sawtooth', 120)
      }
    } else boss.wind = 0
    if (!now.done(l.from)) return
    if (l.i === steps.length - 1) return finish()
    l.i++
    l.t = 0
    l.fire = 60
    l.praise = l.i === 4 ? 0 : 26 // the counterattack cannot wait
    shots = []
    l.from = mark()
    steps[l.i].ready?.()
    sound(784, 0.5, 0.12, 'sine', 1175)
  }
  function finish() {
    const { go } = lesson,
      { seed } = run
    learn()
    lesson = null
    efectos.sweep()
    show('menu', retos.place(id))
    if (go) {
      select(id, seed)
      epopeya.march()
    }
  }
  // Where to go, drawn in the world.
  function world() {
    const spot = !lesson.praise && steps[lesson.i].spot
    if (!spot) return
    const [x, y] = spot,
      up = 3 * sin(tick * 0.09)
    glow(x, y - 14, 34, gold, 0.75)
    disc(x, y, 15, 3, null, gold, 1.4)
    star(x, y - 38 + up, 11, gold)
  }
  function hud() {
    const { panel, say, keycap } = pantallas,
      l = lesson,
      now = steps[l.i],
      words = l.praise ? '¡Bien!' : now.say(),
      caps = l.praise || mandos.device === 'tactil' ? [] : now.keys,
      touch = !l.praise && mandos.device === 'tactil' && { ' ': 'Salto', j: 'Golpe', k: 'Esquiva', l: 'Poder', u: 'Divina', a: 'Palanca' }[now.keys[0]]
    const line = (touch ? touch + '  ·  ' : '') + words
    c.font = '600 11px Georgia, serif'
    const text = c.measureText(line).width,
      sizes = caps.map((k) => (mandos.device === 'mando' ? 16 : max(12, keyName(k).length * 5.3 + 7) + 6)),
      wide = sizes.reduce((a, b) => a + b, 0),
      w = text + wide + 30
    panel(240 - w / 2, 46, w, 24, true, gold, 6)
    let x = 240 - w / 2 + 13
    caps.forEach((k, i) => {
      keycap(k, x + sizes[i] / 2 - 2, 58.5, 12)
      x += sizes[i]
    })
    say(line, 240 + wide / 2, 62, 11, l.praise ? gold : ivory)
    for (let i = 0; i < steps.length - 1; i++) disc(240 + (i - (steps.length - 2) / 2) * 9, 76, 2.2, 2.2, i < l.i ? gold : '#141b34', gold, 0.7)
  }
  return { start, step, finish, world, hud, steps }
})()
