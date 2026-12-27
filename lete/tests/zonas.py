"""Cada zona tiene su gigante, sus objetos, su suelo y sus habitantes, y nada de eso toca la partida."""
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
    page.wait_for_function("scene==='title'&&bestias.ready()&&zonas.ready()&&vida.usable('piedra')&&biomas.every.length===9", polling=50)
    seen = page.evaluate("""() => {
      learn()
      start()
      tap('e')
      bells = 2
      const shot = (w, h, fn) => {
        const q = document.createElement('canvas'), old = c
        q.width = w; q.height = h; c = q.getContext('2d', { willReadFrequently: true })
        try { fn() } finally { c = old }
        const d = q.getContext('2d').getImageData(0, 0, w, h).data
        let n = 0, sum = 0
        for (let i = 3; i < d.length; i += 16) if (d[i] > 40) { n++; sum = (sum * 31 + d[i - 1] + i) % 1e9 }
        return [n, sum]
      }
      const state = () => JSON.stringify([p, foes, shots, boss, clock])
      return biomas.every.filter((q) => !q.refuge).map((q) => {
        biomas.visit(q, 300)
        for (let i = 0; i < 40; i++) { p.inv = 60; update() }
        const before = state()
        draw(); draw()
        cam = 0
        const props = zonas.layout(q), solid = props.every(([x, y]) => q.tiles.some(([a, b, w]) => b === y && x > a && x < a + w))
        const pose = (e) => shot(300, 300, () => { c.translate(150, 220); zonas.creature({ x: 0, y: 0, dir: 1, phase: 0, wind: 0, ...e }) })
        return {
          name: q.name, id: zonas.id(), same: before === state(), props: props.length, solid,
          giant: shot(1280, 720, () => zonas.behind()),
          floor: shot(700, 300, () => { c.translate(20, 50); zonas.trim(420, true) }),
          walk: pose({}), raise: pose({ wind: 5 }), fly: pose({ fly: 1 }), warn: pose({ fly: 1, wind: 5 }),
        }
      })
    }""")
    assert len(seen) == 8 and len({z['id'] for z in seen}) == 8, seen
    for z in seen:
        assert z['same'] and z['solid'], z
        assert z['props'] > 1 or z['id'] == 'medusa', z
        assert z['giant'][0] > 5000 and z['walk'][0] > 400 and z['fly'][0] > 400, z
        assert z['walk'] != z['raise'] and z['fly'] != z['warn'], z
        if z['id'] not in ('prometeo', 'medusa', 'luna'):  # those are painted only over the stone
            assert z['floor'][0] > 500, z
    for k in ('giant', 'walk', 'fly'):
        assert len({z[k][1] for z in seen}) == 8, k
    # Outside those places everything stays as it was.
    assert page.evaluate("(historia.enterRefuge(), zonas.id() === null && zonas.creature({ x: 0, y: 0 }) === false)")
    assert not errors, errors
    browser.close()
print('Zonas correctas')
