// El desafío del día: la misma ruta para todos en cada fecha, el récord propio
// y la imagen del intento para compartir. Nada de esto cambia la simulación.
const diario = (() => {
  const { ivory, gold, at, disc, fade, glow, star, ink2 } = arena.kit
  const { text } = pantallas
  const { max, min, floor, PI } = Math
  const slot = 'titanomaquia-diario',
    home = 'juane94.github.io/Tatino',
    months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

  // Dates are the player's own: the challenge changes at their midnight.
  const key = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'),
    today = () => key(new Date())
  function dayBefore(day) {
    const [y, m, d] = day.split('-').map(Number)
    return key(new Date(y, m - 1, d - 1, 12))
  }
  function dateOf(day) {
    const [, m, d] = day.split('-').map(Number)
    return `${d} de ${months[m - 1]}`
  }
  function seedOf(day) {
    let h = 2166136261
    for (const ch of 'titanomaquia ' + day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    return (h ^ (h >>> 13)) >>> 0
  }
  const clock = (steps) => {
    const s = floor(steps / 60)
    return floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
  }

  // How far the run got: each route and each duel is one step.
  function result() {
    const won = mode === 'win',
      god = cast[3 + level][0],
      proper = god[0] + god.slice(1).toLowerCase()
    if (won) return { won, rank: level === 3 ? 8 : 6, text: level === 3 ? 'Tifón ha caído' : 'Olimpo caído', short: level === 3 ? 'Vencí a Tifón' : 'Vencí a Zeus' }
    const where = chamber ? 'ante ' + (chamber.champion === champions[0] ? 'la Hidra' : 'Talos') : route ? (route.side || route.first ? mundo.where() : route.sea ? 'en el reino de las mareas' : 'en el Tártaro') : 'ante ' + proper
    return { won, rank: level * 2 + (route || chamber ? 0 : 1), text: 'Caíste ' + where, short: 'Caí ' + where }
  }
  const better = (a, b) => !b || a.rank > b.rank || (a.rank === b.rank && (a.rank === 6 || a.rank === 8 ? a.time < b.time : a.kills > b.kills || (a.kills === b.kills && a.time > b.time)))
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(slot))
      if (typeof saved?.day === 'string' && saved.tries > 0 && typeof saved.best?.short === 'string') return saved
    } catch {}
    return null
  }
  let last = null
  function finish() {
    if (!run.daily) return
    const old = load(),
      same = old?.day === run.daily,
      entry = { rank: result().rank, short: result().short, time: run.time, kills: run.kills, titan: id }
    // An attempt that crossed midnight still belongs to its own day, but never erases a newer one.
    if (old && old.day > run.daily) return (last = { ...old, tries: 1, best: entry, fresh: true })
    const fresh = !same || better(entry, old.best)
    last = {
      day: run.daily,
      tries: same ? old.tries + 1 : 1,
      streak: same ? old.streak : old?.day === dayBefore(run.daily) ? old.streak + 1 : 1,
      best: fresh ? entry : old.best,
      fresh,
    }
    try {
      localStorage.setItem(slot, JSON.stringify(last))
    } catch {}
  }
  const days = (n) => (n > 1 ? `  ·  Racha de ${n} días` : '')
  function headline() {
    const s = load(),
      mine = s?.day === daily ? `  ·  Tu mejor: ${s.best.short.toLowerCase()}` : '  ·  La misma ruta para todos'
    return `Desafío del ${dateOf(daily)}${mine}`
  }
  function record() {
    if (!last) return ''
    return `Intento ${last.tries}  ·  ${last.fresh ? (last.tries > 1 ? '¡Tu mejor intento de hoy!' : 'Primera marca del día') : 'Tu mejor: ' + last.best.short.toLowerCase() + ', ' + clock(last.best.time)}${days(last.streak)}`
  }

  // The picture: 1080 × 1350, drawn in units of three pixels.
  const W = 360,
    H = 450
  function relicsOwned() {
    const goods = run.goods.map((name) => ({ name, icon: 'orb', color: '#9df2b8' }))
    return [
      ...run.items.map((r) => ({ name: r[0], icon: r[5], color: '#8fe9ff' })),
      ...run.treasures.map((t) => ({ name: t.name, icon: t.icon, color: gold })),
      ...goods,
    ]
  }
  function paint() {
    const page = document.createElement('canvas'),
      screen = c,
      realm = arena.realm(),
      end = result(),
      won = end.won,
      a = cast[id][1],
      lights = rich,
      still = { spell, divine }
    page.width = W * 3
    page.height = H * 3
    c = page.getContext('2d')
    c.scale(3, 3)
    c.imageSmoothingQuality = 'high'
    rich = true
    spell = divine = null
    try {
      arena.within(realm, () => {
        c.fillStyle = realm.deep
        c.fillRect(0, 0, W, H)
        const image = realm.image
        if (image.naturalWidth) {
          const h = 322,
            w = (h * image.naturalWidth) / image.naturalHeight
          c.drawImage(image, (W - w) * (won ? 0.5 : 0.72), 0, w, h)
        }
        if (level === 3) {
          c.save()
          c.globalCompositeOperation = 'multiply'
          c.fillStyle = '#ff8a78'
          c.fillRect(0, 0, W, 322)
          c.restore()
          glow(270, 200, 170, '#ff5a24', 0.5)
        }
        c.fillStyle = fade(0, 0, 0, H, '#060a1ad0', '#060a1a30', '#060a1a50', '#060a1aff', '#060a1aff')
        c.fillRect(0, 0, W, H)
        // The rival looms behind, only when it won.
        const y = 292
        if (!won) {
          c.save()
          c.globalAlpha = 0.92
          if (chamber) reino.champion(chamber.champion, 262, y - 6, -1, {}, 1.75)
          else if (level === 3)
            at(352, 52, -6.6, 6.6, 0, () => {
              divino.face()
            })
          else if (!route) arena.fighter(3 + level, { x: 262, y: y - 8, dir: -1, step: 0 }, 2.9)
          c.restore()
        }
        const x = won || route ? W / 2 : 118
        glow(x, y - 70, 130, a, 0.7)
        if (won) {
          c.save()
          c.globalCompositeOperation = 'lighter'
          at(x, y - 78, 1, 1, 0.1, () => {
            for (let i = 0; i < 16; i++) {
              c.rotate(PI / 8)
              ink2(new Path2D(i % 2 ? 'M-5 -60L0 -150L5 -60Z' : 'M-7 -60L0 -190L7 -60Z'), gold + '30')
            }
          })
          c.restore()
        }
        disc(x, y, 62, 7, '#05030dbb')
        arena.fighter(id, { x, y, dir: 1, step: 0 }, won || route ? 3.3 : 2.7)
        c.fillStyle = fade(0, 270, 0, 330, '#060a1a00', '#060a1af0', '#060a1aff')
        c.fillRect(0, 270, W, 180)
      })
      text('TITANOMAQUIA', W / 2, 32, 22, gold, { track: 2 })
      text((run.story ? 'Modo Relato  ·  ' : '') + (run.daily ? 'Desafío del ' + dateOf(run.daily) : 'Semilla ' + run.code), W / 2, 49, 11, ivory, { track: 0.4 })
      text(end.text, W / 2, 326, 23, ivory, { room: 330 })
      text(cast[id][0], W / 2, 342, 10.5, a, { track: 1.5 })
      const facts = [
        [clock(run.time), 'Tiempo'],
        ['×' + run.best, 'Mayor combo'],
        [run.kills, 'Derrotados'],
        [run.forms, 'Formas divinas'],
      ]
      facts.forEach(([n, name], i) => {
        const u = 54 + i * 84
        text(String(n), u, 368, 17, ivory)
        text(name, u, 380, 8.4, gold, { face: 'Georgia', weight: 600 })
      })
      const owned = relicsOwned(),
        shown = owned.slice(0, 7),
        gap = min(48, 320 / max(1, shown.length))
      shown.forEach((r, i) => {
        const u = W / 2 + (i - (shown.length - 1) / 2) * gap
        reino.emblem(r.icon, u, 400, r.color, 0.62)
        text(r.name, u, 420, 7.4, ivory, { face: 'Georgia', weight: 600, room: gap - 4 })
      })
      if (!owned.length) text('Sin reliquias', W / 2, 406, 9.5, '#b9adbd', { face: 'Georgia', weight: 600 })
      else if (owned.length > 7) text('+' + (owned.length - 7), W - 19, 403, 9, gold)
      text('¿Llegas más lejos?  ' + home, W / 2, 440, 9.4, gold, { face: 'Georgia', weight: 600, room: 330 })
      ink2(new Path2D(`M7 7H${W - 7}V${H - 7}H7Z`), null, gold + '99', 1.2)
      for (const [u, v] of [[7, 7], [W - 7, 7], [7, H - 7], [W - 7, H - 7]]) star(u, v, 7, gold)
    } finally {
      c = screen
      rich = lights
      spell = still.spell
      divine = still.divine
    }
    return page
  }
  function words() {
    const title = run.daily ? 'Desafío del ' + dateOf(run.daily) : (run.story ? 'Modo Relato · ' : '') + 'Semilla ' + run.code,
      name = cast[id][0][0] + cast[id][0].slice(1).toLowerCase()
    return `Titanomaquia · ${title}\n${name} · ${result().short} · ${clock(run.time)} · Combo ×${run.best}\n¿Llegas más lejos? https://${home}`
  }

  // The window. Plain elements, so the picture can also be saved with a long press or the right button.
  const style = document.createElement('style')
  style.textContent = `
  #compartir { position: fixed; inset: 0; z-index: 12; display: flex; align-items: center; justify-content: center; gap: clamp(12px, 3vw, 36px); background: #04060ff2;
    padding: max(12px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left)); touch-action: auto }
  #compartir img, #compartir canvas { width: auto; height: auto; min-height: 0; max-height: 100%; max-width: 58%; aspect-ratio: 4/5; object-fit: contain; border-radius: 6px; box-shadow: 0 6px 30px #000c;
    touch-action: auto; user-select: auto; -webkit-user-select: auto; -webkit-touch-callout: default }
  #compartir div { display: grid; gap: 10px; width: min(250px, 38%) }
  #compartir button { min-height: 44px; padding: 8px 12px; border: 1px solid #ffd47c99; border-radius: 8px; background: #141b34; color: #ffe6a4; font: 600 15px Georgia, serif; cursor: pointer; touch-action: manipulation }
  #compartir button:hover, #compartir button:focus-visible { background: #2b3557; color: #fff3d2; outline: 2px solid #fff3d2; outline-offset: 1px }
  #compartir p { margin: 0; min-height: 3em; color: #d9cfc0; font: 14px/1.4 Georgia, serif }
  @media (orientation: portrait) {
    #compartir { flex-direction: column }
    #compartir img, #compartir canvas { max-width: 100%; max-height: 62% }
    #compartir div { width: min(340px, 100%) }
  }`
  document.head.append(style)
  let box = null
  const inside = () => 'claude' in window // The host page saves files in its own way.
  async function show() {
    if (box) return
    const page = paint(),
      note = document.createElement('p'),
      side = document.createElement('div')
    box = document.createElement('section')
    box.id = 'compartir'
    box.setAttribute('role', 'dialog')
    box.setAttribute('aria-modal', 'true')
    box.setAttribute('aria-label', 'Comparte tu intento')
    held.clear()
    const mine = box,
      button = (name, act) => {
        const b = document.createElement('button')
        b.textContent = name
        b.onclick = act
        return b
      }
    const copy = button('Copiar texto', async () => {
      try {
        await navigator.clipboard.writeText(words())
        note.textContent = 'Texto copiado.'
      } catch {
        note.textContent = words()
        note.style.userSelect = note.style.webkitUserSelect = 'text'
      }
    })
    side.append(copy, button('Cerrar', close), note)
    box.append(page, side)
    document.body.append(box)
    copy.focus()
    let blob = null
    try {
      blob = await new Promise((done) => page.toBlob(done, 'image/png'))
    } catch {} // Pages opened from the disk in separate files cannot export pictures.
    if (box !== mine) return
    if (!blob) {
      note.textContent = 'Haz una captura de pantalla para guardar la imagen.'
      return
    }
    const image = new Image()
    image.alt = words()
    image.src = URL.createObjectURL(blob)
    mine.link = image.src
    page.replaceWith(image)
    note.textContent = mandos.device === 'tactil' ? 'También puedes mantener pulsada la imagen.' : 'También puedes usar el botón derecho sobre la imagen.'
    const name = `titanomaquia-${run.daily || run.code}.png`,
      host = inside() ? await Promise.resolve(window.claude?.use?.('downloads')).catch(() => null) : null
    if (box !== mine) return
    if (!inside() || host) {
      const save = button('Guardar imagen', async () => {
        try {
          if (host) await host.save({ filename: name, data: blob })
          else Object.assign(document.createElement('a'), { href: image.src, download: name }).click()
          note.textContent = 'Imagen guardada.'
        } catch {
          note.textContent = 'No se ha guardado. Prueba a mantener pulsada la imagen o a usar el botón derecho.'
        }
      })
      side.prepend(save)
      if (document.activeElement === copy) save.focus()
    }
    const file = new File([blob], name, { type: 'image/png' })
    if (!inside() && navigator.canShare?.({ files: [file] })) {
      const send = button('Compartir', () => navigator.share({ files: [file], text: words() }).catch((e) => e.name === 'AbortError' || (note.textContent = 'No se ha podido compartir. Guarda la imagen.')))
      side.prepend(send)
      send.focus()
    }
  }
  function close() {
    if (!box) return
    if (box.link) URL.revokeObjectURL(box.link)
    box.remove()
    box = null
    window.focus()
  }
  window.addEventListener('keydown', (e) => {
    if (!box) return
    e.stopImmediatePropagation() // the game behind must not hear these keys
    if (e.key === 'Escape') {
      e.preventDefault()
      return close()
    }
    const all = [...box.querySelectorAll('button')],
      i = all.indexOf(document.activeElement),
      way = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1, Tab: e.shiftKey ? -1 : 1 }[e.key]
    if (way) {
      e.preventDefault()
      all[(i + way + all.length) % all.length].focus()
    }
    // The gamepad sends its own Enter, which buttons do not answer to.
    if (e.key === 'Enter' && !e.isTrusted) all[max(0, i)].click()
  }, true)
  return {
    result,
    clock,
    today,
    seedOf,
    dateOf,
    clock,
    finish,
    headline,
    record,
    result,
    paint,
    words,
    show,
    close,
    get open() {
      return !!box
    },
  }
})()
