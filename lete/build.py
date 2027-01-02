"""Bundle the game and its art in one offline HTML file."""
from pathlib import Path
from base64 import b64encode
import sys
base=Path(__file__).parent
def url(name,mime):
    return 'data:'+mime+';base64,'+b64encode((base/'assets'/name).read_bytes()).decode()
src=(base/'game.js').read_text()
for name in ('mar','jardin','oro'):
    path = name + '.webp'
    assert 'assets/' + path in src
    src = src.replace('assets/' + path, url(path, 'image/webp'))
html=(base/'index.html').read_text().replace('assets/cinzel.ttf',url('cinzel.ttf','font/ttf'))
# A standalone file has no parent page. The combined game returns via its frame.
html=html.replace('<link rel="up" href="../index.html">', '')
html=html.replace('<script src="game.js"></script>', '<script>\n'+src+'\n</script>')
for file in ('../mandos.js', '../opinion.js', '../voces.js', 'trial-art.js', 'bestias.js', 'trial.js', 'depths.js', 'score.js', 'ascent.js', 'tierra.js', 'vida.js', 'criaturas.js', 'furia.js', 'guia.js', 'teclas.js', 'biomas.js', 'grabados.js', 'zonas.js', 'interfaz.js', 'arsenal.js', 'vigias.js', 'historia.js', 'medusa.js', 'golpes.js', 'cuerpo.js', 'encargos.js', 'viaje.js', 'linea.js', 'subsuelo.js'):
    html = html.replace(f'<script src="{file}"></script>', '<script>\n'+(base/file).read_text()+'\n</script>')
for path in ('insignias.webp', 'cornisas.webp', 'bestiario.webp', 'monumentos.webp', 'prision.webp', 'gorgona.webp', 'cavernas.webp', 'linea.webp', 'tornos.webp', 'vigias.webp', 'camaras.webp', 'pluma.webp', 'arcos.webp', 'estacion.webp', 'fauna.webp', 'sectores.webp', 'horizonte.webp', 'semilla.webp', 'madre.webp'):
    assert 'assets/' + path in html
    html=html.replace('assets/' + path, url(path,'image/webp'))
for path in ('ceto.mp3', 'morfeo.mp3', 'helios.mp3'):
    assert 'assets/' + path in html
    html = html.replace('assets/' + path, url(path, 'audio/mpeg'))
for name in ('memoria', 'relicario', 'custodios', 'tierra', 'piedra', 'fuego', 'humo', 'hielo', 'hundida', 'palacio', 'forja', 'catacumbas', 'oro', 'tartaro', 'titanes', 'refugio', 'heroes', 'marmol'):
    path = '../arte/' + name + '.webp'
    assert path in html
    html = html.replace(path, 'data:image/webp;base64,' + b64encode((base / path).read_bytes()).decode())
html=html.replace('</html>','<!--\n'+(base/'assets/OFL.txt').read_text()+'-->\n</html>')
Path(sys.argv[1] if len(sys.argv)>1 else 'Ecos-de-la-Tierra.html').write_text(html)
