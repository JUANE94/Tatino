"""El Jardín de Piedra: la mirada, Medusa, la Égida y la partida guardada."""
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
        page.evaluate("""()=>{learn();window.go=n=>{for(let i=0;i<n;i++){update();pressed={}}};window.check=(ok,w)=>{if(!ok)throw Error(w)}
          window.put=(x,y)=>{p.x=x;p.y=y;p.vx=p.vy=0;p.inv=60;freeze=0;go(2)}}""")

    load()
    page.evaluate("""()=>{historia.forget();start();tap('e');go(1);bells=2;historia.told.add('refugio');historia.enterRefuge();
      // The door waits for the first titan
      put(historia.gates[3],590);check(interact()[0]==='Mirar','open too soon');draw();tap('e');go(1);check(scene==='charla','warning');tap('escape')
      historia.freed.add(0);go(1);check(interact()[0]==='Entrar','closed');tap('e');go(1);check(scene==='charla'&&historia.level().titan===3,'call');draw();tap('escape');foes=[]}""")
    print('Mirada', page.evaluate("""()=>{const out={};
      // Whoever looks at the light turns to stone; with their back to it, or dodging, nothing happens
      for(const [name,face,dash] of [['mira',1,0],['espalda',-1,0],['velo',1,1]])for(const side of [1,-1]){medusa.clear();clock=side>0?199:579;foes=[];p.x=700;p.y=590;p.vx=p.vy=0;p.hp=life();p.inv=0;p.guard=0;p.dir=side*face;const hp=p.hp;let stone=0;
        for(let k=0;k<130;k++){p.inv=k<80?0:p.inv;if(dash&&k>70)p.dash=9;p.dir=side*face;const x=p.x;go(1);if(k===50||k===95)draw();if(medusa.state().stone>1){stone++;check(p.x===x,'moves')}}
        p.dash=0;out[name+side]=[hp-p.hp,stone]}
      check(out.mira1[0]===1&&out['mira-1'][0]===1&&out.mira1[1]>25,'looks '+JSON.stringify(out));for(const k of ['espalda1','espalda-1','velo1','velo-1'])check(out[k][0]===0&&out[k][1]===0,k+JSON.stringify(out));return out}"""))
    print('Combate', page.evaluate("""()=>{const q=historia.level(),out={};p.hp=life();
      q.voices.forEach(([x,y],k)=>{put(x,y);check(biomas.count(q)===k+1,'seal '+k)});put(2700,590);check(boss?.jailer===3,'no Medusa');draw();go(62)
      // Each attack can be avoided and each one hits whoever ignores it
      const trial_=(stage,t,act)=>{shots=[];historia.calm();medusa.clear();Object.assign(boss,{stage,t,x:3000,dir:-1,awe:0,held:0});freeze=0;p.x=2700;p.y=590;p.vx=p.vy=0;p.ground=true;p.inv=0;p.guard=0;p.hp=life();p.dir=1;const hp=p.hp;
        for(let k=0;k<110;k++){boss.x=3000;if(k===t)boss.t=Math.max(boss.t,999);act?.(k);go(1);if(k%25===0)draw()}keys={};return hp-p.hp}
      out.mirada=[trial_('gaze',78),trial_('gaze',78,()=>p.dir=-1)]
      out.cola=[trial_('tail',50),trial_('tail',50,()=>{const s=historia.danger().shocks[0];if(s&&Math.abs(s.x-p.x)<100&&p.ground){keys.w=true;pressed.w=true}})]
      out.veneno=[trial_('spit',46)]
      check(out.mirada[0]===1&&out.mirada[1]===0&&out.cola[0]===1&&out.cola[1]===0&&out.veneno[0]>=1,JSON.stringify(out))
      harm(boss,boss.hp-boss.max/2);go(8);check(boss.wild&&boss.awe,'no fury');go(70)
      let seen=new Set();p.guard=0;for(let k=0;k<2600;k++){p.inv=60;freeze=0;go(1);seen.add(boss.stage);if(k%130===0)draw()}check(['gaze','spit','tail','fall'].every(s=>seen.has(s)),'stages '+[...seen]);
      harm(boss,99);go(1);check(!boss&&historia.prize,'prize');for(let k=0;k<200&&scene==='play';k++)go(1);check(scene==='charla','thanks');draw();tap('escape');check(scene==='premio','premio');draw();tap('enter')
      check(historia.inRefuge()&&historia.freed.has(3)&&medusa.aegis()&&historia.titans()===1,'free');check(arsenal.has.arms.size===1,'arms');draw()
      put(historia.gates[3]+150,590);check(interact()[0]==='Hablar con Medusa','talk');for(let k=0;k<4;k++){tap('e');go(1);check(scene==='charla','chat '+k);draw();tap('escape');check(scene==='play','back '+scene)}return out}"""))
    print('Égida', page.evaluate("""()=>{put(900,590);foes=[{x:1250,y:590,ox:1250,oy:590,hp:9,dir:-1,wind:0,cool:9999,hit:0,phase:0}];p.dir=1;p.inv=0;const hp=p.hp;shots=[{x:1010,y:545,vx:-6,vy:0,t:170}];keys.j=true;go(4);keys={};check(medusa.state().bolts.length===1&&!shots.length,'not returned '+shots.length);draw();go(80);check(foes[0].hp<=7&&p.hp===hp,'no harm '+foes[0].hp);return 9-foes[0].hp}"""))
    load()
    page.evaluate("()=>{tap('enter');check(historia.freed.has(3)&&historia.titans()===1&&arsenal.has.arms.size===2&&medusa.aegis(),'lost');go(3);draw()}")
    if shots:
        big = browser.new_page(viewport={'width': 1280, 'height': 720})
        big.on('pageerror', lambda e: errors.append(str(e)))
        big.add_init_script('window.requestAnimationFrame=()=>0')
        big.goto((root / 'index.html').as_uri())
        big.wait_for_function(READY, polling=50)
        big.evaluate("()=>{learn();window.go=n=>{for(let i=0;i<n;i++){update();pressed={}}};start();tap('e');bells=2;historia.told.add('refugio');historia.told.add('llamada3');historia.enterRefuge();historia.freed.add(0).add(1).add(3);p.x=2050;go(200);draw()}")
        big.screenshot(path=shots + '/m0.png')
        big.evaluate("()=>{historia.freed.delete(3);historia.enterLevel(3);go(90);p.x=700;clock=199;go(66);draw()}")
        big.screenshot(path=shots + '/m1.png')
        big.evaluate("()=>{foes=[];p.hp=9;for(let i=0;i<3;i++)biomas.heard.add(historia.level().n*3+i);p.x=2700;go(120);Object.assign(boss,{stage:'gaze',t:78,x:3010,awe:0,dir:-1});p.inv=0;p.x=2720;p.dir=1;go(45);draw()}")
        big.screenshot(path=shots + '/m2.png')
        big.evaluate("()=>{p.dir=-1;p.inv=0;go(20);draw()}")
        big.screenshot(path=shots + '/m3.png')
        big.evaluate("()=>{Object.assign(boss,{stage:'tail',t:50});go(32);draw()}")
        big.screenshot(path=shots + '/m4.png')
        big.evaluate("()=>{p.inv=99;harm(boss,99);for(let k=0;k<200&&scene==='play';k++)go(1);time+=40;draw()}")
        big.screenshot(path=shots + '/m5.png')
        big.evaluate("()=>{tap('escape');go(1);draw()}")
        big.screenshot(path=shots + '/m6.png')
    assert not errors, errors
    browser.close()
print('Medusa correcta')
