// Personajes ilustrados por piezas. Cada pieza gira sobre su articulación con la misma pose
// que usan los personajes de trazo: el ataque, la carrera y la esquiva no cambian.
const piezas = (() => {
  const { sin, cos, max, min, abs, atan2, PI } = Math
  // x, y, width, height on the sheet; the joint inside the piece; units per pixel
  const rigs = {
    aurora: {},
    // All six helms pivot at the neck. The left edge of the plume extends past the cape.
    yelmos: [
      [0, 0, 256, 255, 142, 189, 0.26],
      [256, 0, 256, 255, 150, 189, 0.27],
      [512, 0, 256, 255, 156, 189, 0.27],
      [0, 255, 256, 257, 157, 189, 0.34],
      [256, 255, 256, 257, 150, 188, 0.33],
      [512, 255, 256, 257, 148, 180, 0.35],
    ],
    corazas: [
      [0, 0, 256, 253, 151, 28, 0.28],
      [256, 0, 256, 253, 142, 28, 0.27],
      [512, 0, 256, 251, 140, 28, 0.27],
      [0, 253, 256, 259, 151, 28, 0.32],
      [256, 253, 256, 259, 142, 28, 0.32],
      [512, 251, 256, 261, 140, 28, 0.32],
    ],
    // Drawn by herramientas/enemigos.js
    tifon: {
      head: [0, 0, 395, 261, 172, 188, 0.3125],
      open: [399, 0, 395, 338, 172, 188, 0.3125],
      neck: [798, 0, 486, 118, 4, 59, 0.2857],
      coil: [0, 342, 644, 202, 321, 189, 0.433],
      torso: [648, 342, 505, 384, 252, 230, 0.405],
      arm: [1157, 342, 223, 476, 121, 465, 0.3655],
      wing: [0, 822, 437, 338, 398, 123, 0.5556],
    },
    // Drawn by herramientas/personajes.js: helms of living shadow, and what Lía wears
    heroes: {
      atlas: [0, 0, 236, 352, 141, 279, 0.295],
      cronos: [240, 0, 314, 382, 204, 309, 0.262],
      prometeo: [558, 0, 215, 291, 123, 218, 0.262],
      lia: [777, 0, 246, 291, 154, 218, 0.262],
      flame: [1027, 0, 286, 260, 167, 342, 0.262],
      crest: [0, 386, 232, 151, 212, 275, 0.262],
      tunic: [236, 386, 218, 214, 125, 115, 0.27],
      boot: [458, 386, 101, 134, 35, 23, 0.25],
      glove: [563, 386, 144, 66, 111, 33, 0.25],
    },
    cronos: {
      torso: [0, 274, 207, 207, 110, 12, 0.27],
      cape: [312, 0, 368, 232, 336, 38, 0.32],
      weapon: [211, 274, 431, 207, 131, 110, 0.26],
      arm: [144, 485, 195, 95, 156, 52, 0.165],
      leg: [0, 485, 140, 174, 57, 10, 0.17],
    },
    atlas: {
      torso: [276, 0, 242, 248, 122, 16, 0.25],
      cape: [0, 343, 428, 220, 393, 39, 0.23],
      sphere: [522, 0, 197, 248, 98, 150, 0.48],
      leg: [432, 343, 187, 214, 76, 15, 0.154],
      gauntlet: [0, 567, 366, 188, 285, 95, 0.21],
      shoulder: [370, 567, 156, 159, 78, 79, 0.2],
    },
    prometeo: {
      cape: [236, 0, 326, 216, 296, 31, 0.33],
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
      head: [1015, 0, 328, 204, 129, 139, 0.3],
      open: [0, 0, 328, 273, 129, 139, 0.3],
      neck: [0, 277, 407, 98, 3, 49, 0.285],
      body: [332, 0, 679, 247, 470, 173, 0.303],
    },
    talos: {
      head: [367, 0, 156, 326, 81, 240, 0.4],
      torso: [527, 0, 317, 264, 159, 140, 0.38],
      arm: [0, 0, 143, 383, 72, 64, 0.32],
      leg: [147, 0, 216, 348, 69, 40, 0.222],
    },
    sombras: {
      shade: [0, 0, 164, 253, 89, 236, 0.48],
      claw: [738, 0, 170, 91, 78, 45, 0.2875],
      harpy: [517, 0, 217, 306, 135, 192, 0.33],
      wing: [168, 0, 345, 274, 319, 62, 0.3],
    },
    guardias: {
      torso: [621, 0, 156, 200, 78, 15, 0.3],
      shield: [0, 335, 173, 173, 87, 87, 0.35],
      head: [1158, 0, 134, 178, 72, 96, 0.42],
      crest: [1296, 0, 181, 145, 123, 48, 0.44],
      leg: [1043, 0, 111, 168, 37, 17, 0.19],
      spear: [177, 335, 248, 68, 67, 34, 0.52],
      helm: [427, 0, 190, 299, 104, 203, 0.34],
      staff: [0, 0, 88, 295, 44, 169, 0.4],
      body: [92, 0, 331, 331, 264, 32, 0.236],
      hair: [781, 0, 258, 240, 224, 76, 0.26],
    },
    marinos: {
      shell: [378, 0, 391, 222, 196, 209, 0.3],
      pincer: [0, 0, 188, 233, 90, 135, 0.32],
      leg: [192, 0, 182, 191, 31, 37, 0.19],
      bell: [773, 0, 294, 198, 147, 166, 0.305],
    },
    // Drawn by herramientas/enemigos.js for the creatures of mundo.js
    montes: {
      torso: [0, 0, 136, 165, 63, 137, 0.37],
      head: [140, 0, 267, 256, 117, 174, 0.3],
      leg: [411, 0, 81, 143, 42, 28, 0.29],
      hielo_cuerpo: [496, 0, 204, 204, 99, 128, 0.4],
      hielo_yelmo: [704, 0, 132, 192, 68, 178, 0.36],
      hielo_brazo: [840, 0, 112, 212, 56, 51, 0.4],
      hielo_pierna: [956, 0, 93, 93, 44, 18, 0.4],
      brasa_cuerpo: [1053, 0, 204, 204, 99, 128, 0.4],
      brasa_yelmo: [1261, 0, 132, 192, 68, 178, 0.36],
      brasa_brazo: [0, 260, 112, 212, 56, 51, 0.4],
      brasa_pierna: [116, 260, 93, 93, 44, 18, 0.4],
      ala: [213, 260, 164, 153, 21, 102, 0.36],
      nucleo: [381, 260, 168, 192, 84, 96, 0.42],
    },
  }
  const names = ['atlas', 'cronos', 'prometeo', 'dios_ares', 'dios_poseidon', 'dios_zeus'],
    sheets = {},
    usable = (image) => image.complete && image.naturalWidth > 0
  function part(image, [x, y, w, h, u, v, k], px, py, turn, sx = 1, sy = 1) {
    arena.kit.at(px, py, k * sx, k * sy, turn, () => c.drawImage(image, x, y, w, h, -u, -v, w, h))
  }
  // Cloth: vertical strips that follow a wave, wider towards the free end.
  function cloth(image, [x, y, w, h, u, v, k], px, py, turn, speed, phase = tick * speed) {
    const n = 16,
      size = w / n
    arena.kit.at(px, py, k, k, turn, () => {
      for (let i = 0; i < n; i++) {
        const t = max(0, 1 - ((i + 0.5) * size) / u),
          bend = (q) => (16 * q + 6) * q * sin(5 * q - phase),
          a = bend(max(0, 1 - (i * size) / u)),
          b = bend(max(0, 1 - ((i + 1) * size) / u))
        c.save()
        c.transform(1, (b - a) / size, 0, 1, i * size - u, a - v)
        // One pixel of overlap hides the seams between strips.
        c.drawImage(image, x + i * size, y, size, h, 0, 0, size + (i < n - 1 ? 1 : 0), h * (1 + 0.05 * t * sin(phase * 0.7)))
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
    const key = [color, ...rig].join()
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
  const // Legs run, gather on the way up, open on the way down and plant themselves for a blow.
    swing = ({ m, step }, d) => d * (0.1 * (1 - m.run) + 0.85 * sin(step) * m.run + m.air * (0.42 + 0.06 * m.fall) - 0.5 * m.hit + 0.3 * m.wind),
    foot = ({ m, step }, d) => -29 - 6 * m.run * max(0, d * Math.cos(step)) - (d > 0 ? 5 : 1) * m.air,
    breath = () => 1 + 0.012 * sin(tick * 0.06),
    lean = ({ m }) => 0.07 * m.hit + 0.1 * m.run - 0.06 * m.wind + 0.5 * m.kick,
    nod = (p) => sin(tick * 0.055) * 0.035 + p.m.wind * -0.13 + p.m.hit * 0.1 + p.m.fall * 0.016 - p.m.rot * 0.35 + p.m.kick,
    reach = (p, far = 6) => (p.strike ? far * sin(p.swing * PI) : 0)
  const drape = (p, image, rig, x, y, rest = -0.16) =>
    cloth(image, rig, x, y, p.m.cape + rest + 0.16, 0.09, p.m.phase)
  // The hand keeps the light that announces an attack.
  function grip(p, x, y) {
    if (!p.wind && !p.casting) return
    arena.kit.glow(x, y, 46, arena.kit.ivory, 0.9)
    arena.kit.star(x, y, 22)
  }

  // Two sharp eyes that breathe inside the shadow
  function gaze(p, x, y, hue) {
    if (!p.ghost) arena.kit.glow(x, y, 15 + 2 * sin(tick * 0.09), hue, 0.55 + 0.15 * sin(tick * 0.05))
  }
  // The sheet of the heroes with what titan `n` wears
  const heroes = (n) => dressed(n, sheets.heroes)
  const metal = (n, sheet) => n < 3 ? dressed(n, sheet) : sheet
  const neckY = (n) => n < 3 ? -78 : -86
  function armour(n, p, image, old, x, y) {
    if (!usable(sheets.corazas)) return part(image, old, x, y, lean(p), 1, breath())
    part(metal(n, sheets.corazas), rigs.corazas[n], 0, neckY(n) + 4, lean(p), 1.07, breath())
  }
  function helm(n, p, image, old, oldY) {
    if (!usable(sheets.yelmos)) return part(image, old, 0, oldY, nod(p))
    const { at, glow, art, fade } = arena.kit
    const color = ['#ff8b21', '#df63ff', '#28fff6', '#ff371a', '#29faff', '#ffdd61'][n]
    at(0, neckY(n), 1, 1, nod(p), () => {
      part(metal(n, sheets.yelmos), rigs.yelmos[n], 0, 0, 0)
      if (p.ghost) return
      const x = [8, 2, 4, 9, 4, 7][n], eye = [-14, -14, -13, -18, -16, -19][n]
      glow(x, eye, 13 + 2 * sin(tick * 0.08), color, 0.54)
      if (rich) {
        const length = 0.32 + p.m.run * 0.52 + p.m.rush + p.m.hit * 0.25
        at(x, eye, length, 1, 0.06 * sin(tick * 0.16), () => {
          art('M5 0Q-7 -4 -24 -2T-81 -9Q-53 2 -26 1T5 0', fade(-81, 0, 1, 0, color + '00', color + '66', '#ffffdc'))
        })
      }
    })
  }
  function atlas(p, image) {
    const { glow, at } = arena.kit,
      rig = rigs.atlas
    if (!p.ghost) glow(0, -60, 100, '#ff8a3d', 0.35)
    if (!p.ghost) part(image, rig.sphere, -31, -93 + 2 * sin(tick * 0.04), -0.2 + 0.09 * sin(tick * 0.013))
    part(image, rig.gauntlet, -23, -27, 1.9 + 0.05 * sin(tick * 0.05), 0.85, 0.85)
    part(image, rig.leg, -12, foot(p, -1), swing(p, -1))
    drape(p, image, rig.cape, -10, -58)
    part(image, rig.leg, 11, foot(p, 1), swing(p, 1))
    armour(0, p, image, rig.torso, 0, -65)
    helm(0, p, heroes(0), rigs.heroes.atlas, -72)
    const push = p.m.push,
      lift = p.casting ? -40 : p.back && p.strike ? -18 * p.swing : 0
    at(27 + push, -34 + lift, 1, 1, 0, () => {
      part(image, rig.gauntlet, 0, 0, p.casting ? -0.5 : 0.42 - 0.34 * p.m.hit)
      grip(p, 2, 0)
    })
    if (!usable(sheets.corazas)) part(image, rig.shoulder, -19 + push * 0.2, -55, 0.1)
  }
  function prometeo(p, image) {
    const { glow, at } = arena.kit,
      rig = rigs.prometeo
    if (!p.ghost) glow(0, -64, 95, '#2fe6d4', 0.38)
    part(image, rig.leg, -8, foot(p, -1), swing(p, -1))
    drape(p, image, rig.cape, -5, -57)
    part(image, rig.leg, 7, foot(p, 1), swing(p, 1))
    armour(2, p, image, rig.torso, -1, -62)
    at(0, -72, 1, 1, nod(p), () => {
      const rush = -34 * max(p.m.run, p.m.rush) - 5 * p.m.fall
      sway(heroes(2), rigs.heroes.flame, 0, 0, 0, 200, -1, (q) => rush * q + 20 * q * sin(4 * q - tick * 0.15) + 8 * sin(tick * 0.09))
    })
    helm(2, p, heroes(2), rigs.heroes.prometeo, -72)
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
    part(image, rig.leg, -11, foot(p, -1), swing(p, -1))
    drape(p, image, rig.cape, -6, -62)
    part(image, rig.leg, 10, foot(p, 1), swing(p, 1))
    armour(3, p, image, rig.torso, 0, -67)
    helm(3, p, image, rig.head, -88)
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
    part(image, rig.leg, -10, foot(p, -1), swing(p, -1))
    drape(p, image, rig.cape, -6, -62)
    part(image, rig.leg, 9, foot(p, 1), swing(p, 1))
    armour(4, p, image, rig.torso, -1, -68)
    helm(4, p, image, rig.head, -88)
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
    armour(5, p, image, rig.torso, 0, -71)
    part(image, rig.cloud, -6 + 4 * sin(tick * 0.031), 5, 0, 1.02 + 0.03 * sin(tick * 0.05), 0.9)
    part(image, rig.cloud, 6 - 4 * sin(tick * 0.027), 11, 0, -0.78, 0.62)
    helm(5, p, image, rig.head, -92)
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
      { wind: up, hit, run } = animar.of(e, animar.guise(e))
    glow(0, -56, 74, '#43ffd3', 0.4)
    at(0, -5 + sin(frame * 0.12 + e.left) * 4, 1, 1, hit * 0.24 - up * 0.12, () => {
      sway(image, rig.shade, -4, 0, 0, 130, 1, (q) => -20 * run * q + 13 * sin(3 * q - frame * 0.12 + e.left))
      if (e.wind) eye(9, -76, ember)
      part(image, rig.claw, 17 + hit * 26, -36 - up * 30, up * -0.9 + hit * 0.3)
    })
  }
  function harpy(e, image) {
    const { glow, at } = arena.kit,
      rig = rigs.sombras,
      { wind: up, hit } = animar.of(e, animar.guise(e)),
      flap = sin(frame * 0.24) * (1 - 0.6 * up)
    glow(0, -46, 74, '#d23cff', 0.42)
    at(20 * hit - 9 * up, -44 - 7 * up, 1, 1, 0.05 - 0.36 * up + 0.3 * hit, () => {
      part(image, rig.wing, -2, -12, 0.85 + 0.5 * flap, 0.8, 0.8)
      part(image, rig.harpy, 0, 0, 0)
      part(image, rig.wing, -6, -4, 0.45 + 0.6 * flap)
      if (e.wind) eye(9, -29, ember)
    })
  }
  function hoplite(e, image) {
    const kit = arena.kit,
      { glow, at, ivory } = kit,
      rig = rigs.guardias,
      a = e.trait.color,
      p = kit.pose({ ...e, cast: e.swing > 0, charge: 12 - e.swing, run: e.run && !e.wind && !e.swing }, true, e)
    glow(0, -56, 88, a, 0.42)
    at(8 * p.m.hit - 7 * p.m.wind, kit.bob(p), 1 + 0.04 * p.m.crouch, 1 - 0.06 * p.m.crouch, p.m.rot, () => {
      part(image, rig.leg, -10, foot(p, -1), swing(p, -1))
      kit.cape(p, [a, '#4a1b33'], 84)
      part(image, rig.leg, 9, foot(p, 1), swing(p, 1))
      if (usable(sheets.corazas)) part(...dye(sheets.corazas, rigs.corazas[0], a), 0, -65, 0, 1, breath())
      else part(image, rig.torso, 0, -64, 0, 1, breath())
      at(0, -80, 1, 1, 0.02 * sin(tick * 0.05), () => {
        part(...dye(image, rig.crest, a), 4, -33, 0.04 * sin(tick * 0.08))
        if (usable(sheets.yelmos)) {
          part(...dye(sheets.yelmos, rigs.yelmos[0], a), 0, 12, 0, 0.9, 0.9)
          glow(9, -3, 18, a, 0.68)
        } else {
          part(image, rig.head, 0, 0, 0)
          glow(9, 0, 22, a, 0.75)
        }
      })
      // The spear thrusts exactly as far as the attack reaches.
      const push = p.strike ? 40 * sin(p.swing * PI * 0.6) : -26 * p.m.wind
      at(8 + push, -40, 1, 1, -0.25 * (1 - max(p.m.hit, p.m.wind)), () => {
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
      m = animar.of(e, animar.guise(e)),
      raise = 26 * m.wind + 6 * m.hit
    glow(0, -36, 74, '#ff8356', 0.38)
    c.translate(6 * m.hit - 8 * m.wind, 5 * m.wind)
    for (const d of [-1, 1])
      at(0, 0, d, 1, 0, () => {
        for (let i = 2; i >= 0; i--) part(image, rig.leg, 19 + i * 8, -29, -0.12 * i + 0.16 * sin(frame * 0.25 + i * 2.1 + d), 1, 0.92)
        part(image, rig.pincer, 50 + (d > 0 ? 24 * m.hit : 0), -46 - raise, -0.55 * m.wind + 0.05 * sin(frame * 0.07 + d), 0.95, 0.95)
      })
    part(image, rig.shell, 0, -10, 0, 1, 1 + 0.02 * sin(frame * 0.1))
    if (e.wind) glow(0, -26, 44, '#ff6a4a', 0.55)
  }
  function jelly(e, image) {
    const { glow, at, ink2, ink } = arena.kit,
      m = animar.of(e, animar.guise(e)),
      pulse = 1 + 0.06 * sin(frame * 0.12) + 0.17 * m.wind - 0.14 * m.hit
    glow(0, -50, 92, '#dc8bff', 0.55 + 0.3 * m.wind)
    for (let j = -3; j <= 3; j++) {
      const s = sin(frame * 0.09 + j) * 7,
        q = new Path2D(`M${j * 9} -44Q${j * 12 + s} -20 ${j * 8 - s} 0Q${j * 7 + s} 14 ${j * 10 + s} 26`)
      ink2(q, null, ink, 5)
      ink2(q, null, j % 2 ? '#a9fff4' : '#e4a8ff', 2.4)
    }
    at(0, -46, pulse, 2 - pulse, 0, () => {
      part(image, rigs.marinos.bell, 0, 5, 0)
      if (e.wind) glow(4, -20, 32, ember, 0.6)
    })
  }
  function nereid(e, image) {
    const { glow, at, halo, ivory, star, cape } = arena.kit,
      rig = rigs.guardias,
      a = e.trait.color,
      { wind: up, hit } = animar.of(e, animar.guise(e))
    halo(-4, -74, 52, a, 9)
    glow(0, -60, 96, a, 0.45)
    cape({ run: false }, [a + 'dd', '#1c4f7a'], 66)
    sway(image, rig.body, 2, -66, 0, 110, 1, (q) => 26 * q * sin(frame * 0.08 - q))
    at(0, -80, 1, 1, 0.04 * sin(tick * 0.05), () => {
      cloth(...dye(image, rig.hair, a), -6, -12, 0.05, 0.08)
      part(image, rig.helm, 0, 0, 0)
      glow(9, 0, 22, a, 0.75)
    })
    at(33, -42 - up * 16, 1, 1, up * -0.24 + 0.14 + 0.42 * hit, () => {
      part(image, rig.staff, 0, 0, 0)
      if (up > 0.05) glow(0, -53, 50, ivory, 0.9 * min(1, up))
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
      { wind: up, hit: open } = animar.of(o, arena.kit.pose(o, true))
    glow(0, -72, 150, '#38ffd9', 0.45)
    part(image, rig.body, 0, 0, 0)
    for (const j of [-1, 1, 0]) {
      const u = j * 56 + open * 30 - up * 14 + sin(t * 0.067 + j) * 9,
        v = -146 + abs(j) * 42 + 9 * sin(t * 0.086 + j) - 16 * up,
        X = [9 + j * 13, 9 + j * 58 - 34, u - 46, u - 8],
        Y = [-14, -50, v * 0.6, v + 5]
      neck(image, rig.neck, X, Y, 31, 26)
      at(u, v, 1, 1, open * 0.14 - up * 0.24, () => {
        if (o.wind) glow(40, 16, 40, '#63ffd9', 0.9)
        part(image, o.wind || o.cast ? rig.open : rig.head, 0, 0, 0)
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
      { wind: lift, hit, run } = animar.of(o, arena.kit.pose(o, true)),
      walk = run * sin(frame * 0.21) * 12
    glow(0, -76, 150, '#ff7a35', 0.45)
    const arm = () => {
      part(image, rig.arm, 0, 0, 0)
      if (lift > 0.05) glow(0, 72, 56, '#ff643e', 0.9 * min(1, lift))
    }
    at(-48, -108, 1, 1, 0.22 + 2.18 * lift + walk * 0.02, arm)
    for (const d of [-1, 1]) part(image, rig.leg, d * 23 - 2, -66, -d * walk * 0.022)
    part(image, rig.head, 0, -140, 0.02 * sin(tick * 0.04))
    part(image, rig.torso, 0, -92, 0, 1, 1 + 0.01 * sin(tick * 0.05))
    glow(1, -96, 40, '#ff9a51', 0.7 + 0.2 * sin(tick * 0.08))
    star(1, -96, 13)
    eye(17, -143, o.wind ? '#fff0a0' : '#ffb14a')
    at(50, -108, 1, 1, -0.14 - 2.36 * lift - 0.36 * hit - walk * 0.02, arm)
  }

  function cronos(p, image) {
    const { halo, glow, fist, gold } = arena.kit,
      rig = rigs.cronos
    if (!p.ghost) {
      halo(-6, -64, 62, '#c9a2ff', 12)
      glow(0, -60, 95, '#8a55e8', 0.35)
    }
    part(image, rig.leg, -9, foot(p, -1), swing(p, -1))
    drape(p, image, rig.cape, -5, -57)
    part(image, rig.leg, 8, foot(p, 1), swing(p, 1))
    armour(1, p, image, rig.torso, -2, -62)
    helm(1, p, heroes(1), rigs.heroes.cronos, -72)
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
  // The looks won with the challenges: the same sheet painted again, once, in another material.
  const suits = new Map()
  function dressed(n, image) {
    const look = retos.look(n)
    if (!look) return image
    const key = look + n + (image === sheets.heroes ? 'h' : image === sheets.yelmos ? 'y' : image === sheets.corazas ? 'c' : image === sheets.aurora ? 'a' : '')
    if (!suits.has(key)) {
      const page = document.createElement('canvas'),
        ctx = page.getContext('2d')
      page.width = image.naturalWidth
      page.height = image.naturalHeight
      const all = () => [0, 0, page.width, page.height],
        coat = (blend, color, alpha) => {
          ctx.globalCompositeOperation = blend
          ctx.globalAlpha = alpha
          ctx.fillStyle = color
          ctx.fillRect(...all())
        }
      ctx.drawImage(image, 0, 0)
      if (look === 'marmol') {
        coat('saturation', '#808080', 0.92)
        coat('soft-light', '#fff6e4', 0.75)
        coat('screen', '#59606e', 0.35)
      } else if (look === 'oro') {
        coat('color', '#e8a02c', 0.86)
        coat('soft-light', '#ffe9a8', 0.7)
      } else {
        coat('color', '#5a48b8', 0.72)
        coat('multiply', '#7486d6', 0.8)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(image, 0, 0)
      suits.set(key, page)
    }
    return suits.get(key)
  }
  function fighter(n, p) {
    const image = sheets[names[n]]
    if (!image || !usable(image) || (n < 3 && !usable(sheets.heroes))) return false
    fighters[n](p, n < 3 ? dressed(n, image) : image)
    return true
  }
  function beast(kind, e) {
    if (!beasts[kind]) return false
    const [paint, file] = beasts[kind]
    if (!usable(sheets[file])) return false
    paint(e, sheets[file])
    return true
  }
  // Sheet and measures of a figure that another file moves, or nothing while it loads.
  const figure = (file) => (usable(sheets[file]) ? [sheets[file], rigs[file]] : null)
  // What Lía needs to be drawn, or nothing while it loads
  const lia = () => usable(sheets.heroes) && { image: heroes(LIA), armour: usable(sheets.aurora) && dressed(LIA, sheets.aurora), rig: rigs.heroes, part, sway, gaze, foot, swing, breath }
  // One piece of a sheet, for the creatures drawn elsewhere
  const ready = (file) => !!sheets[file] && usable(sheets[file])
  const piece = (file, name, ...at) => part(sheets[file], rigs[file][name], ...at)
  return { ready, piece, load, fighter, beast, figure, part, neck, lia }
})()
piezas.load(arena.picture)
