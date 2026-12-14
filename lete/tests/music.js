;async () => {
  soundOn()
  const measures = []
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const analyser = ac.createAnalyser()
  master.connect(analyser)
  const pcm = new Float32Array(analyser.fftSize)
  for (const i of [1, 3, 5]) {
    beginTrial(i)
    music()
    const active = concert
    for (let n = 0; n < 100 && !active.source; n++) await wait(30)
    if (!active.source) throw Error('Missing audio')
    await wait(340)
    analyser.getFloatTimeDomainData(pcm)
    const peak = Math.max(...pcm)
    boss.hp = 3
    music()
    const loud = concert.volume
    tap('escape')
    music()
    const quiet = concert.volume === 0
    tap('escape')
    music()
    tap('m')
    const mute = master.gain.value === 0
    tap('m')
    boss.hp = 0
    music()
    measures.push({
      i,
      peak,
      duration: active.source.buffer.duration,
      loop: active.source.loop,
      loud,
      quiet,
      mute,
      stopped: !concert,
    })
  }
  beginTrial(1)
  music()
  beginTrial(3)
  music()
  await wait(30)
  if (concert.enemy !== boss || concert.source.buffer.duration > 42) throw Error('Stale song')
  beginTrial(4)
  music()
  if (concert) throw Error('Still playing')
  return measures
}
