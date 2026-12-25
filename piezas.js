// Personajes ilustrados por piezas. Cada pieza gira sobre su articulación con la misma pose
// que usan los personajes de trazo: el ataque, la carrera y la esquiva no cambian.
const piezas = (() => {
  const { sin, cos, max, abs, atan2, PI } = Math
  // x, y, width, height on the sheet; the joint inside the piece; units per pixel
  const rigs = {
    tifon: {
      head: [572, 627, 518, 333, 202, 223, 0.25],
      open: [274, 0, 517, 462, 202, 223, 0.25],
      neck: [0, 1579, 541, 131, 2, 66, 0.2857],
      coil: [0, 1338, 755, 237, 377, 228, 0.3636],
      torso: [0, 627, 568, 390, 284, 196, 0.3158],
      arm: [0, 0, 270, 623, 135, 611, 0.2632],
      wing: [0, 1021, 452, 313, 414, 74, 0.5],
    },
    cronos: {
      head: [0, 0, 308, 270, 204, 177, 0.31],
      torso: [0, 274, 207, 207, 110, 12, 0.27],
      cape: [312, 0, 368, 232, 336, 38, 0.32],
      weapon: [211, 274, 431, 207, 131, 110, 0.26],
      arm: [144, 485, 195, 95, 156, 52, 0.165],
      leg: [0, 485, 140, 174, 57, 10, 0.17],
    },
    atlas: {
      head: [0, 0, 272, 339, 150, 200, 0.3],
      torso: [276, 0, 242, 248, 122, 16, 0.25],
      cape: [0, 343, 428, 220, 393, 39, 0.23],
      sphere: [522, 0, 197, 248, 98, 150, 0.48],
      leg: [432, 343, 187, 214, 76, 15, 0.154],
      gauntlet: [0, 567, 366, 188, 285, 95, 0.21],
      shoulder: [370, 567, 156, 159, 78, 79, 0.2],
    },
    prometeo: {
      fire: [0, 0, 232, 248, 107, 236, 0.3],
      cape: [236, 0, 326, 216, 296, 31, 0.33],
      head: [0, 252, 206, 192, 102, 95, 0.32],
      torso: [210, 252, 160, 190, 68, 12, 0.27],
      torch: [0, 448, 498, 175, 120, 110, 0.21],
      leg: [374, 252, 168, 190, 57, 14, 0.166],
      arm: [502, 448, 210, 170, 166, 48, 0.16],
    },
    dios_ares: {
      head: [0, 0, 304, 284, 207, 168, 0.35],
      cape: [0, 288, 376, 213, 342, 47, 0.33],
      torso: [308, 0, 222, 248, 126, 22, 0.26],
      shield: [380, 288, 148, 198, 74, 100, 0.26],
      leg: [532, 288, 152, 198, 48, 17, 0.166],
      weapon: [0, 505, 428, 124, 76, 60, 0.31],
      arm: [432, 505, 220, 106, 180, 60, 0.18],
    },
    dios_poseidon: {
      head: [0, 0, 288, 374, 194, 188, 0.36],
      cape: [292, 0, 390, 232, 369, 22, 0.32],
      torso: [0, 378, 221, 226, 118, 18, 0.28],
      leg: [225, 378, 158, 206, 56, 16, 0.16],
      weapon: [0, 608, 548, 156, 131, 79, 0.34],
      arm: [552, 608, 204, 108, 168, 67, 0.176],
    },
    dios_zeus: {
      head: [412, 0, 283, 284, 198, 100, 0.37],
      torso: [0, 315, 239, 274, 116, 18, 0.29],
      cape: [243, 315, 396, 232, 366, 29, 0.31],
      weapon: [0, 0, 118, 311, 58, 202, 0.4],
      sun: [122, 0, 286, 300, 143, 149, 0.6],
      arm: [0, 593, 232, 121, 196, 80, 0.17],
      cloud: [236, 593, 258, 104, 128, 56, 0.4],
    },
    hidra: {
      head: [0, 512, 324, 208, 126, 140, 0.3],
      open: [0, 0, 323, 289, 126, 140, 0.3],
      neck: [328, 512, 386, 94, 2, 47, 0.3],
      body: [0, 293, 686, 215, 452, 138, 0.3],
    },
    talos: {
      head: [384, 0, 138, 218, 73, 146, 0.44],
      torso: [0, 332, 299, 206, 150, 103, 0.4],
      arm: [0, 0, 142, 328, 70, 44, 0.36],
      leg: [146, 0, 234, 313, 66, 27, 0.24],
    },
    sombras: {
      shade: [0, 0, 181, 244, 88, 231, 0.5],
      claw: [0, 248, 170, 86, 84, 42, 0.2875],
      harpy: [491, 0, 226, 202, 133, 130, 0.425],
      wing: [185, 0, 302, 208, 276, 50, 0.3125],
    },
    guardias: {
      torso: [576, 0, 159, 190, 81, 16, 0.3],
      shield: [0, 508, 161, 164, 80, 82, 0.38],
      head: [354, 318, 151, 168, 76, 82, 0.43],
      crest: [509, 318, 181, 167, 128, 56, 0.46],
      leg: [248, 318, 102, 172, 46, 17, 0.19],
      spear: [165, 508, 223, 50, 80, 24, 0.66],
      helm: [396, 0, 176, 234, 92, 155, 0.38],
      staff: [0, 0, 90, 314, 45, 202, 0.36],
      body: [94, 0, 298, 312, 238, 14, 0.25],
      hair: [0, 318, 244, 186, 225, 45, 0.28],
    },
    marinos: {
      shell: [387, 0, 301, 204, 150, 193, 0.3125],
      pincer: [0, 0, 193, 224, 116, 124, 0.3125],
      leg: [197, 0, 186, 206, 33, 38, 0.1875],
      bell: [0, 228, 287, 161, 144, 142, 0.3125],
    },
  }
  const names = ['atlas', 'cronos', 'prometeo', 'dios_ares', 'dios_poseidon', 'dios_zeus'],
    sheets = {},
    usable = (image) => image.complete && image.naturalWidth > 0
  function part(image, [x, y, w, h, u, v, k], px, py, turn, sx = 1, sy = 1) {
    arena.kit.at(px, py, k * sx, k * sy, turn, () => c.drawImage(image, x, y, w, h, -u, -v, w, h))
  }
  // Cloth: vertical strips that follow a wave, wider towards the free end.
  function cloth(image, [x, y, w, h, u, v, k], px, py, turn, speed) {
    const n = 16,
      size = w / n
    arena.kit.at(px, py, k, k, turn, () => {
      for (let i = 0; i < n; i++) {
        const t = max(0, 1 - ((i + 0.5) * size) / u),
          bend = (q) => (16 * q + 6) * q * sin(5 * q - tick * speed),
          a = bend(max(0, 1 - (i * size) / u)),
          b = bend(max(0, 1 - ((i + 1) * size) / u))
        c.save()
        c.transform(1, (b - a) / size, 0, 1, i * size - u, a - v)
        // One pixel of overlap hides the seams between strips.
        c.drawImage(image, x + i * size, y, size, h, 0, 0, size + (i < n - 1 ? 1 : 0), h * (1 + 0.05 * t * sin(tick * speed * 0.7)))
        c.restore()
      }
    })
  }
  // Horizontal strips that sway more the further they are from the joint: fire, hems and tails.
  // `from` is the row where the movement starts and `way` where the free end is (-1 up, 1 down).
  function sway(image, [x, y, w, h, u, v, k], px, py, turn, from, way, wave) {
    const n = 14,
      size = h / n,
      far = way > 0 ? h - from : from,
      bend = (row) => {
        const q = max(0, (way * (row - from)) / far)
        return q * wave(q)
      }
    arena.kit.at(px, py, k, k, turn, () => {
      for (let i = 0; i < n; i++) {
        const a = bend(i * size),
          b = bend((i + 1) * size)
        c.save()
        c.transform(1, 0, (b - a) / size, 1, a - u, i * size - v)
        c.drawImage(image, x, y + i * size, w, size, 0, 0, w, size + (i < n - 1 ? 1 : 0))
        c.restore()
      }
    })
  }
  // A light grey piece takes the colour of whoever wears it. Each colour is painted once.
  const dyed = {}
  function dye(image, rig, color) {
    const key = color + rig[0] + '-' + rig[1]
    if (!dyed[key]) {
      const [x, y, w, h] = rig,
        page = document.createElement('canvas'),
        ctx = page.getContext('2d')
      page.width = w
      page.height = h
      ctx.drawImage(image, x, y, w, h, 0, 0, w, h)
      ctx.globalCompositeOperation = 'multiply'
      ctx.fillStyle = color
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(image, x, y, w, h, 0, 0, w, h)
      dyed[key] = page
    }
    return [dyed[key], [0, 0, ...rig.slice(2)]]
  }
  const rushing = (p) => p.run || p.dash,
    swing = (p, d) => (p.run ? d * 0.85 * sin(p.step) : p.air ? d * 0.6 : p.strike ? d * -0.4 : 0.1 * d),
    breath = () => 1 + 0.012 * sin(tick * 0.06),
    lean = (p) => (p.strike ? 0.06 : rushing(p) ? 0.1 : 0),
    nod = (p) => sin(tick * 0.055) * 0.035 + (p.wind ? -0.1 : p.strike ? 0.08 : 0),
    reach = (p, far = 6) => (p.strike ? far * sin(p.swing * PI) : 0)
  const drape = (p, image, rig, x, y, rest = -0.16) =>
    cloth(image, rig, x, y, rushing(p) ? 0.2 : p.air ? 0.34 : rest, rushing(p) ? 0.2 : 0.09)
  // The hand keeps the light that announces an attack.
  function grip(p, x, y) {
    if (!p.wind && !p.casting) return
    arena.kit.glow(x, y, 46, arena.kit.ivory, 0.9)
    arena.kit.star(x, y, 22)
  }

  function atlas(p, image) {
    const { glow, at } = arena.kit,
      rig = rigs.atlas
    if (!p.ghost) glow(0, -60, 100, '#ff8a3d', 0.35)
    if (!p.ghost) part(image, rig.sphere, -31, -93 + 2 * sin(tick * 0.04), -0.2 + 0.09 * sin(tick * 0.013))
    part(image, rig.gauntlet, -23, -27, 1.9 + 0.05 * sin(tick * 0.05), 0.85, 0.85)
    part(image, rig.leg, -12, -29, swing(p, -1))
    drape(p, image, rig.cape, -10, -58)
    part(image, rig.leg, 11, -29, swing(p, 1))
    part(image, rig.torso, 0, -65, lean(p), 1, breath())
    part(image, rig.head, 1, -83, nod(p))
    if (!p.ghost) glow(14, -87, 17 + 2 * sin(tick * 0.09), '#ffbe62', 0.75)
    const push = p.strike ? 34 * sin(p.swing * PI * 0.5) : p.wind ? -20 : 0,
      lift = p.casting ? -40 : p.back && p.strike ? -18 * p.swing : 0
    at(27 + push, -34 + lift, 1, 1, 0, () => {
      part(image, rig.gauntlet, 0, 0, p.strike ? 0.08 : p.casting ? -0.5 : 0.42)
      grip(p, 2, 0)
    })
    part(image, rig.shoulder, -19 + push * 0.2, -55, 0.1)
  }
  function prometeo(p, image) {
    const { glow, at } = arena.kit,
      rig = rigs.prometeo
    if (!p.ghost) glow(0, -64, 95, '#2fe6d4', 0.38)
    part(image, rig.leg, -8, -29, swing(p, -1))
    drape(p, image, rig.cape, -5, -57)
    part(image, rig.leg, 7, -29, swing(p, 1))
    part(image, rig.torso, -1, -62, lean(p), 1, breath())
    at(0, -72, 1, 1, nod(p), () => {
      const rush = rushing(p) ? -34 : 0
      sway(image, rig.fire, -5, -8, -0.12, 200, -1, (q) => rush * q + 22 * q * sin(4 * q - tick * 0.15) + 9 * sin(tick * 0.09))
      part(image, rig.head, 0, 0, 0)
      if (!p.ghost) glow(12, 2, 17 + 2 * sin(tick * 0.09), '#8dfff0', 0.75)
    })
    const angle = p.hold(0.05, -1.4, 1.1) - 0.2,
      x = 17 + reach(p)
    at(x, -34, 1, 1, angle, () => {
      if (!p.ghost) glow(52, -8, 40, '#3dffe6', 0.6)
      part(image, rig.torch, 0, 0, 0, 1 + 0.025 * sin(tick * 0.21), 1 + 0.05 * sin(tick * 0.17 + 1))
    })
    part(image, rig.arm, x, -34, 0.35 + angle * 0.35)
    grip(p, x, -34)
  }
  function ares(p, image) {
    const { glow, at, line, art, ink } = arena.kit,
      rig = rigs.dios_ares
    glow(0, -66, 115, '#ff3b35', 0.38)
    // Broken spears planted behind his back
    for (const d of [-0.62, -0.2, 0.3])
      at(-8, -52, 1, 1, d, () => {
        line(0, 0, 0, -78, ink, 7)
        line(0, 0, 0, -78, '#8c3a35', 3)
        art('M-7 -76L0 -102L7 -76L0 -70Z', '#d6b7a0', ink, 3)
      })
    part(image, rig.leg, -11, -29, swing(p, -1))
    drape(p, image, rig.cape, -6, -62)
    part(image, rig.leg, 10, -29, swing(p, 1))
    part(image, rig.torso, 0, -67, lean(p), 1, breath())
    part(image, rig.head, 0, -88, nod(p))
    glow(11, -82, 18 + 2 * sin(tick * 0.09), '#ff6a4a', 0.75)
    if (!p.strike) part(image, rig.shield, 31, -30, 0.04 * sin(tick * 0.05))
    const angle = p.hold(-0.6, -1.25, 0.75),
      x = 18 + reach(p)
    part(image, rig.weapon, x, -44, angle)
    part(image, rig.arm, x, -44, 0.35 + angle * 0.35)
    grip(p, x, -44)
  }
  function poseidon(p, image) {
    const { glow, halo } = arena.kit,
      rig = rigs.dios_poseidon
    halo(-8, -78, 70, '#63e8f0', 18)
    glow(0, -60, 115, '#1fb6d8', 0.42)
    part(image, rig.leg, -10, -29, swing(p, -1))
    drape(p, image, rig.cape, -6, -62)
    part(image, rig.leg, 9, -29, swing(p, 1))
    part(image, rig.torso, -1, -68, lean(p), 1, breath())
    part(image, rig.head, 0, -88, nod(p))
    glow(12, -83, 18 + 2 * sin(tick * 0.09), '#9cf4ff', 0.75)
    const angle = p.hold(0.12, -0.45, 1.35),
      x = 30 + reach(p)
    part(image, rig.weapon, x, -38, angle - PI / 2)
    part(image, rig.arm, x, -38, 0.2 + max(-0.4, angle * 0.25))
    grip(p, x, -38)
  }
  function zeus(p, image) {
    const { glow } = arena.kit,
      rig = rigs.dios_zeus
    glow(0, -64, 135, '#ffcf5a', 0.42)
    part(image, rig.sun, -4, -92, tick * 0.004)
    drape(p, image, rig.cape, -6, -64)
    // He never touches the ground: the robe ends in storm cloud.
    part(image, rig.torso, 0, -71, lean(p), 1, breath())
    part(image, rig.cloud, -6 + 4 * sin(tick * 0.031), 5, 0, 1.02 + 0.03 * sin(tick * 0.05), 0.9)
    part(image, rig.cloud, 6 - 4 * sin(tick * 0.027), 11, 0, -0.78, 0.62)
    part(image, rig.head, 0, -92, nod(p))
    glow(12, -84, 18 + 2 * sin(tick * 0.09), '#fff0a0', 0.75)
    const angle = p.hold(0.3, -0.12, 1.7),
      x = 42 + reach(p, 4),
      y = -46
    glow(x + 40 * sin(angle), y - 40 * cos(angle), 60, '#ffe270', 0.7)
    part(image, rig.weapon, x, y, angle - 0.2)
    part(image, rig.arm, x, y, -0.1 + max(-0.3, angle * 0.2))
    grip(p, x, y)
  }

  // Creatures of the paths, at the same size and with the same warnings as before.
  function eye(x, y, color) {
    arena.kit.eye(x, y, color)
  }
  const ember = '#ff8a6a'
  function shade(e, image) {
    const { glow, at } = arena.kit,
      rig = rigs.sombras,
      up = e.wind ? 1 : 0,
      hit = e.swing ? 1 : 0
    glow(0, -56, 74, '#43ffd3', 0.4)
    at(0, -5 + sin(frame * 0.12 + e.left) * 4, 1, 1, hit * 0.24 - up * 0.12, () => {
      sway(image, rig.shade, -4, 0, 0, 130, 1, (q) => (e.run ? -16 : 0) * q + 13 * sin(3 * q - frame * 0.12 + e.left))
      eye(23.5, -75, up ? ember : '#7dffe6')
      part(image, rig.claw, 17 + hit * 26, -36 - up * 30, up * -0.9 + hit * 0.3)
    })
  }
  function harpy(e, image) {
    const { glow, at } = arena.kit,
      rig = rigs.sombras,
      flap = sin(frame * 0.24)
    glow(0, -46, 74, '#d23cff', 0.42)
    at(0, -44, 1, 1, e.wind ? -0.25 : 0.05, () => {
      part(image, rig.wing, -2, -12, 0.85 + 0.5 * flap, 0.8, 0.8)
      part(image, rig.harpy, 0, 0, 0)
      part(image, rig.wing, -6, -4, 0.45 + 0.6 * flap)
      if (e.wind) eye(11, -19, ember)
    })
  }
  function hoplite(e, image) {
    const kit = arena.kit,
      { glow, at, ivory } = kit,
      rig = rigs.guardias,
      a = e.trait.color,
      p = kit.pose({ ...e, cast: e.swing > 0, charge: 12 - e.swing, run: e.run && !e.wind && !e.swing }, true)
    glow(0, -56, 88, a, 0.42)
    at(0, kit.bob(p), 1, 1, p.strike ? 0.08 : 0, () => {
      part(image, rig.leg, -10, -30, swing(p, -1))
      kit.cape(p, [a, '#4a1b33'], 84)
      part(image, rig.leg, 9, -30, swing(p, 1))
      part(image, rig.torso, 0, -64, 0, 1, breath())
      at(0, -80, 1, 1, 0.02 * sin(tick * 0.05), () => {
        part(...dye(image, rig.crest, a), 4, -33, 0.04 * sin(tick * 0.08))
        part(image, rig.head, 0, 0, 0)
        eye(11, 3, a)
      })
      // The spear thrusts exactly as far as the attack reaches.
      const push = p.strike ? 40 * sin(p.swing * PI * 0.6) : p.wind ? -26 : 0
      at(8 + push, -40, 1, 1, p.strike || p.wind ? 0 : -0.25, () => {
        part(image, rig.spear, 0, 0, 0, 1, 0.8)
        kit.fist(p, 6, 0, '#a86b40', 7)
      })
      part(image, rig.shield, 22 - (p.strike ? 12 : 0), -34, 0, 0.82, 1)
      glow(22 - (p.strike ? 12 : 0), -34, 20, a, 0.45)
      if (p.wind) glow(-18, -40, 30, ivory, 0.7)
    })
  }
  function crab(e, image) {
    const { glow, at } = arena.kit,
      rig = rigs.marinos,
      raise = e.wind ? 26 : e.swing ? 6 : 0
    glow(0, -36, 74, '#ff8356', 0.38)
    for (const d of [-1, 1])
      at(0, 0, d, 1, 0, () => {
        for (let i = 2; i >= 0; i--) part(image, rig.leg, 19 + i * 8, -29, -0.12 * i + 0.16 * sin(frame * 0.25 + i * 2.1 + d), 1, 0.92)
        part(image, rig.pincer, 50 + (e.swing && d > 0 ? 22 : 0), -46 - raise, e.wind ? -0.5 : 0.05 * sin(frame * 0.07 + d), 0.95, 0.95)
      })
    part(image, rig.shell, 0, -10, 0, 1, 1 + 0.02 * sin(frame * 0.1))
    for (const x of [-7, 11.5]) eye(x, -24, e.wind ? '#fff0a0' : '#ffcf5a')
  }
  function jelly(e, image) {
    const { glow, at, ink2, ink } = arena.kit,
      pulse = 1 + 0.06 * sin(frame * 0.12)
    glow(0, -50, 92, '#dc8bff', 0.55)
    for (let j = -3; j <= 3; j++) {
      const s = sin(frame * 0.09 + j) * 7,
        q = new Path2D(`M${j * 9} -44Q${j * 12 + s} -20 ${j * 8 - s} 0Q${j * 7 + s} 14 ${j * 10 + s} 26`)
      ink2(q, null, ink, 5)
      ink2(q, null, j % 2 ? '#a9fff4' : '#e4a8ff', 2.4)
    }
    at(0, -46, pulse, 2 - pulse, 0, () => {
      part(image, rigs.marinos.bell, 0, 5, 0)
      eye(11, -11, e.wind ? ember : '#fff0a0')
    })
  }
  function nereid(e, image) {
    const { glow, at, halo, ivory, star, cape } = arena.kit,
      rig = rigs.guardias,
      a = e.trait.color,
      up = e.wind ? 1 : 0
    halo(-4, -74, 52, a, 9)
    glow(0, -60, 96, a, 0.45)
    cape({ run: false }, [a + 'dd', '#1c4f7a'], 66)
    sway(image, rig.body, 2, -66, 0, 110, 1, (q) => 26 * q * sin(frame * 0.08 - q))
    at(0, -80, 1, 1, 0.04 * sin(tick * 0.05), () => {
      cloth(...dye(image, rig.hair, a), -6, -12, 0.05, 0.08)
      part(image, rig.helm, 0, 0, 0)
      eye(11.5, -2, a)
    })
    at(33, -42 - up * 16, 1, 1, up * -0.2 + 0.14, () => {
      part(image, rig.staff, 0, 0, 0)
      if (up) glow(0, -53, 50, ivory, 0.9)
      glow(0, -53, 24, a, 0.95)
      star(0, -53, 13)
      arena.kit.disc(0, 0, 7, 7, '#f0c9ae', arena.kit.ink, 3)
    })
  }

  // Scales laid along a curve of four points, from the body to the head.
  function neck(image, [nx, ny, nw, nh], X, Y, thick, thin, belly = 1) {
    const along = (P, q) => (1 - q) ** 3 * P[0] + 3 * q * (1 - q) ** 2 * P[1] + 3 * q * q * (1 - q) * P[2] + q ** 3 * P[3],
      margin = nw * 0.036,
      n = 18,
      slice = (nw - 2 * margin) / n
    for (let i = 0; i < n; i++) {
      const x = along(X, i / n),
        y = along(Y, i / n),
        x2 = along(X, (i + 1) / n),
        y2 = along(Y, (i + 1) / n),
        long = Math.hypot(x2 - x, y2 - y),
        lap = long * 0.12,
        w = thick + ((thin - thick) * i) / n
      arena.kit.at(x, y, 1, belly, atan2(y2 - y, x2 - x), () =>
        c.drawImage(image, nx + margin + i * slice, ny, slice, nh, -lap, -w / 2, long + 2 * lap, w),
      )
    }
  }
  function hidra(o, image) {
    const { glow, at, star, ink } = arena.kit,
      rig = rigs.hidra,
      t = o.hp ? frame : tick,
      open = o.cast ? 1 : 0
    glow(0, -72, 150, '#38ffd9', 0.45)
    part(image, rig.body, 0, 0, 0)
    for (const j of [-1, 1, 0]) {
      const u = j * 56 + open * 26 + sin(t * 0.067 + j) * 9,
        v = -146 + abs(j) * 42 + 9 * sin(t * 0.086 + j) - (o.wind ? 12 : 0),
        X = [9 + j * 13, 9 + j * 58 - 34, u - 46, u - 8],
        Y = [-14, -50, v * 0.6, v + 5]
      neck(image, rig.neck, X, Y, 31, 26)
      at(u, v, 1, 1, o.wind ? -0.22 : open * 0.1, () => {
        if (o.wind) glow(40, 16, 40, '#63ffd9', 0.9)
        part(image, o.wind || open ? rig.open : rig.head, 0, 0, 0)
        glow(17, -8, 18, o.wind ? ember : '#fff0a0', 0.7)
        if (o.wind) eye(17, -8, ember)
      })
    }
    // The front of the coil goes over the roots of the necks.
    c.save()
    c.beginPath()
    c.moveTo(-34, -24)
    c.quadraticCurveTo(9, 6, 52, -24)
    c.lineTo(80, 40)
    c.lineTo(-80, 40)
    c.clip()
    part(image, rig.body, 0, 0, 0)
    c.restore()
    glow(11, 1, 40, '#63ffd9', 0.75 + 0.15 * sin(tick * 0.08))
    star(11, 1, 11)
  }
  function talos(o, image) {
    const { glow, at, star } = arena.kit,
      rig = rigs.talos,
      lift = o.wind ? 1 : 0,
      walk = o.run ? sin(frame * 0.21) * 12 : 0
    glow(0, -76, 150, '#ff7a35', 0.45)
    const arm = () => {
      part(image, rig.arm, 0, 0, 0)
      if (lift) glow(0, 72, 56, '#ff643e', 0.9)
    }
    at(-48, -108, 1, 1, lift ? 2.4 : 0.22 + walk * 0.02, arm)
    for (const d of [-1, 1]) part(image, rig.leg, d * 23 - 2, -66, -d * walk * 0.022)
    part(image, rig.head, 0, -140, 0.02 * sin(tick * 0.04))
    part(image, rig.torso, 0, -92, 0, 1, 1 + 0.01 * sin(tick * 0.05))
    glow(1, -96, 40, '#ff9a51', 0.7 + 0.2 * sin(tick * 0.08))
    star(1, -96, 13)
    eye(17, -143, o.wind ? '#fff0a0' : '#ffb14a')
    at(50, -108, 1, 1, lift ? -2.5 : o.cast ? -0.5 : -0.14 - walk * 0.02, arm)
  }

  function cronos(p, image) {
    const { halo, glow, fist, gold } = arena.kit,
      rig = rigs.cronos,
      rush = p.run || p.dash
    if (!p.ghost) {
      halo(-6, -64, 62, '#c9a2ff', 12)
      glow(0, -60, 95, '#8a55e8', 0.35)
    }
    const swing = (d) => (p.run ? d * 0.85 * sin(p.step) : p.air ? d * 0.6 : p.strike ? d * -0.4 : 0.1 * d)
    part(image, rig.leg, -9, -29, swing(-1))
    cloth(image, rig.cape, -5, -57, rush ? 0.2 : p.air ? 0.34 : -0.16, rush ? 0.2 : 0.09)
    part(image, rig.leg, 8, -29, swing(1))
    const breath = 1 + 0.012 * sin(tick * 0.06)
    part(image, rig.torso, -2, -62, p.strike ? 0.06 : rush ? 0.1 : 0, 1, breath)
    part(image, rig.head, 0, -75, sin(tick * 0.055) * 0.035 + (p.wind ? -0.1 : p.strike ? 0.08 : 0))
    if (!p.ghost) glow(10, -66, 17 + 2 * sin(tick * 0.09), '#d9b3ff', 0.75)
    const angle = p.hold(0.1, -1.5, 1.1),
      reach = p.strike ? 6 * sin(p.swing * PI) : 0
    part(image, rig.weapon, 19 + reach, -30, angle - 0.22)
    part(image, rig.arm, 19 + reach, -30, 0.35 + angle * 0.35)
    if (p.wind || p.casting) fist(p, 19, -30, gold, 0.1)
  }
  const fighters = [atlas, cronos, prometeo, ares, poseidon, zeus],
    beasts = {
      shade: [shade, 'sombras'],
      wing: [harpy, 'sombras'],
      guard: [hoplite, 'guardias'],
      nereid: [nereid, 'guardias'],
      crab: [crab, 'marinos'],
      jelly: [jelly, 'marinos'],
      hidra: [hidra, 'hidra'],
      talos: [talos, 'talos'],
    }
  function load(picture) {
    for (const file of Object.keys(rigs)) sheets[file] = picture(file)
  }
  // Both answer false while the sheet is missing, and then the stroke drawing takes its place.
  function fighter(n, p) {
    const image = sheets[names[n]]
    if (!usable(image)) return false
    fighters[n](p, image)
    return true
  }
  function beast(kind, e) {
    const [paint, file] = beasts[kind]
    if (!usable(sheets[file])) return false
    paint(e, sheets[file])
    return true
  }
  // Sheet and measures of a figure that another file moves, or nothing while it loads.
  const figure = (file) => (usable(sheets[file]) ? [sheets[file], rigs[file]] : null)
  return { load, fighter, beast, figure, part, neck }
})()
piezas.load(arena.picture)
