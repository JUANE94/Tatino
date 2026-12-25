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
// Ceto, her abyssal coils, cheek armour, bioluminescent jaw and feeding tendrils.
function tentacle(x, y, len, ang, idx, col) {
  const coords = (k, side) => {
    const a = ang + 0.74 * sin(k * 5 + t * 2.2 + idx),
      b = 38 * (1 - k) ** 1.37 * side
    return [
      x + cos(ang) * k * len - sin(ang) * (66 * k * sin(6 * k + t * 2.2 + idx) + b),
      y + sin(ang) * k * len + cos(ang) * (66 * k * sin(6 * k + t * 2.2 + idx) + b),
    ]
  }
  const pth = new Path2D()
  for (let j = 0; j <= 60; j++) {
    const v = coords(j > 30 ? 2 - j / 30 : j / 30, j >= 30 ? 1 : -1)
    if (j) pth.lineTo(...v)
    else pth.moveTo(...v)
  }
  paint(pth, grad(x, y, x + len * cos(ang), y + len * sin(ang), '#163349', '#07112c', '#116574'), ink, 3)
  for (let j = 1; j < 17; j++) {
    const k = j / 17
    oval(...coords(k, -0.6), 4 * (1 - k) + 1, 3 * (1 - k) + 1, col)
  }
}
function ceto(x, y, s, open, eye, rot) {
  push(x, y, s, s, rot)
  for (let j = 0; j < 9; j++) tentacle(146 + j * 14, 94, 320 + j * 28, 0.58 + j * 0.239, j * 4, '#38cdd8')
  art(
    'M100 -126C449 -109 498 282 389 505L119 467Q196 204 8 102Z',
    grad(98, -200, 241, 373, '#398d99', '#151c38', '#030718'),
    ink,
    9,
  )
  for (let j = 0; j < 10; j++) {
    push(220 + j * 20, -86 + j * 38, 1 - j * 0.044, 1, 0.62 + j * 0.04)
    art(
      'M-74 36Q-5 -44 114 -75Q96 -8 87 27L57 21Q14 61 -74 36Z',
      grad(86, -56, 30, 51, '#2cb1b2', '#1b475d', '#0c1832'),
      ink,
      5,
    )
    art('M-20 14L43 -3L106 -63L64 -7L46 8Z', '#61ebe5')
    pop()
  }
  for (let j = 0; j < 7; j++) {
    push(2 + j * 27, -71 + j * 5, 1.56, 2 - j * 0.11, 0.32 + j * 0.18 + 0.05 * sin(t * 3 + j))
    blade(0.22, 1.3, '#309dab')
    pop()
  }
  push(30, 46, 1, 1, -open * 0.71)
  art(
    'M-24 -37Q-143 24 -296 -10Q-265 99 -121 100Q-4 108 63 25L97 -14Z',
    grad(-180, -14, -163, 89, '#31838d', '#17304b', '#060c20'),
    ink,
    7,
  )
  art('M-281 6Q-206 54 -38 4Q-236 79 -281 6', '#9afbf6')
  for (let j = 0; j < 13; j++) {
    push(-262 + j * 17, 24 + 9 * sin(j * 0.31), 0.83, 0.77 + seed(j) * 0.4, 0.4)
    art('M-11 0Q-9 -28 6 -51Q-1 -13 8 0Z', ivory, ink, 2.8)
    pop()
  }
  pop()
  for (let j = 0; j < 14; j++) {
    push(-245 + 17 * j, 38 + 10 * sin(j / 4), 1, j % 4 ? 1 : 1.55)
    art('M-12 -6Q-10 23 10 39Q-1 13 8 -13Z', grad(0, 0, 0, 42, ivory, '#85fff4'), ink, 2.9)
    pop()
  }
  art(
    'M-291 32L-251 -7Q-256 -59 -190 -62L-149 -102Q-91 -160 46 -141Q148 -139 232 -31L187 -24L211 42Q115 46 109 107Q27 85 -30 20Q-164 63 -291 32Z',
    grad(0, -159, 15, 67, '#316982', '#162e51', '#09132f'),
    ink,
    7,
  )
  art('M-290 30L-240 2L-190 -8L-135 13L-229 19Z', '#35748b', ink, 3)
  art('M-242 -31L-168 -57Q-127 -141 66 -138L-49 -116L56 -111Q-59 -105 -152 -39L-181 -29Z', '#589daa', ink, 5)
  art(
    'M-211 -43Q-164 -28 -110 -93Q-49 -169 117 -189Q43 -121 23 -73Q-36 -66 -97 -14Z',
    grad(12, -164, -35, -42, '#e1fff0', '#368ca3', '#1c4866'),
    ink,
    5,
  )
  art('M-134 -46Q-75 -122 88 -175L-79 -68Z', '#c6fff7')
  for (let j = 0; j < 3; j++) {
    push(13 + 37 * j, -42 + 17 * j, 1, 1, j * 0.1)
    art(
      'M-7 -26L105 -105L66 -20L112 -36L38 44L0 47L24 0Z',
      grad(76, -94, 32, 32, '#62bfbb', '#164262', '#0f203c'),
      ink,
      5,
    )
    art('M6 22L60 -40L30 12Z', jade)
    pop()
  }
  oval(-77, -28, 59, 32, '#020718', ink, 5, -0.35)
  push(-77, -27, 1, max(0.02, eye), -0.32)
  art('M-55 -4Q-3 -39 54 -18Q-2 43 -55 -4Z', ivory, jade, 4)
  glow(-4, 0, 76, jade, 0.84)
  oval(-13, 0, 8, 22, ink)
  star(-16, -9, 7)
  pop()
  if (eye > 0) bloom(-83, -30, 92, jade, 0.47 * eye)
  for (let j = 0; j < 3; j++) {
    oval(-163 - 17 * j, -18 + j * 4, 5, 3, jade)
    oval(2 + 23 * j, -17 + j * 11, 9, 5, jade, ink, 2)
  }
  tentacle(85, 44, 260, 2.25, 1, '#44919a')
  pop()
}
// Morfeo
function wing(a, thin, lit) {
  push(0, 0, 1, thin, a)
  art(
    'M0 7C119 -71 179 41 290 265Q225 202 154 205Q67 201 25 103Z',
    grad(40, 56, 177, 240, '#230f3a', '#7f345f', '#211032'),
    ink,
    6,
  )
  for (let j = 0; j < 4; j++) {
    push(23, -5, 1 - j * 0.089, 1 - j * 0.061, 0.07 + j * 0.18)
    art('M0 21Q154 8 232 199Q136 143 84 167Z', '#21102f', '#cf7499', 3)
    pop()
  }
  art(
    'M7 3C72 -265 282 -184 459 -335Q458 -169 410 -94L428 -83Q396 -27 347 -20L351 0Q288 54 210 37L197 59Q109 85 7 3Z',
    grad(192, -270, 258, 58, '#160d31', '#532652', '#ac4779', '#260e38'),
    ink,
    8,
  )
  art('M6 0C135 -138 370 -122 444 -308Q433 -69 266 -40Q114 -59 6 0Z', '#201236', ink, 4)
  art('M24 -26Q111 -202 244 -190Q126 -119 24 -26M153 -141Q317 -220 409 -250Q355 -174 153 -141', '#d9608f')
  art('M43 4Q181 -28 269 -13L332 -31Q259 35 191 20L179 43L131 21Z', '#401438', gold, 2)
  for (let j = 0; j < 10; j++) {
    const q = j / 10
    oval(93 + 305 * q, -15 - 122 * q ** 2, 10 + q * 3, 5, j % 3 ? lit : ivory, ink, 1, -q)
  }
  push(266, -123, 1, 1, -0.53)
  art('M-103 0Q-6 -94 112 0Q-6 97 -103 0Z', wine, '#fdac95', 4)
  art('M-81 0Q-3 -63 80 0Q-8 61 -81 0Z', lit)
  oval(-4, 0, 23, 41, ink)
  star(-6, 0, 20, lit)
  pop()
  push(129, 109, 0.72, 0.72)
  oval(0, 0, 43, 43, ink, lit, 3)
  halo(0, 0, 34, gold, 12)
  star(0, 0, 27, lit)
  pop()
  pop()
}
function dream(x, y, s, unfold, ang = 0) {
  push(x, y, s, s, ang)
  halo(0, -70, 202, '#ffe8b578', 48)
  glow(0, -20, 366, violet, 0.56)
  for (const d of [-1, 1]) {
    push(0, 0, d * (0.24 + 0.76 * unfold), 1)
    wing(0.54 * (1 - unfold) + sin(t * 3.65) * 0.118, 0.87 + 0.13 * cos(t * 3.65), violet)
    pop()
  }
  for (let i = 0; i < 8; i++) {
    push(0, 0, 1, 1, (i - 3.5) * 0.167 + 0.1 * sin(t * 3 + i))
    art('M-23 0Q-63 116 -3 256Q45 143 25 0Z', grad(0, 0, 32, 219, '#380f3a', '#0d0a23', '#6f2459'), ink, 4)
    art('M-5 72L0 221L8 138Z', i % 2 ? '#963a74' : gold)
    pop()
  }
  for (const d of [-1, 1]) {
    push(0, 0, d, 1)
    art('M3 -34Q33 -146 153 -226Q116 -152 113 -89Q96 -10 28 3Z', '#26102e', ink, 5)
    art('M38 -36L138 -203Q98 -143 38 -36', null, gold, 4)
    art('M12 -41Q85 -47 111 33L80 34L56 98L5 112Z', '#6c2552', ink, 5)
    art('M20 -23L70 23L45 22L30 73Z', gold)
    push(76, 29, 1, 1, -0.3 + 0.38 * sin(t * 3.4))
    art('M3 -17Q70 -18 88 9L125 -33L113 18L150 2L115 40Q64 34 -5 16Z', '#351738', ink, 5)
    art('M0 -3L91 12L37 19Z', '#ee7191')
    pop()
    pop()
  }
  art(
    'M-62 -126L0 -100L62 -126L49 -31L0 34L-49 -31Z',
    grad(-41, 0, 54, 0, '#b78591', ivory, '#da9a9c'),
    ink,
    6,
  )
  art('M-54 -84L-3 -52L55 -84L35 -34L0 2L-38 -37Z', ink)
  art('M-38 -60L-7 -44L-15 -36ZM38 -60L7 -44L15 -36Z', violet)
  star(0, -92, 32, wine)
  star(0, -92, 22, gold)
  star(0, 47, 38, violet)
  bloom(0, 40, 107, violet, 0.57)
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
