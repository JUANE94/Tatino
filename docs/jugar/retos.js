// Lo que queda entre partidas: retos, aspectos, marcas de cada titán y la llegada de Lía.
// Nada de esto cambia el daño, las rutas ni las semillas.
const retos = (() => {
  const { ink, ivory, gold, star } = arena.kit
  const slot = 'titanomaquia-retos',
    order = [0, 1, 2, LIA], // titans in the order of the menu
    looks = [
      { key: '', name: 'Original' },
      { key: 'marmol', name: 'Mármol' },
      { key: 'oro', name: 'Oro' },
      { key: 'noche', name: 'Noche' },
    ],
    special = {
      0: ['Combo de 10 golpes', () => run.best >= 10],
      1: ['Tres esquivas perfectas', () => run.perfects >= 3],
      2: ['Vence a la Hidra o a Talos', () => run.minis > 0],
      [LIA]: ['Corta ocho disparos', () => run.parries >= 8],
    }
  const goal = (n, i) => [null, ['Vence a Ares', () => level > 0], ['Vence a Zeus', () => level === 3 || mode === 'win'], special[n]][i]
  let saved = { done: {}, wear: {}, log: {}, lia: false },
    toasts = []
  try {
    const old = JSON.parse(localStorage.getItem(slot))
    for (const k of ['done', 'wear', 'log']) if (old?.[k] && typeof old[k] === 'object') saved[k] = old[k]
    saved.lia = old?.lia === true
  } catch {}
  const save = () => keep(slot, JSON.stringify(saved))
  const has = (n, i) => !i || !!saved.done[n + looks[i].key]
  const look = (n) => {
    const i = looks.findIndex((l) => l.key && l.key === saved.wear[n])
    return i > 0 && has(n, i) ? looks[i].key : ''
  }
  function toast(title, line) {
    toasts.push({ t: 0, title, line })
    sound(660, 0.9, 0.13, 'sine', 1320)
  }
  const proper = (n) => cast[n][0][0] + cast[n][0].slice(1).toLowerCase()

  // Lía joins when either end of Ecos del Olympo has been seen.
  function welcome() {
    if (saved.lia) return
    saved.lia = true
    save()
    toast('Lía se une a la batalla', 'Elígela en El asalto al Olimpo')
  }
  function look4lia() {
    try {
      if (localStorage.getItem('titanomaquia-lia') || JSON.parse(localStorage.getItem('lete.ascenso.1'))?.next === 6) welcome()
    } catch {}
  }
  // One step after the game's own. It only reads the game.
  function watch() {
    if (toasts[0] && ++toasts[0].t > 210) toasts.shift()
    if (!run || run.practice || lesson || (mode !== 'play' && mode !== 'win')) return
    for (let i = 1; i < looks.length; i++) {
      if (has(id, i) || !goal(id, i)[1]()) continue
      saved.done[id + looks[i].key] = true
      save()
      toast(`${goal(id, i)[0]}  ·  Reto cumplido`, `Nuevo aspecto: ${proper(id)} de ${looks[i].name.toLowerCase()}`)
    }
  }
  function finish() {
    if (run.practice) return
    const end = diario.result(),
      log = (saved.log[id] ||= { runs: 0, wins: 0 })
    log.runs++
    if (end.won) {
      log.wins++
      if (!log.time || run.time < log.time) log.time = run.time
    }
    save()
  }
  function record(n) {
    const { runs = 0, wins = 0, time } = saved.log[n] || {}
    if (!runs) return 'Sin partidas'
    if (time) return `${wins} ${wins > 1 ? 'victorias' : 'victoria'}  ·  ${diario.clock(time)}`
    return `${runs} ${runs > 1 ? 'partidas' : 'partida'}`
  }
  function wear(n, i) {
    if (!has(n, i) || (n === LIA && !saved.lia)) return beep(150)
    saved.wear[n] = looks[i].key
    save()
    beep(440)
  }
  function draw() {
    const t = toasts[0]
    if (!t) return
    const k = Math.min(1, t.t / 14, (210 - t.t) / 14),
      { say, panel } = pantallas
    c.save()
    c.globalAlpha = Math.max(0, k)
    // On the final screens it goes under the buttons, away from the figures.
    // While playing it stays small, under the right counter.
    if (mode === 'play') {
      c.translate(222 + 12 * (1 - k), 3)
      c.scale(0.7, 0.7)
    } else c.translate(0, (mode === 'win' || mode === 'lost' ? 170 : 0) - 10 * (1 - k))
    panel(120, 66, 240, 32, true, gold, 7)
    star(136, 82, 11, gold)
    say(t.title, 248, 80, 9.6, ivory, 200)
    say(t.line, 248, 91.5, 8.4, gold, 200)
    c.restore()
  }
  const total = () => order.reduce((sum, n) => sum + [1, 2, 3].filter((i) => has(n, i)).length, 0)
  look4lia()
  toasts = []
  return { order, looks, goal, has, look, watch, finish, record, wear, draw, welcome, look4lia, total, lia: () => saved.lia, place: (n) => Math.max(0, order.indexOf(n)) }
})()
