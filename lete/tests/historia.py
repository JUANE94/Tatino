"""Historia de Ecos de la Tierra: caminos de las prisiones, carceleros, armas, habilidades, diálogos, menús y partida guardada."""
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
    page.set_default_timeout(50000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script('window.requestAnimationFrame=()=>0')

    def load():
        page.goto((root / 'index.html').as_uri())
        page.wait_for_function(READY, polling=50)
        page.evaluate("""()=>{learn();window.go=n=>{for(let i=0;i<n;i++){update();pressed={}}};window.hit=k=>{const s=scene;tap(k);if(s==='play')go(1)};window.check=(ok,w)=>{if(!ok)throw Error(w)}
          window.put=(x,y)=>{p.x=x;p.y=y;p.vx=p.vy=0;p.inv=60;freeze=0;go(2)}
          window.fresh=(n)=>{historia.forget();start();hit('e');bells=2;historia.told.add('don2');if(n!==undefined){historia.told.add('llamada'+n);historia.enterLevel(n)}}}""")

    load()
    # Every step of the prisons can be reached with the plain jump. Pendulums count at the middle of their swing.
    print('Caminos', page.evaluate("""()=>{const out={};for(const q of historia.places)for(const at of [0]){
      const T=q.land.map(([x,y,w,k,u=0,v=0])=>[x+u*at,y+v*at,w,k]),seen=new Set([0]),todo=[0]
      while(todo.length){const u=todo.pop(),[x,y,w,k]=T[u];for(const dir of [1,-1])for(let d=4;d<w;d+=14)for(const hold of [60,14]){
        let px=x+(dir>0?w-d:d),py=y,vy=k==='wind'?-30:-14.9;for(let t=0;t<170;t++){if(t>hold&&vy<-6)vy+=.74;vy=Math.min(17,vy+.75);px+=dir*6;const v=T.findIndex(([a,b,c])=>vy>=0&&py<=b&&py+vy>=b&&px>a-8&&px<a+c+8);if(v>=0){if(!seen.has(v)){seen.add(v);todo.push(v)}break}py+=vy;if(py>1550)break}}
        const v=T.map((t,i)=>[t,i]).filter(([t])=>t[1]>y+12&&x+w/2>t[0]&&x+w/2<t[0]+t[2]).sort((a,b)=>a[0][1]-b[0][1])[0];if(v&&!seen.has(v[1])){seen.add(v[1]);todo.push(v[1])}}
      const lost=T.filter((t,i)=>!seen.has(i));if(lost.length)out[q.name+' '+at]=lost.map(String);else out[q.name+' '+at]=T.length
      const on=([x,y])=>T.some(([a,b,c,k])=>k!=='move'&&y===b&&x>=a&&x<=a+c);for(const s of [...q.voices,q.relic])if(!on(s))throw Error(q.name+' in the air '+s)}
      for(const [id,place,x,y] of arsenal.chests){const T=place<3?passages[place].tiles.concat(zones[place].land):biomas.every[place-3].tiles
        if(!T.some(([a,b,c,k])=>k!=='move'&&y===b&&x>=a+10&&x<=a+c-10))out['chest '+id]=[x,y]}
      const bad=Object.entries(out).filter(([,v])=>typeof v!=='number');if(bad.length)throw Error(JSON.stringify(bad));return out}"""))
    # The whole story with the real controls: Refuge, three prisons, their jailers, their weapons, Helios.
    print('Historia', page.evaluate("""()=>{const out=[];fresh();room(0,1170);check(interact()?.[0]==='Entrar al Refugio','door');hit('e');check(scene==='charla','first talk');draw()
      let n=0;while(scene==='charla'&&n++<20){hit('e');draw()}check(scene==='play'&&historia.inRefuge()&&n===6,'refuge '+n);draw();tap('tab');draw();tap('tab')
      put(1790,590);check(interact()[0]==='Leer el sello','clock open too soon');hit('e');go(1);check(scene==='charla','seal');draw();tap('escape')
      historia.places.slice(0,3).forEach((q,i)=>{put(historia.gates[i],590);check(interact()?.[0]==='Entrar','gate');hit('e');go(1);check(scene==='charla'&&historia.level()===q,'call');tap('escape');foes=[]
        put(2465,590);go(3);p.x=2600;go(1);check(p.x<=2470&&!boss,'barred')
        q.voices.forEach(([x,y],k)=>{put(x,y);check(biomas.count(q)===k+1,'seal '+k)});draw()
        put(2700,590);check(boss?.jailer===i,'no jailer');draw();const top=boss.hp
        check(!interact(),'way out');harm(boss,boss.hp-boss.max/2);go(8);check(boss.wild&&boss.awe,'no fury');go(70);draw()
        // Falling here comes back to the gate, with the seals broken
        if(!i){for(let k=0;k<30&&scene==='play';k++)damage(p.x,true);check(scene==='dead','alive');draw();tap('enter');go(1);check(p.x===2260&&biomas.count(q)===3&&scene==='play','retry');put(2700,590)}
        harm(boss,99);go(1);check(!boss&&historia.prize&&!cleared,'prize');for(let k=0;k<200&&scene==='play';k++)go(1);check(scene==='charla','thanks');draw();tap('escape');check(scene==='premio'&&historia.freed.has(i),'free');draw();tap('enter')
        check(scene==='charla'&&historia.told.has('puente'+(i+1)),'bridge');draw();tap('escape');
        check(historia.inRefuge()&&arsenal.has.arms.has(i+1)&&arsenal.has.arm===i+1,'weapon');draw()
        put(historia.gates[i]+150,590);check(interact()[0].startsWith('Hablar'),'talk');hit('e');go(1);check(scene==='charla','chat');draw();tap('escape');check(scene==='encargo','no task');draw();tap('escape');check(scene==='play','task refused');out.push([q.name,top,arsenal.has.ecos])})
      put(1790,590);hit('e');go(1);check(scene==='charla','council');draw();tap('escape');check(scene==='viaje'&&viaje.here()===7,'road');draw();tap('e');go(2);draw();check(area===2&&boss.max===38,'helios');boss.hp=boss.max/2;const seen=[];p.hp=1;p.guard=0
      for(let k=0;k<900;k++){p.inv=60;go(1);if(boss.held>100)seen[1]=1;if(p.guard>=2)seen[0]=1;if(p.hp>=4)seen[2]=1;if(k%90===0)draw()}check(seen[0]&&seen[1]&&seen[2],'helpers '+seen)
      harm(boss,99);check(cleared,'won');put(640,590);hit('e');go(1);hit('e');check(scene==='end','end');draw();hit('e');check(scene==='charla','farewell');draw();tap('escape');check(scene==='viaje','epilogue');draw();tap('e');check(scene==='title','title');draw();return out}"""))
    # Continue from a new visit to the page
    before = page.evaluate("()=>[arsenal.has.ecos,arsenal.has.arms.size]")
    load()
    print('Guardado', page.evaluate("""([ecos,arms])=>{check(marco.items()[0][0]==='Continuar','no continue');draw();tap('enter');check(historia.inRefuge()&&historia.freed.size===3&&bells===2&&arsenal.has.ecos===ecos&&arsenal.has.arms.size===arms,'lost');
      check(scene==='play','resume');draw();tap('escape');tap('q');tap('s');tap('enter')
      check(scene==='title'&&historia.saved().freed.length===3,'new game without warning')
      tap('enter');check(scene==='play'&&subsuelo.inside()&&!arsenal.has.ecos&&!historia.freed.size&&historia.saved().cueva===0,'new game '+scene)
      hit('e');check(scene==='prologo','no prologue');tap('escape');check(scene==='play'&&subsuelo.inside(),'leave prologue')
      localStorage.setItem('titanomaquia-ecos-partida','{"v":1,"bag":3}');return true}""", before))
    load()
    page.evaluate("()=>{check(marco.items()[0][0]==='Empezar la historia','broken save');draw()}")
    # Weapons, their powers and every skill
    print('Armas', page.evaluate("""()=>{const out={};
      const dummy=()=>{foes=[];boss=null;const e={x:p.x+90,y:590,ox:p.x+90,oy:590,hp:99,dir:-1,wind:0,cool:9999,hit:0,phase:0};foes=[e];return e}
      const again=()=>{fresh();foes=[];p.dir=1;put(1000,590);p.dir=1;p.inv=0}
      for(let n=0;n<4;n++){again();arsenal.give(n);if(!n)arsenal.has.got.add('alba');const e=dummy(),x=e.x;let blows=0,frames=0;for(let k=0;k<200;k++){keys.j=true;e.x=x;e.cool=9999;const h=e.hp;go(1);if(e.hp<h)blows++}keys={}
        const cut=99-e.hp;p.energy=100;e.hp=99;e.x=x;e.burn=0;const g=p.guard;tap('l');go(8);check(p.energy===0,'power');draw();let held=0;for(let k=0;k<90;k++){if(arsenal.holds(e))held++;go(1)}out[arsenal.arm().short]=[blows,cut,99-e.hp,held,p.guard-g];draw()}
      check(out.Filo[2]>=3&&out.Mazo[2]>=5&&out.Mazo[4]===1&&out['Guadaña'][3]>70&&out.Antorcha[2]>=6,JSON.stringify(out))
      // Change of weapon
      again();arsenal.give(1);arsenal.give(3);tap('g');go(1);check(arsenal.has.arm===0,'change');tap('g');go(1);check(arsenal.has.arm===1,'change 2')
      // Shop: locked, poor, order, buy
      again();arsenal.open();draw();tap('s');tap('enter');check(!arsenal.has.got.size,'free');arsenal.earn(500);tap('s');tap('enter');check(!arsenal.has.got.size,'order');tap('w');const l=life();tap('enter');check(arsenal.knows('corazon')&&life()===l+1&&arsenal.has.ecos===470,'buy');tap('enter');check(arsenal.has.ecos===470,'twice');tap('d');tap('enter');check(arsenal.has.got.size===1,'locked');draw();tap('escape');check(scene==='play','back')
      for(const col of arsenal.skills)for(const [id] of col)arsenal.has.got.add(id)
      // Slam, second dash, breath, stop on a perfect dodge
      let e=dummy();e.x=p.x+40;p.y=400;p.ground=false;p.coyote=0;keys.s=true;tap('j');keys.s=true;go(1);check(p.plunge,'plunge');keys={};go(40);check(e.hp<99&&!p.plunge,'slam')
      e=dummy();e.x=p.x+100;tap('k');go(16);check(p.dash===0&&!p.used||p.ground,'dash');go(80);check(e.hp<99,'trail '+e.hp)
      foes=[];p.y=300;p.ground=false;p.coyote=0;p.used=p.twice=false;p.dashWait=0;tap('k');go(15);p.y=300;tap('k');go(1);check(p.dash>0,'second dash');go(15);p.y=300;p.dashWait=0;tap('k');go(1);check(!p.dash,'third dash')
      put(1000,590);p.inv=0;p.guard=0;p.hp=1;damage(p.x+20);check(scene==='play'&&p.hp>1,'breath');p.inv=0;p.guard=0;p.hp=1;relato||damage(p.x+20);check(scene==='dead','only once');tap('enter');go(1);check(p.guard>=1,'marble')
      // Chest: once, and it stays open
      again();const [id,,x,y]=arsenal.chests[0];arsenal.has.ecos=0;put(x,y);check(interact()?.[0]==='Abrir','chest');draw();hit('e');go(120);check(arsenal.has.ecos===25&&!interact(),'coins '+arsenal.has.ecos);draw();return out}"""))
    # What the other modes need stays out of the story's changes
    page.evaluate("""()=>{historia.forget();scene='title';beginTrial(0);check(!arsenal.knows('mano')&&!arsenal.interact()&&!historia.interact(),'trial');tap('escape');draw();tap('q')
      // The menus of the story: arrows go round every button
      start();hit('e');tap('escape');const seen=new Set();for(const k of ['s','d','d','w','a','a']){tap(k);draw()}check(scene==='pause','pause');tap('escape');check(scene==='play','resume')}""")
    if shots:
        page.set_viewport_size({'width': 1280, 'height': 720})
        page.evaluate("()=>{resize?.();draw()}")
        page.screenshot(path=shots)
    assert not errors, errors
    browser.close()
print('Historia correcta')
