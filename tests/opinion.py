"""Prepara una opinión en los dos juegos, con teclado y con el dedo, y comprueba que no sale nada solo."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
import sys

base = Path(__file__).resolve().parent.parent
shots = Path(sys.argv[1]) if len(sys.argv) > 1 else None

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors, sent = [], []

    def opened(path, **options):
        page = browser.new_context(**options).new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('request', lambda r: r.url.startswith('http') and sent.append(r.url))
        page.add_init_script("""Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.copied = t } } })
            Object.defineProperty(navigator, 'share', { value: async (d) => { window.shared = d.text } })""")
        page.goto((base / path).as_uri())
        return page

    def picture(page, name):
        if shots:
            page.screenshot(path=shots / f'{name}.png')

    # El asalto al Olimpo, with the keyboard, after a defeat
    page = opened('index.html', viewport={'width': 1280, 'height': 720})
    page.wait_for_function("mode==='title'")
    page.evaluate('learn();enterTitans();select(1,91)')
    page.wait_for_timeout(700)
    page.evaluate('hero.hp=1;hero.inv=0;hurt(12)')
    page.wait_for_function("mode==='lost'")
    picture(page, 'O0')
    page.evaluate("regions=pantallas.regions();focus=regions.findIndex((r)=>r.name==='Enviar opinión')")
    page.keyboard.press('Enter')
    page.wait_for_selector('#opinion')
    assert not page.locator('#opinion [aria-pressed=true]').count(), 'The opening key answers a question'
    page.keyboard.press('ArrowRight')
    page.keyboard.press('Enter')
    page.locator('#opinion textarea').fill('')
    page.locator('#opinion textarea').press_sequentially('Más jefes, r j k 1')
    page.get_by_role('button', name='Difícil', exact=True).click()
    picture(page, 'O1')
    page.get_by_role('button', name='Copiar texto').click()
    text = page.evaluate('copied')
    for part in ('¿Se entiende cómo jugar? Sí', 'dificultad? Difícil', 'Más jefes, r j k 1', 'Cronos', 'Tártaro', 'Aparato:'):
        assert part in text, (part, text)
    assert 'fluido?' not in text and 'undefined' not in text, text
    page.keyboard.press('Escape')
    assert page.evaluate("!opinion.open && mode==='lost'")
    print(text)

    # From the pause, with a finger; then Ecos de la Tierra
    phone = dict(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    page = opened('index.html', **phone)
    page.wait_for_function("mode==='title'")
    page.evaluate('learn();enterTitans();select(0,91);pause();giveOpinion()')
    page.get_by_role('button', name='A tirones').tap()
    picture(page, 'O2')
    page.get_by_role('button', name='Enviar', exact=True).tap()
    assert 'en pausa en el Tártaro' in page.evaluate('shared')
    page.get_by_role('button', name='Cerrar').tap()
    assert page.evaluate("!opinion.open && mode==='pause'")

    page = opened('lete/index.html', **phone)
    page.wait_for_function("scene==='title'")
    page.evaluate("learn();tap('t');tap('2')")
    page.wait_for_timeout(300)
    page.evaluate("p.hp=1;p.inv=0;damage(p.x)")
    page.wait_for_timeout(200)
    picture(page, 'O3')
    box = page.locator('canvas').bounding_box()
    page.touchscreen.tap(box['x'] + 1068 * box['width'] / 1280, box['y'] + 84 * box['height'] / 720)
    page.wait_for_selector('#opinion')
    page.get_by_role('button', name='Copiar texto').tap()
    text = page.evaluate('copied')
    assert 'Ceto' in text and 'cayó Lía: 1' in text and 'undefined' not in text, text
    page.get_by_role('button', name='Cerrar').tap()
    assert page.evaluate("scene==='dead'")
    page.evaluate("tap('q');tap('o')")
    page.evaluate("guia.settingsKey('w');guia.settingsKey('w');guia.settingsKey('enter')")
    assert 'Ceto' in page.locator('#opinion pre').text_content()
    print(text)
    assert not sent and not errors, (sent, errors)
    browser.close()
print('Opinión correcta')
