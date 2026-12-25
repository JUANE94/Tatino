"""Esculpe las láminas de piedra, hiedra, cofres, fuego y humo del juego (necesita numpy, scipy y Pillow).

Cada textura es un relieve iluminado desde arriba a la izquierda. La piedra y la hiedra salen en gris:
el juego les da el color de cada reino. Uso: python3 herramientas/texturas.py
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ARTE = Path(__file__).parent.parent / 'arte'
rng = np.random.default_rng(91)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def noise(h, w, cell, wrap='wrap'):
    """Smooth value noise that tiles in both directions."""
    ch, cw = max(2, round(h / cell)), max(2, round(w / cell))
    g = rng.uniform(-1, 1, (ch, cw))
    y, x = np.mgrid[0:h, 0:w]
    return nd.map_coordinates(g, [y * ch / h, x * cw / w], order=3, mode='grid-wrap')


def fbm(h, w, cell, octaves=5, fall=0.55):
    out, k, total = 0, 1, 0
    for _ in range(octaves):
        out = out + k * noise(h, w, cell)
        total += k
        k *= fall
        cell = max(1.6, cell / 2)
    return out / total


def cracks(h, w, n, long=70):
    """Dark, thin, wandering lines."""
    out = np.zeros((h, w))
    for _ in range(n):
        x, y, a = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(0, 6.28)
        steps = int(rng.uniform(0.4, 1) * long)
        for i in range(steps):
            a += rng.normal(0, 0.34)
            x += np.cos(a)
            y += np.sin(a)
            if not 0 <= y < h:
                break
            out[int(y), int(x) % w] = 1 - i / steps * 0.6
    return np.clip(nd.gaussian_filter(out, 0.75, mode='wrap') * 3.2, 0, 1)


def light(z, albedo, strength=1.0, wrap='wrap'):
    """Turns a relief into a painted grey picture."""
    gy, gx = nd.sobel(z, 0, mode=wrap) / 8, nd.sobel(z, 1, mode=wrap) / 8
    nz = 1 / np.sqrt(1 + (gx * strength) ** 2 + (gy * strength) ** 2)
    lx, ly, lz = -0.42, -0.72, 0.56
    d = (-gx * strength * lx - gy * strength * ly + lz) * nz
    cavity = np.clip((nd.gaussian_filter(z, 5, mode=wrap) - z) * 0.09, -0.1, 0.4)
    v = albedo * (0.24 + 0.92 * np.clip(d, 0, 1)) - cavity
    v = v + 0.3 * np.clip(d, 0, 1) ** 9
    return nd.median_filter(np.clip(v, 0, 1), 3, mode=wrap)


def rounded(h, w, r, jitter=0.0):
    """Distance-based height of a block with worn corners."""
    y, x = np.mgrid[0:h, 0:w].astype(float)
    n = jitter * (nd.gaussian_filter(rng.normal(0, 1, (h, w)), 5) * 16)
    d = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) + n
    return np.clip(d / r, 0, 1) ** 0.6


sheets = {}


class Page:
    def __init__(self, w, h):
        self.px = np.zeros((h, w, 4))
        self.x = self.y = self.row = 0
        self.at = {}

    def add(self, name, rgb, alpha=None):
        h, w = rgb.shape[:2]
        if self.x + w > self.px.shape[1]:
            self.x, self.y, self.row = 0, self.y + self.row + 4, 0
        rgb = rgb if rgb.ndim == 3 else np.repeat(rgb[..., None], 3, 2)
        a = np.ones((h, w)) if alpha is None else alpha
        self.px[self.y:self.y + h, self.x:self.x + w] = np.dstack([np.clip(rgb, 0, 1), np.clip(a, 0, 1)])
        self.at[name] = [self.x, self.y, w, h]
        self.x += w + 4
        self.row = max(self.row, h)

    def save(self, name, quality=88):
        used = self.y + self.row
        Image.fromarray((self.px[:used] * 255).astype('uint8'), 'RGBA').save(ARTE / (name + '.webp'), quality=quality, method=6)
        sheets[name] = self.at
        print(name, self.px.shape[1], 'x', used, (ARTE / (name + '.webp')).stat().st_size // 1024, 'KB')


# --- Stone ---------------------------------------------------------------------------------------
stone = Page(1024, 1500)


def courses(w, h, rows, across, r=6, chips=0.5):
    z, tone = np.zeros((h, w)), np.zeros((h, w))
    rh = h // rows
    for j in range(rows):
        cuts = np.sort((np.arange(across) + rng.uniform(-0.2, 0.2, across) + 0.5 * (j % 2)) * w / across).astype(int)
        for i, a in enumerate(cuts):
            b = cuts[(i + 1) % across] + (w if i == across - 1 else 0)
            bw = b - a - 3
            block = rounded(rh - 3, bw, r, chips) * 9 + rng.uniform(0, 3.5)
            slope = rng.uniform(-1.4, 1.4) * np.linspace(-1, 1, bw)[None] + rng.uniform(-1, 1) * np.linspace(-1, 1, rh - 3)[:, None]
            cols = (np.arange(bw) + a) % w
            z[j * rh + 1:j * rh + rh - 2, cols] = block + slope
            tone[j * rh + 1:j * rh + rh - 2, cols] = rng.uniform(-0.1, 0.1)
    return z, tone


def rock(z, tone, k=1.0, n=22):
    h, w = z.shape
    z = nd.gaussian_filter(z, 0.8, mode='wrap') + fbm(h, w, 46, 4) * 3.6 * k + noise(h, w, 4) * 0.2 * k - np.clip(fbm(h, w, 15, 3) - 0.4, 0, 1) * 9 * k
    c = cracks(h, w, n)
    z = z - c * 2.6
    albedo = 0.72 + tone + 0.26 * fbm(h, w, 80, 4) + 0.09 * fbm(h, w, 9, 2) - c * 0.3
    return light(z, albedo, 0.62)


z, t = courses(1020, 288, 5, 9)
stone.add('muro', rock(z, t, 1, 34))

# The top course: long worn slabs with a carved Greek key.
H, W = 66, 1020
z, t = courses(W, H, 1, 7, 7, 0.8)
key = np.zeros((H, W))
step = 34
for i in range(W // step):
    for x0, y0, x1, y1 in [(3, 27, 6, 51), (3, 27, 28, 30), (25, 27, 28, 46), (12, 43, 28, 46), (12, 35, 15, 46)]:
        key[y0:y1, i * step + x0:i * step + x1] = 1
worn = smooth(-0.55, -0.1, fbm(H, W, 60, 3))
z = z - nd.gaussian_filter(key, 0.7) * 5 * worn
band = np.zeros((H, W)); band[17:20] = 1; band[56:58] = 1
z = z - nd.gaussian_filter(band, 0.6) * 3.4
v = rock(z, t, 0.62, 12)
v[:9] += 0.2 * smooth(9, 0, np.arange(9))[:, None]
edge = 3.4 * np.clip(fbm(H, W, 24, 3), 0, 1)[0]
stone.add('losa', v, smooth(-0.5, 0.8, np.arange(H)[:, None] - edge * 1.6))

# Broken rock that hangs under the floating platforms.
H, W = 132, 1020
z = fbm(H, W, 60, 5) * 22
ridge = 1 - np.abs(fbm(H, W, 34, 4)) * 2.4
v = rock(z + ridge * 8, np.zeros((H, W)), 0.9, 18)
drop = 46 + 34 * noise(1, W, 105)[0] + 26 * np.abs(noise(1, W, 34)[0]) + 6 * noise(1, W, 7)[0]
y = np.arange(H)[:, None]
stone.add('raiz', v * (1.02 - 0.55 * y / H), smooth(1.5, -1, y - np.clip(drop, 14, H - 4)))

# Fluted column: shaft that repeats downwards, capital and broken end.
H, W = 420, 150
x = np.linspace(-1, 1, W)[None]
theta = np.arcsin(np.clip(x, -0.999, 0.999))
flutes = np.abs(np.sin(theta * 7)) ** 0.7
z = np.repeat(np.sqrt(1 - x ** 2 * 0.98) * 40 + flutes * 5, H, 0)
drum = np.zeros((H, W)); drum[[0, 1, 140, 141, 142, 280, 281, 282]] = 1
z = z - nd.gaussian_filter(drum, 0.8, mode='wrap') * 7 + fbm(H, W, 40, 5) * 3.4
bite = np.clip(fbm(H, W, 34, 3) - 0.36, 0, 1) * 22
c = cracks(H, W, 9, 110)
z = z - bite - c * 5
v = light(z, 0.72 + 0.2 * fbm(H, W, 90, 4) - c * 0.3, 0.55)
v = v * (0.42 + 0.58 * np.sqrt(np.clip(1 - (x + 0.28) ** 2 * 0.72, 0, 1)))
stone.add('fuste', v)
H, W = 84, 226
y, x = np.mgrid[0:H, 0:W].astype(float)
half = np.interp(np.arange(H), [0, 26, 27, 58, 70, 71, 83], [112, 112, 100, 84, 78, 84, 80])[:, None]
d = half - np.abs(x - W / 2)
z = np.clip(d / 5, 0, 1) * 12 + np.interp(np.arange(H), [0, 2, 24, 26, 30, 56, 60, 68, 72, 83], [0, 9, 9, 0, 3, 13, 2, 8, 1, 6])[:, None]
for s in (-1, 1):  # volutes
    r = np.hypot(x - W / 2 - s * 70, y - 44)
    a = np.arctan2(y - 44, (x - W / 2 - s * 70) * s)
    z = np.where(r < 26, 20 + 5 * np.sin(r * 0.72 - a), z)
stone.add('capitel', rock(z, np.zeros((H, W)), 0.55, 4), smooth(-0.5, 1, np.maximum(d, 26 - np.minimum(np.hypot(x - W / 2 - 70, y - 44), np.hypot(x - W / 2 + 70, y - 44)))))
W, H = 150, 70
top = 30 + 22 * noise(1, W, 40)[0] + 9 * noise(1, W, 9)[0]
y = np.arange(H)[:, None]
stone.add('rotura', v[:H] * 0 + light(fbm(H, W, 22, 4) * 16 + (y - top) * -0.2, 0.8 + 0 * y, 1, 'nearest'), smooth(-1, 1, y - top) * smooth(16, 10, y - top))

# Loose rocks, for rubble and for the power of Atlas.
for i in range(6):
    n = 104
    y, x = (np.mgrid[0:n, 0:n] - n / 2) / (n / 2)
    d = np.full((n, n), 9.0)
    turn = rng.uniform(0, 6)
    sides = 6 + i % 3
    faces = np.zeros((n, n))
    for k in range(sides):
        a = turn + k * 6.283 / sides + rng.uniform(-0.25, 0.25)
        e = rng.uniform(0.62, 0.84) - x * np.cos(a) - y * np.sin(a) * 1.12
        faces = np.where(e < d, k, faces)
        d = np.minimum(d, e)
    z = np.minimum(d * 58, 17 + 5 * x - 6 * y) + fbm(n, n, 30, 4) * 7 - cracks(n, n, 3, 50) * 5
    stone.add(f'roca{i}', light(z, 0.76 + 0.12 * fbm(n, n, 40, 4), 1, 'nearest'), smooth(-0.005, 0.02, d + 0.03 * fbm(n, n, 12, 2)))


def leaf(page, a, cx, cy, size, angle, tone, zmap):
    """One ivy leaf stamped over the ones behind it."""
    n = page.shape[0]
    y, x = np.mgrid[0:n, 0:page.shape[1]].astype(float)
    u, v = (x - cx) / size, (y - cy) / size
    u, v = u * np.cos(angle) + v * np.sin(angle), -u * np.sin(angle) + v * np.cos(angle)
    th = np.arctan2(u, v)
    r = np.hypot(u, v)
    lobe = 0.62 + 0.3 * np.abs(np.cos(th * 2.5)) ** 0.8 * (0.6 + 0.4 * np.cos(th)) + 0.1 * np.cos(th)
    d = lobe - r
    m = smooth(-0.02, 0.05, d)
    vein = np.exp(-((np.sin(th * 2.5)) ** 2) * 30 * (r + 0.1)) * (r > 0.05)
    shade = tone * (0.6 + 0.45 * np.clip(0.5 - 0.7 * u * np.cos(angle) - 0.8 * (y - cy) / size, 0, 1)) + 0.13 * vein
    shade = np.where(d < 0.075, shade * 0.42, shade)
    shadow = nd.shift(smooth(-0.12, 0.1, d), (4, 3))
    page[:] = page * (1 - 0.45 * shadow * a)
    page[:] = page * (1 - m) + np.clip(shade, 0, 1) * m
    a[:] = np.maximum(a, m)


for i in range(5):
    w, h = 118, [150, 110, 190, 130, 84][i]
    page, a = np.zeros((h, w)), np.zeros((h, w))
    n = int(h / 3.6)
    for k in range(n):
        q = 1 - k / n
        leaf(page, a, w / 2 + rng.uniform(-1.6, 1.6) * (24 - 15 * q) + 6 * np.sin(q * 7), 14 + q * (h - 34) + rng.uniform(-4, 4), rng.uniform(11, 16) * (1.08 - 0.35 * q), rng.normal(0, 0.6), rng.uniform(0.55, 1) * (1.05 - 0.35 * q), None)
    stone.add(f'hiedra{i}', page, a)

for i in range(4):  # grass
    w, h = 110, 58
    page, a = np.zeros((h, w)), np.zeros((h, w))
    y, x = np.mgrid[0:h, 0:w].astype(float)
    for k in range(26):
        x0, tall, lean = rng.uniform(16, w - 16), rng.uniform(16, 50), rng.normal(0, 13)
        q = np.clip((h - y) / tall, 0, 1)
        d = 2.6 * (1 - q) ** 0.8 - np.abs(x - x0 - lean * q ** 1.8)
        m = smooth(-0.6, 0.6, d) * (h - y < tall)
        page = page * (1 - m) + m * (rng.uniform(0.4, 0.8) * (0.5 + 0.6 * q) + 0.12 * (x < x0 + lean * q ** 1.8))
        a = np.maximum(a, m)
    stone.add(f'hierba{i}', page, a)
stone.save('piedra')

# --- Chests --------------------------------------------------------------------------------------
things = Page(1024, 400)
wood, brass = np.array([0.62, 0.24, 0.17]), np.array([1.0, 0.76, 0.36])


def chest(open_, metal, timber):
    w, h = 168, 150
    y, x = np.mgrid[0:h, 0:w].astype(float)
    u = np.abs(x - w / 2)
    body = np.minimum(74 - (y - 86) * 0.08 - u, np.minimum(y - 84, 146 - y))
    if open_:
        lid = np.minimum(80 - u - (70 - y) * 0.02, np.minimum(y - 26, 84 - y))
    else:
        lid = np.minimum(np.minimum(78 - u, 88 - y), 1.0 * (y - 36 - 30 * (u / 78) ** 3.2))
    m = np.maximum(body, lid)
    planks = np.abs(np.sin((y - 86) / 19 * np.pi)) ** 0.3
    grain = fbm(h, w, 40, 3) + 0.7 * nd.gaussian_filter1d(rng.normal(0, 1, (h, w)), 14, axis=1) * 2
    z = np.clip(m / 6, 0, 1) * 12 + planks * 5 + grain * 2.2
    curve = np.where((lid > body) & (not open_), (88 - y) * 0.5, 0)
    bands = (np.abs(u - 46) < 8) | ((body > lid) & ((y < 93) | (y > 138))) | (np.abs(m) < 5) & (m > 0)
    if not open_:
        lock = np.minimum(15 - u, np.minimum(y - 76, 110 - y - u * 0.5))
        bands |= lock > 0
        z = np.where(lock > 0, 24 + np.clip(lock / 4, 0, 1) * 6, z)
        hole = (np.hypot(x - w / 2, y - 90) < 4) | ((u < 2) & (y > 90) & (y < 101))
        z = np.where(hole, 8, z)
    z = np.where(bands, np.maximum(z, 19) + fbm(h, w, 18, 3) * 1.6, z)
    rivet = np.hypot((u - 46), (y - 10) % 24 - 12)
    z = np.where(bands & (rivet < 4), z + 5, z)
    v = light(z + curve, np.where(bands, 0.82, 0.72 + 0.12 * grain), 0.8, 'nearest')
    rgb = np.where(bands[..., None], metal, timber) * v[..., None] * 1.35 + np.where(bands, 0.35 * np.clip(v - 0.62, 0, 1), 0)[..., None]
    if open_:
        inside = np.minimum(68 - u, np.minimum(y - 40, 84 - y))
        dark = smooth(0, 5, inside)[..., None]
        rgb = rgb * (1 - dark) + dark * np.array([0.09, 0.03, 0.09])
        rgb = np.where(((body > lid) & (y < 90))[..., None], rgb * 1.1, rgb)
    rim = smooth(3.6, 2.2, m)[..., None]
    rgb = rgb * (1 - rim) + rim * np.array([0.03, 0.045, 0.11])
    return rgb, smooth(-0.6, 0.6, m)


things.add('cofre', *chest(False, brass, wood))
things.add('cofre_abierto', *chest(True, brass, wood * 0.72))
things.add('secreto', *chest(False, np.array([0.5, 1.0, 0.9]), np.array([0.2, 0.3, 0.5])))
things.add('secreto_abierto', *chest(True, np.array([0.5, 1.0, 0.9]), np.array([0.16, 0.24, 0.4])))
things.save('cofres', 90)

# --- Fire, smoke and bursts, frame by frame --------------------------------------------------------
N, w, h = 16, 112, 176
page = Page(N * (w + 4), 3 * (h + 4))
y, x = np.mgrid[0:h, 0:w].astype(float)
up = (h - 6 - y) / (h - 10)
u = (x - w / 2) / (w / 2)
n1, n2, n3 = fbm(h, w * 2, 44, 3), fbm(h, w * 2, 24, 3), fbm(h, w * 2, 60, 2)
ramps = {
    'fuego': [(0, '3a0710'), (0.16, '9c1a1c'), (0.38, 'ee4a22'), (0.6, 'ff9a34'), (0.8, 'ffe07c'), (1, 'fffbe6')],
    'cian': [(0, '04203a'), (0.16, '0b5a78'), (0.38, '16a5b0'), (0.6, '4be8d6'), (0.8, 'b8fff0'), (1, 'ffffff')],
    'violeta': [(0, '1b0a3a'), (0.16, '4a1f8c'), (0.38, '8244d8'), (0.6, 'b884ff'), (0.8, 'e8d2ff'), (1, 'ffffff')],
}
for name, stops in ramps.items():
    keys = [s[0] for s in stops]
    cols = np.array([[int(s[1][i:i + 2], 16) / 255 for i in (0, 2, 4)] for s in stops])
    for f in range(N):
        s = f / N * h
        yy = lambda k: (y + s * k) % h
        a = nd.map_coordinates(n1, [yy(1), x], order=1, mode='grid-wrap')
        b = nd.map_coordinates(n2, [yy(2), x + 40], order=1, mode='grid-wrap')
        bend = nd.map_coordinates(n3, [yy(1), 0 * x + 30], order=1, mode='grid-wrap') * 0.55 * np.clip(up, 0, 1) ** 1.2
        wide = 0.78 * np.clip(1 - up, 0, 1) ** 0.62 * (0.62 + 0.38 * smooth(-0.03, 0.2, up)) + 0.02
        body = 1 - np.abs(u - bend) / wide
        heat = body * 0.95 + (a * 0.9 + b * 0.55) * (0.25 + 1.05 * np.clip(up, 0, 1)) - 0.5 * np.clip(up, 0, 1) ** 1.6 - 0.1
        heat *= smooth(-0.05, 0.12, up + 0.05 * (1 - (u / 0.5) ** 2))
        q = np.clip(heat, 0, 1.05)
        # Soft steps keep the look of brush strokes.
        steps = 6
        q = (np.floor(q * steps) + smooth(0.3, 0.7, (q * steps) % 1)) / steps
        rgb = np.stack([np.interp(q, keys, cols[:, i]) for i in range(3)], 2)
        page.add(f'{name}{f}', rgb, smooth(0.02, 0.13, heat))
page.save('fuego', 84)
sheets['fuego'] = {k[:-1]: v for k, v in sheets['fuego'].items() if k.rstrip('0123456789') + '0' == k}

N, n = 14, 132
page = Page(N * (n + 4), 2 * (n + 4))
y, x = (np.mgrid[0:n, 0:n] - n / 2) / (n / 2)
balls = [(i * 2.4 + rng.uniform(0, 0.8), rng.uniform(0.1, 0.5), rng.uniform(0.26, 0.44)) for i in range(17)]
g = fbm(n, n, 30, 4)
for f in range(N):
    t = f / (N - 1)
    z = np.zeros((n, n))
    grow = 0.45 + 0.55 * (1 - (1 - t) ** 2.4)
    for a, far, r in balls:
        d2 = (x - np.cos(a) * far * grow * 1.15) ** 2 + (y - np.sin(a) * far * grow * 0.95 + 0.1 * t) ** 2
        z = np.maximum(z, np.sqrt(np.clip((r * grow) ** 2 - d2, 0, None)))
    z2 = z * 60 + g * 9 * (z > 0)
    v = light(z2, 0.86 + 0.1 * g, 0.5, 'nearest')
    hole = smooth(t * 1.4 - 0.55, t * 1.4 - 0.2, g * 0.7 + 0.4 + z * 0.3)
    page.add(f'humo{f}', v, smooth(0.02, 0.12, z) * hole)
spikes = fbm(8, 720, 40, 4)[3]
for f in range(N):
    t = f / (N - 1)
    r, th = np.hypot(x, y), np.arctan2(y, x)
    ang = spikes[((th + np.pi) / 6.2832 * 719).astype(int)]
    edge = (0.34 + 0.6 * (1 - (1 - t) ** 3)) * (1 + 0.5 * ang)
    warp = fbm(n, n, 26, 4)
    shell = np.exp(-((r - edge * 0.86) / (0.05 + 0.13 * (1 - t))) ** 2) * (1 - t) ** 0.7
    core = np.clip(1 - r / (edge * 0.9), 0, 1) ** 0.8 * np.clip(1 - t * 1.7, 0, 1)
    heat = np.clip(core * 1.6 + shell * (0.9 + warp * 1.1), 0, 1)
    page.add(f'golpe{f}', np.clip(heat * 1.15, 0, 1), smooth(0.03, 0.3, heat) * smooth(1, 0.55, t))
page.save('humo', 84)
sheets['humo'] = {k[:-1]: v for k, v in sheets['humo'].items() if k in ('humo0', 'golpe0')}
print(json.dumps(sheets).replace(' ', '').replace('"', "'"))
