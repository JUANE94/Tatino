// Criaturas de El asalto al Olimpo: segundos ataques, escudos, cantos y élites.
// Las rutas no cambian: las élites salen de la semilla sin gastar tiradas.
const criaturas = (() => {
  const { ivory, gold, at, disc, line, fade, glow, star } = arena.kit
  const { sin, cos, min, max, abs, sign, hypot, PI } = Math
  const clamp = (n, a, b) => max(a, min(b, n))
  const hues = { shade: '#78ffe1', wing: '#fd9bff', crab: '#ff9a62', jelly: '#dc8bff', guard: '#ffd36b', satyr: '#d6ff7a', golem: '#a9ecff', spark: '#ffd05c', nereid: '#8dffcf' }
  const plans = { shade: 'leap', wing: 'dive', crab: 'lob', jelly: 'zap', guard: 'ward', nereid: 'song' }
  // Frames of warning, and of the action itself
  const times = { leap: [30, 24], dive: [38, 50], lob: [34, 12], zap: [48, 12], ward: [14, 96], song: [64, 10] }
  const lessons = {
    leap: 'La sombra salta  ·  Esquiva por debajo',
    dive: 'La arpía cae en picado  ·  Sal de la marca',
    lob: 'El cangrejo lanza burbujas  ·  Córtalas',
    zap: 'La medusa va a descargar  ·  Aléjate',
    ward: 'El guardián se cubre  ·  Golpéalo por la espalda',
    song: 'La nereida cura con su canto  ·  Golpéala',
  }
  const reach = 50 // of the discharge

  // Two of the ordinary creatures of each route are elites.
  function crown() {
    const pool = route.enemies.filter((e) => !e.trait && e.x > 500)
    let n = (run.seed ^ (route.sea ? 0x5bd1e995 : route.first ? 0x27d4eb2f : 0x1b873593)) >>> 0
    for (let i = 0; i < 2 && pool.length; i++) {
      n = (Math.imul(n ^ (n >>> 15), 2246822519) + 374761393) >>> 0
      const e = pool.splice(n % pool.length, 1)[0]
      e.elite = true
      e.hp = e.max = Math.round(e.max * 1.7)
    }
  }
  const ally = (e, far, hurt) =>
    route.enemies.find((q) => q !== e && q.hp && abs(q.x - e.x) < far && (!hurt || q.hp < q.max))
  // At most two creatures prepare a blow at the same time.
  const busy = (e) => route.enemies.filter((q) => q !== e && q.hp && q.wind && abs(q.x - hero.x) < 240).length > 1

  function begin(e, dx, dy) {
    const k = plans[e.kind],
      far = abs(dx),
      fits = {
        leap: far > 48 && far < 150 && abs(dy) < 60,
        dive: far < 150 && dy > 10,
        lob: far > 60 && far < 200 && abs(dy) < 90,
        zap: far < 84 && abs(dy) < 84,
        ward: far < 170 && abs(dy) < 50 && (e.elite || ally(e, 175)),
        song: far < 230 && ally(e, 260, true),
      }[k]
    if (!fits || (k !== 'ward' && busy(e))) return false
    e.dir = sign(dx) || e.dir
    e.run = false
    e.plan = { k, t: 0, x: e.x, y: e.y, tx: hero.x, ty: hero.y, ally: k === 'song' ? ally(e, 260, true) : null }
    const told = (route.told ||= {})
    if (!told[k] && !route.timer) {
      told[k] = true
      announce(lessons[k], 120)
    }
    sound(k === 'song' ? 660 : 330, 0.22, 0.07, 'sine', k === 'song' ? 990 : 220)
    return true
  }
  function finish(e) {
    e.plan = null
    e.wind = e.swing = 0
    e.rest = max(e.rest, 34)
    e.next = e.elite ? 120 : 190
  }
  const touches = (e, w = 23, h = 34) => abs(hero.x - e.x) < w && abs(hero.y - e.y) < h

  const hover = (e) => e.home + sin(frame * 0.06 + e.x * 0.01) * 13
  // One step. True while the creature is busy with its second attack.
  function turn(e, dx, dy) {
    if (!e.plan) {
      e.next ??= e.elite ? 40 : 70 + ((e.max * 7 + (e.left | 0)) % 70)
      if (abs(dx) < 230 && e.next) e.next--
      if (e.next || e.wind || e.swing || e.rest || e.inv || e.follow) return false
      if (!begin(e, dx, dy)) return false
    }
    const p = e.plan,
      [warn, act] = times[p.k]
    // A blow in time stops the preparation. Elites do not flinch.
    if (e.inv && p.t < warn && !e.elite && p.k !== 'ward') {
      finish(e)
      gainGlory(3)
      return true
    }
    p.t++
    // Those who float keep floating.
    if (p.k === 'zap' || p.k === 'song') {
      const jelly = p.k === 'zap'
      e.dir = sign(dx) || 1
      e.y = e.home + sin(frame * 0.052 + e.left) * (jelly ? 24 : 6)
      e.x = (e.left + e.right) / 2 + sin(frame * 0.026 + e.left) * (jelly ? 34 : 22)
    }
    if (p.t <= warn) {
      e.wind = warn - p.t + 1
      if (p.k === 'leap' || p.k === 'dive') {
        // The mark follows the hero, and stays still in the last instant.
        if (p.t < warn - 12) {
          p.tx = p.k === 'leap' ? clamp(hero.x, max(e.left, e.x - 130), min(e.right, e.x + 130)) : clamp(hero.x, e.x - 130, e.x + 130)
          p.ty = p.k === 'leap' ? e.home : hero.y
          e.dir = sign(p.tx - e.x) || e.dir
        }
      }
      return true
    }
    e.wind = 0
    const u = (p.t - warn) / act
    if (p.k === 'leap') {
      e.swing = 6
      e.x = p.x + (p.tx - p.x) * u
      e.y = p.y - 58 * sin(PI * u)
      if (touches(e)) hurt(12)
    } else if (p.k === 'dive') {
      const s = sin(PI * u)
      e.x = p.x + (p.tx - p.x) * s
      // It returns to where its own flight would be by now.
      const nest = u < 0.5 ? p.y : hover(e)
      e.y = nest + (p.ty - nest) * s
      e.dir = sign((p.tx - p.x) * cos(PI * u)) || e.dir
      if (touches(e, 20, 28)) hurt(12)
    } else if (p.k === 'lob') {
      if (p.t === warn + 1) {
        for (const v of e.elite ? [1.1, 1.9, 2.8] : [1.3, 2.4]) shots.push({ x: e.x, y: e.y - 26, vx: e.dir * v, vy: -4.1, g: 0.11, bubble: true })
        sound(420, 0.25, 0.09, 'sine', 760)
      }
      e.swing = 0
    } else if (p.k === 'zap') {
      if (p.t === warn + 1) sound(1300, 0.3, 0.09, 'sawtooth', 240)
      if (u < 0.6 && hypot(hero.x - e.x, hero.y - 20 - (e.y - 18)) < reach) hurt(14)
    } else if (p.k === 'ward') {
      e.dir = u < 0.96 && p.t % 26 === 0 ? sign(dx) || e.dir : e.dir // turns slowly: there is time to pass behind
    } else if (p.k === 'song' && p.t === warn + 1) {
      const q = p.ally?.hp ? p.ally : null
      if (q) {
        q.hp = min(q.max, q.hp + Math.ceil(q.max * 0.3))
        burst(q.x, q.y - 20, '#8dffcf', 12)
        sound(880, 0.5, 0.1, 'sine', 1320)
      }
    }
    if (p.t >= warn + act) {
      if (p.k === 'leap') {
        e.x = p.tx
        e.y = p.y
      }
      if (p.k === 'dive') e.x = p.x
      finish(e)
    }
    return true
  }
  const covered = (e) => e.plan?.k === 'ward' && e.plan.t > times.ward[0]
  // A raised shield stops most of a frontal blow. A counterattack breaks it.
  function shield(e, amount, melee, answer) {
    if (!melee || !covered(e)) return amount
    if (answer) {
      finish(e)
      burst(e.x + e.dir * 18, e.y - 24, gold, 26)
      return amount
    }
    if ((hero.x - e.x) * e.dir < 0) return amount
    burst(e.x + e.dir * 20, e.y - 24, gold, 8)
    sound(1500, 0.18, 0.1, 'triangle', 1900)
    return Math.max(1, Math.round(amount * 0.25))
  }
  function fallen(e) {
    if (!e.elite) return
    run.coins += 8
    run.elites = (run.elites || 0) + 1
    heal(8)
    gainGlory(12)
    announce('Élite vencida  ·  +8 óbolos y vida', 100)
    sound(620, 0.6, 0.14, 'sine', 1240)
  }

  // ---- Drawing ----
  function rune(x, y, r, k) {
    at(x, y, 1, 0.3, 0, () => {
      disc(0, 0, r, r, '#ff6a4a2e', '#ff6a4a', 1.4)
      disc(0, 0, max(0.5, r * (1 - k)), max(0.5, r * (1 - k)), null, ivory, 1.8)
    })
  }
  function path(p, color, k) {
    c.save()
    c.globalAlpha = 0.35 + 0.5 * k
    for (let i = 1; i < 12; i++) {
      const u = i / 12,
        leap = p.k === 'leap',
        s = leap ? u : sin((PI * u) / 2),
        x = p.x + (p.tx - p.x) * s,
        y = leap ? p.y - 18 - 58 * sin(PI * u) : p.y - 18 + (p.ty - p.y) * s
      disc(x, y, 1.3, 1.3, (i + (tick >> 2)) % 4 ? color : ivory)
    }
    c.restore()
  }
  function behind(e) {
    if (e.elite) {
      const color = hues[e.kind],
        y = e.y - 22
      glow(e.x, y, 44 + 4 * sin(tick * 0.11), color, 0.6)
      c.save()
      c.globalCompositeOperation = 'lighter'
      at(e.x, e.y - 1, 1, 0.28, 0, () => {
        disc(0, 0, 25, 25, null, color, 1.3)
        c.rotate(tick * 0.025)
        for (let i = 0; i < 6; i++) star(25 * cos((i * PI) / 3), 25 * sin((i * PI) / 3), 6, color)
      })
      for (let i = 0; i < 4; i++) {
        const u = (tick * 0.013 + i / 4) % 1
        c.globalAlpha = 1 - u
        disc(e.x + 17 * sin(i * 2.6 + tick * 0.03), e.y - 52 * u, 1.3, 1.3, color)
      }
      c.restore()
    }
    const p = e.plan
    if (!p) return
    const [warn, act] = times[p.k],
      k = min(1, p.t / warn)
    if ((p.k === 'leap' || p.k === 'dive') && k < 1) {
      path(p, '#ffb08a', k)
      rune(p.tx, p.ty - 1, 19, k)
    }
    if (p.k === 'zap') {
      const y = e.y - 18
      if (k < 1) {
        c.save()
        c.globalAlpha = 0.3 + 0.5 * k
        disc(e.x, y, reach, reach, '#ff3b4a22', '#ff6a4a', 1.4)
        disc(e.x, y, reach * k, reach * k, null, ivory, 1)
        c.restore()
      } else {
        const u = (p.t - warn) / act
        c.save()
        c.globalCompositeOperation = 'lighter'
        c.globalAlpha = 1 - u
        glow(e.x, y, reach * 1.2, '#c9a4ff', 0.9)
        for (let i = 0; i < 9; i++) {
          const a = (i * PI * 2) / 9 + p.t * 0.7
          let x0 = e.x,
            y0 = y
          for (let j = 1; j < 5; j++) {
            const r = (reach * j) / 4,
              b = a + 0.3 * sin(i * 9 + j * 5 + p.t),
              x1 = e.x + r * cos(b),
              y1 = y + r * sin(b)
            line(x0, y0, x1, y1, '#f4e4ff', 1.6 - j * 0.25)
            x0 = x1
            y0 = y1
          }
        }
        c.restore()
      }
    }
    if (p.k === 'song' && p.ally?.hp && k < 1) {
      const q = p.ally
      for (let i = 0; i < 7; i++) {
        const u = (tick * 0.02 + i / 7) % 1
        star(e.x + (q.x - e.x) * u, e.y - 34 + (q.y - 20 - e.y + 34) * u - 22 * sin(PI * u), 6, i % 2 ? '#8dffcf' : ivory)
      }
      glow(q.x, q.y - 20, 34, '#8dffcf', 0.5 * k)
    }
  }
  function front(e) {
    if (!covered(e)) return
    const u = (e.plan.t - times.ward[0]) / times.ward[1],
      a = min(1, e.plan.t / 20, (1 - u) * 6)
    c.save()
    c.globalAlpha = a
    glow(e.x + e.dir * 16, e.y - 24, 30, gold, 0.45)
    at(e.x, e.y - 24, e.dir, 1, 0, () => {
      c.beginPath()
      c.moveTo(12, -26)
      c.quadraticCurveTo(33, 0, 12, 26)
      c.quadraticCurveTo(22, 0, 12, -26)
      c.fillStyle = fade(12, 0, 30, 0, '#ffd36b22', '#ffe9b0dd')
      c.fill()
      c.strokeStyle = ivory
      c.lineWidth = 1.1
      c.stroke()
      star(23, 0, 9, ivory)
    })
    c.restore()
  }
  function bubble(s) {
    glow(s.x, s.y, 17, '#ff8a5c', 0.6)
    disc(s.x, s.y, 7, 7, '#7fe9ff55', '#e9ffff', 1.2)
    disc(s.x - 2.2, s.y - 2.6, 1.8, 1.4, '#ffffffcc')
    star(s.x, s.y, 5, '#ff8a5c')
  }
  return { crown, turn, shield, fallen, covered, behind, front, bubble, hues, plans, times }
})()
