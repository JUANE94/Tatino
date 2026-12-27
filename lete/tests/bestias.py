"""Las criaturas y los guardianes se dibujan por piezas, en todas sus posturas, sin tocar la partida."""
import shutil
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


# Reading the pixels back needs a real server.
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(Path(__file__).parents[2])))
Thread(target=server.serve_forever, daemon=True).start()
page_url = f'http://127.0.0.1:{server.server_port}/lete/index.html'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 640, 'height': 360})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("window.requestAnimationFrame=()=>0;localStorage.setItem('titanomaquia-guia-ecos','si')")
    page.goto(page_url)
    page.wait_for_function("scene==='title'&&bestias.ready()", polling=50)
    # Every figure leaves ink on an empty page, and two moments are never the same drawing.
    moves = page.evaluate("""() => {
      learn()
      const draw = (fn, at) => {
        const q = document.createElement('canvas'), old = c
        q.width = 900; q.height = 800; c = q.getContext('2d', { willReadFrequently: true })
        time = clock = at; t = at / 60
        try { c.translate(450, 480); fn() } finally { c = old }
        const d = q.getContext('2d').getImageData(0, 0, 900, 800).data
        let n = 0, sum = 0
        for (let i = 3; i < d.length; i += 16) if (d[i] > 40) { n++; sum = (sum * 31 + d[i - 1] + i) % 1e9 }
        return [n, sum]
      }
      const all = { }
      for (const wind of [0, 20]) for (const fly of [false, true]) for (const elite of [false, true])
        all[`criatura ${wind} ${fly} ${elite}`] = () => monster({ x: 0, y: 0, dir: 1, phase: 0, wind, fly, elite })
      for (const open of [0.1, 1]) all['ceto ' + open] = () => ceto(0, 0, 0.92, open, 1, 0)
      for (const wide of [0, 1]) all['morfeo ' + wide] = () => dream(0, 0, 0.64, wide)
      for (const stage of ['rest', 'aim', 'rush', 'stars', 'fall']) all['helios ' + stage] = () => warden({ x: 0, y: 0, dir: -1, stage })
      return Object.entries(all).map(([k, f]) => [k, draw(f, 10), draw(f, 27)])
    }""")
    for name, one, two in moves:
        assert one[0] > 400, (name, one)
        assert one[1] != two[1], (name, 'quieta')
    # Drawing never changes the fight.
    same = page.evaluate("""() => [1, 3, 5].every((n) => {
      beginTrial(n)
      for (let i = 0; i < 200; i++) { p.inv = 60; update() }
      const state = () => JSON.stringify([p, boss, shots, trial.life])
      const before = state(); draw(); draw()
      return before === state()
    })""")
    assert same
    assert not errors, errors
    browser.close()
print('Criaturas y guardianes correctos')
