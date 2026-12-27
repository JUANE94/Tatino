// The loose file edition can play local MP3s even when file:// blocks fetch.
const bossSongs = [
  ['assets/ceto.mp3', 'La marea de los muertos'],
  ['assets/morfeo.mp3', 'Vals de los durmientes'],
  ['assets/helios.mp3', 'Marcha del sol caído'],
]
let concert = null
const drums = voces.drummer()
const recordings = new Map()
function loadSong(url) {
  if (!recordings.has(url)) {
    recordings.set(
      url,
      fetch(url)
        .then((r) => {
          if (!r.ok) throw Error('Audio no disponible')
          return r.arrayBuffer()
        })
        .then((data) => ac.decodeAudioData(data))
        .catch(() => {
          recordings.delete(url)
          return null
        }),
    )
  }
  return recordings.get(url)
}
function battleMusic() {
  const enemy = ['play', 'pause'].includes(guia.back) && boss?.hp > 0 ? boss : null
  const now = ac.currentTime
  if (concert && concert.enemy !== enemy) {
    const { gain, source, media } = concert
    gain.gain.setTargetAtTime(0, now, 0.07)
    if (source) source.stop(now + 0.38)
    if (media) media.pause()
    concert = null
    nextNote = now + 0.34
  }
  if (!enemy) return false
  if (!concert) {
    const [url] = bossSongs[boss.song ?? area]
    const gain = ac.createGain()
    gain.gain.value = 0
    gain.connect(channels.musica.dry)
    const song = (concert = { enemy, gain })
    if (location.protocol === 'file:' && !url.startsWith('data:')) {
      song.media = new Audio(url)
      song.media.loop = true
      song.media.volume = 0
      song.media.play().catch(() => (song.failed = true))
    } else {
      loadSong(url).then((buffer) => {
        if (song !== concert) return
        if (!buffer) {
          song.failed = true
          return
        }
        const source = (song.source = ac.createBufferSource())
        source.buffer = buffer
        source.loop = true
        source.connect(gain)
        source.start()
        song.start = ac.currentTime
      })
    }
  }
  // Unleashed guardians: the song holds its breath during the roar and comes back with drums.
  const loose = enemy.hp <= (enemy.max || 20) / 2,
    vol = guia.back === 'pause' || !songs ? 0 : enemy.awe ? 0.3 : loose ? 1.06 : 0.86
  const { media, source } = concert,
    at = media ? (media.paused ? 0 : media.currentTime) : source ? (now - concert.start) % source.buffer.duration : 0
  if (loose && vol && !enemy.awe && at && !muted) drums.follow(ac, channels.musica.dry, ['mar', 'sombra', 'marcha'][boss.song ?? area], at, enemy.hp < enemy.max * 0.22 ? 2 : 1)
  else drums.quiet()
  if (concert.media) concert.media.volume = muted ? 0 : vol * 0.45 * loudness('musica')
  if (concert.volume !== vol) {
    concert.volume = vol
    concert.gain.gain.setTargetAtTime(vol, now, 0.08)
  }
  return !concert.failed
}

// Creatures and guardians speak when something changes in them. Called after every step of the game.
const say = voces.speaker()
let heard = new Map()
function listen() {
  const now = new Map()
  for (const o of [boss, ...(foes || [])]) if (o) now.set(o, [o.hp, !!o.wind, o.awe || 0, o.stage])
  const old = heard
  heard = now
  if (!ac || muted || ac.state !== 'running' || scene !== 'play') return
  for (const [o, [hp, wind, awe, stage]] of old) {
    const great = 'stage' in o,
      far = o.x - p.x
    if (!great && abs(far) + abs(o.y - p.y) > 1000) continue
    if (!now.has(o) && o.hp > 0) continue // another zone
    const name = great ? o.voice || ['ceto', 'morfeo', 'helios'][area] : o.fly ? 'polilla' : 'bestia',
      how = { pan: far / 640, loud: great ? 1.2 : 1.1 - abs(far) / 1300, pitch: o.elite ? 0.78 : 1 }
    if ((o.awe || 0) > awe) say(ac, channels.efectos.dry, name, 'rugido', how)
    else if (o.hp <= 0 && hp > 0) say(ac, channels.efectos.dry, name, 'muerte', how)
    else if (o.hp < hp) say(ac, channels.efectos.dry, name, 'dolor', { ...how, loud: how.loud * 0.8, rest: great ? 1.3 : 0.28 })
    else if (great ? stage === 'rest' && o.stage !== stage : o.wind && !wind) say(ac, channels.efectos.dry, name, great ? 'ataque' : 'aviso', { ...how, loud: how.loud * (great ? 0.65 : 1) })
  }
}
