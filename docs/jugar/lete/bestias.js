// Los guardianes de Ascenso comparten recortes con los retratos y el reactor.
const bestias = (() => {
  // Coordenadas de origen y tamaño de cada pieza respecto a su articulación.
  const insignias = {
    cuello:[41,0,800,687,-96,-155,536,615],
    garra:[692,648,290,546,-31,-18,64,117],
    halo:[4,589,620,640,-228,-233,456,470],
    lanza:[1030,0,212,1254,-48,-363,105,632]
  }
  const guardians = {
    craneo: [12, 0, 495, 400, -439, -346, 620, 420],
    mandibula: [519, 180, 485, 216, -417, -32, 481, 206],
    alta: [1032, 20, 500, 416, -12, -312, 379, 343],
    baja: [1032, 20, 500, 416, -8, -226, 238, 240],
    morfeo: [126, 450, 254, 555, -148, -271, 296, 555],
    cuerpo: [567, 430, 408, 588, -182, -251, 364, 528],
    oro: [1090, 451, 419, 550, -23, -303, 285, 488],
  }
  const portraits = {
    Ceto: [92, 111, 280, 280],
    Morfeo: [152, 506, 208, 208],
    Helios: [665, 462, 210, 210],
  }
  function portrait(name) {
    if (!portraits[name] || !vida.usable('custodios')) return false
    c.drawImage(vida.images.custodios, ...portraits[name], 0, 0, 90, 90)
    return true
  }
  const ready = () => vida.usable('insignias') && vida.usable('custodios')
  function part(name, px = 0, py = 0, turn = 0, sx = 1, sy = 1) {
    const img = guardians[name] ? vida.images.custodios : vida.images.insignias
    push(px,py,sx,name==='baja' ? -sy : sy,turn)
    if (name==='cuello') c.clip(new Path2D('M-96 -155H440V460H204V353H-96Z'))
    if (name==='halo') c.clip(new Path2D('M-228 -233H96V-158H228V237H-228Z'))
    c.drawImage(img,...(guardians[name]||insignias[name]))
    pop()
  }

  // Los polinizadores y los recolectores todavía llevan sensores de la red.
  // El cristal se abre en el mismo instante en que comienza el aviso del golpe.
  function monster(e) {
    const cue = e.wind > 0, big = e.elite ? 1.18 : 1
    const lens = cue ? '#ff4e53' : e.elite ? '#f477ef' : '#ffc476'
    const pulse = sin(clock * 0.13 + e.phase)
    push(e.x, e.y, e.dir * big, big)
    const sheet = vida.images.fauna
    if (e.elite) glow(0, -42, 94, lens, 0.48)
    if (e.fly) {
      push(0, -39 + 3 * pulse, 1, 1, cue ? -0.15 : pulse * 0.09)
      for (const d of [-1, 1]) {
        const beat = sin(clock * 0.32 + e.phase)
        push(d * 4, -6, d, 0.95 + 0.13 * beat, d * (cue ? -0.16 : 0.36 + beat * 0.38))
        c.drawImage(sheet, 5, 620, 605, 615, -4, -57, 72, 61)
        pop()
      }
      c.drawImage(sheet, 756, 8, 351, 623, -24, -54, 48, 92)
      for (const d of [-1, 1]) glow(d * 3, -26, cue ? 16 : 6, lens, 0.69)
      pop()
    } else {
      for (let j = 0; j < 6; j++) {
        const x = (j % 3 - 1) * 29
        push(x, -25, x > 0 ? -1 : 1, 1, cue ? 0 : sin(clock * 0.15 + 2.4 * j) * 0.32)
        c.drawImage(vida.images.gorgona,915,4,256,436,-11,-6,20,33)
        pop()
      }
      push(0, -13 + 1.6 * pulse, 1, cue ? 0.87 : 1)
      c.drawImage(sheet, 18, 95, 626, 463, -55, -59, 117, 59)
      glow(39, -18, 20, lens, 0.62)
      star(39, -18, cue ? 10 : 4, lens)
      pop()
    }
    if (cue) {
      glow(0, -40, 70, rose, 0.5)
      star(0, e.fly ? -110 : -103, 16 + sin(clock * 0.25) * 5, rose)
    }
    pop()
  }

  // Ceto: the neck stays, the skull and the jaw part around one hinge.
  function ceto(x, y, s, open, eye, rot) {
    push(x, y, s * 1.03, s * 1.03, rot)
    push(90, 20, 1, 1, 0.02 * sin(t * 1.4))
    part('cuello')
    pop()
    const jaw = -0.42 * open + 0.05,
      skull = 0.13 * open
    art(`M-290 ${-10 - 60 * open}L120 -70L130 120L-150 ${140 + 110 * open}Z`, '#03060f')
    glow(-20, 62 + 26 * open, 130 + 110 * open, jade, 0.55 + 0.4 * open)
    part('mandibula', 90, 20, jaw)
    part('craneo', 90, 20, skull)
    if (eye > 0) glow(-92, -44 - 20 * open, 78 + 8 * sin(t * 3), jade, 0.55 * eye)
    pop()
  }

  // Morfeo: two pairs of wings that beat out of step.
  function dream(x, y, s, unfold, ang = 0) {
    const beat = sin(t * 3.65)
    push(x, y, s * 1.13, s * 1.13, ang)
    halo(0, -50, 196, '#ffe8b560', 48)
    glow(0, -20, 330, violet, 0.5)
    for (const d of [-1, 1]) {
      const wide = 0.3 + 0.7 * unfold
      part('baja', d * 20, 18, d * (0.1 * sin(t * 3.65 - 0.9) + 0.5 * (1 - unfold)), d * wide * (0.94 + 0.06 * beat), 1)
      part('alta', d * 20, 14, d * (0.13 * beat + 0.6 * (1 - unfold)), d * wide * (0.93 + 0.07 * beat), 1)
    }
    part('morfeo', 0, 3 * beat)
    for (const d of [-1, 1]) part('garra', d * 96, 60 + 3 * beat, d * (0.3 + 0.2 * sin(t * 3.4)), d, 1)
    glow(0, -18, 70, violet, 0.45)
    pop()
  }

  // Helios: the halo turns, the feathers open when he strikes and the spear follows the blow.
  function warden(b) {
    const aim = b.stage === 'aim',
      rush = b.stage === 'rush',
      hue = aim || b.stage === 'stars' ? rose : gold,
      beat = sin(time * 0.07),
      spread = aim || b.awe ? 1 : rush ? -0.7 : 0
    push(b.x, b.y, b.dir, 1)
    oval(0, 0, 73, 10, '#000418ac')
    push(0, -160 + sin(time * 0.053) * 6, 0.62, 0.62, rush ? 0.42 : aim ? 0.14 : 0)
    glow(0, -60, 290, hue, 0.42)
    part('halo', 0, -110, time * 0.004,0.88,0.88)
    for (const d of [-1, 1]) {
      const turn = d * (0.07 * beat - 0.16 * spread)
      part('oro', d * 48, -40, turn, d * (1.06 + 0.1 * spread), 1.06)
    }
    part('cuerpo')
    glow(0, -112, 60, hue, 0.6)
    glow(0, -20, 44 + 6 * beat, hue, 0.5)
    part('lanza', 150, 10, trial ? lance : aim ? -0.28 : rush ? 1.17 : 0.16)
    pop()
    pop()
  }
  return { ready, portrait, monster, ceto, dream, warden }
})()
const { monster, ceto, dream, warden } = bestias
