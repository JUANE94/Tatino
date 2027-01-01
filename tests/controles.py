"""Recorre el menú con teclado, dedo y mando, abre Ecos de la Tierra y comprueba la pantalla completa.

Usa el juego del repositorio o el HTML que se indique, por ejemplo el que genera build.py."""
from pathlib import Path
from shutil import which
import sys

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
game = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / 'index.html'
pad = """
window.padState = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }
navigator.getGamepads = () => [window.padOn ? window.padState : null]
"""
errors = []


def open_page(browser, **options):
    page = browser.new_context(**options).new_page()
    page.set_default_timeout(8000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append(r.url[:90]))
    page.add_init_script(pad)
    page.goto(game.as_uri())
    page.wait_for_function("mode==='title'")
    page.evaluate('learn()')
    return page


def keyboard(page):
    key = page.keyboard.press
    key('ArrowRight')
    key('Enter')
    lete = page.wait_for_selector('#ecos').content_frame()
    lete.wait_for_function("scene==='title'")
    page.wait_for_timeout(300)
    key('ArrowDown')
    key('ArrowDown')
    key('Enter')
    lete.wait_for_function("scene==='play' && !!trial")
    key('Escape')
    key('q')
    lete.wait_for_function("scene==='title'")
    key('Escape')
    page.wait_for_function("!ecos && mode==='title' && focus===1")
    key('f')
    page.wait_for_function('mandos.filled()')
    key('f')
    page.wait_for_function('!mandos.filled()')
    key('ArrowLeft')
    key('Enter')
    # The first visit tells the story. Escape skips it, and the map opens each journey.
    assert page.evaluate("mode==='prologo'")
    key('Escape')
    assert page.evaluate("mode==='menu'")
    key('Enter')
    assert page.evaluate("mode==='viaje' && id===1 && !!route")
    key('Enter')
    assert page.evaluate("mode==='play' && id===1 && !!route")
    # A new key works at once, the freed one stops, and the choice is remembered.
    key('Escape')
    page.evaluate('openControls()')
    page.evaluate("listenFor('k')")
    key('j')
    assert page.evaluate("bindings.k[0]==='j' && bindings.j[0]==='k'")
    key('Escape')
    key('Escape')
    assert page.evaluate("mode==='play'")
    key('j')
    page.wait_for_function('hero.rest>0')
    page.reload()
    page.wait_for_function("mode==='title'")
    assert page.evaluate("bindings.k[0]==='j'")
    page.evaluate('resetKeys()')
    assert page.evaluate("bindings.k[0]==='k' && bindings.j[0]==='j'")
    # Buffered jump: pressed in the air with no jumps left, done on landing.
    page.evaluate("mode='menu';select(0);hero.y=218;hero.vy=1;hero.jumps=0;press(' ');held.clear()")
    page.wait_for_function('hero.vy<-3')
    page.evaluate('run.glory=100')
    key('v')
    page.wait_for_function('divine && !run.glory')
    # Keys saved by an older version gain the new action without clashing.
    page.evaluate("localStorage.setItem(keysSlot, JSON.stringify({a:'a',d:'d',' ':' ',j:'u',k:'k',l:'l',p:'p'}))")
    page.reload()
    page.wait_for_function("mode==='title'")
    assert page.evaluate("bindings.j[0]==='u' && bindings.u[0]==='v'")
    page.evaluate('resetKeys()')


def share(page):
    # Daily challenge from the cover, and the picture window with the keyboard and a gamepad's keys.
    page.evaluate('enterDaily();select(1);hero.hp=1;hero.inv=0;hurt()')
    page.wait_for_function("mode==='lost'")
    page.evaluate('focus=1')
    page.keyboard.press('Enter')
    page.wait_for_selector('#compartir button')
    page.wait_for_function("document.querySelector('#compartir p').textContent")
    page.keyboard.press('ArrowDown')
    assert page.evaluate("document.activeElement.closest('#compartir') && mode==='lost'")
    page.evaluate("dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))")
    assert page.evaluate("!diario.open && mode==='lost'")


def gamepad(page):
    def button(i, wait=160):
        page.evaluate('i=>{padState.buttons[i].pressed=true}', i)
        page.wait_for_timeout(wait)
        page.evaluate('i=>{padState.buttons[i].pressed=false}', i)
        page.wait_for_timeout(wait)

    page.evaluate('padOn=true')
    button(0)
    assert page.evaluate("mode==='prologo' && mandos.device==='mando'")
    button(1)
    assert page.evaluate("mode==='menu'")
    button(15)
    assert page.evaluate('focus===2')
    button(0)
    assert page.evaluate("mode==='viaje' && id===2")
    button(0)
    assert page.evaluate("mode==='play' && id===2 && hero.vy===0"), 'La confirmación no debe saltar'
    x = page.evaluate('hero.x')
    page.evaluate('padState.axes[0]=1')
    page.wait_for_function('x=>hero.x>x+12', arg=x)
    page.evaluate('padState.axes[0]=0')
    page.wait_for_function('!held.size')
    page.evaluate('padState.buttons[0].pressed=true')
    page.wait_for_function('hero.vy<0')
    page.evaluate('padState.buttons[0].pressed=false')
    button(3)
    assert page.evaluate('!!spell')
    button(9)
    assert page.evaluate("mode==='pause'")
    button(1)
    assert page.evaluate("mode==='play'")
    page.evaluate('padOn=false;window.dispatchEvent(new Event("gamepaddisconnected"))')
    assert page.evaluate("mode==='pause'"), 'Desconectar el mando pausa'


def touch(page):
    page.touchscreen.tap(230, 200)
    page.wait_for_function("mode==='prologo'")
    # The picture is not covered by the button that fills the page. Loose files do not let
    # the page read its own pixels, so this is measured in the packed game.
    page.wait_for_function('tick-epopeya.tale.since>45')
    assert page.evaluate('''()=>{draw();const k=canvas.width/480;let d;try{d=c.getImageData(20*k,20*k,440*k,150*k).data}catch{return [...document.scripts].some(s=>s.src.startsWith('file:'))}let n=0;for(let i=0;i<d.length;i+=4)n+=d[i];return n/(d.length/4)>40}''')
    # Any place turns the page; the last one leads to the four titans.
    for i in range(5):
        page.wait_for_function('i=>epopeya.tale.page===i', arg=i)
        page.touchscreen.tap(400, 150)
    page.wait_for_function("mode==='menu'")
    page.touchscreen.tap(340, 200)
    page.wait_for_function("mode==='viaje'")
    go = page.evaluate('''()=>{const r=pantallas.regions()[0],b=canvas.getBoundingClientRect();return [b.left+(r.x+r.w/2)*b.width/480,b.top+(r.y+r.h/2)*b.height/270]}''')
    page.touchscreen.tap(*go)
    page.wait_for_function("mode==='play' && document.body.classList.contains('jugando')")
    cdp = page.context.new_cdp_session(page)

    def finger(kind, *points):
        points = [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(points)]
        cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': points})

    finger('touchStart', (110, 310))
    finger('touchMove', (160, 312))
    page.wait_for_function("held.has('d')")
    box = page.locator('nav [data-k=" "]').bounding_box()
    finger('touchStart', (160, 312), (box['x'] + 20, box['y'] + 20))
    page.wait_for_function("hero.vy<0 && held.has('d')")
    finger('touchEnd')
    page.evaluate('run.glory=100')
    page.locator('nav [data-k="u"]').tap()
    page.wait_for_function('divine && run.forms===1')
    page.wait_for_function('!held.size')
    page.evaluate('abandon();leaveMenu()')
    page.touchscreen.tap(600, 200)
    lete = page.wait_for_selector('#ecos').content_frame()
    lete.wait_for_function("scene==='title'")
    x, y = lete.evaluate('''()=>{const q=marco.items().find(i=>i[0]==='Elegir juego'),b=canvas.getBoundingClientRect();return [b.left+q[2]*b.width/1280,b.top+q[3]*b.height/720]}''')
    page.touchscreen.tap(x, y)
    page.wait_for_function('!ecos')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    keyboard(open_page(browser, viewport={'width': 1280, 'height': 720}))
    share(open_page(browser, viewport={'width': 1280, 'height': 720}))
    gamepad(open_page(browser, viewport={'width': 1280, 'height': 720}))
    touch(open_page(browser, viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True))
    browser.close()
assert not errors, errors
print('Teclado, mando, dedo y cambio de juego correctos')
