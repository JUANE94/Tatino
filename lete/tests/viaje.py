"""El viaje de Ecos de la Tierra: prólogo, capítulos, mapa y entradas de los jefes. Dibujarlos nunca cambia la partida."""
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
shots = sys.argv[1] if len(sys.argv) > 1 else None
READY = "scene==='title' && biomas.every.length===9 && vida.usable('heroes')"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 640, 'height': 360})
    page.set_default_timeout(30000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto((root / 'index.html').as_uri())
    page.wait_for_function(READY, polling=50)
    page.evaluate("""()=>{learn();window.go=n=>{for(let i=0;i<n;i++){update();pressed={}}};window.check=(ok,w)=>{if(!ok)throw Error(w)}
      window.state=()=>JSON.stringify([bells,area,p,foes,boss,shots,cam,cleared,[...historia.freed],[...biomas.heard]])
      window.still=(w)=>{const s=state();for(let i=0;i<4;i++){time+=40;draw()}check(state()===s,'drawing changes '+w)}}""")
    # The story starts in the cave. The tree replays the prologue in place.
    page.evaluate("""()=>{const play=()=>{historia.forget();scene='title';marco.items()[0][1]()}
      play();check(subsuelo.inside(),'roots');tap('e');go(1);for(let i=0;i<viaje.pages;i++){check(scene==='prologo'&&viaje.page===i,'page '+i);draw();go(90);draw();tap('e')}
      check(scene==='play'&&subsuelo.inside(),'same cave');viaje.open();check(viaje.chapter()===0&&viaje.here()===0,'roots');still('roots');tap('e');check(scene==='play'&&p.x===1420&&foes.length,'play '+scene)
      go(30);tap('escape');tap('q');play();tap('e');go(1);tap('escape');check(scene==='play'&&subsuelo.inside(),'skip')
      start();check(scene==='story','the prologue is told once')
      historia.forget();beginTrial(0);viaje.begin();check(!trial,'trial');draw();tap('escape');tap('e');go(5);draw()}""")
    # Every state of the road, from the shore to Olympus
    print('Mapa', page.evaluate("""()=>{const out=[],see=(n,at,w)=>{viaje.open();check(viaje.chapter()===n&&viaje.here()===at,w+' '+[viaje.chapter(),viaje.here()]);still(w);out.push(w);tap('escape');check(scene==='play','back')}
      see(0,0,'orilla');room(1,108);see(1,1,'jardín');bells=1;room(0,970);see(2,0,'atrio');p.x=200;see(2,2,'campana');bells=2
      historia.told.add('refugio');historia.enterRefuge();see(3,3,'refugio');check(viaje.nextPrison()===0&&historia.target().includes('Atlas'),'first prison')
      for(const n of [0,1,2,3]){if(n===3)historia.freed.add(0);historia.told.add('llamada'+n);historia.enterLevel(n);see(3,n===3?-5:4+n,'prisión '+n)}
      check(viaje.nextPrison()===1,'next prison');biomas.places.forEach((q,i)=>{room(q.area,100);biomas.visit(q,96);see(3,-1-i,q.name)})
      historia.freed.add(1);historia.freed.add(2);room(2,170);see(4,7,'reloj');cleared=true;boss=null;see(5,8,'olimpo')
      // From the map of the zone and back; the marker of the chapter matches
      cleared=false;room(0,930);tap('tab');check(scene==='map','map');tap('d');check(scene==='viaje','journey');tap('a');check(scene==='map','zone');tap('tab');check(scene==='play','play')
      tap('escape');marco.items().find(q=>q[0]==='Mapa del viaje')[1]();check(scene==='viaje','from the pause');tap('e');check(scene==='play','out');return out}"""))
    # What the family says when each titan arrives: once, in any order
    page.evaluate("""()=>{for(const order of [[0,1,2],[2,0,1],[1,2,0]]){historia.forget();start();tap('e');bells=2;historia.told.add('refugio');historia.enterRefuge()
      order.forEach((n,i)=>{historia.freed.add(n);viaje.bridge(n);check(scene==='charla'&&historia.told.has('puente'+(i+1)),'bridge '+order+i)
        for(const [id,words] of historia.talk.lines)check((id==='madre'||id==='lia'||historia.freed.has(id))&&!words.includes('undefined'),'who '+id+words)
        while(scene==='charla'){time+=30;draw();tap('e')}
        viaje.bridge(n);check(scene==='play','twice')});check(historia.saved().told.includes('puente3'),'saved')
      viaje.bridge(3);check(scene==='play','Medusa')}}""")
    # The entrance of a boss leaves the fight as it is, and does not follow Lía out of it
    page.evaluate("""()=>{for(const n of [0,1,2,3]){historia.enterLevel(n);if(scene==='charla')tap('escape');foes=[];historia.wake(n);const hp=boss.hp;p.inv=60;go(40);draw();check(boss.hp===hp&&boss.awe<60&&boss.jailer===n,'entrance '+n)}
      viaje.present('A','b','#ffffff');room(0,930);const a=canvas.toDataURL?1:0;for(let i=0;i<200;i++){p.inv=60;go(1)}draw();check(scene==='play','stuck')}""")
    if shots:
        page.set_viewport_size({'width': 1280, 'height': 720})
        page.evaluate("()=>{resize();viaje.open();draw()}")
        page.screenshot(path=shots)
    assert not errors, errors
    browser.close()
print('Viaje correcto')
