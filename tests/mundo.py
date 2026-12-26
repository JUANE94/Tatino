"""Exploración: la subida al Olimpo, los mundos tras las puertas, sus reglas y sus criaturas."""
import shutil
from pathlib import Path

from playwright.sync_api import sync_playwright

folder = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--allow-file-access-from-files'])
    page = browser.new_page(viewport={'width': 640, 'height': 360})
    page.set_default_timeout(50000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto((folder.parent / 'index.html').as_uri())
    page.wait_for_function("typeof efectos==='object' && typeof learn==='function'", polling=50)
    page.evaluate('learn()')
    assert page.evaluate((folder / 'mundo.js').read_text(encoding='utf-8')) == [7, 40]

    # A whole visit with the real controls: enter, take the flames, open the chest and come back.
    print(page.evaluate("""()=>{const out={},go=(n)=>{for(let i=0;i<n;i++)advance()},check=(ok,w)=>{if(!ok)throw Error(w)}
      for(const to of Object.keys(mundo.biomes)){mode='menu';select(1,91);route.enemies=route.enemies.slice(0,0);const d=route.doors[0];d.to=to
        hero.x=d.x;hero.y=223;hero.vy=0;hero.inv=999;press('j');go(14);check(route.side,'closed '+to);held.clear();draw()
        for(const l of route.lights){hero.x=l.x;hero.y=l.y+20;hero.vy=0;go(1)}
        check(!route.hidden,'sealed '+to);route.enemies=[];go(20);hero.x=128;hero.y=223;hero.vy=0;for(let i=0;i<90&&mode==='play';i++)advance()
        check(mode==='gift','no prize '+to);const n=run.items.length;select(0);check(run.items.length===n+1&&mode==='play','prize '+to)
        hero.x=34;hero.y=223;hero.vy=0;hero.cd=0;press('j');go(14);check(!route.side&&d.done,'locked in '+to);held.clear();draw()
        hero.x=d.x;hero.cd=0;press('j');go(14);check(!route.side,'opened twice');out[to]=run.worlds}
      return out}"""))

    # The doors can be seen in the three journeys: the picture changes when they are taken away.
    assert page.evaluate("""()=>{const cv=document.querySelector('canvas'),seen=[];for(const l of [0,1,2])for(const n of [0,1]){mode='menu';select(1,91);level=l;resetFight();[()=>startRoute(),()=>startSea(),()=>mundo.climb()][l]()
        route.enemies.length=0;const d=route.doors[n],k=cv.width/480;hero.x=d.x-90;hero.y=223;route.camera=Math.max(0,d.x-240);route.timer=0;const at=[(d.x-route.camera-22)*k,170*k,44*k,40*k];const shot=()=>{draw();return cv.getContext('2d').getImageData(...at).data}
        const a=shot();route.doors=[];const b=shot();let diff=0;for(let i=0;i<a.length;i++)diff+=Math.abs(a[i]-b[i])>12;seen.push(diff>a.length/8)}return seen}""") == [True] * 6
    # What makes each biome different.
    rules = page.evaluate("""()=>{const go=(n)=>{for(let i=0;i<n;i++)advance()},enter=(to)=>{mode='menu';select(1,91);route.doors[0].to=to;mundo.enter(route.doors[0]);route.enemies=[];hero.inv=0},out={}
      const top=()=>{let y=223;hero.vy=-7.1;for(let i=0;i<90;i++){advance();y=Math.min(y,hero.y);if(!hero.vy)break}return Math.round(223-y)}
      enter('palacio');platforms=[[0,223,270]];hero.x=60;out.land=top()
      enter('hundida');platforms=[[0,223,270]];route.vents=[];hero.x=60;out.water=top()
      enter('jardin');platforms=[[0,223,1180]];hero.x=313;out.wind=top()
      const slide=(to)=>{enter(to);platforms=[[0,223,1180]];route.enemies=[];hero.x=60;held.add('d');go(40);held.clear();const x=hero.x;go(40);return Math.round(hero.x-x)}
      out.ice=slide('hielo');out.stone=slide('catacumbas')
      enter('forja');platforms=[[0,223,1180]];hero.x=200;route.vents=[];let warned=0;hero.hp=hero.max;for(let i=0;i<300&&!marks.length;i++)advance();out.warning=marks.length;let t=0;while(hero.hp===hero.max&&t<200){advance();t++}out.burn=t
      enter('oro');const m=route.movers[0];hero.x=m.tile[0]+m.tile[2]/2;hero.y=m.tile[1];hero.vy=0;const x=hero.x-m.tile[0];go(50);out.ride=Math.abs(hero.x-m.tile[0]-x);out.moved=true
      enter('palacio');const s=route.springs[0];route.springs=[{x:60,y:223,t:0}];platforms=[[0,223,270]];hero.x=60;hero.y=223;hero.vy=0;let y=223;for(let i=0;i<60;i++){advance();y=Math.min(y,hero.y)}out.shell=Math.round(223-y)
      return out}""")
    print(rules)
    assert rules['water'] > rules['land'] * 1.3 and rules['wind'] > rules['land'] * 1.5
    assert rules['ice'] > 12 and rules['stone'] < 4 and rules['warning'] and rules['burn'] > 30
    assert rules['ride'] < 0.01 and rules['shell'] > 130

    # The new creatures warn before they hurt, and hurt someone who stays still.
    print(page.evaluate("""()=>{const out={};for(const kind of mundo.own){mode='menu';select(1,91);level=2;resetFight();mundo.climb();platforms=[[0,223,2480]];route.vents=[]
        const e=enemy(300,223,kind,150,450);if(kind==='spark')e.home=e.y-=30;route.enemies=[e];route.guards=[];hero.x=200;hero.y=223;hero.vy=0;let warn=0,t=0;const full=hero.hp
        while(hero.hp===full&&t++<500){hero.inv=0;advance();if(e.wind)warn++;if(t%40===0)draw()}
        if(hero.hp===full||warn<30)throw Error(kind+' '+warn+' '+t);out[kind]=[t,warn,full-hero.hp]}return out}"""))

    # Poseidon leads to the climb, and its gate to Zeus.
    assert page.evaluate("""()=>{const go=(n)=>{for(let i=0;i<n;i++)advance()};mode='menu';select(1,91);level=1;resetFight();damageEnemy(boss,boss.hp);for(let i=0;i<90&&mode==='play';i++)advance()
      select(0);if(level!==2||route?.first!==10||mode!=='play')return 'no climb '+level+mode;draw()
      for(const g of [...route.guards]){hero.x=g.x-20;hero.y=g.y;g.hp=1;damageEnemy(g,20)}
      hero.x=2380;hero.y=223;hero.vy=0;hero.inv=999;route.enemies=[];go(4);if(mode==='gift'&&junction)select(choices?.length?choices.length-1:0);for(let i=0;i<120&&(route||mode!=='play');i++){if(mode==='gift')press('Escape');if(mode!=='play'){press('3');press('4')}advance()}
      return !route&&level===2&&boss.hp>0}""") is True
    assert not errors, errors
    browser.close()
print('Mundos correctos')
