"""Tiñe el fondo del atrio con la luz de una hoguera al anochecer: el Refugio de Ecos del Olympo."""
from pathlib import Path

import numpy as np
from PIL import Image

arte = Path(__file__).resolve().parent.parent / 'arte'
a = np.asarray(Image.open(arte / 'hielo.webp').convert('RGB').resize((1280, 720), Image.LANCZOS)).astype(float) / 255
v = np.clip((a @ [0.3, 0.55, 0.15] - 0.1) / 0.8, 0, 1)
stops = [0, 0.25, 0.5, 0.75, 1]
tones = np.array([[10, 12, 34], [50, 34, 72], [138, 74, 86], [224, 146, 96], [255, 232, 184]])
out = np.stack([np.interp(v, stops, tones[:, i]) for i in range(3)], -1) * 0.86 + a * 255 * 0.08
Image.fromarray(np.clip(out, 0, 255).astype('uint8')).save(arte / 'refugio.webp', quality=80, method=6)
