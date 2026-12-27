"""Lía tiene una postura para cada momento: doce golpes, carrera, salto, esquiva y daño. Nada de eso toca la partida."""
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
    page.wait_for_function("scene==='title'&&cuerpo.ready()&&biomas.every.length===9", polling=50)
    # Menus draw her before any game has begun, when there is no p.
    page.evaluate("p === undefined || p === null ? (scene = 'settings', lia(300, 400, 1, 1), scene = 'title') : 0")
    seen = page.evaluate("""() => {
      learn(); start(); tap('e'); bells = 2
      historia.told.add('refugio'); historia.told.add('llamada0'); historia.enterLevel(0)
      const [x0, y0] = zone().land[0]
      const calm = () => {
        keys = {}; pressed = {}; foes.length = 0
        Object.assign(p, { x: x0 + 150, y: y0, vx: 0, vy: 0, dir: 1, ground: true, slash: 0, dash: 0, plunge: false, wait: 0, inv: 0, hp: 5 })
        for (let i = 0; i < 30; i++) { p.wait = 9; p.hp = 5; p.x = x0 + 150; p.inv = 40; update(); foes.length = 0 }
      }
      const shot = () => {
        const q = document.createElement('canvas'), old = c, t = time
        q.width = 500; q.height = 400; c = q.getContext('2d', { willReadFrequently: true })
        time = 5 // no blinking while she cannot be hurt
        try { c.translate(250 - p.x, 300 - p.y); lia(p.x, p.y, p.dir, 1, p) } finally { c = old; time = t }
        const d = q.getContext('2d').getImageData(0, 0, 500, 400).data
        let n = 0, sum = 0
        for (let i = 3; i < d.length; i += 16) if (d[i] > 40) { n++; sum = (sum * 31 + d[i - 1] + i) % 1e9 }
        return [n, sum]
      }
      const sane = () => Object.values(cuerpo.now()).every((v) => typeof v !== 'number' || (Number.isFinite(v) && Math.abs(v) < 90))
      const state = () => JSON.stringify([p, foes, shots, boss, clock], (k, v) => (v instanceof Set ? [...v].length : v))
      const out = {}
      for (let a = 0; a < 4; a++) for (let n = 0; n < 3; n++) {
        calm()
        arsenal.has.arm = a
        golpes.start(n + 1)
        const m = p.move, hips = [], looks = new Set()
        let ok = true
        while (p.slash) {
          const before = state()
          looks.add(shot()[1])
          ok &&= before === state() && sane()
          hips.push([cuerpo.now().hx, cuerpo.now().hy])
          p.wait = 9; p.inv = 40; p.hp = 5 // the rocks of Atlas must not cut the blow
          update()
        }
        out['golpe ' + a + n] = { ok, looks: looks.size, steps: m.n, sway: [0, 1].reduce((a, k) => a + Math.max(...hips.map((h) => h[k])) - Math.min(...hips.map((h) => h[k])), 0) }
      }
      arsenal.has.arm = 0
      const moves = {
        quieta: () => {}, corre: () => { keys = { d: 1 }; for (let i = 0; i < 9; i++) update() },
        salta: () => { pressed.w = 1; keys = { w: 1 }; update(); pressed = {}; for (let i = 0; i < 6; i++) update() },
        cae: () => { p.y -= 260; p.ground = false; for (let i = 0; i < 14; i++) update() },
        esquiva: () => { p.dashWait = 0; p.used = false; pressed.k = 1; update(); pressed = {}; for (let i = 0; i < 6; i++) update() },
        caida: () => { p.y -= 300; p.ground = false; p.plunge = true; for (let i = 0; i < 6; i++) update() },
        herida: () => { p.inv = 0; damage(p.x + 30); for (let i = 0; i < 6; i++) update() },
      }
      const poses = {}
      for (const [k, go] of Object.entries(moves)) { calm(); go(); poses[k] = [...shot(), sane()] }
      const neck = cuerpo.neck()
      return { out, poses, neck }
    }""")
    for name, g in seen['out'].items():
        assert g['ok'], (name, g)
        assert g['looks'] >= g['steps'] * 0.6, (name, 'se repite', g)
        assert g['sway'] > 3, (name, 'solo mueve el brazo', g)
    looks = seen['poses']
    assert all(n > 400 and ok for n, _, ok in looks.values()), looks
    assert len({v[1] for v in looks.values()}) == len(looks), looks
    assert not errors, errors
    browser.close()
print('Cuerpo de Lía correcto')
