"""Smoke tests for both endings and the offline package, without network access."""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
import shutil
import sys

here = Path(__file__).parent
with TemporaryDirectory() as folder, sync_playwright() as pw:
    path = Path(folder) / 'game.html'
    run([sys.executable, here.parent / 'build.py', path], check=True)
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors = []
    page = browser.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.context.set_offline(True)
    html = path.read_text()
    page.set_content('<script>window.requestAnimationFrame=()=>{}</script>' + html)
    page.wait_for_function("scene==='title'", polling=50, timeout=6000)
    # The offline build must contain both family portraits and the playable character sheets.
    missing = page.evaluate("""() => ['semilla', 'madre', 'pluma', 'fauna', 'arcos', 'estacion', 'vigias', 'camaras', 'tornos', 'linea', 'cavernas']
        .filter(name => !vida.usable(name) || !vida.images[name].src.startsWith('data:image/webp'))""")
    assert not missing, missing
    page.evaluate('learn()')
    page.add_script_tag(content=(here / 'campaign.js').read_text())
    for i in [0, 1]:
        result = page.evaluate('i => campaign(i)', i)
        assert result['scene']=='end' and result['ending']==i, result['log'][-6:]
        assert result['bells']==2 and result['cleared']
        page.evaluate("()=>{draw();tap('e');draw();tap('escape');draw();if(scene!=='viaje'||viaje.chapter()!==5)throw Error(scene);tap('e');draw();if(scene!=='title')throw Error(scene)}")
    assert page.evaluate("""()=>{
        start(); tap('e')
        p.x=1510;p.y=476
        tap('e');update();pressed={}
        const readOnce=scene==='story'&&life()===6
        tap('e')
        for(let i=0;i<6;i++)damage(p.x,true)
        if(scene!=='dead')return false
        tap('enter')
        return readOnce&&p.hp===6&&p.ground&&scene==='play'
    }""")
    for file in ('platforms','duels'):
        results=page.evaluate((here / (file+'.js')).read_text())
        assert len(results)==3 and all(item['scene']=='victory' for item in results), results
        if file=='duels':
            assert all(item['reflected'] and item['record']>=3 for item in results)
        print(file, results)
    assert page.evaluate('''()=>{
        beginTrial(0);tap('k');update();pressed={}
        const dash=p.dash>0&&p.inv>0
        tap('escape');tap('i');tap('enter')
        for(let i=0;i<10;i++)damage(p.x,true)
        const safe=trial.immortal&&p.hp===8
        tap('i')
        for(let i=0;i<8;i++)damage(p.x,true)
        const fell=scene==='dead'
        tap('enter'); const retry=p.hp===8&&scene==='play'
        tap('escape');tap('q');draw()
        return dash&&safe&&fell&&retry&&scene==='title'&&!trial
    }''')
    assert page.evaluate((here / 'vida.js').read_text())
    print('Primeros pasos', page.evaluate((here / 'guia.js').read_text()))
    paths = page.evaluate((here / 'depths.js').read_text())
    assert len(paths) == 10, paths
    print('Exploración', paths)
    tracks = page.evaluate((here / 'music.js').read_text())
    for item, duration in zip(tracks, [48, 41.143, 40], strict=True):
        assert abs(item['duration'] - duration) < .02 and item['peak'] > .01, item
        assert item['loud'] > 1 and all(item[k] for k in ('loop', 'quiet', 'mute', 'stopped')), item
    print('Música', tracks)
    for file in ('platforms','duels'):
        page.add_script_tag(content='window.' + file + ' = ' + (here / (file+'.js')).read_text().lstrip(';'))
    print('Ascenso', page.evaluate((here / 'ascent.js').read_text()))
    phone = browser.new_page(has_touch=True,viewport={'width':844,'height':390})
    phone.on('pageerror', lambda e: errors.append(str(e)))
    phone.context.set_offline(True)
    phone.set_content(html)
    phone.wait_for_function("scene==='title'", timeout=6000)
    phone.evaluate('learn()')
    phone.touchscreen.tap(286,201)
    phone.wait_for_function("scene==='play' && subsuelo.inside()", timeout=4000)
    phone.locator('[data-k=e]').tap()
    phone.wait_for_function("scene==='prologo'", timeout=4000)
    for n in range(1, phone.evaluate('viaje.pages')):
        phone.touchscreen.tap(420,220)
        phone.wait_for_function(f'viaje.page==={n}', timeout=4000)
    phone.touchscreen.tap(420,220)
    phone.wait_for_function("scene==='play' && subsuelo.inside()", timeout=4000)
    phone.locator('[data-k=w]').tap()
    phone.wait_for_function('p.y<2290',timeout=2000)
    phone.wait_for_function("!keys.w&&p.ground",timeout=3000)
    phone.evaluate("()=>{tap('escape');tap('q')}")
    phone.touchscreen.tap(286,298)
    phone.wait_for_function('trial&&trial.index===0')
    # Resolve the target once so a second layout check cannot outlast the jump.
    button = phone.locator('[data-k=w]')
    button.wait_for(state='visible')
    box = button.bounding_box()
    jump = (box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    phone.touchscreen.tap(*jump)
    phone.wait_for_function("!keys.w&&p.y<545")
    phone.touchscreen.tap(*jump)
    phone.wait_for_function("p.wing>0")
    phone.wait_for_function('p.ground',timeout=3000)
    phone.touchscreen.tap(621, 29)
    phone.wait_for_function("scene==='map'")
    phone.touchscreen.tap(621, 29)
    phone.locator('[data-k=s]').tap()
    phone.wait_for_function("p.ground && p.y>=590",timeout=3000)
    if phone.evaluate("p.y===590"):
        phone.locator('[data-k=s]').tap()
    phone.wait_for_function("p.y>800",timeout=3000)
    phone.touchscreen.tap(422,29)
    phone.wait_for_function("scene==='pause'")
    phone.touchscreen.tap(427,245)
    phone.wait_for_function("trial.index===3&&scene==='play'")
    phone.locator('[data-k=l]').tap()
    phone.wait_for_function("p.energy<100")
    phone.locator('[data-k=f]').tap()
    phone.wait_for_function("trial.divine.cool>0",timeout=2000)
    phone.touchscreen.tap(695,70)
    phone.wait_for_function("trial.divine.selected===2",timeout=2000)
    phone.evaluate("()=>tap('q')")
    phone.touchscreen.tap(286,260)
    phone.wait_for_function("scene==='invitation'",timeout=2000)
    phone.touchscreen.tap(515,295)
    phone.wait_for_function("scene==='play' && ascent && !trial.divine.count",timeout=2000)
    assert not errors, errors
    browser.close()
    print('Dos finales, recuerdos, reintento y salto táctil correctos.')
