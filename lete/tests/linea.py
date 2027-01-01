"""Ascensores, progresión, atajos y persistencia de los engranajes."""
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
    page.evaluate("()=>{learn();resize();start();tap('e');tap('e');update();pressed={};draw()}")
    assert page.evaluate("scene==='linea'")
    page.touchscreen.tap(823, 493)
    page.evaluate('draw()')
    page.touchscreen.tap(823, 493)
    page.touchscreen.tap(480, 171)
    assert page.evaluate("scene==='linea'")  # La Mina está cerrada.
    page.touchscreen.tap(186, 168)
    assert page.evaluate("""() => {
      for(let j=0;j<46;j++)update()
      if(linea.current()?.rail!==0)return false
      p.x=3790
      if(interact())return false
      p.x=2050;p.y=zone().relayY
      update()
      return historia.told.has('rele0')
    }""")
    page.reload()
    page.wait_for_function('scene==="title"', polling=60)
    assert page.evaluate("""() => {
      tap('enter');tap('e')
      return linea.current()?.rail===0 && p.y===zone().relayY && p.x===2040
    }""")
    page.evaluate("()=>{start();tap('e')}")
    page.add_script_tag(content=Path(__file__).with_suffix('.js').read_text())
    for i in range(3):
        result = page.evaluate('i=>pilot(i)', i)
        print(result)
    page.reload()
    page.wait_for_function('scene==="title"', polling=60)
    assert page.evaluate("""() => {
      tap('enter');tap('e')
      if(life()!==7 || p.guard!==1 || linea.total()!==9 || vigias.has(2))return false
      if(![0,1,2].every(i=>historia.told.has('motor'+i)))return false
      p.ground=false
      const dummy={x:100,y:590}
      if([2,0,0,3].some(n=>linea.bonus(dummy)!==n))return false
      // Un viaje a una cámara completada no abre el Refugio.
      p.ground=true;p.x=930
      interact()[1]();tap('w');tap('enter')
      for(let j=0;j<44;j++)update()
      if(vigias.current()?.chamber!==0 || p.x!==2050)return false
      p.x=3920
      interact()[1]()
      return !historia.inRefuge() && !vigias.has(2) && area===1
    }""")
    assert not errors, errors
    print('Tres galerías, cabinas, nueve piezas, poderes, atajos y guardado correctos.')
    browser.close()
    server.shutdown()
