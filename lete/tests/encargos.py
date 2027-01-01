"""Encargos de los titanes y movimientos de las armas de Ecos de la Tierra."""
import shutil
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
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
          window.free=()=>{historia.forget();start();hit('e');bells=2;for(const i of [0,1,2])historia.freed.add(i);historia.told.add('refugio');historia.enterRefuge(300);go(3)}
          window.ask=n=>{put(historia.gates[n]+150,590);hit('e');go(1);if(scene==='charla')tap('escape');check(scene==='encargo'&&encargos.card.mode==='offer','offer '+n+' '+scene);draw();const id=encargos.card.quest.id;tap('enter');go(1);check(encargos.active(),'not started');draw();return id}
          window.paid=id=>{for(let k=0;k<300&&scene==='play';k++){p.inv=60;go(1)}check(scene==='charla','thanks '+id);draw();tap('escape');check(scene==='encargo'&&encargos.card.mode==='won'&&encargos.done.has(id),'won '+id);draw();tap('enter');check(historia.inRefuge()&&!encargos.active(),'home '+id)}""" + "}")

    load()
    print('Movimientos', page.evaluate("""()=>{free();const out=[];for(let a=0;a<4;a++){arsenal.give(a);p.dir=1;const seen=new Set();let hits=0
      for(let ch=1;ch<=3;ch++){p.wait=p.slash=0;p.chain=ch-1;p.chainTimer=ch>1?40:0;p.x=1000;p.vx=0;freeze=0;foes=[];go(60);p.wait=p.slash=0;p.chain=ch-1;p.chainTimer=ch>1?40:0;p.x=1000;const e={x:1080,y:590,ox:1080,oy:590,hp:99,fly:false,dir:-1,wind:0,cool:999,hit:0,phase:1};foes=[e];hit('j');keys={}
        const m=p.move;check(m===golpes.moves[a][ch-1],'move');seen.add(m);let first=0;for(let t=1;t<60&&(p.slash||freeze);t++){if(e.hp<99&&!first)first=m.n-p.slash;if(t%3===0)draw();go(1)}
        check(e.hp<99,'missed '+a+ch);check(first>m.w&&first<=m.s+3,'wounds outside the swing '+[a,ch,first]);hits+=99-e.hp;check(Math.abs(e.x-1080)<120,'thrown too far')}
      check(seen.size===3,'same move');out.push(hits)}
      // A raised shield stops the first blow and breaks with the third
      arsenal.give(0);go(60);const e={x:1080,y:590,ox:1080,oy:590,hp:9,fly:false,dir:-1,wind:0,cool:999,hit:0,phase:1,turn:'ward',plan:{k:'ward',t:30,x:1080,y:590}};foes=[e];p.x=1000;p.dir=1;p.vx=0;p.wait=p.slash=0;p.chain=0;p.chainTimer=0;hit('j');keys={};go(16);check(e.hp===9&&e.plan,'shield');e.plan.t=30;e.dir=-1;p.wait=p.slash=0;p.chain=2;p.chainTimer=40;p.x=1000;hit('j');keys={};go(20);check(e.hp<9&&!e.plan,'shield whole');draw()
      foes=[];p.slash=0;p.chain=0;return out}"""))
    print('Encargos', page.evaluate("""()=>{free();check(life()===5,'life '+life());
      check(ask(0)==='a1','first');encargos.now.quest.spots.forEach(([x,y],i)=>{check(encargos.now.got.size===i,'star '+i);put(x,y)});draw();paid('a1');check(life()===6,'no more life')
      check(ask(1)==='c1','race');const [a,b]=encargos.now.quest.spots;put(...b);check(!encargos.now.got.size,'out of order');put(...a);check(encargos.now.got.size===1,'clock');encargos.now.left=2;go(3);check(scene==='encargo'&&encargos.card.mode==='lost','time');draw();tap('enter');check(encargos.now.got.size===0&&encargos.now.left>4000,'again')
      check(!interact(),'way out');for(const s of encargos.now.quest.spots)put(...s);paid('c1')
      check(ask(2)==='p1','flame');const left=encargos.now.left;p.inv=0;p.guard=0;damage(p.x);check(encargos.now.left===left-300,'a blow weakens it');for(const s of encargos.now.quest.spots){put(...s);draw()}paid('p1')
      check(ask(0)==='a2','nights');for(let k=0;k<900&&encargos.now&&!encargos.now.over;k++){p.inv=60;go(1);if(k%40===0){draw();for(const e of foes)harm(e,99)}}check(encargos.now.stage===3,'nights '+encargos.now.stage);paid('a2');check(arsenal.awake(1)&&!arsenal.awake(2),'mallet asleep')
      check(ask(1)==='c2','last');let rocks=0;for(let k=0;k<2500&&encargos.now&&!encargos.now.over;k++){p.inv=60;go(1);rocks+=historia.danger().rocks.length+historia.danger().shocks.length+shots.length;if(k%200===0)draw()}check(rocks>500,'too calm');paid('c2')
      check(ask(2)==='p2','jailers');const met=[];for(let k=0;k<1500&&encargos.now&&!encargos.now.over;k++){p.inv=60;go(1);if(boss&&!met.includes(boss.jailer)){met.push(boss.jailer);draw();const top=boss.hp;harm(boss,99);check(top<30,'too hard '+top)}}check(met.join()==='0,1,2','jailers '+met)
      for(let k=0;k<300&&scene==='play';k++){p.inv=60;go(1)}draw();tap('escape');draw();tap('enter');check(scene==='charla','farewell '+scene);draw();tap('escape');check(arsenal.awake(0),'blade asleep');draw();tap('enter');check(scene==='play'&&historia.inRefuge(),'end')
      put(historia.gates[0]+150,590);hit('e');go(1);tap('escape');check(scene==='play','nothing left');put(historia.gates[0]+150,590);hit('e');go(1);check(scene==='charla','silent titan');tap('escape');return [arsenal.has.ecos,encargos.done.size,life()]}"""))
    load()
    print('Guardado', page.evaluate("""()=>{tap('enter');check(encargos.done.size===6&&life()===6&&[0,1,2,3].every(arsenal.awake),'lost');
      // Falling in a task repeats it; leaving goes back to the Refuge
      encargos.done.delete('a2');encargos.begin(encargos.list[3]);go(5);for(let k=0;k<40&&scene==='play';k++)damage(p.x,true);check(scene==='dead','alive');draw();tap('enter');go(2);check(encargos.active()&&scene==='play','retry');
      tap('escape');draw();const i=marco.items().findIndex(q=>q[0]==='Dejar el encargo');check(i>=0,'no way out');marco.items()[i][1]();check(historia.inRefuge()&&!encargos.active()&&scene==='play','left');
      encargos.begin(encargos.list[0]);tap('escape');tap('q');start();check(!encargos.active(),'follows into the title');
      // A game saved before the tasks existed
      localStorage.setItem('titanomaquia-ecos-partida',JSON.stringify({v:1,bells:2,memories:[],relics:[],heard:[],freed:[0],told:['refugio'],visits:[1,0,0],bag:{ecos:5,spent:0,got:[],arms:[0,1],arm:1,open:[]}}));return true}"""))
    load()
    print('Partida antigua', page.evaluate("()=>{tap('enter');go(3);check(historia.freed.has(0)&&!encargos.done.size&&arsenal.has.arm===1,'old save');draw();return true}"))
    assert not errors, errors
    browser.close()
print('Encargos correctos')
