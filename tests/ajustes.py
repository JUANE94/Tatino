"""Teclas de Ecos de la Tierra, volúmenes de los dos juegos y élites de la historia."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
import sys
import threading

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
shots = Path(sys.argv[1]) if len(sys.argv) > 1 else None


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'
errors = []


def picture(page, name):
    if shots:
        page.wait_for_timeout(300)
        page.screenshot(path=shots / f'{name}.png')


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which('chromium'))
    page = browser.new_context(viewport={'width': 1280, 'height': 720}).new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(8000)

    # Ecos: keys
    page.goto(base + 'lete/index.html')
    page.wait_for_function("scene==='title'")
    key = page.keyboard
    page.evaluate('learn()')
    key.press('o')
    for _ in range(5):
        key.press('ArrowDown')
    key.press('Enter')
    for _ in range(4):
        key.press('ArrowDown')
    picture(page, 'teclas')
    key.press('Enter')
    assert page.evaluate("teclas.waiting==='j'")
    key.press('k')  # already used by the Velo: they are exchanged
    assert page.evaluate("teclas.keys('j')[0]==='k' && teclas.keys('k')[0]==='j'")
    key.press('Enter')
    key.press('Escape')  # leaves it as it was
    assert page.evaluate("!teclas.waiting && teclas.keys('j')[0]==='k' && scene==='ajustes'")
    page.evaluate("teclas.listen('d')")
    key.press('m')
    page.evaluate("teclas.listen('w')")
    key.press('q')
    picture(page, 'teclas2')
    page.reload()
    page.wait_for_function("scene==='title'")
    assert page.evaluate("teclas.keys('d')[0]==='m' && teclas.keys('w')[0]==='q'"), 'Not remembered'
    page.evaluate('beginTrial(1)')
    x = page.evaluate('p.x')
    key.down('m')
    page.wait_for_function(f'p.x>{x}+60')
    assert not page.evaluate('muted')
    key.up('m')
    assert not page.evaluate('keys.d')
    key.down('q')
    page.wait_for_function('p.vy<-3')
    key.up('q')
    key.press('j')
    page.wait_for_function('p.dash>0')
    page.wait_for_function('!p.dash')
    key.press('d')  # nobody uses it now
    assert not page.evaluate('keys.d')
    # Touch and gamepad send the action itself
    page.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'d'}))")
    assert page.evaluate('keys.d')
    page.evaluate("window.dispatchEvent(new KeyboardEvent('keyup',{key:'d'}))")
    assert not page.evaluate('keys.d')
    key.press('Escape')
    assert page.evaluate("scene==='pause'")
    key.press('q')  # menus keep their letters
    assert page.evaluate("scene==='title'")
    page.evaluate("teclas.reset()")
    assert page.evaluate("teclas.keys('w').join()===' ,w,arrowup' && teclas.keys('j')[0]==='j'")
    for bad in ('{', '{"a":"z"}', '[]'):
        page.evaluate('(v) => localStorage.setItem("titanomaquia-ecos-teclas", v)', bad)
        page.reload()
        page.wait_for_function("scene==='title'")
        assert page.evaluate("teclas.keys('a')[0]==='a'")

    # Ecos: volumes
    page.evaluate("setLevel('musica', 5); setLevel('efectos', 0); soundOn()")
    page.wait_for_timeout(500)
    got = page.evaluate("[channels.musica.dry, channels.musica.wet, channels.efectos.dry, channels.efectos.wet].map((g)=>g.gain.value)")
    assert abs(got[0] - 0.25) < 0.02 and got[1] == got[0] and got[2] < 0.02 and got[3] < 0.02, got
    page.evaluate("hush(); guia.open()")
    page.mouse.click(690 + 22 * 7, 158 + 43.4 * 2.5)
    assert page.evaluate("levels.musica===7 && !muted"), page.evaluate('[levels.musica, muted]')

    # Ecos: elites in the story give life and a shield, once
    count = page.evaluate("[0,1,2].map((i)=>{trial=null;room(i,300);return foes.filter((f)=>f.elite).length})")
    assert count == [1, 2, 0], count
    page.evaluate("room(1,900)")
    state = page.evaluate("""() => {
      const e = foes[1]; p.hp = 2; p.guard = 0; let hits = 0
      while (e.hp > 0 && hits < 40) { p.x = e.x - 60; p.y = e.y; p.dir = 1; p.vy = 0; p.slash = 0; p.wait = 0; p.inv = 60; freeze = 0; keys = {}; tap('j'); for (let i = 0; i < 20; i++) { update(); pressed = {} } hits++ }
      return [hits, p.hp, p.guard, e.hp]
    }""")
    assert state[3] <= 0 and state[1] == 4 and state[2] == 1, state
    page.evaluate("room(1,900);foes[1].x=1010;foes[1].y=500;arrival=0;p.inv=50")
    picture(page, 'elite')

    # El asalto: volumes, remembered and shared
    page.goto(base + 'index.html')
    page.wait_for_function("mode==='title'")
    assert page.evaluate("levels.musica===7 && levels.efectos===0")
    page.evaluate("openControls();focus=pantallas.regions().findIndex((r)=>r.level==='efectos')")
    key.press('ArrowRight')
    key.press('ArrowRight')
    assert page.evaluate("levels.efectos===2 && mode==='controls'")
    page.evaluate("muted=true;tunes=false;setLevel('efectos',4)")
    assert page.evaluate("!muted && !tunes")
    page.evaluate("setLevel('musica',3)")
    assert page.evaluate("tunes && localStorage.getItem(soundSlot)==='todo'")
    page.mouse.click((27 + 217 + 90 + 8.6 * 9) * 1280 / 480, 218 * 1280 / 480)
    assert page.evaluate("levels.efectos===9"), page.evaluate('levels.efectos')
    key.press('Escape')
    # The selector tells Ecos, and Ecos tells it back
    page.evaluate('openEcos()')
    lete = page.wait_for_selector('#ecos').content_frame()
    lete.wait_for_function("scene==='title'")
    assert lete.evaluate("levels.musica===3 && levels.efectos===9 && mandos.embedded")
    lete.evaluate("setLevel('musica',8)")
    page.wait_for_function('levels.musica===8')
    assert not errors, errors
    browser.close()
server.shutdown()
print('Teclas, volúmenes y élites correctos')
