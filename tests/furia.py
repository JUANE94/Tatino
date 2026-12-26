"""Segunda fase: los dioses y los guardianes se desatan, avisan antes de herir y dejan salida."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil

root = Path(__file__).resolve().parent.parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    errors = []

    def open_page(path):
        page = browser.new_page(viewport={'width': 640, 'height': 360})
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script('window.requestAnimationFrame=()=>0')
        page.goto((root / path).as_uri())
        page.wait_for_function("typeof furia==='object' && typeof learn==='function'", polling=50)
        page.evaluate('learn()')
        return page

    page = open_page('index.html')
    for level in range(3):
        r = page.evaluate("""L=>{
          mode='menu';select(1,91);level=L;route=null;resetFight()
          const go=()=>{hero.hp=hero.max;hero.inv=9;advance()}
          for(let i=0;i<100;i++)go()
          hero.x=120;boss.hp=boss.max/2;go()
          const out={awe:boss.awe,quiet:!shots.length&&!marks.length}
          const hp=boss.hp;damageEnemy(boss,30);out.shield=hp-boss.hp
          for(let i=0;i<300&&boss.awe;i++){go();out.quiet&&=!shots.length&&!marks.length}
          for(let i=0;i<30&&!boss.focus;i++)go()
          out.waves=shots.filter(s=>s.wave).length
          out.warn=marks.length?Math.min(...marks.map(m=>m.t)):null
          const reach=L===1?18:14,xs=marks.map(m=>m.x).sort((a,b)=>a-b)
          out.gap=Math.max(0,...xs.slice(1).map((x,i)=>x-xs[i]-2*reach))
          draw();return out}""", level)
        assert r['awe'] > 50 and r['quiet'], r
        assert r['shield'] == 10, r
        if level == 0:
            assert r['waves'] == 2, r
        else:
            assert r['warn'] >= 40 and r['gap'] > 20, r
        print(level, r)
    # A wave of fire is harmless to whoever jumps it.
    hits = page.evaluate("""()=>[223,190].map(y=>{hero.slash=0;hero.x=200;hero.y=y
      const s={x:200,y:212,vx:0,vy:0,wave:true};return moveShot(s)})""")
    assert hits == [True, False], hits

    page = open_page('lete/index.html')
    for index, fresh in ((1, 'stars'), (3, 'ring'), (5, 'again')):
        r = page.evaluate("""([i,fresh])=>{
          beginTrial(i);trial.active=true
          const go=()=>{p.hp=5;p.inv=20;freeze=0;update();pressed={}}
          boss.hp=boss.max/2
          let n=0;while(!boss.awe&&n++<900)go()
          const out={awe:boss.awe,found:false};draw()
          for(n=0;n<2400&&!out.found;n++){go();out.found=fresh==='again'?!!boss.again&&boss.stage==='stars':boss.stage===fresh}
          draw();return out}""", [index, fresh])
        assert r['awe'] > 50 and r['found'], (index, r)
    # The guardian of the story too.
    r = page.evaluate("""()=>{start();room(2,300);const go=()=>{p.hp=5;p.inv=20;freeze=0;update();pressed={}}
      go();boss.hp=10;let n=0;while(!boss.awe&&n++<900)go();draw();return boss.awe}""")
    assert r > 50, r
    assert not errors, errors
    browser.close()
print('Segunda fase correcta')
