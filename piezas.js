// Personajes ilustrados por piezas. Cada pieza gira sobre su articulación con la misma pose
// que usan los personajes de trazo: el ataque, la carrera y la esquiva no cambian.
const piezas = (() => {
  const { sin, max, PI } = Math
  // x, y, width, height on the sheet; the joint inside the piece; units per pixel
  const rigs = {
    cronos: {
      head: [0, 0, 308, 270, 204, 177, 0.31],
      torso: [0, 274, 207, 207, 110, 12, 0.27],
      cape: [312, 0, 368, 232, 336, 38, 0.32],
      weapon: [211, 274, 431, 207, 131, 110, 0.26],
      arm: [144, 485, 195, 95, 156, 52, 0.165],
      leg: [0, 485, 140, 174, 57, 10, 0.17],
    },
  }
  const usable = (image) => image.complete && image.naturalWidth > 0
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
  return { cronos, usable }
})()
