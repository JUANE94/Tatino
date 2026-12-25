// Mandos compartidos por Titanomaquia y Ecos del Olympo: palanca y botones táctiles,
// gamepad y pantalla completa. Todo llega a los juegos como pulsaciones de teclado.
const mandos = (() => {
  const nav = document.querySelector('nav'),
    // Only the selector names the frame like this. Any other frame is just the host of the page.
    embedded = window.name.startsWith('titanomaquia-ecos'),
    icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
  const icons = {
    j: 'M20 3l-1 5L9 18l-3-3L16 5zM5 14l5 5M7 17l-4 4',
    k: 'M3 8h11a3 3 0 10-3-3M3 12h16a3 3 0 11-3 3M3 16h7a2.5 2.5 0 11-2.5 2.5',
    u: 'M4 19h16M4 15L3 6l5 4 4-7 4 7 5-4-1 9z',
    l: 'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z',
    up: 'M5 12l7-7 7 7M5 19l7-7 7 7',
    s: 'M5 5l7 7 7-7M5 12l7 7 7-7',
    e: 'M12 2v9M12 11a5 5 0 105 5M17 16l-2.5-2M17 16l2.5-2',
    f: 'M2 15c4 0 4-7 9-7 4 0 6 3 5 6-1 2-4 2-4 0M2 20c3 0 3-2 6-2s3 2 6 2 3-2 8-2',
    full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
    small: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
  }
  const style = document.createElement('style')
  style.textContent = `
  .jugando.oculto, .jugando.oculto canvas { cursor: none !important }
  .mandos { --u: clamp(46px, 14.5vmin, 86px); position: fixed; inset: 0; display: none; pointer-events: none; z-index: 5;
    padding: 0; margin: 0; width: auto; height: auto; gap: 0 }
  .tactil.jugando .mandos { display: block }
  .mandos button, #pantalla { -webkit-tap-highlight-color: transparent; touch-action: none; padding: 0; margin: 0 }
  .mandos button { --s: 1; position: absolute; display: grid; place-items: center; align-content: center; gap: 1px; pointer-events: auto;
    width: calc(var(--u) * var(--s)); height: calc(var(--u) * var(--s)); aspect-ratio: 1; border-radius: 50%; color: #fff3d2;
    right: calc(var(--x) * var(--u) + env(safe-area-inset-right)); bottom: calc(var(--y) * var(--u) + env(safe-area-inset-bottom));
    border: 1.5px solid #ffd47c99; background: radial-gradient(circle at 50% 28%, #2b3557d9, #0a0d20e0 72%);
    box-shadow: inset 0 0 0 3px #080c1d99, 0 3px 12px #0009; font: 600 clamp(8px, 1.9vmin, 12px) Georgia, serif; transition: transform .06s }
  .mandos button::after { content: ''; position: absolute; inset: -5px; border-radius: 50%; pointer-events: none;
    background: conic-gradient(var(--tono, #ffd47c) calc(var(--carga, 0) * 360deg), transparent 0);
    -webkit-mask: radial-gradient(closest-side, transparent calc(100% - 3px), #000 calc(100% - 2.5px)); mask: radial-gradient(closest-side, transparent calc(100% - 3px), #000 calc(100% - 2.5px)) }
  .mandos button.on { transform: scale(.91); background: radial-gradient(circle, #ffe6a4, #b9733f 80%); color: #14101f }
  .mandos button.cool { opacity: .5 }
  .mandos svg, #pantalla svg { width: 42%; height: auto; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round }
  .palanca { position: absolute; left: 0; bottom: 0; width: 44%; height: 68%; pointer-events: auto; touch-action: none }
  .palanca i { position: absolute; width: calc(var(--u) * 2.1); height: calc(var(--u) * 2.1); left: calc(var(--u) * .45 + env(safe-area-inset-left)); bottom: calc(var(--u) * .35 + env(safe-area-inset-bottom));
    border-radius: 50%; border: 1.5px solid #ffd47c88; background: radial-gradient(circle, #1a224066, #080c1d80); box-shadow: 0 3px 12px #0005 }
  .palanca i::before, .palanca i::after { content: ''; position: absolute; top: 50%; width: 9%; aspect-ratio: 1; border: solid #ffd47c; border-width: 2px 2px 0 0 }
  .palanca i::before { left: 8%; transform: translateY(-50%) rotate(-135deg) }
  .palanca i::after { right: 8%; transform: translateY(-50%) rotate(45deg) }
  .palanca b { position: absolute; left: 50%; top: 50%; width: 44%; height: 44%; margin: -22%; border-radius: 50%; border: 2px solid #ffe6a4;
    background: radial-gradient(circle at 50% 30%, #53618f, #161c36 75%); box-shadow: 0 2px 8px #000a }
  #pantalla { position: fixed; z-index: 9; right: calc(12px + env(safe-area-inset-right)); top: calc(10px + env(safe-area-inset-top)); width: 42px; height: 42px; display: grid; place-items: center;
    border: 1px solid #ffd47c88; border-radius: 10px; background: #0a0d20cc; color: #ffe6a4; cursor: pointer }
  #pantalla:hover, #pantalla:focus-visible { background: #2b3557; outline: none }
  #pantalla svg { width: 22px }
  .jugando #pantalla { display: none }`
  document.head.append(style)

  let config = { layout: {}, pad: {}, menu: {}, playing: () => false },
    device = matchMedia('(pointer: coarse)').matches ? 'tactil' : 'teclado',
    asleep = false
  const down = new Set()
  function send(type, key) {
    const e = new KeyboardEvent(type, { key, bubbles: true, cancelable: true })
    window.dispatchEvent(e)
  }
  function hold(key, on) {
    if (on === down.has(key)) return
    if (on) down.add(key)
    else down.delete(key)
    send(on ? 'keydown' : 'keyup', key)
  }
  function use(next) {
    device = next
    document.body.classList.toggle('tactil', device === 'tactil')
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (!e.isTrusted) return
      use('teclado')
      document.body.classList.add('oculto')
    },
    true,
  )
  window.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && document.body.classList.remove('oculto'))
  window.addEventListener('pointerdown', (e) => e.pointerType === 'touch' && use('tactil'), true)
  function buzz(ms, strength = 0.4) {
    if (device === 'tactil') navigator.vibrate?.(ms)
    if (device === 'mando')
      pad()
        ?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms * 4, strongMagnitude: strength, weakMagnitude: strength })
        ?.catch?.(() => {})
  }

  // The stick appears under the thumb and keeps following it.
  function buildStick() {
    const zone = document.createElement('div')
    zone.className = 'palanca'
    zone.innerHTML = '<i><b></b></i>'
    const base = zone.firstChild,
      knob = base.firstChild
    let origin = null
    function move(e) {
      if (!origin || e.pointerId !== origin.id) return
      const r = base.offsetWidth / 2,
        dx = e.clientX - origin.x,
        dy = e.clientY - origin.y,
        d = Math.hypot(dx, dy) || 1,
        k = Math.min(1, r / d)
      knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`
      const flat = Math.abs(dx) > r * 0.24
      hold('a', flat && dx < 0)
      hold('d', flat && dx > 0)
      hold('s', dy > r * 0.72 && dy > Math.abs(dx) * 1.3)
    }
    zone.onpointerdown = (e) => {
      if (origin) return
      zone.setPointerCapture(e.pointerId)
      const box = zone.getBoundingClientRect(),
        half = base.offsetWidth / 2
      origin = { id: e.pointerId, x: e.clientX, y: e.clientY }
      base.style.left = Math.max(4, e.clientX - box.left - half) + 'px'
      base.style.bottom = Math.max(4, box.bottom - e.clientY - half) + 'px'
      move(e)
    }
    zone.onpointermove = move
    zone.onlostpointercapture = (e) => {
      if (e.pointerId !== origin?.id) return
      origin = null
      base.style.left = base.style.bottom = knob.style.transform = ''
      for (const k of ['a', 'd', 's']) hold(k, false)
    }
    nav.prepend(zone)
  }
  function setup(options) {
    config = { ...config, ...options }
    nav.classList.add('mandos')
    for (const b of nav.querySelectorAll('button')) {
      const k = b.dataset.k,
        spot = config.layout[k]
      if (!spot) {
        b.remove()
        continue
      }
      const name = b.textContent
      b.setAttribute('aria-label', name)
      b.innerHTML = icon(icons[k === ' ' || k === 'w' ? 'up' : k]) + `<span>${name}</span>`
      ;['--x', '--y', '--s'].forEach((v, i) => b.style.setProperty(v, spot[i]))
      b.addEventListener('pointerdown', () => {
        b.classList.add('on')
        buzz(8)
      })
      b.addEventListener('lostpointercapture', () => b.classList.remove('on'))
      b.oncontextmenu = (e) => e.preventDefault()
    }
    buildStick()
    use(device)
    requestAnimationFrame(poll)
  }

  // Standard gamepad mapping. Menus and combat read the same buttons differently.
  const pad = () => [...(navigator.getGamepads?.() || [])].find((g) => g?.connected && g.mapping === 'standard')
  const pushed = { playing: false }
  function poll() {
    requestAnimationFrame(poll)
    const playing = config.playing()
    document.body.classList.toggle('jugando', playing && !asleep)
    const g = !asleep && pad()
    if (!g) return
    const x = g.axes[0] || 0,
      y = g.axes[1] || 0,
      on = (i) => g.buttons[i]?.pressed || g.buttons[i]?.value > 0.5
    if (g.buttons.some((b) => b.pressed) || Math.abs(x) > 0.5 || Math.abs(y) > 0.5) use('mando')
    if (device !== 'mando') return
    const now = {}
    const add = (key, active) => key && (now[key] = now[key] || !!active)
    if (playing) {
      add('a', x < -0.35 || on(14))
      add('d', x > 0.35 || on(15))
      add('s', y > 0.7 || on(13))
      for (const i in config.pad) add(config.pad[i], on(i))
    } else {
      add('ArrowLeft', x < -0.55 || on(14))
      add('ArrowRight', x > 0.55 || on(15))
      add('ArrowUp', y < -0.55 || on(12))
      add('ArrowDown', y > 0.55 || on(13))
      for (const i in config.menu) add(config.menu[i], on(i))
    }
    // A button held across a change of screen must be released before it acts again.
    if (pushed.playing !== playing) {
      pushed.playing = playing
      for (const k of [...down]) hold(k, false)
      pushed.any = g.buttons.some((b) => b.pressed)
    }
    if (pushed.any) {
      if (g.buttons.some((b) => b.pressed)) {
        for (const k of ['a', 'd']) if (k in now) hold(k, now[k])
        return
      }
      pushed.any = false
    }
    for (const k in now) hold(k, now[k])
    for (const k of [...down]) if (!(k in now)) hold(k, false)
  }
  window.addEventListener('gamepaddisconnected', () => {
    for (const k of [...down]) hold(k, false)
    if (config.playing()) config.pause?.()
    use('teclado')
  })

  // Full screen always belongs to the outer page, so changing game never leaves it.
  const root = document.documentElement,
    canFill = embedded
      ? !window.name.endsWith('-fija')
      : !!(root.requestFullscreen || root.webkitRequestFullscreen) && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled) !== false
  const filled = () => !!(document.fullscreenElement || document.webkitFullscreenElement)
  async function fill(want = !filled()) {
    if (embedded) return window.parent.postMessage('titanomaquia:pantalla', '*')
    if (!canFill || want === filled()) return
    try {
      if (want) {
        await (root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen())
        await screen.orientation?.lock?.('landscape').catch(() => {})
        await navigator.keyboard?.lock?.(['Escape'])
      } else await (document.exitFullscreen || document.webkitExitFullscreen).call(document)
    } catch {}
  }
  if (canFill) {
    const b = document.createElement('button')
    b.id = 'pantalla'
    const paint = () => {
      b.innerHTML = icon(icons[filled() ? 'small' : 'full'])
      b.title = filled() ? 'Salir de pantalla completa' : 'Pantalla completa'
      b.setAttribute('aria-label', b.title)
      if (!filled() && config.playing()) config.pause?.()
    }
    b.onclick = () => {
      fill()
      b.blur()
    }
    document.addEventListener('fullscreenchange', paint)
    document.addEventListener('webkitfullscreenchange', paint)
    document.body.append(b)
    paint()
  }
  return {
    setup,
    fill,
    filled,
    canFill,
    embedded,
    buzz,
    get device() {
      return device
    },
    sleep(on) {
      asleep = on
      document.body.classList.toggle('dormido', on)
    },
    charge(key, ratio, color) {
      const b = nav.querySelector(`[data-k="${key}"]`)
      if (!b) return
      const value = ratio.toFixed(2)
      if (b.dataset.carga === value) return
      b.dataset.carga = value
      b.style.setProperty('--carga', value)
      b.style.setProperty('--tono', color)
      b.classList.toggle('cool', ratio < 1)
    },
  }
})()
