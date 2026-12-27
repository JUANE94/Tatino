// La forma divina de cada titán y Tifón, el jefe secreto. Aquí solo se dibujan:
// sus reglas están en index.html.
const divino = (() => {
  const { ink, ivory, gold, at, disc, line, fade, glow, star, art, ink2, seed } = arena.kit
  const { sin, cos, max, min, abs, PI } = Math
  const ease = (t) => t * t * (3 - 2 * t),
    clamp = (t) => max(0, min(1, t)),
    mix = (a, b, t) => a + (b - a) * t

  // Divine form
  let past = []
  function track() {
    if (!divine) {
      past = []
      return
    }
    const { x, y, dir, run, step, dash, vy, wind, slash, style } = hero
    past.unshift(animar.copy(hero, { x, y, dir, run, step, dash, vy, wind, slash, style }))
    past.length = min(past.length, 24)
  }
  // It grows in the first moments and fades in the last ones.
  const power = () => (divine ? ease(clamp(divine.t / 20)) * ease(clamp((divineTime - divine.t) / 30)) : 0)
  const size = () => (id === 0 ? 1 + 0.62 * power() : 1 + 0.1 * power())
  function tongue(x, y, h, w, tone, core) {
    const s = 4 * sin(tick * 0.22 + x)
    if (materia.fire(x, y + 1, h * 1.15, 'cian', 0, w + abs(h))) return
    ink2(new Path2D(`M${x - w} ${y}Q${x - w * 1.5} ${y - h * 0.45} ${x + s} ${y - h}Q${x + w * 0.4} ${y - h * 0.55} ${x + w * 1.2} ${y - h * 0.5}Q${x + w * 1.3} ${y - h * 0.2} ${x + w} ${y}Z`), tone)
    ink2(new Path2D(`M${x - w * 0.5} ${y}Q${x - w * 0.8} ${y - h * 0.3} ${x + s * 0.6} ${y - h * 0.62}Q${x + w * 0.8} ${y - h * 0.25} ${x + w * 0.5} ${y}Z`), core)
  }
  function aura(h, front) {
    const k = power()
    if (!k) return
    const a = cast[id][1],
      big = size()
    c.save()
    c.globalAlpha *= k
    if (!front) {
      c.globalCompositeOperation = 'lighter'
      glow(h.x, h.y - 26 * big, 62 * big, a, 0.75)
      at(h.x, h.y - 26 * big, 1, 1, tick * 0.012, () => {
        for (let i = 0; i < 12; i++) {
          c.rotate(PI / 6)
          art(i % 2 ? 'M-2 -30L0 -58L2 -30Z' : 'M-2.6 -30L0 -72L2.6 -30Z', a + '3c')
        }
      })
      c.globalCompositeOperation = 'source-over'
      if (id === 1)
        for (const [i, lag] of [
          [0, 11],
          [1, 22],
        ]) {
          const p = past[min(lag, past.length - 1)]
          if (!p) continue
          c.globalAlpha = k * (0.6 - i * 0.2)
          const x = p.x - p.dir * (13 + i * 12)
          glow(x, p.y - 24, 34, a, 0.7)
          arena.fighter(1, { ...p, x, t: 1 })
        }
      if (id === 2) for (let i = -2; i < 3; i++) tongue(h.x + i * 9, h.y + 1, 54 - abs(i) * 11 + 5 * sin(tick * 0.3 + i * 2), 7, '#18b8b4', '#bffff2')
      if (id === LIA)
        at(h.x, h.y - 30, 1, 1, tick * 0.02, () => {
          for (let i = 0; i < 6; i++) {
            c.rotate(PI / 3)
            art('M-5 -22Q-16 -46 0 -62Q8 -44 5 -22Z', i % 2 ? '#ff8fb055' : '#fff0dc44')
          }
        })
    } else {
      for (const w of waves) arena.crescent(w)
      if (id === LIA)
        for (let i = 0; i < 10; i++) {
          const t = (tick * 0.014 + i / 10) % 1
          c.globalAlpha = k * sin(t * PI)
          at(h.x + sin(i * 3 + t * 4) * 38, h.y - 60 + t * 58, 1, 1, t * 6 + i, () => art('M0 -4Q4 0 0 4Q-3 0 0 -4Z', '#ffb7c9'))
        }
      c.globalAlpha = k
      if (id === 0) {
        const step = (tick * 0.02) % 1
        for (let i = 0; i < 7; i++) {
          const t = (step + i / 7) % 1,
            x = h.x + sin(i * 2.4) * 38
          c.globalAlpha = k * sin(t * PI)
          at(x, h.y - 6 - t * 62, 0.5 + seed(i) * 0.5, 0.5 + seed(i) * 0.5, tick * 0.02 + i, () => materia.rock(i, 0, 0, 20, i, '#2a1016', '#e09a68') || art('M-7 2L-3 -6L5 -5L8 2L1 7Z', '#8a5647', ink, 2))
        }
        c.globalAlpha = k
        disc(h.x, h.y, 34, 4, null, '#ffb469', 1.4)
      }
      if (id === 2) {
        c.globalCompositeOperation = 'lighter'
        disc(h.x, h.y - 22, 48, 44, '#29f7eb0c', '#62efe155', 1.2)
        for (let i = 0; i < 9; i++) {
          const t = (tick * 0.025 + i / 9) % 1
          c.globalAlpha = k * (1 - t)
          star(h.x + sin(i * 4 + t * 3) * 34, h.y - t * 64, 5, '#c8fff3')
        }
      }
      if (id === 1) {
        const t = (tick * 0.03) % 1
        c.globalAlpha = k * (1 - t)
        disc(h.x, h.y - 24, 16 + 34 * t, 16 + 34 * t, null, '#e3c4ff', 1.2)
      }
    }
    c.restore()
  }

  // Typhon fills the right half of the arena. His fists fall from the clouds.
  const sheet = () => piezas.figure('tifon')
  const fading = () => (boss.hp ? 0 : clamp((110 - endTime) / 110))
  const flash = (b) => (!b.hp ? max(0, 0.8 - fading() * 4) : b.inv > 6 ? 0.55 : b.inv > 4 ? 0.25 : 0)
  function head(image, rig, u, v, dir, scale, open, turn = 0, hot = true) {
    at(u, v, dir * scale, scale, dir * turn, () => {
      if (open) glow(34, 24, 46, '#ff9a3c', 0.6)
      piezas.part(image, open ? rig.open : rig.head, 0, 0, 0)
      glow(21, -11, 24, hot ? '#ffe08a' : '#7a3a3a', hot ? 0.34 + 0.12 * sin(tick * 0.1) : 0.3)
    })
  }
  // Where the great head is: high in the sky, or down on the ground to breathe and rest.
  function lowered(b) {
    if (b.act !== 'breath') return 0
    const end = 112 + 100 - b.phase * 8
    return b.t < 34 ? ease(b.t / 34) : b.t > end ? 1 - ease(clamp((b.t - end) / 22)) : 1
  }
  const breathing = (b) => b.act === 'breath' && b.t > 22 && b.t < 108
  function greatHead(b, image, rig) {
    const k = lowered(b),
      calm = b.act === 'breath' && b.open,
      roar = b.act === 'roar' && b.t < 70,
      u = mix(398, 356, k) + 5 * sin(tick * 0.03) * (1 - k) + (roar ? 2 * sin(tick * 1.7) : 0),
      v = mix(76, breathing(b) ? 172 : 189, k) + (calm ? 2 : 4) * sin(tick * 0.05)
    piezas.neck(image, rig.neck, [504, mix(486, 480, k), mix(446, 440, k), u + 12], [118, mix(70, 96, k), mix(40, 150, k), v + 4], 50, 42, -1)
    head(image, rig, u, v, -1, 1.02, breathing(b) || roar, roar ? -0.3 : calm ? 0.1 : -0.04, !calm)
    if (calm)
      for (let i = 0; i < 3; i++) {
        const a = tick * 0.07 + (i * PI * 2) / 3
        star(u - 8 + cos(a) * 26, v - 36 + sin(a) * 6, 8, gold)
      }
  }
  function behind(b) {
    const found = sheet(),
      gone = fading()
    // The sky burns behind him and lava waits under the broken floor.
    c.save()
    c.globalCompositeOperation = 'multiply'
    c.fillStyle = fade(0, 0, 480, 0, '#c98a90', '#ff9a80')
    c.fillRect(-10, -10, 500, 290)
    c.globalCompositeOperation = 'lighter'
    glow(430, 200, 230, '#ff5a24', 0.42 + 0.06 * sin(tick * 0.04))
    if (tick % 190 < 7) {
      c.fillStyle = '#ff7a4a2a'
      c.fillRect(-10, -10, 500, 290)
    }
    c.restore()
    if (b.phase === 3) {
      c.fillStyle = fade(0, 226, 0, 270, '#ffb54a', '#d8401f', '#4a0c18')
      c.beginPath()
      c.moveTo(150, 280)
      for (let x = 150; x <= 246; x += 6) c.lineTo(x, 234 + 2 * sin(x * 0.14 + tick * 0.08))
      c.lineTo(246, 280)
      c.fill()
      glow(198, 236, 52, '#ff7a2c', 0.6)
    }
    if (found) {
      const [image, rig] = found
      c.save()
      if (gone) {
        c.globalAlpha = clamp((1 - gone) * 1.5)
        c.translate(3 * sin(tick * 1.3), gone * gone * 130)
      }
      luz.body(
        410,
        226,
        222,
        262,
        () => {
          const beat = sin(tick * 0.035)
          // Wings
          piezas.part(image, rig.wing, 408, 96, 0.78 + 0.13 * beat, 0.92, 0.92)
          at(462, 92, -1, 1, 0, () => piezas.part(image, rig.wing, 0, 0, 0.95 + 0.13 * beat, 0.8, 0.8))
          // Serpents that grow from his shoulders
          for (const [i, x, u, v, s, dir] of [
            [0, 380, 318, 92, 0.5, -1],
            [1, 396, 350, 34, 0.44, -1],
            [2, 482, 462, 26, 0.46, -1],
            [3, 494, 470, 84, 0.4, 1],
          ]) {
            const X = u + 8 * sin(tick * 0.041 + i * 1.7),
              Y = v + 6 * sin(tick * 0.053 + i * 2.3)
            piezas.neck(image, rig.neck, [x, x - 6, X - dir * 34, X - dir * 5], [112, 84, Y + 24, Y + 3], 22, 17, dir)
            head(image, rig, X, Y, dir, s, sin(tick * 0.03 + i * 2) > 0.6, 0.1 * sin(tick * 0.06 + i))
          }
          // The arm that is not striking rests on the ground.
          const lift = b.act === 'fist' ? ease(clamp(b.t / 14)) : 0
          if (lift < 1) piezas.part(image, rig.arm, 368, 224 - 260 * lift, 0.05, 0.76, 0.84)
          piezas.part(image, rig.arm, 496, 226, -0.06, 0.76, 0.84)
          piezas.part(image, rig.torso, 434, 142 + beat, 0, 0.98, 1 + 0.012 * beat)
          glow(434, 135, 40 + b.phase * 7, '#ff9a3c', 0.3 + 0.14 * sin(tick * (0.05 + b.phase * 0.03)))
          piezas.part(image, rig.coil, 424, 230, 0)
          if (!lowered(b)) greatHead(b, image, rig)
        },
        flash(b),
      )
      c.restore()
    } else glow(430, 130, 120, '#ff7a3c', 0.9)
    // Pieces of the arena that have just fallen
    if (b.act === 'roar' && b.t < 80)
      for (const [x, y, w] of b.fallen)
        at(x + w / 2, y + b.t * b.t * 0.05, 1, 1, b.t * 0.006, () => {
          c.translate(-x - w / 2, -y)
          if (y < 223) arena.platform(x, y, w)
          else for (let i = 0; i < 4; i++) at(x + 8 + i * 15, y + 9 + ((i * 7) % 11), 1, 1, i + b.t * 0.03, () => art('M-9 3L-5 -8L6 -7L10 3L2 9Z', '#6b3a48', ink, 2))
        })
    if (gone)
      for (let i = 0; i < 6; i++) {
        const t = (gone * 5 + i / 6) % 1
        glow(350 + seed(i * 5) * 130, 60 + seed(i * 9 + 1) * 150, 50 * t + 6, i % 2 ? '#ffd27a' : '#ff6a2c', 1 - t)
      }
  }
  // Fist and lowered head go over the platforms, next to the hero.
  function front(b) {
    const found = sheet()
    if (fading()) return
    if (b.act === 'fist') {
      const aim = [0, 52, 45, 38][b.phase],
        down = aim + 7,
        short = b.phase === 3 && !b.second,
        up = down + (short ? 24 : 100 - b.phase * 8),
        t = b.t
      const y =
        t < 14 ? mix(-60, 62, ease(t / 14)) : t < aim ? 62 + 3 * sin(tick * 0.2) - 10 * clamp((t - aim + 10) / 10) : t < down ? mix(52, 223, ((t - aim) / 7) ** 2) : t < up ? 223 : mix(223, -70, ease(clamp((t - up) / 22)))
      if (t < down) {
        const k = t / down
        c.fillStyle = fade(0, 70, 0, 223, '#ff3b3000', '#ff3b3066')
        c.fillRect(b.x - 30, 70, 60, 153)
        disc(b.x, 222, 30, 4.5, '#ff353544', '#ffb08a', 1.2)
        disc(b.x, 222, 30 * (1 - k) + 2, 4.5 * (1 - k) + 0.4, null, ivory, 1.4)
      }
      if (found) {
        const [image, rig] = found
        luz.body(
          b.x,
          223,
          52,
          262,
          () => {
            const sway = t < aim ? 0.03 * sin(tick * 0.11) : 0
            piezas.part(image, rig.arm, b.x + 5, y - 122, sway, 0.9, 1)
            piezas.part(image, rig.arm, b.x, y + 1, sway, 0.98, t === down ? 0.92 : 1)
          },
          flash(b),
        )
      }
      if (b.open) {
        glow(b.x, 212, 46, gold, 0.35 + 0.15 * sin(tick * 0.25))
        for (const d of [-1, 1]) for (let i = 0; i < 3; i++) line(b.x + d * (24 + i * 9), 222, b.x + d * (31 + i * 11), 217 + i * 1.5, ink, 1.4)
      }
      return
    }
    if (found && lowered(b)) {
      const [image, rig] = found
      luz.body(390, 226, 125, 210, () => greatHead(b, image, rig), flash(b))
      if (breathing(b) && b.t > 34) {
        // Fire runs along the ground before each column rises.
        const k = clamp((b.t - 34) / 60)
        c.save()
        c.globalCompositeOperation = 'lighter'
        const x = mix(300, 36, k)
        for (let i = 0; i < 7; i++) glow(mix(286, x, i / 6), mix(192, 218, min(1, i / 2)), 20 + 5 * sin(tick * 0.4 + i), i % 2 ? '#ffb84a' : '#ff5a24', 0.55)
        c.restore()
      }
      if (b.open) glow(318, 200, 48, gold, 0.3 + 0.12 * sin(tick * 0.25))
    }
  }
  // A serpent that bursts out of the ground
  function serpent(m) {
    if (m.t > 0) {
      const w = 21 * max(0, 1 - m.t / 44)
      c.fillStyle = fade(0, 168, 0, 223, '#ff401000', '#ff352588')
      c.fillRect(m.x - 21, 168, 42, 55)
      disc(m.x, 222, 21, 3.5, '#3a0f1a', '#ff8a5a', 1.2)
      disc(m.x, 222, w, w * 0.16, '#ffb84a')
      return
    }
    const found = sheet(),
      k = ease(clamp(-m.t / 3)) * ease(clamp((10 + m.t) / 3 + 0.3)),
      dir = m.x < hero.x ? 1 : -1
    glow(m.x, 200, 46, '#ff6a2c', 0.8)
    if (!found) return arena.flames(m)
    c.save()
    c.beginPath()
    c.rect(m.x - 60, 60, 120, 163)
    c.clip()
    const y = 226 - 56 * k
    piezas.neck(found[0], found[1].neck, [m.x, m.x - dir * 12, m.x - dir * 9, m.x], [240, 218, y + 14, y + 2], 22, 18, dir)
    head(found[0], found[1], m.x, y, dir, 0.42, true, -0.35)
    c.restore()
  }
  // Blocks of the ceiling of Olympus. Only the column marked in red hurts.
  function rock(m) {
    if (m.t > 0) {
      c.fillStyle = fade(0, 0, 0, 223, '#ff2d4a08', '#ff3b4a66')
      c.fillRect(m.x - 16, -40, 32, 263)
      disc(m.x, 222, 16, 3, null, '#ffb08a', 1.2)
      if (m.t > 9) return
    }
    const y = m.t > 0 ? mix(214, -30, m.t / 9) : 214
    glow(m.x, y, 34, '#ff7a3c', 0.5)
    at(m.x, y, 1.25, 1.25, m.x + m.t * 0.1, () => {
      if (materia.rock(Math.floor(m.x), 0, 0, 34, 0, '#2a0f1c', '#d99a8a')) return
      art('M-12 4L-9 -9L3 -13L12 -5L11 7L0 12Z', '#7a4a58', ink, 2.4)
      art('M-8 -7L3 -11L4 -3L-5 2Z', '#c08a86')
      art('M2 10L4 0L10 -3', null, '#ffb05a', 1.4)
    })
    if (m.t <= 0) for (let i = 0; i < 4; i++) glow(m.x + (i - 1.5) * 11, 220, 12 - m.t, '#c98a72', 0.4)
  }
  // Portrait for the life bar
  function face() {
    const found = sheet()
    if (!found) return star(17, 17, 14, '#ff8a4a')
    head(found[0], found[1], 15, 20, 1, 0.23, false)
  }
  // The great head alone, for the end of the story
  function mask(hot) {
    const found = sheet()
    if (found) head(found[0], found[1], 0, 0, 1, 1, hot > 0.45, 0, hot > 0.1)
  }
  return { track, size, aura, behind, front, serpent, rock, face, mask, power }
})()
