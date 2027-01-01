"""Reúne los dos juegos, los fondos y la tipografía en un único HTML que funciona sin conexión."""
from base64 import b64encode
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
import json
import sys

base = Path(__file__).parent


def url(name, mime):
    return f'data:{mime};base64,' + b64encode((base / 'arte' / name).read_bytes()).decode()


def swap(text, old, new):
    assert text.count(old) == 1, old
    return text.replace(old, new)


def lete():
    """Ecos de la Tierra completo, guardado como texto hasta que se elige en el menú."""
    with TemporaryDirectory() as folder:
        path = Path(folder) / 'ecos.html'
        run([sys.executable, base / 'lete/build.py', path], check=True)
        text = json.dumps(path.read_text(encoding='utf-8'), ensure_ascii=False)
    return '<script type="application/json" id="ecos-datos">' + text.replace('<', '\\u003c') + '</script>'


html = (base / 'index.html').read_text(encoding='utf-8')
html = swap(html, 'arte/cinzel.ttf', url('cinzel.ttf', 'font/ttf'))
for name in ('ornamentos.js', 'mandos.js', 'opinion.js', 'movimiento.js', 'arena.js', 'materia.js', 'luz.js', 'piezas.js', 'reino.js', 'pantallas.js', 'voces.js', 'musica.js', 'divino.js', 'reliquias.js', 'diario.js', 'retos.js', 'guia.js', 'criaturas.js', 'mundo.js', 'furia.js', 'epopeya.js', 'efectos.js'):
    code = (base / name).read_text(encoding='utf-8')
    if name == 'arena.js':
        files = sorted(p for p in (base / 'arte').glob('*.webp') if p.stem not in ('lete', 'memoria', 'olympo', 'relicario', 'custodios', 'ecos', 'medusa', 'marmol', 'bestias', 'zonas', 'lia', 'refugio', 'titanes'))  # secondary or superseded artwork
        images = '{' + ','.join(f"{p.stem}:'{url(p.name, 'image/webp')}'" for p in files) + '}'
        code = swap(code, "'arte/' + file + '.webp'", images + '[file]')
    if name == 'musica.js':
        song = b64encode((base / 'musica/una-sola-vida.mp3').read_bytes()).decode()
        code = swap(code, 'musica/una-sola-vida.mp3', 'data:audio/mpeg;base64,' + song)
        # The other pieces already travel inside Ecos de la Tierra, in this order.
        code = swap(code, '  const loud', '''  const packed = document.querySelector('#ecos-datos').textContent.match(/data:audio\\/mpeg;base64,[\\w+/=]+/g)
  ;[files.mar, files.sombra, files.marcha] = packed
  const loud''')
    tag = f'<script src="{name}"></script>'
    html = swap(html, tag, '<script>\n' + code + '\n</script>' + (lete() if name == 'pantallas.js' else ''))
html = swap(html, '</html>', '<!--\n' + (base / 'arte/OFL.txt').read_text(encoding='utf-8') + '-->\n</html>')
Path(sys.argv[1] if len(sys.argv) > 1 else 'Titanomaquia.html').write_text(html, encoding='utf-8')
