"""Prepara los fondos de los biomas nuevos a partir de las ilustraciones que ya tiene el proyecto."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

base = Path(__file__).resolve().parent.parent
size = (1920, 1080)


def save(img, name):
    img.save(base / 'arte' / f'{name}.webp', quality=80, method=6)


def load(name):
    return Image.open(base / 'lete/assets' / f'{name}.webp').convert('RGB').resize(size, Image.LANCZOS)


# The garden and the clock are mirrored, so each game keeps its own view of them.
save(load('jardin').transpose(Image.FLIP_LEFT_RIGHT), 'jardin')
save(load('oro'), 'oro')

# The peak: the same mountain under snow, at dawn. Every ledge that faces the sky gathers snow.
img = load('mar').transpose(Image.FLIP_LEFT_RIGHT)
a = np.asarray(img, float) / 255
lum = a @ [0.3, 0.55, 0.15]
soft = np.asarray(img.convert('L').filter(ImageFilter.GaussianBlur(2)), float) / 255
rise = np.clip(soft - np.roll(soft, 9, 0), 0, 1)
rise[:12] = 0
snow = Image.fromarray((np.clip(rise * 5.5 - 0.25, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.4))
snow = np.asarray(snow, float)[..., None] / 255
dark, mid, light = (np.array(c) / 255 for c in ([22, 30, 66], [116, 142, 196], [250, 246, 255]))
t = np.clip(lum * 1.35 + 0.05, 0, 1)[..., None]
cold = np.where(t < 0.5, dark + (mid - dark) * t * 2, mid + (light - mid) * (t * 2 - 1))
out = cold * 0.84 + a * 0.16
y = np.linspace(0, 1, size[1])[:, None, None]
dawn = np.array([255, 186, 170]) / 255
out = out + (dawn - out) * np.clip(0.34 - abs(y - 0.45) * 0.9, 0, 1)
out = out + (np.array([244, 247, 255]) / 255 - out) * snow * 0.85
out = out + (np.array([206, 220, 248]) / 255 - out) * np.clip((y - 0.72) * 2.1, 0, 0.62)
save(Image.fromarray((np.clip(out, 0, 1) * 255).astype('uint8')), 'hielo')

# The garden of stone: the same trees turned to marble, under a green moon.
img = load('jardin')
a = np.asarray(img, float) / 255
lum = (a @ [0.32, 0.5, 0.18])[..., None]
dark, mid, light = (np.array(c) / 255 for c in ([10, 26, 32], [92, 138, 124], [232, 246, 214]))
t = np.clip(lum * 1.25, 0, 1)
stone = np.where(t < 0.5, dark + (mid - dark) * t * 2, mid + (light - mid) * (t * 2 - 1))
out = stone * 0.86 + a * 0.14
y = np.linspace(0, 1, size[1])[:, None, None]
out = out * (1 - 0.35 * np.clip(y - 0.6, 0, 1))
save(Image.fromarray((np.clip(out, 0, 1) * 255).astype('uint8')), 'marmol')
