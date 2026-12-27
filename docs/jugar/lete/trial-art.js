// Animated ink illustrations shared by the power trials.
let lance = 0.28,
  t = 0
const ruby = '#ff4954',
  violet = '#ff91e0',
  sun = '#ffb43c',
  jade = '#40ecff',
  black = '#030816',
  wine = '#351132'
const u = (x) => clamp(x, 0, 1),
  ease = (x) => u(x) ** 2 * (3 - 2 * u(x)),
  out = (x) => 1 - (1 - u(x)) ** 3,
  lerp = (a, b, x) => a + (b - a) * x
function alpha(a) {
  push()
  c.globalAlpha *= u(a)
}
function bloom(x, y, r, col, a = 0.6) {
  push()
  c.globalCompositeOperation = 'lighter'
  glow(x, y, r, col, a)
  pop()
}
function ray(x, y, x1, y1, w, col) {
  line(x, y, x1, y1, col + '48', w * 2.7)
  line(x, y, x1, y1, col, w)
  line(x, y, x1, y1, ivory, w * 0.42)
}
function arc(x, y, s, w, col, r = 0, a = 1) {
  push(x, y, s, s, r)
  c.globalAlpha *= u(a)
  art('M-177 -123C157 -339 322 63 17 194C261 52 149 -277 -177 -123', col)
  art('M-144 -137C169 -317 282 68 13 194C263 59 135 -287 -144 -137', ivory)
  art('M-90 -187C78 -259 195 -169 219 -23C184 -176 76 -248 -90 -187', col)
  pop()
}
function blade(a, s, col) {
  push(0, 0, s, s, a)
  art('M0 0Q-26 -34 0 -81Q13 -29 0 0', col, ink, 2)
  art('M-1 -5Q-4 -24 0 -71', null, ivory, 1.3)
  pop()
}
function giftWings(x, y, s, spread, ang = 0) {
  push(x, y, s, s, ang)
  for (const d of [-1, 1]) {
    push(0, 0, d * (0.1 + 0.9 * spread), 0.8, -d * 0.24 * cos(t * 6))
    for (let j = 0; j < 5; j++) {
      push(0, 0, 1 - j * 0.066, 1 - j * 0.074, j * 0.34)
      art(
        'M-3 -5Q54 -77 196 -121Q131 -15 2 5Z',
        grad(20, 0, 172, -104, '#893eab', '#ffb8ef', '#fff7db'),
        ivory,
        2,
      )
      art('M8 -4L166 -98Q90 -43 8 -4', ivory)
      pop()
    }
    star(182, -109, 16)
    pop()
  }
  pop()
}
function beam(x, y, r, width, col) {
  push(x, y, 1, 1, r)
  const w = width
  rect(-1750, -w, 1750, w * 2, grad(0, -w, 0, w, col + '00', col, ivory, col, col + '00'))
  ray(-1670, 0, 0, 0, w * 0.71, ivory)
  for (let j = 0; j < 18; j++) {
    const a = sin(j * 3.1 + t * 39) * w * 0.78,
      x = -(t * 2390 + 231 * j) % 1400
    line(x, a, x - 160, a, ivory, 1 + seed(j) * 4)
  }
  bloom(0, 0, 184, col, 0.85)
  star(0, 0, 85, ivory)
  pop()
}
function blossom(x, y, w, dip = 0) {
  push(x + w * 0.5, y + dip, w / 220, 0.8)
  art(
    'M-116 1Q-21 -23 118 -2Q53 49 24 48L1 83L-25 46Q-65 41 -116 1Z',
    grad(0, 0, 0, 70, '#da7093', '#641a54', '#130e2d'),
    ink,
    4,
  )
  for (let j = -2; j <= 2; j++) {
    push(0, 3, 1, 1, -j * 0.49)
    art('M-39 0Q-16 38 0 64Q31 34 39 0Z', grad(0, 0, 0, 66, '#ffb6c3', '#934077', '#311239'), wine, 2)
    art('M0 4L-9 13L0 47L9 16Z', '#ffd5bf')
    pop()
  }
  oval(0, 1, 112, 12, '#b14680', ink, 3)
  oval(0, 0, 104, 7, '#ffdda0', ivory, 2)
  for (let j = -3; j <= 3; j++) star(j * 31, -3, 6 + 3 * sin(j + t * 3), ivory)
  pop()
}
function gear(x, y, r, spin, sil = false) {
  const rim = sil ? '#0c1323' : '#d69b4c',
    fill = sil ? '#030a13' : '#352c36'
  push(x, y, r / 100, r / 100, spin)
  for (let j = 0; j < 20; j++) {
    c.rotate(PI / 10)
    art('M-10 -81L-6 -102H6L10 -81Z', fill, rim, 1.9)
  }
  oval(0, 0, 85, 85, null, ink, 19)
  oval(0, 0, 85, 85, null, rim, 13)
  oval(0, 0, 85, 85, null, fill, 9)
  for (let j = 0; j < 8; j++) {
    c.rotate(PI / 4)
    art('M-15 -13Q-3 -41 -10 -78L10 -78Q3 -42 15 -13Z', fill, rim, 2)
    if (!sil) star(0, -85, 5, gold)
  }
  oval(0, 0, 28, 28, fill, rim, 3)
  oval(0, 0, 14, 14, rim, ink, 4)
  pop()
}
function bramble(x, y, h) {
  push(x, y, h / 100, h / 100, 0.19 * sin(t * 1.9 + x))
  art(
    'M-15 0Q-40 -58 5 -112Q-5 -81 -3 -46L13 -55L0 -32L12 0',
    grad(-20, -102, 4, -21, '#ef85b2', '#692251', '#0a0a23'),
    ink,
    4,
  )
  art('M-20 -33L-33 -72L-18 -62', wine, ink, 3)
  pop()
}
