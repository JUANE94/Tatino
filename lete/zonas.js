// Los monumentos, la vegetación y las criaturas comparten la luz de cada zona.
const zonas = (() => {
  const ready = () => vida.usable('monumentos') && vida.usable('bestiario') && vida.usable('cornisas')
  const heights = {hielo:420,nacar:400,luna:530,fragua:444,atlas:505,cronos:583,prometeo:478,medusa:510}
  const objects = {
    hielo:['flores','hielo'], nacar:['coral','flores'], luna:['esfera','amatista'], fragua:['tubos','rueda'],
    atlas:['flores','esfera'], cronos:['rueda','esfera'], prometeo:['tubos','amatista'], medusa:['flores','coral']
  }
  const id = (q = biomas.at()) => (trial || !q ? null : q.titan !== undefined ? ['atlas', 'cronos', 'prometeo', 'medusa'][q.titan] : q.tale ? ['hielo', 'nacar', 'luna', 'fragua'][q.n] : null)
  // Places where neither grass nor ivy grows
  const bare = () => ['hielo', 'fragua', 'atlas', 'cronos', 'prometeo'].includes(id())

  // The same piece seen through the air of the place
  const veiled = new Map()
  function far(name, deep, mist, x, y, turn, sx, sy, h) {
    const key = [name, deep, mist, h].join()
    const w = name==='cronos' ? 456 : name==='luna' ? 425 : h
    if (!veiled.has(key)) {
      const q = document.createElement('canvas'),
        g = q.getContext('2d')
      q.width = w
      q.height = h
      grabados.decor(name,0,0,w,h,g)
      g.globalCompositeOperation = 'source-atop'
      for (const col of [deep, mist]) {
        g.fillStyle = col
        g.fillRect(0, 0, w, h)
      }
      if (h>350) {
        // Its feet are lost in the mist
        const fade = g.createLinearGradient(0, h - 110, 0, h - 12)
        fade.addColorStop(0, '#000')
        fade.addColorStop(1, '#0000')
        g.globalCompositeOperation = 'destination-in'
        g.fillStyle = fade
        g.fillRect(0, 0, w, h)
      }
      veiled.set(key, q)
    }
    push(x, y, sx, sy, turn)
    c.drawImage(veiled.get(key), -w/2, name==='rueda' ? -h/2 : -h)
    pop()
  }

  // ---- The giant, between the painting and the path
  const SPEED = 0.55
  const spots = () => (zone().w > 3000 ? [[760, 1], [1900, -1]] : [[900, 1]])
  // Columns leave room for it.
  const clears = (x) => !!id() && ready() && spots().some(([s]) => abs(x + cam * SPEED - s) < 300)
  function behind() {
    const n = id()
    if (!n || !ready()) return
    const r = biomas.at().look,
      deep = r.deep + '8a',
      mist = r.mist + '30',
      y = 604 - viewY * 0.5
    for (const [s, d] of spots()) {
      const x = s - cam * SPEED
      if (x < -420 || x > 1700 || y < -40 || y > 1400) continue
      const k = 1.12
      glow(x, y - 300, 380, zone().hue, 0.22)
      if (n === 'cronos') {
        // The clockwork that moves the tower
        far('rueda', deep, mist, x - d * 210, y - 330, time * 0.006, 1.05, 1.05, 310)
        far('rueda', deep, mist, x - d * 268, y - 96, -time * 0.0084 + 0.2, 0.76, 0.76, 310)
        far('rueda', deep, mist, x + d * 214, y - 170, -time * 0.0075, 0.9, 0.9, 310)
      }
      far(n, deep, mist, x, y, 0, d * k, k, heights[n])
      if (n === 'cronos') glow(x, y-307*k, 108, gold, 0.35+0.12*sin(time*0.033))
      if (n === 'prometeo') glow(x, y-419*k, 135, ice, 0.5+0.14*sin(time*0.075))
      if (n === 'fragua') glow(x, y - 70, 170 + 20 * sin(time * 0.06), '#ff7a2a', 0.5)
      if (n === 'medusa') glow(x, y - 205, 100, zone().hue, 0.25 + 0.2 * sin(time * 0.03))
      if (n === 'nacar') glow(x, y - 145, 110 + 12 * sin(time * 0.04), zone().hue, 0.45)
    }
  }

  // ---- Objects on the ground, always in the same spots
  const set = new Map()
  function layout(q) {
    if (set.has(q)) return set.get(q)
    const list = []
    q.tiles.forEach(([x, y, w, kind], i) => {
      if (kind || w < 210) return
      const many = y === 590 ? Math.max(1, floor(w / 250)) : seed(i * 7 + q.n) > 0.45 ? 1 : 0
      for (let j = 0; j < many; j++) {
        const at = x + 48 + (w - 96) * ((j + 0.2 + 0.6 * seed(i * 5 + j * 3 + q.n)) / many)
        const busy = [[96, 590], ...q.voices, ...(q.relic ? [q.relic] : []), ...(q.memory ? [q.memory] : [])].some(([a, b]) => b === y && abs(a - at) < 105)
        if (busy || (q.titan === 3 && y === 590)) continue // her garden already has its statues
        list.push([at, y, (i + j) % 2, seed(i + j * 9) > 0.5 ? 1 : -1, 0.82 + 0.22 * seed(i * 3 + j)])
      }
    })
    set.set(q, list)
    return list
  }
  function world() {
    const n = id()
    if (!n || !ready()) return
    const r = biomas.at().look
    for (const [x, y, kind, d, k] of layout(biomas.at())) {
      if (abs(x-cam-640)>=780 || abs(y-viewY-360)>=520) continue
      const name = objects[n][kind]
      const h = kind ? 113 : 136
      far(name,r.deep+'51',r.mist+'18',x,y+3-(name==='rueda'?h*k*0.42:0),0,d*k,k,h)
    }
  }

  // Un módulo por bioma. El borde pintado coincide con la superficie física.
  const ledges = {
    hielo:[24,18,735,178], nacar:[778,22,745,181],
    luna:[16,210,742,176], fragua:[777,212,745,164],
    atlas:[14,397,742,171], cronos:[780,397,743,164],
    prometeo:[10,580,750,163], medusa:[776,574,748,175]
  }
  function trim(w,ground) {
    const n = id()
    if (!n) return
    const count = max(1,Math.round(w/330)), span = w/count
    const h = clamp(span*0.23,42,ground ? 79 : 68)
    push()
    c.shadowColor = '#040615ae'
    c.shadowBlur = 6
    for (let i=0;i<count;i++) {
      c.drawImage(vida.images.cornisas,...ledges[n],span*i-2,-3,span+4,h)
    }
    pop()
  }
  function creature(e) {
    let region = id()
    if (!region && !trial) {
      // Los habitantes del túnel conservan su especie al cambiar el origen local.
      if (subsuelo.inside()) region = e.ox + (area ? 2120 : 0) < 0 ? 'luna' : 'fragua'
      else if (vigias.current()) region = ['luna','nacar','cronos'][vigias.current().chamber]
    }
    return region ? grabados.creature(e,region) : false
  }
  return { ready, id, bare, behind, clears, world, trim, creature, giants: spots, layout }
})()
