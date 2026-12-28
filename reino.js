// Recorridos, criaturas y cámaras con el trazo de arena.js. Solo dibuja.
const reino = (() => {
  const { U, ink, ivory, gold, FACE, seed, art, ink2, at, disc, line, fade, glow, star, halo, foliage, sheet, pose, legs, cape, bob, eye, fist } =
    arena.kit
  const { sin, cos, abs, min, max, PI } = Math,
    tau = PI * 2,
    clamp = (v) => min(1, max(0, v))

  // Scenery: a painted backdrop, a silhouette layer and the river below the bridges.
  function column(x, top, w, r, broken) {
    if (materia.usable('piedra')) return materia.column(x, top, w, r, broken)
    const h = 240 - top
    at(x, top, 1, 1, 0, () => {
      const body = new Path2D(
        broken ? `M${-w / 2} ${h}V6L${-w / 4} 0L${-w / 9} 9L${w / 6} 3L${w / 2} 13V${h}Z` : `M${-w / 2} ${h}V0H${w / 2}V${h}Z`,
      )
      ink2(body, fade(-w / 2, 0, w / 2, 0, r.stone[2], r.stone[1], r.stone[2], r.deep), ink, 1.4)
      for (let i = 1; i < 5; i++) {
        const u = w * 0.5 * sin((i - 2.5) * 0.55)
        line(u, 12, u, h, r.deep + 'b0', 1.1)
        line(u + 0.9, 12, u + 0.9, h, r.stone[0] + '40', 0.6)
      }
      line(-w / 2 + 0.7, broken ? 6 : 0, -w / 2 + 0.7, h, r.hue + '66', 0.8)
      if (!broken) {
        ink2(new Path2D(`M${-w * 0.8} -7H${w * 0.8}L${w * 0.55} 0H${-w * 0.55}Z`), r.stone[2], ink, 1.2)
        line(-w * 0.8, -7, w * 0.8, -7, r.hue + '88', 0.8)
      }
    })
  }
  function chain(x, length, r, end) {
    for (let i = 0; i < length / 6; i++) disc(x, i * 6, i % 2 ? 1.1 : 2, 3.4, null, i % 2 ? r.stone[1] : r.stone[0] + 'aa', 1)
    if (end === 'lamp') {
      glow(x, length + 6, 34, r.hue, 0.6)
      at(x, length + 4, 0.34, 0.34, 0, () => {
        art('M-13 0L-9 -12H9L13 0L8 24H-8Z', r.stone[2], ink, 4)
        art('M-7 2H7L4 19H-4Z', r.hue)
      })
    } else
      at(x, length, 0.4, 0.4, 0, () => art('M0 -4V10Q0 26 -13 22Q-20 17 -14 10', null, r.stone[1], 5))
  }
  function middle(r) {
    r.middle ||= sheet(720, 240, canvas.width / 480, () => {
      const { kind } = r
      for (let i = 0; i < 6; i++) {
        const x = 60 + i * 120,
          j = seed(i * 7 + realmsSeed(r))
        if (mundo.middle(kind, x, j, r, i)) continue
        if (kind === 'gold') column(x - 34, 60 + j * 50, 22, r, i % 3 === 1)
        if (kind === 'ruin' || kind === 'cave' || kind === 'coast') column(x - 34 + j * 20, 62 + j * 66, 22, r, i % 3 !== 1)
        if (kind === 'forge') {
          column(x - 30, 40, 30, r)
          ink2(new Path2D(`M${x + 16} 240V152Q${x + 44} 112 ${x + 72} 152V240Z`), r.stone[2], ink, 1.6)
          glow(x + 44, 190, 60, r.hue, 0.7)
          ink2(new Path2D(`M${x + 25} 240V160Q${x + 44} 130 ${x + 63} 160V240Z`), fade(0, 140, 0, 230, '#ffe7a0', '#ff8a2e', '#8c1f1c'))
          for (let k = 0; k < 4; k++) line(x + 29 + k * 10, 146, x + 29 + k * 10, 230, r.stone[2], 2.4)
        }
        if (kind === 'reef') {
          column(x - 20, 74 + j * 50, 20, r, i % 2)
          for (let k = 0; k < 7; k++) {
            const u = x + 8 + k * 11,
              h = 34 + seed(k + i * 9) * 54
            ink2(
              new Path2D(`M${u} 240Q${u - 9} ${240 - h * 0.5} ${u + 3} ${240 - h}Q${u + 9} ${240 - h * 0.45} ${u + 6} 240Z`),
              k % 2 ? r.leaf : r.stone[2],
              ink,
              1,
            )
          }
        }
        if (kind === 'ruin' && i % 2 === 0 && !(materia.usable('piedra') && materia.arch(x, r))) {
          const span = new Path2D(`M${x - 30} 66Q${x + 30} 12 ${x + 92} 66L${x + 92} 46Q${x + 30} -8 ${x - 30} 46Z`)
          ink2(span, r.stone[2], ink, 1.4)
          ink2(new Path2D(`M${x - 30} 46Q${x + 30} -8 ${x + 92} 46`), null, r.hue + '66', 0.9)
        }
        if (kind === 'ruin' || kind === 'forge') chain(x + 28 + j * 22, 34 + j * 44, r, i % 2 ? 'lamp' : 'hook')
        if (kind === 'cave') {
          for (let k = 0; k < 6; k++) {
            const u = x - 58 + k * 20,
              h = 22 + seed(k * 5 + i) * 58
            ink2(new Path2D(`M${u - 11} 0H${u + 12}L${u + 3} ${h * 0.6}L${u} ${h}L${u - 4} ${h * 0.5}Z`), r.stone[2], ink, 1.2)
            line(u - 9, 2, u - 1, h * 0.9, r.stone[1], 0.8)
          }
          glow(x + 30, 214, 34, r.hue, 0.5)
          for (const d of [-0.5, 0, 0.45])
            at(x + 30 + d * 14, 236, 0.5, 0.5, d, () => {
              art('M-9 0L-11 -38L0 -62L10 -34L8 0Z', r.leaf, ink, 3)
              art('M-4 -4L-6 -36L0 -56L1 -20Z', r.hue)
            })
        }
        for (let k = 0; k < 3; k++) foliage(x + k * 26 - 30, 236, 0.32, r.deep, r.leaf + '77', k + i)
      }
      // Distance: the air of the realm covers these ruins, more towards the ground.
      c.globalCompositeOperation = 'source-atop'
      c.fillStyle = fade(0, 0, 0, 240, r.mist + '26', r.mist + '40', r.mist + '9c')
      c.fillRect(0, 0, 720, 240)
      c.globalCompositeOperation = 'source-over'
    })
    return r.middle
  }
  const realmsSeed = (r) => arena.realms.indexOf(r)
  function journey() {
    const cam = route.camera,
      eye = cam + 240,
      up = route.lift || 0,
      stages = arena.stages(),
      mix = [1, clamp((eye - 740) / 150), clamp((eye - 1540) / 150)]
    for (let i = 0; i < stages.length; i++) {
      if (!mix[i] || (mix[i + 1] === 1 && stages[i + 1])) continue
      const r = stages[i],
        start = [0, 740, 1540][i]
      c.save()
      c.globalAlpha = mix[i]
      arena.backdrop(r, -90 * clamp((eye - start) / 900), r.kind === 'ruin' ? -6 : -6 - 39 * clamp(1 + up / 420))
      if (r.kind === 'ruin') c.globalAlpha *= 0.32
      const x = -((cam * 0.42) % 720)
      for (const u of [x, x + 720]) if (u < 486) c.drawImage(middle(r), arena.snap(u), arena.snap(-up * 0.4), 720, 240)
      c.globalAlpha = mix[i]
      luz.fog(r, cam)
      if (up > -200) {
        c.fillStyle = fade(0, 150 - up, 0, 270 - up, r.veil + '00', r.veil + 'b0')
        c.fillRect(-8, 150 - up, 496, 128)
      }
      c.restore()
    }
    arena.motes(arena.zone(eye), cam)
  }
  function river() {
    if (route.lift < -60) return
    const left = route.camera - 10,
      sea = route.sea || route.deep === 'agua'
    if (route.deep === 'nubes') return mundo.clouds(left)
    const wave = (y, k) => {
      const p = new Path2D()
      p.moveTo(left, 290)
      for (let x = left; x <= left + 502; x += 5) p.lineTo(x, y + sin(x * 0.11 + tick * 0.05 * k) * 1.7 + sin(x * 0.043 - tick * 0.03) * 1.6)
      p.lineTo(left + 502, 290)
      p.closePath()
      return p
    }
    if (sea) {
      ink2(wave(236, 1), fade(0, 234, 0, 270, '#1a7fae99', '#04102ef0'))
      ink2(wave(236, 1), null, '#a9fff4aa', 1)
    } else {
      c.fillStyle = fade(0, 150, 0, 236, '#ff5a2400', '#ff5a2455')
      c.fillRect(left, 150, 502, 86)
      ink2(wave(233, -1), '#8f1c26')
      const front = wave(236, 1)
      ink2(front, fade(0, 234, 0, 268, '#fff0a6', '#ffa032', '#dd3b1c', '#5a0d20'), ink, 3)
      ink2(front, null, '#fff7cf', 1.2)
      ink2(wave(247, -1.3), '#ff7a2c55', '#ffd77a77', 0.8)
    }
    for (let i = 0; i < 16; i++) {
      const x = left + ((((i * 83 - left) % 502) + 502) % 502),
        t = (tick * 0.6 + i * 23) % 60
      c.globalAlpha = 1 - t / 60
      if (sea) disc(x, 238 - t * 0.7, 1.6, 1.6, null, '#c9fffa', 0.6)
      else star(x + sin(t * 0.1 + i) * 4, 236 - t, 2.4, gold)
    }
    c.globalAlpha = 1
  }

  // The threshold keeps one socket for each guardian.
  function gate() {
    if (route.side || route.camera < gateX - 540) return
    const live = remaining().length,
      sea = route.sea,
      sky = !!route.first,
      aura = live ? (sea ? '#a45bff' : sky ? '#6f8cff' : '#ff5a3c') : '#66ffdf',
      r = arena.stages()[2]
    glow(gateX, 160, 110, aura, 0.65)
    at(gateX, 223, U, U, 0, () => {
      art('M-128 0V-160Q-128 -292 0 -292Q128 -292 128 -160V0Z', r.stone[2], ink, 7)
      art('M-88 0V-158Q-88 -248 0 -248Q88 -248 88 -158V0Z', live ? fade(0, -240, 0, 0, r.stone[1], '#0a0614') : fade(0, -240, 0, 0, '#116a78', '#66ffdf', '#eafff8'), ink, 6)
      if (live) for (let i = -3; i <= 3; i++) line(i * 24, -236 + abs(i) * 14, i * 24, 0, ink, 7)
      if (live) for (let i = -3; i <= 3; i++) line(i * 24 - 1, -236 + abs(i) * 14, i * 24 - 1, 0, r.stone[1], 2)
      else
        for (let i = 0; i < 12; i++) {
          const t = (tick * 0.9 + i * 19) % 220
          star(sin(i * 5 + t * 0.03) * 62, -t, 6 + (i % 3) * 3)
        }
      for (let i = 0; i < 13; i++) {
        const a = PI + (i * PI) / 12
        at(108 * cos(a), -160 + 112 * sin(a), 1, 1, a + PI / 2, () => art('M-15 -13L15 -13L12 14H-12Z', i % 2 ? r.stone[1] : r.stone[0], ink, 3))
      }
      for (const d of [-1, 1]) {
        art(`M${d * 90} 0V-160H${d * 128}V0Z`, r.stone[1], ink, 5)
        line(d * 100, -150, d * 100, -8, r.hue + '88', 2)
        art(`M${d * 82} -158H${d * 136}V-174H${d * 82}Z`, gold, ink, 4)
        if (sea)
          at(d * 109, -182, 0.7, 0.7, 0, () => art('M-4 6V-24Q-24 -26 -22 -56Q-14 -42 -4 -42V-62H4V-42Q14 -42 22 -56Q24 -26 4 -24V6Z', gold, ink, 4))
        else if (sky) at(d * 109, -182, 0.8, 0.8, 0, () => art('M8 -66L-22 -24H-4L-14 8L22 -36H4L20 -66Z', gold, ink, 4))
        else flame(d * 109, -174, 30)
      }
      route.guards.forEach((g, i) => {
        const x = (i - 1) * 54,
          y = i === 1 ? -276 : -262
        disc(x, y, 19, 19, r.stone[2], ink, 4)
        disc(x, y, 13, 13, g.hp ? '#2a1626' : sea ? '#d9fff9' : '#ffb14a', gold, 3)
        if (!g.hp) star(x, y, 26)
      })
    })
    pantallas.text(sea ? 'POSEIDÓN' : sky ? 'ZEUS' : 'ARES', gateX, 103, 13, gold, { track: 2 })
  }
  function flame(x, y, h) {
    const w = 4 * sin(tick * 0.21 + x)
    glow(x, y - h * 0.5, h * 1.7, '#ff7a2c', 0.55)
    if (materia.fire(x, y, h * 1.9)) return
    ink2(new Path2D(`M${x - h * 0.34} ${y}Q${x - h * 0.6} ${y - h * 0.5} ${x + w} ${y - h * 1.25}Q${x + h * 0.6} ${y - h * 0.5} ${x + h * 0.34} ${y}Z`), '#f04b2c', ink, 3)
    ink2(new Path2D(`M${x - h * 0.18} ${y}Q${x - h * 0.3} ${y - h * 0.4} ${x + w * 0.6} ${y - h * 0.8}Q${x + h * 0.3} ${y - h * 0.4} ${x + h * 0.18} ${y}Z`), '#ffe08a')
  }
  function shrine() {
    if (!route.shrine) return
    const x = route.shrine
    glow(x, 178, 58, '#74fff4', 0.6)
    at(x, 223, U, U, 0, () => {
      art('M-62 0L-50 -14H50L62 0ZM-44 -14L-34 -30H34L44 -14Z', '#6fa5a8', ink, 4)
      art('M-13 -30L-9 -58H9L13 -30Z', '#234a63', ink, 4)
      art('M-54 -88Q-46 -50 0 -52Q46 -50 54 -88Q40 -72 27 -92Q14 -74 0 -98Q-14 -74 -27 -92Q-40 -72 -54 -88Z', '#ffe9d2', ink, 4)
      art('M-27 -84L-12 -58M0 -88V-58M27 -84L12 -58', null, '#d59b8e', 3)
      const y = -112 + 5 * sin(tick * 0.05)
      halo(0, y - 24, 54, '#a9fff4', 12)
      disc(0, y, 15, 15, fade(0, y - 15, 0, y + 15, '#ffffff', '#a9fff4', '#4b8fd0'), ink, 3.5)
      star(-4, y - 5, 10)
    })
  }

  function chest(x, y, open, secret) {
    const color = secret ? '#86ffeb' : gold
    if (!open) glow(x, y - 9, 30, color, 0.6)
    if (materia.chest(x, y, open, secret)) {
      if (!open) star(x, y - 38 + 2 * sin(tick * 0.08), 5.5, color)
      return
    }
    at(x, y, U, U, 0, () => {
      art('M-34 -28H34L31 0H-31Z', open ? '#4a2334' : '#a83a35', ink, 4)
      if (open) {
        art('M-34 -28L-38 -58H38L34 -28Z', '#36192a', ink, 4)
        art('M-32 -33L-34 -53H34L32 -33Z', '#1a0c18')
      } else {
        art('M-36 -28Q-36 -56 0 -56Q36 -56 36 -28Z', '#c9483d', ink, 4)
        art('M-28 -36Q-24 -49 -2 -50', null, '#ff9b78', 3)
        art('M-37 -31H37V-23H-37Z', color, ink, 3)
        art('M-9 -36H9V-18L0 -11L-9 -18Z', color, ink, 3)
        star(0, -76 + 5 * sin(tick * 0.08), 14, color)
      }
      art('M-24 -22V-3M24 -22V-3', null, color, 5)
    })
  }
  function items() {
    for (const { x, y, open, type } of route.chests)
      if (x > route.camera - 25 && x < route.camera + 505 && !(type === 'secret' && route.hidden)) chest(x, y, open, type === 'secret')
    if (route.hidden && !route.side) {
      glow(962, 101, 26, '#5cfde5', 0.55)
      at(962, 101 + sin(tick * 0.05) * 1.5, U, U, 0, () => {
        art('M-26 -34L18 -38L28 -10L22 32L-20 36L-30 4Z', '#2c4150', ink, 4)
        art('M-19 -27L13 -30L20 -8L16 24L-14 28L-22 3Z', null, '#6df0d4', 2.5)
        art('M4 -36L-5 -10L7 2L-6 34', null, ink, 4)
        star(0, 0, 19, '#c9fff2')
      })
      if (abs(hero.x - 962) < 75 && hero.y < 152) pantallas.tag('Golpea el sello', 962, 76)
    }
    for (const f of route.forks) {
      if (f.used || abs(hero.x - f.x) > 410) continue
      const x = f.x - 8
      glow(x, 176, 44, '#ffb35c', 0.45)
      at(x, 223, U, U, 0, () => {
        line(0, 0, 0, -142, ink, 13)
        line(0, 0, 0, -142, '#9a5a3d', 6)
        for (const [d, y, color] of [[-1, -112, '#e0a14f'], [1, -76, f.champion.color]])
          at(0, y, d, 1, d * 0.05, () => {
            art('M-14 -16H54L74 0L54 16H-14Z', '#5b2d35', ink, 4)
            art('M-8 -10H51L63 0L51 10H-8Z', null, color, 2.4)
            if (d < 0) disc(28, 0, 7, 7, gold, ink, 2.5)
            else star(28, 0, 12, color)
          })
        star(0, -158 + 4 * sin(tick * 0.06), 15)
      })
    }
  }

  // Creatures stand on (0, 0) facing right, like the six fighters, at about 110 px.
  function shade(e) {
    const w = sin(frame * 0.12 + e.left) * 4,
      up = e.wind ? 1 : 0,
      hit = e.swing ? 1 : 0
    glow(0, -56, 74, '#43ffd3', 0.4)
    at(0, -6 + w, 1, 1, hit * 0.24 - up * 0.12, () => {
      const hem = new Path2D(`M-27 -64Q-38 -30 ${-44 - w} 2Q-28 -10 -22 4Q-12 -12 ${-4 + w} 6Q6 -12 14 2Q22 -10 ${32 - w} 0Q28 -34 24 -64Z`)
      ink2(hem, fade(0, -70, 0, 6, '#2b6478', '#16344d', '#0a1730'), ink, 4)
      art('M-16 -52Q-24 -24 -27 -8M2 -48Q0 -24 -2 -4M14 -50Q19 -28 22 -10', null, '#3f8f9a', 2.4)
      art('M-32 -56C-46 -96 -18 -122 12 -118Q4 -110 12 -106Q38 -96 34 -58Q18 -42 0 -42Q-20 -42 -32 -56Z', '#357a88', ink, 4)
      art('M-26 -72Q-26 -100 -2 -108', null, '#9bffe7', 3)
      art('M-8 -58Q-14 -92 10 -98Q32 -88 28 -60Q12 -46 -8 -58Z', '#050a16', ink, 3)
      eye(13, -76, e.wind ? '#ff8a6a' : '#7dffe6')
      art('M6 -62Q16 -56 26 -62', null, '#357a88', 2.4)
      at(16 + hit * 26, -34 - up * 30, 1, 1, up * -0.9 + hit * 0.3, () => {
        line(-18, 4, 2, 0, ink, 11)
        line(-18, 4, 2, 0, '#2b6478', 6)
        art('M0 -9L24 -15L14 -5L29 -1L14 4L23 13L0 9Q-7 0 0 -9Z', '#a9fff0', ink, 3)
      })
    })
  }
  function harpy(e) {
    const flap = sin(frame * 0.24),
      color = e.wind ? '#ff8a6a' : '#fd9bff'
    glow(0, -46, 74, '#d23cff', 0.42)
    at(0, -44, 1, 1, e.wind ? -0.25 : 0.05, () => {
      for (const d of [0.7, 1])
        at(-4, -8, d, 0.75 + 0.5 * flap, d === 1 ? -0.1 : -0.5, () => {
          art('M8 4Q-22 -56 -86 -56Q-72 -44 -72 -36Q-88 -34 -94 -22Q-74 -20 -70 -10Q-80 -4 -80 8Q-46 0 8 14Z', d === 1 ? '#8f45b8' : '#4d2270', ink, 4)
          if (d === 1) art('M0 0Q-24 -36 -66 -44M-4 4Q-32 -18 -72 -24M-6 8Q-36 -2 -64 -2', null, '#e2a5ff', 2.6)
        })
      art('M-20 -6Q-26 26 -44 34Q-22 38 -8 22L2 38L10 18Q24 6 18 -14Z', '#4d2270', ink, 4)
      art('M-8 2Q-6 16 2 22Q12 8 10 -6Z', '#c98be8')
      art('M-18 -10C-28 -40 14 -48 28 -22L46 -12L26 -4Q12 12 -8 4Z', '#f1dcff', ink, 4)
      art('M26 -23L47 -11L25 -5L20 -13Z', gold, ink, 3)
      art('M-16 -20Q-26 -42 -46 -46Q-38 -32 -26 -12ZM-6 -32Q-8 -52 -24 -62Q-24 -44 -16 -28Z', '#b05be0', ink, 3)
      eye(12, -17, color)
      art('M-8 26L-10 42M4 28L6 44', null, gold, 4)
    })
  }
  function hoplite(e) {
    const p = pose({ ...e, cast: e.swing > 0, charge: 12 - e.swing, run: e.run && !e.wind && !e.swing }, true),
      a = e.trait.color
    glow(0, -56, 88, a, 0.42)
    at(0, bob(p), 1, 1, p.strike ? 0.08 : 0, () => {
      legs(p, gold, 10)
      cape(p, [a, '#4a1b33'], 84)
      art('M-24 -62Q-30 -32 -30 -14L-16 -19L-4 -9L10 -18L26 -13Q28 -40 20 -62Z', '#2a1730', ink, 4)
      art('M-17 -57Q-20 -38 -4 -31Q16 -34 16 -57Z', '#a86b40', ink, 3)
      at(0, -80, 1.08, 1.08, 0.02 * sin(tick * 0.05), () => {
        art('M14 -26Q-6 -58 -32 -40Q-50 -24 -46 6Q-34 -4 -24 -8Q-10 -24 14 -26Z', a, ink, 3.5)
        art('M4 -36Q-14 -44 -28 -31Q-38 -20 -38 -8', null, ivory + 'aa', 2.4)
        art(FACE, ink, ink, 4)
        art('M-25 18C-38 -26 6 -44 26 -16L31 0L25 22L15 26L17 8L9 -4L-1 -3L-2 24L-14 20Z', fade(-13, -28, 6, 20, '#ffe3ae', '#b57842', '#5b3038'), ink, 3.2)
        art('M-15 12L-14 -8L10 -11L26 -6', null, gold, 2.2)
        eye(9, 4, a)
      })
      // The spear thrusts exactly as far as the attack reaches.
      const push = p.strike ? 40 * sin(p.swing * PI * 0.6) : p.wind ? -26 : 0
      at(8 + push, -40, 1, 1, p.strike || p.wind ? 0 : -0.25, () => {
        line(-52, 0, 58, 0, ink, 9)
        line(-52, 0, 58, 0, '#a86b40', 4)
        art('M54 -9L92 0L54 9L60 0Z', ivory, ink, 3)
        fist(p, 6, 0, '#a86b40', 7)
      })
      at(22 - (p.strike ? 12 : 0), -34, 0.8, 1, 0, () => {
        disc(0, 0, 29, 29, '#5b2436', ink, 4.5)
        disc(0, 0, 21, 21, null, gold, 3)
        for (let i = 0; i < 6; i++) at(0, 0, 1, 1, (i * tau) / 6, () => art('M-3 -20L0 -9L3 -20Z', a))
        star(0, 0, 13)
      })
    })
  }
  function crab(e) {
    const walk = sin(frame * 0.25) * 4,
      raise = e.wind ? 26 : e.swing ? 6 : 0
    glow(0, -36, 74, '#ff8356', 0.38)
    for (const d of [-1, 1])
      at(0, 0, d, 1, 0, () => {
        for (let i = 0; i < 3; i++) {
          const x = 30 + i * 13 + walk * (i % 2 ? 1 : -1)
          art(`M14 -26Q${x} -40 ${x + 4} -18L${x + 8} 0`, null, ink, 9)
          art(`M14 -26Q${x} -40 ${x + 4} -18L${x + 8} 0`, null, '#d6533a', 4.5)
        }
        at(48 + (e.swing && d > 0 ? 22 : 0), -44 - raise, 1, 1, e.wind ? -0.5 : 0, () => {
          art('M-30 30Q-20 6 0 6', null, ink, 13)
          art('M-30 30Q-20 6 0 6', null, '#d6533a', 7)
          art('M-12 12Q-26 -18 2 -34Q-4 -14 8 -8Q18 -14 16 -32Q38 -8 20 12Q4 24 -12 12Z', '#ff7a4d', ink, 4)
          art('M-10 0Q-12 -14 -4 -22', null, '#ffd0a0', 3)
        })
      })
    art('M-44 -30Q-40 -72 0 -74Q40 -72 44 -30Q26 -8 0 -8Q-26 -8 -44 -30Z', fade(0, -74, 0, -8, '#ff9a62', '#c93a3f', '#6d1b3a'), ink, 4.5)
    art('M-28 -50Q-14 -62 0 -62M10 -61Q24 -58 30 -47', null, '#ffd6a8', 3)
    for (const [x, y] of [[-20, -44], [0, -50], [20, -44]]) disc(x, y, 4, 3, '#ffbf7d')
    art('M-24 -34Q0 -24 24 -34L18 -18Q0 -12 -18 -18Z', '#2a0d20', ink, 3)
    eye(-8, -25, e.wind ? '#fff0a0' : gold)
    eye(12, -25, e.wind ? '#fff0a0' : gold)
  }
  function jelly(e) {
    const pulse = 1 + 0.06 * sin(frame * 0.12)
    glow(0, -50, 92, '#dc8bff', 0.55)
    for (let j = -3; j <= 3; j++) {
      const s = sin(frame * 0.09 + j) * 7,
        p = new Path2D(`M${j * 9} -42Q${j * 12 + s} -20 ${j * 8 - s} 0Q${j * 7 + s} 14 ${j * 10 + s} 26`)
      ink2(p, null, ink, 5)
      ink2(p, null, j % 2 ? '#a9fff4' : '#e4a8ff', 2.4)
    }
    at(0, -46, pulse, 2 - pulse, 0, () => {
      art('M-42 4C-46 -56 46 -56 42 4Q32 -6 24 6Q14 -6 6 6Q-4 -6 -12 6Q-20 -6 -28 6Q-34 -4 -42 4Z', fade(0, -44, 0, 6, '#fbe8ff', '#c678f2', '#5b2aa8'), ink, 4)
      art('M-28 -14Q-24 -32 -6 -36', null, ivory, 3)
      art('M-14 -8Q-18 -26 8 -28Q28 -22 24 -6Q6 4 -14 -8Z', '#1c0d3a', ink, 2.5)
      eye(10, -14, e.wind ? '#ff8a6a' : '#fff0a0')
    })
  }
  function nereid(e) {
    const a = e.trait.color,
      s = sin(frame * 0.08) * 8,
      up = e.wind ? 1 : 0
    halo(-4, -74, 52, a, 9)
    glow(0, -60, 96, a, 0.45)
    ink2(new Path2D(`M-14 -40Q-22 -14 ${-40 + s} -8Q${-62 + s} -4 ${-70 + s} -24Q${-84 + s} -4 ${-74 + s} 10Q${-58 + s} 8 ${-50 + s} 4Q-10 14 14 -14L16 -40Z`), '#1f6f8f', ink, 4)
    ink2(new Path2D(`M-8 -36Q-14 -14 ${-34 + s} -5Q-6 0 8 -18L10 -36Z`), a)
    for (let i = 0; i < 4; i++) disc(-4 - i * 7, -29 + i * 7, 4.4, 4.4, null, ink, 1.6)
    cape({ run: false }, [a + 'dd', '#1c4f7a'], 66)
    art('M-16 -64Q-20 -44 -16 -36L14 -36Q20 -50 14 -64Z', '#15395c', ink, 3.6)
    art('M-13 -58Q-10 -47 0 -46Q11 -48 12 -58Z', '#ffe9d2', ink, 2.4)
    at(0, -80, 1.06, 1.06, 0.04 * sin(tick * 0.05), () => {
      art('M10 -28C-22 -48 -42 -20 -58 -28Q-48 -8 -36 -8Q-48 6 -62 4Q-44 22 -26 12Q-34 26 -46 30Q-18 34 -8 10Z', a, ink, 3.4)
      art('M-44 -18Q-24 -14 -10 -24M-46 8Q-30 6 -20 -4', null, ivory + 'bb', 2.4)
      art(FACE, ink, ink, 4)
      art('M-23 12C-35 -26 4 -38 24 -15L29 -4L9 -8L-1 -2L-4 16L-16 12Z', fade(-13, -28, 4, 13, '#fff6e8', '#f0c9ae', '#a06a78'), ink, 3)
      art('M-20 -19L-27 -42L-10 -30L0 -50L9 -30L25 -41L20 -17Q0 -30 -20 -19Z', '#ffe9d2', ink, 3)
      eye(10, 2, a)
    })
    at(24, -42 - up * 16, 1, 1, up * -0.3 + 0.1, () => {
      line(0, 40, 0, -46, ink, 8)
      line(0, 40, 0, -46, gold, 3.6)
      art('M-16 -46Q-18 -68 0 -72Q18 -68 16 -46Q8 -56 0 -46Q-8 -56 -16 -46Z', '#ffe9d2', ink, 3)
      if (up) glow(0, -60, 50, ivory, 0.9)
      disc(0, -58, 9, 9, a, ink, 2.6)
      star(0, -58, 15)
      disc(0, 0, 7, 7, '#f0c9ae', ink, 3)
    })
  }
  const kinds = { shade, wing: harpy, guard: hoplite, crab, jelly, nereid },
    heights = { shade: 52, wing: 50, guard: 60, crab: 44, jelly: 46, nereid: 62 }
  function creature(e) {
    const m = animar.of(e, animar.guise(e)),
      big = e.elite ? 1.18 : 1
    materia.shadow(e, 15)
    const paint = () =>
      at(e.x, e.y, animar.side(m) * U * big, U * big, 0, () => {
        c.rotate(m.kick * 1.8)
        c.translate(70 * m.kick, 0)
        if (!piezas.beast(e.kind, e)) kinds[e.kind](e)
      })
    luz.body(e.x, e.y, 54, 62, paint, e.inv > 7 ? 0.62 : e.inv > 4 ? 0.25 : 0)
  }
  function enemies() {
    // The defeated are thrown back and fade.
    for (const { e, t, way } of animar.fallen()) {
      const k = t / 26
      c.save()
      c.globalAlpha *= 1 - k * k
      at(e.x + way * 30 * k, e.y - 34 * k + 62 * k * k, 1, 1, way * 1.5 * k, () => {
        c.translate(-e.x, -e.y)
        creature(e)
      })
      c.restore()
    }
    for (const e of route.enemies) {
      if (!e.hp || e.x < route.camera - 58 || e.x > route.camera + 538 || abs(e.y - (route.lift || 0) - 135) > 220) continue
      criaturas.behind(e)
      creature(e)
      criaturas.front(e)
      const elite = !!e.trait,
        color = e.trait?.color || { shade: '#78ffe1', wing: '#fd9bff', crab: '#ff9a62', jelly: '#dc8bff', satyr: '#d6ff7a', golem: '#a9ecff', spark: '#ffd05c' }[e.kind],
        x = e.x
      if (e.swing && !route.sea && !mundo.own.includes(e.kind) && e.kind !== 'crab' && e.kind !== 'jelly') arena.strike(e, color, elite ? 63 : 46, min(11, e.swing), 0)
      let top = e.y - heights[e.kind]
      if (e.hp < e.max || elite || e.elite) {
        bar(x, top, 32, e.hp / e.max, color)
        top -= 5
      }
      if (elite) {
        pantallas.text(e.trait.name, x, top, 7.5, color)
        if (!route.sea) bar(x, top + 2.2, 24, (e.pulse || 0) / 96, gold, 1)
        top -= 9
      }
      if (e.elite) {
        pantallas.text('ÉLITE', x, top, 7, color)
        top -= 9
      }
      if (e.wind) alarm(x, top - 6)
      else if (elite) at(x, top - 5 + sin(tick * 0.07) * 1.6, 1, 1, 0, () => star(0, 0, 8, gold))
    }
  }
  function bar(x, y, w, ratio, color, h = 2.6) {
    c.fillStyle = ink
    c.fillRect(x - w / 2 - 0.8, y - 0.8, w + 1.6, h + 1.6)
    c.fillStyle = color
    c.fillRect(x - w / 2, y, w * clamp(ratio), h)
    c.fillStyle = '#ffffff66'
    c.fillRect(x - w / 2, y, w * clamp(ratio), h * 0.3)
  }
  function alarm(x, y) {
    glow(x, y, 20, '#ff4a3c', 0.8)
    at(x, y, U, U, 0, () => {
      art('M0 -24L22 0L0 24L-22 0Z', '#e2382f', ink, 4)
      art('M-4 -13H4L2 4H-2Z', ivory)
      disc(0, 10, 3, 3, ivory)
    })
  }

  // Side room champions
  function hydra(o) {
    const t = o.hp ? frame : tick,
      cast = o.cast ? 1 : 0
    glow(0, -72, 150, '#38ffd9', 0.45)
    art('M-20 -22Q-70 -30 -96 -4Q-110 14 -132 4Q-116 30 -86 20Q-60 6 -30 6Z', '#1b5763', ink, 5)
    art('M-60 6Q-66 -34 -10 -42Q50 -40 60 4Q0 16 -60 6Z', '#1b5763', ink, 5)
    art('M-40 0Q-40 -22 0 -26Q40 -22 42 0Z', '#7fe0c0', ink, 3)
    for (const j of [-1, 1, 0]) {
      const u = j * 56 + cast * 26 + sin(t * 0.067 + j) * 9,
        v = -146 + abs(j) * 42 + 9 * sin(t * 0.086 + j) - (o.wind ? 12 : 0)
      const neck = new Path2D(`M${j * 14} -22C${j * 60 - 34} -50 ${u - 46} ${v * 0.6} ${u - 4} ${v + 6}`)
      ink2(neck, null, ink, 34)
      ink2(neck, null, j ? '#1f6b73' : '#2a8a88', 26)
      c.setLineDash([3, 9])
      ink2(neck, null, '#8ff0d0', 9)
      c.setLineDash([])
      at(u, v, 1, 1, o.wind ? -0.22 : cast * 0.1, () => {
        art('M-22 -10L-42 -34L-14 -24L-16 -48L6 -22Z', gold, ink, 3.5)
        art('M-26 10C-34 -22 0 -32 24 -20L54 -10Q60 -2 50 2L18 4L12 14Z', '#36a89a', ink, 4)
        art(o.wind || cast ? 'M-12 12L18 8L48 18Q40 30 18 28Q-8 28 -12 12Z' : 'M-12 10L18 6L48 6Q40 17 18 18Q-8 20 -12 10Z', '#1b5763', ink, 3.5)
        art('M24 3L28 12L32 3M38 2L41 10L45 2', ivory, ink, 1.5)
        if (o.wind) glow(48, 8, 40, '#63ffd9', 0.9)
        eye(12, -9, o.wind ? '#ff8a6a' : '#fff0a0')
        art('M2 -20L24 -14', null, ink, 4)
      })
    }
    core(0, -20, '#63ffd9')
  }
  function talos(o) {
    const lift = o.wind ? 1 : 0,
      walk = o.run ? sin(frame * 0.21) * 12 : 0
    glow(0, -76, 150, '#ff7a35', 0.45)
    for (const d of [-1, 1]) {
      art(`M${d * 20} -62L${d * 26 + d * walk} -6`, null, ink, 30)
      art(`M${d * 20} -62L${d * 26 + d * walk} -10`, null, '#8a4a34', 21)
      at(d * 26 + d * walk, 0, 1, 1, 0, () => art('M-18 0V-14Q0 -26 16 -14L26 0Z', '#c9834a', ink, 4))
    }
    at(-44, -96, 1, 1, lift ? 2.4 : 0.35 + walk * 0.02, () => arm('#7a3f30'))
    art('M-56 -122Q-50 -70 -26 -52H26Q50 -70 56 -122Q0 -146 -56 -122Z', fade(0, -136, 0, -52, '#e0a05a', '#9a5236', '#4b2230'), ink, 5)
    art('M-36 -116Q0 -100 36 -116M-30 -70H30M-20 -58H20', null, ink, 3.5)
    art('M-44 -114Q-38 -92 -28 -78M44 -114Q38 -92 28 -78', null, '#ffd28a', 3)
    core(0, -88, '#ff9a51')
    at(0, -146, 1, 1, 0.02 * sin(tick * 0.04), () => {
      art('M-26 14V-14Q-24 -38 2 -38Q28 -36 30 -10L30 14L12 22H-10Z', '#c9834a', ink, 4.5)
      art('M-6 -36Q2 -66 -20 -78Q18 -74 14 -36Z', '#ff7a35', ink, 3.5)
      art('M-10 -10H32V2H-10Z', '#1c0a12', ink, 3)
      art('M8 4L4 20M16 4V20', null, ink, 3)
      eye(16, -4, o.wind ? '#fff0a0' : '#ffb14a')
    })
    at(46, -98, 1, 1, lift ? -2.5 : o.cast ? -0.5 : -0.2 - walk * 0.02, () => arm('#c9834a'))
    function arm(color) {
      art('M-15 -14Q0 -28 16 -14L14 30Q0 38 -13 30Z', color, ink, 4)
      art('M-20 30H20L25 66Q0 84 -24 66Z', gold, ink, 4)
      art('M-12 42H12M-12 54H14', null, '#9a5236', 3)
      if (lift) glow(0, 56, 56, '#ff643e', 0.9)
    }
  }
  function core(x, y, color) {
    glow(x, y, 44, color, 0.9)
    at(x, y, 1, 1, 0, () => art('M0 -17L15 0L0 17L-15 0Z', color, ink, 4))
    star(x, y, 13)
  }
  function champion(type, x, y, dir, o = {}, scale = 1) {
    const paint = () =>
      at(x, y, dir * U * scale, U * scale, 0, () => {
        if (o.inv > 4) c.rotate(-0.06)
        const first = type === champions[0]
        if (!piezas.beast(first ? 'hidra' : 'talos', o)) (first ? hydra : talos)(o)
      })
    luz.body(x, y, 86 * scale, 104 * scale, paint, o.inv > 6 ? 0.7 : o.inv > 4 ? 0.3 : 0)
  }
  function chamberSky() {
    arena.sky()
    const r = arena.realm()
    at(240, 116, 1, 1, 0, () => {
      glow(0, 0, 130, r.hue, 0.3)
      halo(0, 0, 84, r.hue + 'aa', 24)
    })
    c.save()
    c.globalAlpha = 0.9
    c.drawImage(middle(r), -60, 0, 720, 240)
    c.restore()
    c.fillStyle = fade(0, 150, 0, 235, r.veil + '00', r.veil + 'c0')
    c.fillRect(-8, 150, 500, 90)
  }

  function merchant(m, x, y, scale = 1) {
    const a = m.color,
      moon = m === merchants[1]
    glow(x, y - 26 * scale, 48 * scale, a, 0.55)
    at(x, y, U * scale, U * scale, 0, () => {
      art('M-46 0Q-44 -62 -22 -92L22 -92Q42 -58 48 0Z', moon ? '#3d2766' : '#1f3f56', ink, 5)
      art('M-10 -78Q-18 -40 -16 -26M12 -78Q20 -44 18 -26', null, a + '99', 3)
      at(0, -112, 1.15, 1.15, 0.03 * sin(tick * 0.04), () => {
        if (moon) art('M-30 -20Q-52 -52 -22 -70Q-32 -44 -8 -36Q10 -44 6 -72Q40 -54 24 -18Z', '#f1e6ff', ink, 4)
        art('M-36 24C-50 -22 -20 -48 10 -42Q38 -34 36 20Q18 38 0 38Q-22 38 -36 24Z', moon ? '#5a3a92' : '#2c647a', ink, 4)
        art('M-12 20Q-20 -16 8 -24Q32 -12 28 18Q10 32 -12 20Z', '#070713', ink, 3)
        eye(2, 0, a)
        eye(20, 0, a)
      })
      art('M-66 -34H66V0H-66Z', '#6b3434', ink, 5)
      art('M-72 -44H72V-32H-72Z', '#b5714a', ink, 4)
      for (let j = 0; j < 5; j++) disc(-44 + j * 14, -50 - (j % 2) * 6, 8, 5, gold, ink, 2.6)
      art('M36 -44L30 -62Q26 -76 40 -80Q54 -76 50 -62L44 -44Z', a, ink, 3.5)
      star(40, -62, 11)
    })
  }
  function coin(x, y, r) {
    disc(x, y, r, r, '#b9652c', ink, r * 0.22)
    disc(x, y - r * 0.08, r * 0.76, r * 0.76, gold)
    star(x, y - r * 0.08, r * 0.62, '#9a4f26')
  }
  // Reward emblems on a 60 px disc
  const emblems = {
    fire: (a) => {
      art('M-4 32C-36 24 -28 -4 -12 -14Q-14 0 -4 2Q-12 -22 10 -38Q6 -18 20 -8C38 8 26 32 -4 32Z', a, ink, 5)
      art('M0 28C-14 22 -10 8 0 0Q2 10 10 12Q14 24 0 28Z', ivory)
    },
    wave: (a) => {
      art('M-44 24Q-34 -30 4 -30Q36 -28 36 2Q22 -16 8 -6Q-2 6 14 24Z', a, ink, 5)
      art('M-30 14Q-22 -16 6 -20', null, ivory, 4)
      line(-46, 30, 40, 30, ink, 8)
      line(-44, 30, 38, 30, a, 3.4)
    },
    mirror: (a) => {
      line(0, 22, 0, 42, ink, 11)
      line(0, 22, 0, 40, gold, 5)
      disc(0, -6, 26, 30, gold, ink, 5)
      disc(0, -6, 19, 23, a, ink, 3)
      art('M-10 2L6 -22M-4 10L12 -14', null, ivory, 4)
    },
    meteor: (a) => {
      art('M34 -38L2 0M42 -20L14 8M14 -42L-10 -8', null, ink, 9)
      art('M34 -38L2 0M42 -20L14 8M14 -42L-10 -8', null, gold, 4)
      art('M-24 -4L-8 -16L10 -8L16 10L4 28L-18 28L-32 12Z', a, ink, 5)
      star(-8, 8, 14)
    },
    bolt: (a) => {
      art('M8 -40L-24 6L-4 4L-12 40L26 -10L4 -8L18 -40Z', a, ink, 5)
      art('M6 -28L-10 -2', null, ivory, 4)
    },
    heart: (a) => {
      art('M0 26C-46 -4 -28 -36 0 -16C28 -36 46 -4 0 26Z', a, ink, 5)
      art('M-20 -8Q-18 -18 -9 -18', null, ivory, 4)
    },
    wing: (a) => {
      for (const d of [-1, 1])
        at(0, 0, d, 1, 0, () => {
          art('M2 14Q10 -26 46 -32Q42 -24 36 -20Q46 -18 48 -14Q38 -6 32 -4Q38 0 38 4Q22 16 2 18Z', a, ink, 4)
          art('M8 8Q16 -10 34 -20M10 12Q20 0 32 -6', null, ivory, 2.6)
        })
      star(0, 8, 15)
    },
    shield: (a) => {
      art('M0 -34L30 -20Q32 14 0 34Q-32 14 -30 -20Z', a, ink, 5)
      art('M0 -22L20 -13Q20 10 0 22Q-20 10 -20 -13Z', '#0d1428', ink, 3)
      star(0, 0, 19, gold)
    },
    orb: (a) => {
      disc(0, 0, 28, 28, fade(0, -28, 0, 28, ivory, a, '#1c1440'), ink, 5)
      art('M8 -20Q-22 -14 -14 14Q-4 26 12 20Q-10 6 8 -20Z', '#0d1428aa')
      star(14, -12, 12)
    },
    echo: (a) => {
      for (const d of [-1, 1]) art(`M${d * 12} -22Q${d * 38} 0 ${d * 12} 22`, null, ink, 11)
      for (const d of [-1, 1]) art(`M${d * 12} -22Q${d * 38} 0 ${d * 12} 22`, null, a, 5)
      art('M0 -30L17 0L0 30L-17 0Z', a, ink, 4.5)
      star(0, 0, 15)
    },
  }
  function emblem(shape, x, y, color, scale = 1) {
    glow(x, y, 40 * scale, color, 0.55)
    halo(x, y, 24 * scale, color + '99', 12)
    at(x, y, 0.42 * scale, 0.42 * scale, 0, () => (emblems[shape] || emblems.echo)(color))
  }
  return { middle, journey, river, gate, shrine, items, enemies, creature, kinds, heights, champion, chamberSky, merchant, coin, emblem }
})()
