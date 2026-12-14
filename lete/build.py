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
html=html.replace('<script src="game.js"></script>', '<script>\n'+src+'\n</script>')
for file in ('trial-art.js', 'trial.js'):
    html = html.replace(f'<script src="{file}"></script>', '<script>\n'+(base/file).read_text()+'\n</script>')
html=html.replace('</html>','<!--\n'+(base/'assets/OFL.txt').read_text()+'-->\n</html>')
Path(sys.argv[1] if len(sys.argv)>1 else 'Ecos-del-Lete.html').write_text(html)
