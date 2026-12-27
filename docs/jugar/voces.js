// Voces de criaturas y jefes, y percusión de la furia. Todo se sintetiza y lo usan los dos juegos.
// Nada de esto influye en la partida: solo escucha lo que ya ha pasado.
const voces = (() => {
  const { min, max } = Math
  // length: seconds; tune: pitch along the voice; wave; mouth: formants [Hz, amount];
  // growl: rough modulation [Hz, depth]; shake: vibrato [Hz, part of the pitch]; air: breath [from Hz, to Hz, amount]
  const cast = {
    // El asalto al Olimpo
    shade: { length: 0.62, tune: [150, 210, 130], wave: 'sine', mouth: [[420, 1], [900, 0.5]], shake: [9, 0.05], air: [2600, 900, 1.3], loud: 0.96 },
    wing: { length: 0.42, tune: [820, 1480, 760], wave: 'sawtooth', mouth: [[1500, 1], [2900, 0.8]], shake: [27, 0.07], growl: [54, 0.4], air: [3800, 2400, 0.3], loud: 1 },
    guard: { length: 0.4, tune: [128, 150, 84], wave: 'sawtooth', mouth: [[620, 1], [1150, 0.6], [2500, 0.2]], growl: [31, 0.35], air: [900, 500, 0.25], loud: 1.98 },
    crab: { length: 0.36, tune: [92, 128, 70], wave: 'square', mouth: [[880, 1], [2100, 0.7]], growl: [23, 1], air: [3200, 1900, 0.4], loud: 2.08 },
    jelly: { length: 0.7, tune: [310, 640, 420], wave: 'sine', mouth: [[600, 1], [1300, 0.5]], shake: [13, 0.13], loud: 0.41 },
    nereid: { length: 0.95, tune: [587, 880, 698], wave: 'triangle', mouth: [[430, 1], [880, 1], [2700, 0.2]], shake: [5.6, 0.018], air: [2400, 3200, 0.12], loud: 0.39 },
    ares: { length: 1.15, tune: [82, 128, 58], wave: 'sawtooth', mouth: [[560, 1], [1020, 0.7], [2400, 0.35]], growl: [29, 0.6], air: [1200, 420, 0.7], loud: 3.5 },
    poseidon: { length: 1.5, tune: [62, 98, 52], wave: 'sawtooth', mouth: [[320, 1.2], [760, 0.6]], shake: [4.2, 0.06], growl: [11, 0.45], air: [480, 1500, 0.8], loud: 2.94 },
    zeus: { length: 1.35, tune: [98, 156, 73], wave: 'sawtooth', mouth: [[480, 1], [1250, 0.8], [3100, 0.35]], growl: [43, 0.4], air: [3400, 160, 0.9], loud: 3 },
    tifon: { length: 2.1, tune: [44, 71, 33], wave: 'sawtooth', mouth: [[260, 1.3], [620, 0.9], [1500, 0.4]], growl: [17, 0.75], air: [700, 180, 1], loud: 3 },
    hidra: { length: 0.9, tune: [190, 270, 120], wave: 'sawtooth', mouth: [[780, 1], [1900, 0.7]], growl: [36, 0.8], air: [5200, 2800, 1.3], loud: 2.04 },
    talos: { length: 1, tune: [66, 74, 49], wave: 'square', mouth: [[410, 1], [1370, 0.9], [2930, 0.6]], growl: [61, 0.8], loud: 2.38 },
    satyr: { length: 0.55, tune: [210, 330, 180], wave: 'sawtooth', mouth: [[700, 1], [1250, 0.8]], shake: [19, 0.09], growl: [22, 0.5], air: [1400, 700, 0.4], loud: 1.7 },
    golem: { length: 0.85, tune: [58, 70, 44], wave: 'square', mouth: [[360, 1], [980, 0.7]], growl: [19, 0.9], air: [900, 260, 1.1], loud: 2.6 },
    spark: { length: 0.4, tune: [660, 990, 1320], wave: 'triangle', mouth: [[1100, 1], [2600, 0.8]], shake: [33, 0.05], air: [5200, 3600, 0.3], loud: 0.9 },
    // Ecos del Olympo
    medusa: { length: 1.2, tune: [330, 247, 196], wave: 'triangle', mouth: [[520, 1], [1180, 0.8], [2900, 0.4]], shake: [6.2, 0.05], growl: [27, 0.35], air: [6200, 4200, 1.5], loud: 1.6 },
    bestia: { length: 0.46, tune: [96, 142, 74], wave: 'sawtooth', mouth: [[430, 1], [980, 0.5]], growl: [25, 0.7], air: [760, 380, 0.7], loud: 3 },
    polilla: { length: 0.44, tune: [920, 1320, 840], wave: 'triangle', mouth: [[1200, 1], [2500, 0.7]], growl: [38, 0.9], air: [4600, 3300, 0.3], loud: 1.02 },
    ceto: { length: 1.9, tune: [104, 236, 62], wave: 'triangle', mouth: [[300, 1.4], [820, 0.6]], shake: [3.1, 0.05], growl: [9, 0.35], air: [420, 1300, 0.5], loud: 2.25 },
    morfeo: { length: 1.6, tune: [330, 392, 294], wave: 'triangle', mouth: [[480, 1], [1050, 0.7]], shake: [5.1, 0.03], air: [1700, 2700, 0.6], loud: 1.4 },
    helios: { length: 1.3, tune: [147, 220, 110], wave: 'sawtooth', mouth: [[700, 1], [1450, 0.8], [2900, 0.5]], shake: [6.4, 0.02], growl: [24, 0.3], air: [2800, 900, 0.3], loud: 4 },
  }
  // The same throat for every occasion: pitch, length, loudness and the breath that goes with it.
  const moods = {
    aviso: { pitch: 1.12, length: 0.8, loud: 0.8, air: 1, bend: 1.25 },
    dolor: { pitch: 1.35, length: 0.42, loud: 0.75, air: 0.8, bend: 0.8 },
    ataque: { pitch: 1, length: 1, loud: 1, air: 1, bend: 1 },
    muerte: { pitch: 0.95, length: 1.7, loud: 1, air: 1.4, bend: 0.55 },
    rugido: { pitch: 0.92, length: 1.7, loud: 1.25, air: 1.5, bend: 1 },
  }
  const curve = Float32Array.from({ length: 257 }, (_, i) => 0.72 * Math.tanh((i / 128 - 1) / 0.72))
  const breath = new WeakMap()
  function hiss(ac) {
    if (!breath.has(ac)) {
      const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate),
        d = b.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      breath.set(ac, b)
    }
    return breath.get(ac)
  }
  const gain = (ac, v) => {
    const g = ac.createGain()
    g.gain.value = v
    return g
  }
  function voice(ac, out, name, mood, t = ac.currentTime, { pan = 0, loud = 1, pitch = 1 } = {}) {
    const v = cast[name],
      m = moods[mood],
      len = v.length * m.length,
      end = t + len,
      p = pitch * m.pitch,
      [a, b, z] = v.tune.map((f) => f * p)
    const body = ac.createGain(),
      peak = 0.3 * loud * v.loud * m.loud
    body.gain.setValueAtTime(0.0001, t)
    body.gain.linearRampToValueAtTime(peak, t + min(0.07, len * 0.16))
    body.gain.setValueAtTime(peak, t + len * 0.45)
    body.gain.exponentialRampToValueAtTime(0.0001, end)
    // Never harsher than the music, whatever adds up inside
    const soft = ac.createWaveShaper()
    soft.curve = curve
    body.connect(soft)
    if (ac.createStereoPanner) {
      const s = ac.createStereoPanner()
      s.pan.value = max(-1, min(1, pan)) * 0.7
      soft.connect(s).connect(out)
    } else soft.connect(out)
    let throat = body
    if (v.growl) {
      const [rate, depth] = v.growl,
        lfo = ac.createOscillator()
      throat = gain(ac, 1 - depth / 2)
      lfo.type = 'triangle'
      lfo.frequency.setValueAtTime(rate * 1.15, t)
      lfo.frequency.linearRampToValueAtTime(rate * 0.75, end)
      lfo.connect(gain(ac, depth / 2)).connect(throat.gain)
      throat.connect(body)
      lfo.start(t)
      lfo.stop(end)
    }
    const mouth = v.mouth.map(([f, k]) => {
      const q = ac.createBiquadFilter()
      q.type = 'bandpass'
      q.Q.value = 3.2
      q.frequency.setValueAtTime(f * 0.8, t)
      q.frequency.linearRampToValueAtTime(f * 1.15, t + len * 0.3)
      q.frequency.linearRampToValueAtTime(f * 0.72, end)
      q.connect(gain(ac, k * 1.7)).connect(throat)
      return q
    })
    const chest = gain(ac, v.wave === 'sine' || v.wave === 'triangle' ? 0.5 : 0.16)
    chest.connect(throat)
    let wobble = null
    if (v.shake) {
      wobble = ac.createOscillator()
      wobble.frequency.value = v.shake[0]
      wobble.start(t)
      wobble.stop(end)
    }
    for (const [tune, k] of [[1, 0.6], [1.012, 0.4], [0.5, name === 'nereid' || name === 'morfeo' ? 0 : 0.35]]) {
      if (!k) continue
      const o = ac.createOscillator(),
        g = gain(ac, k)
      o.type = v.wave
      o.frequency.setValueAtTime(a * tune, t)
      o.frequency.exponentialRampToValueAtTime(b * tune, t + len * 0.28)
      o.frequency.exponentialRampToValueAtTime(max(18, z * m.bend * tune), end)
      if (wobble) wobble.connect(gain(ac, a * tune * v.shake[1])).connect(o.frequency)
      o.connect(g)
      for (const q of mouth) g.connect(q)
      g.connect(chest)
      o.start(t)
      o.stop(end)
    }
    if (v.air) {
      const n = ac.createBufferSource(),
        q = ac.createBiquadFilter()
      n.buffer = hiss(ac)
      n.loop = true
      q.type = 'bandpass'
      q.Q.value = 0.8
      q.frequency.setValueAtTime(v.air[0], t)
      q.frequency.exponentialRampToValueAtTime(v.air[1], end)
      n.connect(q).connect(gain(ac, v.air[2] * m.air * 0.55)).connect(throat)
      n.start(t, Math.random() * 0.5)
      n.stop(end)
    }
    return len
  }

  // ---- Percussion ----
  // Each song starts on its first beat. Steps are half beats: 1 deep, 2 middle, 3 light, 4 metal.
  const scores = {
    marcha: { beat: 60 / 144, deep: 82, bars: ['1.3.2.331.3.2.2.', '1.332.331.332242'] },
    mar: { beat: 0.5, deep: 55, bars: ['1...3...2...3.2.', '1..13.3.2..13.22'] },
    portada: { beat: 0.5, deep: 55, bars: ['1..12.3.1..12.33', '1.312.331.312242'] },
    sombra: { beat: 60 / 140, deep: 62, bars: ['1...3.2...3.', '1.3.3.2.3.33'] },
  }
  function drum(ac, out, kind, t, deep, loud = 1) {
    const [f, to, len, k, air, low] = {
      1: [deep * 1.9, deep * 0.62, 0.5, 0.95, 0.3, 420],
      2: [deep * 2.9, deep * 1.3, 0.26, 0.6, 0.35, 1100],
      3: [0, 0, 0.07, 0, 0.3, 6200],
      4: [1240, 1180, 0.3, 0.13, 0.14, 4800],
    }[kind]
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(loud, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    g.connect(out)
    if (k) {
      const o = ac.createOscillator()
      o.type = kind === '4' ? 'square' : 'sine'
      o.frequency.setValueAtTime(f, t)
      o.frequency.exponentialRampToValueAtTime(to, t + len * 0.45)
      o.connect(gain(ac, k)).connect(g)
      o.start(t)
      o.stop(t + len)
    }
    const n = ac.createBufferSource(),
      q = ac.createBiquadFilter(),
      snap = ac.createGain()
    n.buffer = hiss(ac)
    q.type = kind > 2 ? 'highpass' : 'lowpass'
    q.frequency.value = low
    snap.gain.setValueAtTime(air, t)
    snap.gain.exponentialRampToValueAtTime(0.0001, t + min(len, 0.11))
    n.connect(q).connect(snap).connect(g)
    n.start(t, Math.random() * 0.8, len)
  }
  // Follows a song. `at` is its position in seconds; call it often, it writes a little ahead.
  function drummer() {
    let next = null
    return {
      quiet: () => (next = null),
      follow(ac, out, song, at, power) {
        const s = scores[song],
          step = s.beat / 2,
          here = at / step
        // Start on a whole step; after a pause or a loop, catch up without a rush of beats.
        if (next === null || next < here - 1 || next > here + 4) next = Math.ceil(here)
        while (next * step < at + 0.16) {
          const bar = s.bars[power > 1 ? 1 : 0],
            kind = bar[next % bar.length]
          if (kind !== '.') drum(ac, out, kind, ac.currentTime + max(0, next * step - at), s.deep, kind === '3' ? 0.5 : 0.8)
          next++
        }
      },
    }
  }

  // ---- Who speaks and when ----
  // A few voices at a time, and never the same one twice in a row.
  function speaker() {
    let busy = []
    const last = new Map()
    return function say(ac, out, name, mood, o = {}) {
      const now = ac.currentTime,
        big = mood === 'rugido' || mood === 'muerte',
        rest = o.rest ?? { aviso: 0.5, dolor: 0.28, ataque: 3.2, muerte: 0.1, rugido: 0.1 }[mood],
        key = name + mood
      busy = busy.filter((t) => t > now)
      if (!big && (busy.length > 3 || now - (last.get(key) ?? -9) < rest)) return false
      last.set(key, now)
      busy.push(now + voice(ac, out, name, mood, now, { ...o, pitch: (o.pitch || 1) * (0.94 + Math.random() * 0.12) }))
      return true
    }
  }
  return { cast, moods, scores, voice, drum, drummer, speaker }
})()
