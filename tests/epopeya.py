"""La historia de El asalto: prólogo, mapa del viaje, diálogos y finales, sin tocar la partida."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil

root = Path(__file__).resolve().parent.parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 640, 'height': 360})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script('window.requestAnimationFrame=()=>0')

    def visit():
        page.goto((root / 'index.html').as_uri())
        page.wait_for_function("typeof epopeya==='object' && typeof learn==='function'", polling=50)

    visit()
    # First visit: the prologue. The second goes straight to the titans.
    page.evaluate("""()=>{learn();
      const check=(v,m)=>{if(!v)throw Error(m)};window.check=check
      pantallas.regions()[0].act();check(mode==='prologo','no prologue')
      for(let i=0;i<5;i++){for(let j=0;j<60;j++)advance();draw();check(epopeya.tale.page===i,'page '+i);press('Enter')}
      check(mode==='menu','no titans');back();pantallas.regions()[0].act();check(mode==='menu','told twice')}""")
    visit()
    page.evaluate("pantallas.regions()[0].act()")
    assert page.evaluate("mode") == 'menu'
    page.evaluate("""()=>{window.check=(v,m)=>{if(!v)throw Error(m)}
      // The map does not spend a step or a number of the run.
      const sum=()=>JSON.stringify([run.time,run.seed,frame,platforms,route&&route.enemies.map(e=>[e.x,e.y,e.hp]),hero.x,hero.hp])
      newRun(91);sharedSeed=()=>91
      focus=0;choose(1);check(mode==='viaje'&&epopeya.walk.from===0&&epopeya.walk.to===1,'journey 1')
      const shown=sum();press('j');check(mode==='viaje','a held blow closed it')
      for(let i=0;i<90;i++){advance();draw()}
      check(sum()===shown,'the map moved the run')
      press('j');check(mode==='play','not on the way')
      const after=[];const go=(n)=>{for(let i=0;i<n;i++){hero.hp=hero.max;hero.inv=9;advance()}}
      go(200);after.push(sum())
      abandon();mode='menu';select(1,91);go(200);after.push(sum());check(after[0]===after[1],'the story changed the run')
      check(epopeya.queue.length===1,'nobody speaks');draw()
      // From the pause, and back to it. The prologue can be read again.
      pause();pantallas.regions().find(r=>r.name==='Mapa del viaje').act();check(mode==='viaje','no map');draw()
      pantallas.regions()[1].act();check(mode==='prologo','no story');back();check(mode==='viaje','lost map');back();check(mode==='pause','lost pause');resume()
      // Every stretch, every god and the four titans have something to say
      for(const n of [0,1,2,7]){mode='menu';select(n,91)
        for(let l=0;l<4;l++){level=l;route=null;resetFight();if(l===3)wakeTyphon()
          epopeya.march();check(mode==='viaje'&&epopeya.walk.to===(l===3?13:4*l+4),'duel map '+l);draw();epopeya.leave()
          advance();check(epopeya.queue.length===2&&epopeya.queue.every(q=>q.words),'silent duel '+n+l);epopeya.queue[0].t=20;draw()}
        for(const [l,start] of [[0,startRoute],[1,startSea],[2,()=>mundo.climb()]])for(const x of [100,1000,2000]){
          level=l;resetFight();start();hero.x=x;advance();check(epopeya.queue[0]?.words,'silent road '+l+x)}
        for(const l of [2,3]){run={...run};level=l;route=null;resetFight();advance();mode='win';epopeya.ending();check(mode==='prologo','no ending')
          for(let i=0;i<3;i++){for(let j=0;j<40;j++)advance();draw();check(epopeya.tale.pages[epopeya.tale.page][0],'empty page');epopeya.turn()}
          check(mode==='win','lost result');epopeya.ending();check(mode==='win','ending twice');draw()}}
      // Between journeys, chosen from the cards
      mode='menu';select(1,91);route=null;level=0;resetFight();offer('boss');check(mode==='gift','no gift');pantallas.regions()[0].act()
      check(mode==='viaje'&&epopeya.walk.from===4&&epopeya.walk.to===5,'journey 2');epopeya.leave()
      // Practice and the daily challenge go straight to the fight, and end without pages
      abandon();togglePractice();choose(1);check(mode==='play','practice map');abandon();enterDaily();choose(1);check(mode==='play','daily map')
      mode='win';epopeya.ending();check(mode==='win','daily ending')}""")
    assert not errors, errors
    browser.close()
print('Historia: prólogo, mapa, diálogos y finales listos')
