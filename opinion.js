// Enviar opinión: prepara un texto que la persona ve entero y manda por donde quiera.
// No envía nada por su cuenta ni guarda datos. Lo usan los dos juegos.
const opinion = (() => {
  const version = 'V27'
  const questions = [
    ['¿Se entiende cómo jugar?', ['Sí', 'A medias', 'No']],
    ['¿Qué tal la dificultad?', ['Fácil', 'Bien', 'Difícil']],
    ['¿Va fluido?', ['Sí', 'A tirones', 'Lento']],
  ]
  // Frames per second, measured only while playing.
  let before = 0,
    frames = 0,
    elapsed = 0
  function measure(now) {
    const d = now - before
    before = now
    if (d > 0 && d < 500 && document.body.classList.contains('jugando')) {
      frames++
      elapsed += d
      // The last minute counts more than an old one.
      if (elapsed > 60000) [frames, elapsed] = [frames / 2, elapsed / 2]
    }
    requestAnimationFrame(measure)
  }
  requestAnimationFrame(measure)

  function machine() {
    const ua = navigator.userAgent,
      find = (list) => list.find(([, mark]) => mark.test(ua))?.[0],
      tablet = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1
    const system = tablet ? 'iPad' : find([['iPhone', /iPhone/], ['iPad', /iPad/], ['Android', /Android/], ['Windows', /Windows/], ['Mac', /Macintosh/], ['ChromeOS', /CrOS/], ['Linux', /Linux/]]) || 'Otro sistema',
      browser = find([['Edge', /Edg/], ['Opera', /OPR/], ['Samsung Internet', /SamsungBrowser/], ['Firefox', /Firefox|FxiOS/], ['Chrome', /Chrome|CriOS/], ['Safari', /Safari/]]) || 'otro navegador',
      hands = { tactil: 'táctil', mando: 'mando', teclado: 'teclado' }[mandos.device]
    return `${system}, ${browser}, ${hands}, pantalla ${innerWidth}×${innerHeight}`
  }

  const style = document.createElement('style')
  style.textContent = `
  #opinion { position: fixed; inset: 0; z-index: 13; display: grid; place-items: center; overflow: auto; background: #04060ff2; touch-action: pan-y;
    padding: max(10px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)) }
  #opinion:focus { outline: none }
  #opinion * { touch-action: pan-y; box-sizing: border-box }
  #opinion form { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 20px; width: min(760px, 100%); color: #fff3d2; font: 15px/1.35 Georgia, serif; text-align: left }
  #opinion h2 { grid-column: 1 / -1; margin: 0; font: 600 20px Georgia, serif; color: #ffd47c }
  #opinion fieldset { margin: 0 0 8px; padding: 0; border: 0; display: flex; gap: 6px }
  #opinion legend { padding: 0 0 4px }
  #opinion button { flex: 1; min-height: 40px; padding: 6px 8px; border: 1px solid #ffd47c88; border-radius: 8px; background: #141b34; color: #ffe6a4; font: 600 14px Georgia, serif; cursor: pointer }
  #opinion button[aria-pressed=true] { background: #ffd47c; color: #141b34 }
  #opinion button:focus-visible, #opinion textarea:focus-visible { outline: 2px solid #fff3d2; outline-offset: 1px }
  #opinion textarea { display: block; width: 100%; height: 62px; margin-top: 4px; padding: 8px; resize: none; border: 1px solid #ffd47c88; border-radius: 8px; background: #0b1024; color: #fff3d2; font: 16px Georgia, serif; user-select: text; -webkit-user-select: text }
  #opinion pre { margin: 4px 0 0; padding: 8px; height: 168px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; border-radius: 8px; background: #0b1024; color: #d9cfc0; font: 12.5px/1.4 Georgia, serif; user-select: text; -webkit-user-select: text }
  #opinion .fin { grid-column: 1 / -1; display: flex; gap: 10px }
  #opinion p { grid-column: 1 / -1; margin: 0; min-height: 1.35em; color: #d9cfc0; font-size: 13.5px }
  @media (max-width: 560px) { #opinion form { grid-template-columns: 1fr } #opinion pre { height: 110px } }`
  document.head.append(style)

  let box = null,
    answers = [],
    facts = [],
    area = null
  function words() {
    const said = area?.value.trim()
    return [
      `Mi opinión de Titanomaquia (${version})`,
      ...questions.map(([q], i) => answers[i] ? `${q} ${answers[i]}` : null),
      said ? `Lo que cambiaría: ${said}` : null,
      '',
      ...facts,
      `Aparato: ${machine()}`,
      elapsed > 3000 && `Fluidez medida: ${Math.round((frames * 1000) / elapsed)} imágenes por segundo`,
    ]
      .filter((l) => l || l === '')
      .join('\n')
  }
  const make = (tag, text, parent) => {
    const e = document.createElement(tag)
    if (text) e.textContent = text
    parent?.append(e)
    return e
  }
  // `lines`: what the game knows about this attempt.
  function show(lines) {
    if (box) return
    facts = lines
    answers = []
    box = make('section', '', document.body)
    box.id = 'opinion'
    box.setAttribute('role', 'dialog')
    box.setAttribute('aria-modal', 'true')
    box.setAttribute('aria-label', 'Enviar opinión')
    const form = make('form', '', box)
    form.onsubmit = (e) => e.preventDefault()
    make('h2', '¿Qué te ha parecido?', form)
    const left = make('div', '', form),
      right = make('div', '', form),
      button = (name, act, parent) => {
        const b = make('button', name, parent)
        b.type = 'button'
        b.onclick = act
        return b
      }
    questions.forEach(([q, options], i) => {
      const set = make('fieldset', '', left)
      make('legend', q, set)
      const all = options.map((name) =>
        button(name, () => {
          answers[i] = answers[i] === name ? '' : name
          for (const b of all) b.setAttribute('aria-pressed', b.textContent === answers[i])
          refresh()
        }, set),
      )
      for (const b of all) b.setAttribute('aria-pressed', 'false')
    })
    const label = make('label', '¿Qué cambiarías? (si quieres)', right)
    area = make('textarea', '', label)
    area.maxLength = 600
    area.oninput = refresh
    make('div', 'Este es el texto que mandarás:', right).style.marginTop = '8px'
    const preview = make('pre', '', right)
    function refresh() {
      preview.textContent = words()
    }
    refresh()
    const end = make('div', '', form)
    end.className = 'fin'
    const note = make('p', 'No se envía nada hasta que tú lo mandes.', form)
    note.setAttribute('role', 'status')
    if (navigator.share && !('claude' in window))
      button('Enviar', () => navigator.share({ text: words() }).catch((e) => e.name === 'AbortError' || (note.textContent = 'No se ha podido abrir. Copia el texto.')), end)
    button('Copiar texto', async () => {
      try {
        await navigator.clipboard.writeText(words())
        note.textContent = 'Texto copiado. Pégalo en un mensaje a quien te pasó el juego.'
      } catch {
        getSelection().selectAllChildren(preview)
        note.textContent = 'Copia el texto marcado.'
      }
    }, end)
    button('Cerrar', close, end)
    // The key that opened the window must not answer the first question.
    box.tabIndex = -1
    box.focus()
  }
  function close() {
    box?.remove()
    box = area = null
    window.focus()
  }
  window.addEventListener('keydown', (e) => {
    if (!box) return
    e.stopImmediatePropagation() // the game behind must not hear these keys
    if (e.key === 'Escape') {
      e.preventDefault()
      return close()
    }
    const here = document.activeElement
    if (here === area && e.isTrusted && e.key !== 'Tab') return
    const all = [...box.querySelectorAll('button, textarea')],
      i = all.indexOf(here),
      way = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1, Tab: e.shiftKey ? -1 : 1 }[e.key]
    if (way) {
      e.preventDefault()
      all[(i + way + all.length) % all.length].focus()
    }
    // The gamepad sends its own Enter, which buttons do not answer to.
    if (e.key === 'Enter' && !e.isTrusted) all[i]?.click()
  }, true)
  return {
    show,
    close,
    words,
    get open() {
      return !!box
    },
  }
})()
