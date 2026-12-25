"""Copia el juego y el tráiler dentro de docs/, la carpeta que sirve GitHub Pages.

La portada (docs/index.html) y docs/img se editan a mano; docs/jugar y docs/video se rehacen aquí.
Con --comprobar solo avisa si la copia se ha quedado antigua.
"""
from pathlib import Path
import json
import re
import sys

base = Path(__file__).parent
docs = base / 'docs'


def files():
    html = (base / 'index.html').read_text(encoding='utf-8')
    names = re.findall(r'<script src="([^"]+)"', html)
    lete = re.findall(r'<script src="([^".][^"]*)"', (base / 'lete/index.html').read_text(encoding='utf-8'))
    names += ['lete/index.html'] + ['lete/' + n for n in lete]
    for folder in ('arte', 'musica', 'lete/assets'):
        names += [str(p.relative_to(base)) for p in sorted((base / folder).iterdir())]
    out = {'jugar/' + n: (base / n).read_bytes() for n in names}
    title = '  <title>Titanomaquia</title>\n'
    assert html.count(title) == 1
    html = html.replace(title, title + '''  <meta name="theme-color" content="#04060f" /><meta name="apple-mobile-web-app-title" content="Titanomaquia" />
  <link rel="icon" href="../img/icono-180.png" /><link rel="apple-touch-icon" href="../img/icono-180.png" />
  <link rel="manifest" href="app.webmanifest" />
''')
    out['jugar/index.html'] = html.encode()
    app = {
        'name': 'Titanomaquia', 'short_name': 'Titanomaquia', 'lang': 'es', 'start_url': './', 'scope': './',
        'display': 'fullscreen', 'orientation': 'landscape', 'background_color': '#04060f', 'theme_color': '#04060f',
        'icons': [{'src': f'../img/icono-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png'} for n in (180, 512)],
    }
    out['jugar/app.webmanifest'] = (json.dumps(app, ensure_ascii=False, indent=2) + '\n').encode()
    out['video/trailer.mp4'] = (base / 'promo/trailer-horizontal.mp4').read_bytes()
    out['.nojekyll'] = b''
    return out


wanted = files()
present = {str(p.relative_to(docs)) for f in ('jugar', 'video') for p in (docs / f).rglob('*') if p.is_file()}
extra = present - set(wanted)
if '--comprobar' in sys.argv:
    old = [n for n, data in wanted.items() if not (docs / n).exists() or (docs / n).read_bytes() != data]
    sys.exit('La web está antigua, ejecuta python3 web.py: ' + ', '.join([*old, *extra][:5]) if old or extra else 0)
for name, data in wanted.items():
    path = docs / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
for name in extra:
    (docs / name).unlink()
print(len(wanted), 'archivos,', round(sum(map(len, wanted.values())) / 1e6, 1), 'MB')
