"""Verifica los cruces generados, la repetición de intentos y los controles táctiles."""
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

folder = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    page.set_default_timeout(6000)
    errors = []

    def tap_region(i):
        # The middle of an active box, in pixels of the page
        page.touchscreen.tap(*page.evaluate(
            '''i => { const r = pantallas.regions()[i], b = canvas.getBoundingClientRect(), k = b.width / 480
            return [b.x + (r.x + r.w / 2) * k, b.y + (r.y + r.h / 2) * k] }''', i))

    page.on('pageerror', lambda error: errors.append(error))
    page.on('requestfailed', lambda request: errors.append(request.url))
    page.add_init_script('window.requestAnimationFrame=()=>{}')
    page.add_init_script("try { localStorage.setItem('titanomaquia-guia', 'si') } catch {}")
    page.goto((folder.parent / 'index.html').as_uri())
    assert page.evaluate((folder / 'crossings.js').read_text(encoding='utf-8')) == [27, 48]
    assert page.evaluate((folder / 'crossings.js').read_text(encoding='utf-8'), True) == [9, 6]
    page.evaluate("mode='menu';route=null;draw()")
    tap_region(1)
    assert page.evaluate('id===1 && !!route')
    assert page.evaluate((folder / 'replay.js').read_text(encoding='utf-8'))
    page.evaluate('openChest(route.chests[0]);draw()')
    page.touchscreen.tap(420, 180)
    assert page.evaluate("mode==='play' && run.items.length===1")
    page.evaluate("document.body.classList.add('tactil', 'jugando')")
    page.get_by_text('Poder', exact=True).tap()
    page.evaluate("document.body.classList.remove('jugando')")
    assert page.evaluate('spell.age===0')
    page.touchscreen.tap(430, 25)
    assert page.evaluate("mode==='pause'")
    page.touchscreen.tap(220, 309)
    assert page.evaluate("mode==='play'")
    assert page.evaluate((folder / 'branches.js').read_text(encoding='utf-8'))
    page.touchscreen.tap(420, 180)
    assert page.evaluate("mode==='play' && chamber.champion.name==='Hidra'")
    page.evaluate("location.hash='0000005b';mode='menu';select(0)")
    assert page.evaluate('run.seed===91 && route.forks[0].champion.name==="Hidra"')
    assert page.evaluate((folder / 'sea.js').read_text(encoding='utf-8'))
    page.evaluate("held.clear();mode='menu';route=null;draw()")
    tap_region(7)
    assert page.evaluate('practice')
    tap_region(1)
    assert page.evaluate("mode==='play' && level===1 && route.sea && run.practice")
    assert page.evaluate((folder / 'art.js').read_text(encoding='utf-8'))
    assert page.evaluate((folder / 'arena.js').read_text(encoding='utf-8')) == 9
    print('Daño en forma divina', page.evaluate((folder / 'divine.js').read_text(encoding='utf-8')))
    assert page.evaluate((folder / 'daily.js').read_text(encoding='utf-8'))
    assert page.evaluate((folder / 'motion.js').read_text(encoding='utf-8'))
    assert page.evaluate((folder / 'materia.js').read_text(encoding='utf-8'))
    assert page.evaluate((folder / 'guide.js').read_text(encoding='utf-8'))
    print('Reliquias nuevas entre los dos primeros dones', page.evaluate((folder / 'relics.js').read_text(encoding='utf-8')), 'de 60')
    page.evaluate("localStorage.removeItem('titanomaquia-retos')")
    page.reload()
    assert page.evaluate((folder / 'retos.js').read_text(encoding='utf-8'))
    assert not errors, errors
    browser.close()
    print('Pruebas superadas')
