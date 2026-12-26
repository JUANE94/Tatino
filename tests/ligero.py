"""Calidad automática: un equipo lento pierde primero las luces y después resolución, sin errores."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil

root = Path(__file__).resolve().parent.parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors = []

    def open_page(path):
        page = browser.new_page(viewport={'width': 1600, 'height': 900})
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script('window.requestAnimationFrame=()=>0')
        page.goto((root / path).as_uri())
        page.wait_for_function("typeof furia==='object' && typeof learn==='function'", polling=50)
        page.evaluate('learn()')
        return page

    page = open_page('index.html')
    steps = page.evaluate("""()=>{resize();mode='menu';select(1,91);level=0;resetFight();const out=[[rich,canvas.width]]
      for(let i=0;i<130;i++){watchPace(50);const now=[rich,canvas.width];if(String(now)!==String(out.at(-1)))out.push(now)}
      boss.hp=boss.max/2;for(let i=0;i<200;i++){hero.hp=hero.max;hero.inv=9;advance()}
      draw();return out}""")
    print(steps)
    assert steps[0][0] and not steps[1][0] and steps[1][1] == steps[0][1] and steps[-1][1] < steps[0][1], steps

    page = open_page('lete/index.html')
    page.wait_for_function("scene==='title'", polling=50)
    steps = page.evaluate("""()=>{resize();beginTrial(1);trial.active=true;let t=1000;frame(t);const out=[[rico,canvas.width]]
      for(let i=0;i<160;i++){p.hp=5;p.inv=20;frame(t+=40);const now=[rico,canvas.width];if(String(now)!==String(out.at(-1)))out.push(now)}
      setDetail('auto');out.push([rico,canvas.width]);return out}""")
    print(steps)
    assert [s[0] for s in steps] == [True, False, False, False, True], steps
    assert [s[1] for s in steps][1:] == [steps[0][1], 1280, 960, steps[0][1]], steps
    # A still layer is painted once, not on every frame.
    same = page.evaluate("""()=>{beginTrial(1);const a=backcloth(1280),b=backcloth(1280);return a===b&&hedge()===hedge()}""")
    assert same
    assert not errors, errors
    browser.close()
print('Calidad automática correcta')
