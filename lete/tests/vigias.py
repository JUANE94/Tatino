"""Faros, diario táctil, Lumbre y compatibilidad con partidas sin cámaras."""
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
    # Each chamber must be recoverable from both beacons after a fresh load.
    page.evaluate("""() => {
      learn()
      start()
      tap('e')
      bells=1
      historia.told.add('don0')
      vigias.enter(1)
      p.x=1090; p.y=836
      interact()[1]()
      p.x=1940; p.y=590
      update()
    }""")
    page.reload()
    page.wait_for_function('scene==="title"', polling=60)
    assert page.evaluate("""() => {
      tap('enter'); tap('e')
      return p.x===1930 && vigias.current().chamber===1 && historia.told.has('llave1')
    }""")
    assert page.evaluate("""() => {
      p.x=3940; update()
      for (let i=0;i<30 && scene==='play';i++) damage(p.x, true)
      tap('enter')
      return scene==='play' && p.x===3920 && !foes.length
    }""")
    # Simulate the save format used before the three chambers existed.
    page.evaluate("""() => {
      const o=historia.saved()
      delete o.camara
      o.bells=2
      o.told=['refugio']
      localStorage.setItem('titanomaquia-ecos-partida',JSON.stringify(o))
    }""")
    page.reload()
    page.wait_for_function('scene==="title"', polling=60)
    assert page.evaluate("""() => {
      tap('enter'); tap('e')
      return historia.inRefuge() && [0,1,2].every(vigias.has)
    }""")
    assert page.evaluate("""() => {
      for(let i=0;i<3;i++) historia.told.add('carta'+i)
      p.x=476
      interact()[1]()
      tap('escape'); tap('e')
      historia.resume()
      update()
      const shot=()=>{shots.push({x:p.x,y:p.y-42,vx:0,vy:0,t:5});update()}
      shot()
      if (p.hp!==life() || p.lumbre.cool!==480) return false
      shot()
      if (p.hp!==life()-1) return false
      for(let i=0;i<479;i++) update()
      return p.lumbre.cool===0
    }""")
    x, y = page.evaluate("""() => {
      tap('escape'); draw()
      return marco.items().find(q=>q[0]==='Diario de vigías').slice(2,4)
    }""")
    page.touchscreen.tap(x * .75, y * .75)
    page.evaluate('draw()')
    page.touchscreen.tap(480, 115)
    page.evaluate('draw()')
    page.touchscreen.tap(627, 478)
    assert page.evaluate('scene==="play" && vigias.current().chamber===1 && vigias.letters()===3')
    assert not errors, errors
    browser.close()
    server.shutdown()
print('Faros, migración, correo y diario táctil correctos.')
