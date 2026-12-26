// The loose file edition can play local MP3s even when file:// blocks fetch.
const bossSongs = [
  ['assets/ceto.mp3', 'La marea de los muertos'],
  ['assets/morfeo.mp3', 'Vals de los durmientes'],
  ['assets/helios.mp3', 'Marcha del sol caído'],
]
let concert = null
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
    const [url] = bossSongs[area]
    const gain = ac.createGain()
    gain.gain.value = 0
    gain.connect(master)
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
      })
    }
  }
  const vol = guia.back === 'pause' || !songs ? 0 : enemy.hp <= (enemy.max || 20) / 2 ? 1.06 : 0.86
  if (concert.media) concert.media.volume = muted ? 0 : vol * 0.45
  if (concert.volume !== vol) {
    concert.volume = vol
    concert.gain.gain.setTargetAtTime(vol, now, 0.08)
  }
  return !concert.failed
}
