"""Reúne el juego, los fondos y la tipografía en un único HTML que funciona sin conexión."""
from base64 import b64encode
from pathlib import Path
import sys

base = Path(__file__).parent


def url(name, mime):
    return f'data:{mime};base64,' + b64encode((base / 'arte' / name).read_bytes()).decode()


def swap(text, old, new):
    assert text.count(old) == 1, old
    return text.replace(old, new)


art = (base / 'arena.js').read_text(encoding='utf-8')
images = '{' + ','.join(f"{n}:'{url(n + '.webp', 'image/webp')}'" for n in ('ares', 'poseidon', 'zeus')) + '}'
art = swap(art, "'arte/' + r.file + '.webp'", images + '[r.file]')
html = (base / 'index.html').read_text(encoding='utf-8')
html = swap(html, 'arte/cinzel.ttf', url('cinzel.ttf', 'font/ttf'))
html = swap(html, '<script src="arena.js"></script>', '<script>\n' + art + '\n</script>')
html = swap(html, '</html>', '<!--\n' + (base / 'arte/OFL.txt').read_text(encoding='utf-8') + '-->\n</html>')
Path(sys.argv[1] if len(sys.argv) > 1 else 'Titanomaquia.html').write_text(html, encoding='utf-8')
