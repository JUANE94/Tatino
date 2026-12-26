// Música y golpes. Cada escenario elige su pieza y las cambia con un fundido.
const musica = (() => {
  const files = {
    portada: 'musica/una-sola-vida.mp3',
    mar: 'lete/assets/ceto.mp3',
    sombra: 'lete/assets/morfeo.mp3',
    marcha: 'lete/assets/helios.mp3',
  }
  const loud = 0.32
  let out = null,
    songs = null,
    filter = null,
    hiss = null,
    now = null
  const ready = new Map()
  function connect() {
    if (out) return
    const press = audio.createDynamicsCompressor()
    press.threshold.value = -16
    press.ratio.value = 5
    press.connect(audio.destination)
    out = audio.createGain()
    out.connect(press)
    songs = audio.createGain()
    songs.gain.value = 0
    filter = audio.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 18000
    songs.connect(filter).connect(out)
    hiss = audio.createBuffer(1, audio.sampleRate * 0.5, audio.sampleRate)
    const data = hiss.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  const node = () => (connect(), out)
  function load(name) {
    if (!ready.has(name)) {
      const url = files[name]
      // Pages opened from the disk or inside a strict frame cannot fetch files, but can play them.
      const direct = () => {
        const media = new Audio(url)
        media.loop = true
        return { media }
      }
      if (location.protocol === 'file:' && !url.startsWith('data:')) ready.set(name, Promise.resolve(direct()))
      else
        ready.set(
          name,
          fetch(url)
            .then((r) => r.arrayBuffer())
            .then((data) => audio.decodeAudioData(data))
            .then((buffer) => ({ buffer }))
            .catch(direct),
        )
    }
    return ready.get(name)
  }
  function wanted() {
    if (mode === 'play' || mode === 'pause' || mode === 'gift') {
      if (lesson || chamber || (mode === 'gift' && junction)) return 'sombra'
      if (route) return route.sea ? 'mar' : 'sombra'
      return ['marcha', 'mar', 'portada', 'marcha'][level]
    }
    return mode === 'controls' && now ? now.name : 'portada'
  }
  function stop(song) {
    const t = audio.currentTime
    song.gain?.gain.setTargetAtTime(0, t, 0.25)
    song.source?.stop(t + 1.5)
    song.media?.pause()
    song.over = true
  }
  function update() {
    if (!audio || audio.state !== 'running') return
    connect()
    const name = wanted(),
      silent = muted || !tunes
    if (now?.name !== name) {
      if (now) stop(now)
      const song = (now = { name })
      load(name).then((found) => {
        if (!found || song.over) return
        if (found.media) {
          song.media = found.media
          song.media.currentTime = 0
          return
        }
        song.gain = audio.createGain()
        song.gain.gain.value = 0
        song.gain.gain.setTargetAtTime(1, audio.currentTime, 0.35)
        song.gain.connect(songs)
        song.source = audio.createBufferSource()
        song.source.buffer = found.buffer
        song.source.loop = true
        song.source.connect(song.gain)
        song.source.start()
      })
    }
    const rage = mode === 'play' && !route && boss?.hp < boss?.max / 2,
      volume = silent ? 0 : loud * (mode === 'play' ? (rage ? 1.3 : 1) : 0.75),
      tone = mode === 'pause' || (mode === 'controls' && run) ? 520 : 18000
    if (now.media) {
      now.media.volume = volume * (tone < 1000 ? 0.4 : 1)
      if (silent && !now.media.paused) now.media.pause()
      if (!silent && now.media.paused) now.media.play().catch(() => {})
    }
    if (songs.volume !== volume || filter.tone !== tone) {
      songs.volume = volume
      filter.tone = tone
      songs.gain.setTargetAtTime(volume, audio.currentTime, 0.12)
      filter.frequency.setTargetAtTime(tone, audio.currentTime, 0.09)
    }
  }
  function rest() {
    now?.media?.pause()
  }
  function noise(length, volume, from, to, type = 'bandpass', q = 0.9) {
    if (!audio || muted) return
    connect()
    const t = audio.currentTime,
      s = audio.createBufferSource(),
      f = audio.createBiquadFilter(),
      g = audio.createGain()
    s.buffer = hiss
    f.type = type
    f.Q.value = q
    f.frequency.setValueAtTime(from, t)
    f.frequency.exponentialRampToValueAtTime(to, t + length)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(volume, t + length * 0.18)
    g.gain.exponentialRampToValueAtTime(0.0001, t + length)
    s.connect(f).connect(g).connect(out)
    s.start(t, Math.random() * 0.1)
    s.stop(t + length)
  }
  return {
    node,
    update,
    rest,
    // Weapon, impact, landing and reward
    swing: (n) => noise(0.17, 0.16, 900 + n * 350, 3200 + n * 500),
    hit(amount, last) {
      noise(0.12, Math.min(0.42, 0.2 + amount * 0.006), 2600, 300, 'lowpass')
      if (last) {
        noise(0.5, 0.3, 900, 70, 'lowpass')
        sound(88, 0.55, 0.32, 'sine', 34)
      }
    },
    step: (v) => noise(0.09, Math.min(0.13, v * 0.016), 420, 120, 'lowpass'),
    gift() {
      ;[523, 659, 784].forEach((f, i) => setTimeout(() => sound(f, 0.5, 0.06, 'sine'), i * 70))
    },
  }
})()
