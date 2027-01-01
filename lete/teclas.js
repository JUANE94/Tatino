// Teclas de Ecos de la Tierra: cada acción guarda una principal, que se cambia en Ajustes, y sus alternativas.
const teclas = (() => {
  const actions = [
    ['a', 'Izquierda', 'Palanca'],
    ['d', 'Derecha', 'Palanca'],
    ['w', 'Saltar y volar', 'A'],
    ['s', 'Bajar', '↓'],
    ['j', 'Cortar', 'X'],
    ['k', 'Velo', 'B'],
    ['e', 'Usar y gancho', 'Y'],
    ['l', 'Poder del arma', 'RB'],
    ['f', 'Usar el don', 'RT'],
    ['g', 'Cambiar de arma o don', 'LB'],
    ['tab', 'Mapa', 'Ver'],
    ['escape', 'Pausa', 'Menú'],
  ]
  const usual = {
    a: ['a', 'arrowleft'],
    d: ['d', 'arrowright'],
    w: [' ', 'w', 'arrowup'],
    s: ['s', 'arrowdown'],
    j: ['j'],
    k: ['k', 'shift'],
    e: ['e'],
    l: ['l'],
    f: ['f'],
    g: ['g'],
    tab: ['tab'],
    escape: ['escape', 'p'],
  }
  const slot = 'titanomaquia-ecos-teclas',
    names = { ' ': 'Espacio', arrowleft: '←', arrowright: '→', arrowup: '↑', arrowdown: '↓', shift: 'Mayús', escape: 'Esc', control: 'Ctrl', enter: 'Intro', tab: 'Tab', backspace: 'Borrar' }
  const label = (key) => names[key] || key.toUpperCase()
  let bound = {},
    waiting = null
  // The main keys first. A key that moved to another action stops working in its old one.
  function arrange(first) {
    const taken = Object.values(first)
    bound = {}
    for (const [a] of actions) bound[a] = [first[a], ...usual[a].filter((x) => !taken.includes(x))]
  }
  const main = () => Object.fromEntries(actions.map(([a]) => [a, bound[a][0]]))
  const plain = () => Object.fromEntries(actions.map(([a]) => [a, usual[a][0]]))
  arrange(plain())
  try {
    const saved = JSON.parse(stored(slot)),
      list = actions.map(([a]) => saved[a])
    if (list.every((k) => typeof k === 'string' && k) && new Set(list).size === list.length) arrange(saved)
  } catch {}
  function reset() {
    arrange(plain())
    keep(slot, JSON.stringify(main()))
  }
  // Both actions exchange their keys when the new one was already in use.
  function rebind(key) {
    const action = waiting
    waiting = null
    if (!action || (key === 'escape' && action !== 'escape')) return
    const first = main(),
      other = actions.find(([a]) => first[a] === key)
    if (other) first[other[0]] = first[action]
    first[action] = key
    arrange(first)
    keep(slot, JSON.stringify(main()))
    note(784, 0.3, 0.08)
  }
  const action = (key) => actions.find(([a]) => bound[a].includes(key))?.[0]
  // During play only the chosen keys count; `null` is a key that was given to nobody.
  const play = (key) => action(key) || (Object.values(usual).some((l) => l.includes(key)) ? null : key)
  // What the texts call each action. With a gamepad they are translated later, from the usual names.
  const name = (a) => label(mandos.device === 'mando' ? usual[a][0] : bound[a][0])
  const move = (gap = ' ') => name('a') + gap + name('d')
  const down = () => (bound.s[0] === 's' && bound.s[1] === 'arrowdown' ? 'S o ↓' : name('s'))
  const line = (...list) => list.map(([a, what]) => (a === 'ad' ? move(' / ') : a === 'w2' ? name('w') + ' ×2' : name(a)) + '   ' + what).join('      ')
  return {
    actions, usual, label, reset, rebind, action, play, name, move, down, line,
    keys: (a) => bound[a],
    listen: (a) => (waiting = a),
    get waiting() {
      return waiting
    },
  }
})()
