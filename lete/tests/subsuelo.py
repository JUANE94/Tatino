"""Trayecto a pie y a nado, sin abrir la red de ascensores."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


root = Path(__file__).resolve().parents[2]
handler = partial(Quiet, directory=root)
with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport={'width': 960, 'height': 540}, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto(f'http://127.0.0.1:{server.server_port}/lete/')
    page.wait_for_function('scene==="title"', polling=60)
    def fresh():
        page.add_script_tag(content=Path(__file__).with_suffix('.js').read_text())
        page.evaluate("()=>{historia.forget();scene='title';tap('enter')}")
        assert page.evaluate("scene==='play' && subsuelo.inside() && !trial")
    fresh()
    assert page.evaluate("cuenca()") == [6, 3, True]
    fresh()
    assert page.evaluate("contrapeso()") == [True, 2300, True]
    page.reload()
    page.wait_for_function('scene==="title"', polling=60)
    page.evaluate("()=>{tap('enter');update();draw()}")
    assert page.evaluate("scene==='play' && subsuelo.inside() && historia.told.has('contrapeso')")
    assert not errors, errors
    browser.close()
    server.shutdown()
    print('Cuenca, río, pasos entre biomas, semillas, pasarelas y guardado correctos.')
