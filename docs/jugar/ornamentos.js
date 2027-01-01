// Arte compartido por los dos juegos. Cada uno aporta su lienzo y su escala.
const ornamentos = (() => {
  // Dos piezas de aurora.webp, con pivotes en el cuello y la cintura.
  function helm(c, image) {
    c.drawImage(image, 0, 0, 444, 444, -36, -52, 70, 70)
  }
  function cuirass(c, image) {
    c.drawImage(image, 444, 0, 444, 444, -24, -35, 46, 37)
  }

  // The ledge's bevel starts at the collision plane. Repeat whole arches
  // on the ground, and keep the winged centre intact on narrower ledges.
  function bridge(c, stone, w, ground, r, fade, glow) {
    const { min, max } = Math
    c.save()
    c.imageSmoothingQuality = 'high'
    if (ground) {
      const n = max(1, Math.round(w / 112)), step = w / n
      for (let i = 0; i < n; i++) {
        const col = i % 8
        c.drawImage(stone, 68 + col * 256, 428, 256, 296, i * step, -1, step + 0.4, 146)
      }
    } else {
      const h = min(95, max(61, w * 0.26)), middle = min(w * 0.55, h * 2)
      const side = (w - middle) / 2
      c.drawImage(stone, 13, 30, 715, 352, 0, -3, side + 0.4, h)
      c.drawImage(stone, 728, 30, 716, 352, side, -3, middle + 0.4, h)
      c.drawImage(stone, 1444, 30, 715, 352, side + middle, -3, side, h)
    }
    c.globalCompositeOperation = 'source-atop'
    c.fillStyle = fade(0, 0, 0, ground ? 131 : 90, r.hue + '44', r.veil + '20', r.deep + (ground ? 'ed' : '90'))
    c.fillRect(0, -4, w, 152)
    c.restore()
    if (ground) {
      c.fillStyle = fade(0, 40, 0, 140, r.deep + '00', r.deep + 'ed')
      c.fillRect(0, 40, w, 110)
    } else glow(w / 2, min(42, w * 0.12), 22, '#64eeff', 0.32)
  }
  return { helm, cuirass, bridge }
})()
