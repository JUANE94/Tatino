"""Abre la web como en GitHub Pages, bajo /Tatino/: portada de Ecos de la Tierra, selector y aventura."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from threading import Thread
import sys
from playwright.sync_api import sync_playwright

base = Path(__file__).parent.parent
shots = Path(sys.argv[1]) if len(sys.argv) > 1 else None
run([sys.executable, base / 'web.py', '--comprobar'], check=True)


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


with TemporaryDirectory() as root, sync_playwright() as p:
    (Path(root) / 'Tatino').symlink_to(base / 'docs')
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=root))
    Thread(target=server.serve_forever, daemon=True).start()
    home = f'http://127.0.0.1:{server.server_port}/Tatino/'
    browser = p.chromium.launch(executable_path=which('chromium'))
    for name, size in {'ordenador': (1440, 900), 'tableta': (800, 1100), 'movil': (390, 844), 'tumbado': (844, 390)}.items():
        page = browser.new_page(viewport={'width': size[0], 'height': size[1]})
        bad = []
        page.on('pageerror', lambda e: bad.append(str(e)))
        page.on('response', lambda r: r.status >= 400 and bad.append(f'{r.status} {r.url}'))
        page.on('request', lambda r: r.url.startswith(('http', 'https')) and home not in r.url and 'favicon' not in r.url and bad.append('fuera: ' + r.url))
        page.goto(home)
        page.evaluate("document.querySelectorAll('img').forEach((i) => (i.loading = 'eager'))")
        page.wait_for_function('[...document.images].every((i) => i.complete && i.naturalWidth)')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'La portada se desborda: ' + name
        if shots:
            page.wait_for_timeout(300)
            page.screenshot(path=shots / f'web_{name}.png', full_page=True)
            page.screenshot(path=shots / f'web_{name}_1.png')
        # The landing page opens the adventure in a frame, and «Salir» closes it.
        page.click('.jugar')
        page.wait_for_function("frames.length === 1")
        game = page.frame(url='**/jugar/lete/index.html')
        game.wait_for_function("typeof scene !== 'undefined' && scene === 'title'")
        assert game.evaluate("marco.items().some(item => item[0] === 'Salir')")
        game.evaluate('leave()')
        page.wait_for_selector('#juego', state='hidden')
        page.goto(home + 'jugar/')
        page.wait_for_function("mode === 'title'")
        page.wait_for_function("piezas.figure('cronos') && piezas.figure('dios_zeus')")
        app = page.request.get(home + 'jugar/app.webmanifest').json()
        for icon in app['icons']:
            assert page.request.get(home + 'jugar/' + icon['src']).ok
        lete = browser.new_page()
        lete.on('response', lambda r: r.status >= 400 and bad.append(f'{r.status} {r.url}'))
        lete.on('pageerror', lambda e: bad.append(str(e)))
        lete.goto(home + 'jugar/lete/')
        lete.wait_for_function("scene === 'title'")
        assert lete.evaluate("marco.items().some(item => item[0] === 'Elegir juego')")
        lete.keyboard.press('Escape')
        lete.wait_for_url(home + 'jugar/index.html')
        lete.wait_for_function("mode === 'title'")
        assert not bad, bad
        lete.close()
        page.close()
    browser.close()
    server.shutdown()
print('Web correcta')
