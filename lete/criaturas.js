// Criaturas de Ecos de la Tierra: segundos ataques, escudos y élites.
const criaturas = (() => {
  const times = { leap: [44, 34], ward: [18, 120], dive: [50, 56], fan: [52, 8] }
  const lessons = {
    leap: 'La criatura salta: apártate de la marca',
    ward: 'Se cubre con un escudo: por la espalda o al tercer golpe',
    dive: 'Cae en picado: sal de la marca',
    fan: 'Prepara tres disparos: busca el hueco',
  }
  const told = new Set()
  let tip = null
  // The strongest of its kind in each zone. In the story they only wait on the high and deep paths.
  function crown() {
    if (boss || foes.length < 3) return
    const chosen = trial ? [foes[2], foes[foes.length - 1]] : biomas.at() ? [foes[foes.length - 1]] : area ? [foes[0], foes[1]] : [foes[1]]
    for (const e of chosen) {
      e.elite = true
      e.hp = e.max = trial ? (e.fly ? 6 : 9) : e.fly ? 4 : 6
    }
  }
  const nest = (e) => [e.ox + sin(clock * 0.027 + e.phase) * 84, e.oy + sin(clock * 0.047 + e.phase) * 28]
  const busy = (e) => foes.filter((q) => q !== e && q.hp > 0 && q.wind && abs(q.x - p.x) < 560).length > 1
  function begin(e, dx, dy) {
    const far = abs(dx)
    let k
    if (e.fly) {
      if (dy > 40 && far < 330 && (!e.elite || e.turn !== 'dive')) k = 'dive'
      else if (e.elite && far < 430) k = 'fan'
    } else {
      const friend = foes.some((q) => q !== e && q.hp > 0 && abs(q.x - e.x) < 460 && abs(q.y - e.y) < 420)
      if (far < 340 && abs(dy) < 130 && (e.elite || friend) && e.turn !== 'ward') k = 'ward'
      else if (far > 100 && far < 330 && abs(dy) < 130) k = 'leap'
    }
    if (!k || (k !== 'ward' && busy(e))) return false
    e.turn = k
    e.dir = dx < 0 ? -1 : 1
    e.plan = { k, t: 0, x: e.x, y: e.y, tx: p.x, ty: p.y }
    if (!told.has(k)) {
      told.add(k)
      tip = { text: lessons[k], t: 170 }
    }
    note(k === 'ward' ? 392 : 330, 0.24, 0.1, 'sine', 0, k === 'ward' ? 588 : 220)
    return true
  }
  function finish(e) {
    e.plan = null
    e.wind = 0
    e.cool = max(e.cool, 48)
    e.next = e.elite ? 110 : 190
  }
  // One step. True while the creature is busy with its second attack.
  function turn(e, dx, dy) {
    if (!e.plan) {
      e.next ??= e.elite ? 50 : 110 + (e.phase % 40)
      if (abs(dx) < 520 && abs(dy) < 373 && e.next) e.next--
      if (e.next || e.wind || e.cool || e.hit || !begin(e, dx, dy)) return false
    }
    const q = e.plan,
      [warn, act] = times[q.k]
    if (e.hit > 0) {
      e.hit--
      // A blow in time stops the preparation. Elites do not flinch.
      if (!e.elite && q.k !== 'ward' && q.t < warn) {
        finish(e)
        return true
      }
    }
    q.t++
    if (q.t <= warn) {
      e.wind = warn - q.t + 1
      if (q.t < warn - 15 && q.k !== 'ward') {
        const [a, b] = q.k === 'leap' ? [e.ox - 136, e.ox + 90] : [e.x - 280, e.x + 280]
        q.tx = clamp(p.x, a, b)
        q.ty = q.k === 'leap' ? e.oy : p.y
        e.dir = q.tx < e.x ? -1 : 1
      }
      return true
    }
    e.wind = 0
    const u = (q.t - warn) / act
    if (q.k === 'leap') {
      e.x = q.x + (q.tx - q.x) * u
      e.y = q.y - 150 * sin(Math.PI * u)
      if (abs(p.x - e.x) < 43 && abs(p.y - e.y) < 52) damage(e.x)
      if (u >= 1) burst(e.x, e.y, zone().hue, 12, 6)
    } else if (q.k === 'dive') {
      const s = sin(Math.PI * u),
        [hx, hy] = u < 0.5 ? [q.x, q.y] : nest(e)
      e.x = hx + (q.tx - hx) * s
      e.y = hy + (q.ty - 4 - hy) * s
      if (abs(p.x - e.x) < 44 && abs(p.y - 40 - (e.y - 37)) < 52) damage(e.x)
    } else if (q.k === 'fan' && q.t === warn + 1) {
      const a = Math.atan2(dy, dx)
      for (const d of [-0.36, 0, 0.36]) shots.push({ x: e.x, y: e.y - 34, vx: cos(a + d) * 5, vy: sin(a + d) * 5, t: 135 })
      note(516, 0.23, 0.1, 'sine', 0, 144)
    } else if (q.k === 'ward' && q.t % 34 === 0 && u < 0.9) e.dir = dx < 0 ? -1 : 1
    if (q.t >= warn + act) {
      if (q.k === 'leap') e.y = e.oy
      finish(e)
    }
    return true
  }
  const covered = (e) => e.plan?.k === 'ward' && e.plan.t > times.ward[0]
  // How much of a blow gets through a raised shield. The third blow and the counterattack break it.
  function shield(e, n) {
    if (!covered(e) || (p.x - e.x) * e.dir < 0) return n
    if (n >= 3) {
      finish(e)
      if (trial) ring(e.x, e.y - 40, gold)
      else burst(e.x, e.y - 40, gold, 30, 9)
      return n
    }
    burst(e.x + e.dir * 40, e.y - 40, gold, 8, 5)
    note(1320, 0.16, 0.12, 'triangle', 0, 1760)
    return 0
  }
  function fallen(e) {
    if (!e.elite) return
    p.hp = min(full(), p.hp + 1)
    if (trial) p.energy = 100
    else p.guard = max(p.guard || 0, 1)
    tip = { text: trial ? 'Élite vencida: recuperas vida y la luz del Filo' : 'Élite vencida: recuperas vida y ganas un escudo', t: 150 }
    note(988, 0.8, 0.18)
  }
  function step() {
    if (tip && !--tip.t) tip = null
  }
  const clear = () => (tip = null)

  // ---- Drawing ----
  const hue = (e) => (e.fly ? '#ffc98a' : '#d9a4ff')
  function rune(x, y, r, k) {
    push(x, y, 1, 0.28)
    c.globalAlpha *= 0.85
    oval(0, 0, r, r, '#c4123a66', ink, 9)
    oval(0, 0, r, r, null, rose, 5)
    oval(0, 0, max(1, r * (1 - k)), max(1, r * (1 - k)), null, ivory, 5)
    pop()
  }
  function behind(e) {
    if (e.elite) {
      const y = e.y - 36
      glow(e.x, y, 120 + 8 * sin(clock * 0.1), hue(e), 0.55)
      if (!e.fly) {
        push(e.x, e.y, 1, 0.26)
        oval(0, 0, 66, 66, '#0c0a1c66', ink, 9)
        oval(0, 0, 66, 66, null, hue(e), 5)
        pop()
      }
      for (let i = 0; i < 5; i++) {
        const a = clock * 0.03 + (i * Math.PI * 2) / 5
        star(e.x + cos(a) * 66, (e.fly ? y : e.y) + sin(a) * (e.fly ? 48 : 17), 8, hue(e))
      }
    }
    const q = e.plan
    if (!q) return
    const k = q.t / times[q.k][0]
    if (k >= 1) return
    if (q.k === 'leap' || q.k === 'dive') {
      rune(q.tx, q.ty, 52, k)
      for (let i = 1; i < 10; i++) {
        const u = i / 10,
          x = q.x + (q.tx - q.x) * u,
          y = q.k === 'leap' ? q.y - 40 - 150 * sin(Math.PI * u) : q.y - 37 + (q.ty - q.y) * u
        oval(x, y, 5, 5, (i + (clock >> 2)) % 3 ? rose : ivory, ink, 2.5)
      }
    }
    if (q.k === 'fan') {
      const a = Math.atan2(p.y - e.y, p.x - e.x)
      for (const d of [-0.36, 0, 0.36]) for (let i = 1; i < 6; i++) oval(e.x + cos(a + d) * (30 + i * 26), e.y - 34 + sin(a + d) * (30 + i * 26), 5, 5, rose, ink, 2.5)
    }
  }
  function front(e) {
    if (covered(e)) {
      const u = (e.plan.t - times.ward[0]) / times.ward[1]
      push(e.x, e.y - 38, e.dir, 1)
      c.globalAlpha *= min(1, (1 - u) * 6)
      glow(44, 0, 74, gold, 0.5)
      art('M30 -56Q86 0 30 56Q56 0 30 -56Z', '#ffe9b0cc', ivory, 3)
      star(58, 0, 15, ivory)
      pop()
    }
    if (e.elite) {
      const y = e.y - (e.fly ? 118 : 104)
      c.fillStyle = '#0c0a1cd8'
      c.beginPath()
      c.roundRect(e.x - 46, y - 25, 92, 36, 7)
      c.fill()
      text('ÉLITE', e.x, y - 6, 17, hue(e))
      c.fillStyle = hue(e)
      c.fillRect(e.x - 40, y + 2, (80 * max(0, e.hp)) / e.max, 4)
    }
  }
  return { crown, turn, shield, fallen, covered, behind, front, step, clear, tip: () => tip, times }
})()
