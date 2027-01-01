"""Lugares ocultos de Ecos de la Tierra: entrada, voces, recuerdo, regreso, caminos posibles y reglas de cada bioma."""
import shutil
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 640, 'height': 360})
    page.set_default_timeout(50000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto((root / 'index.html').as_uri())
    page.wait_for_function("scene==='title' && biomas.places.length===4", polling=50)
    page.evaluate('learn()')
    # With the plain jump, without wings or dash, every step can be reached from the door and back.
    print(page.evaluate("""()=>{const out={};for(const q of biomas.places){const g=q.trick==='water'?.4:q.trick==='moon'?.42:.75,cap=q.trick==='water'?6.5:q.trick==='moon'?9:17,T=q.land,seen=new Set([0]),todo=[0]
      while(todo.length){const u=todo.pop(),[x,y,w,k]=T[u];for(const dir of [1,-1])for(let d=4;d<w;d+=14)for(const hold of [60,14])for(const swim of q.trick==='water'?[1,0]:[0]){
        let px=x+(dir>0?w-d:d),py=y,vy=k==='wind'?-30:-14.9;for(let t=0;t<170;t++){if(swim&&t&&t%30===0&&vy>0)vy=-14.9;if(t>hold&&vy<-6)vy+=.74;vy=Math.min(cap,vy+g);px+=dir*6;const v=T.findIndex(([a,b,c])=>vy>=0&&py<=b&&py+vy>=b&&px>a-8&&px<a+c+8);if(v>=0){if(!seen.has(v)){seen.add(v);todo.push(v)}break}py+=vy;if(py>1550)break}}
        // Going down through the step
        if(k!=='x'){const v=T.map((t,i)=>[t,i]).filter(([t])=>t[1]>y+12&&x+w/2>t[0]&&x+w/2<t[0]+t[2]).sort((a,b)=>a[0][1]-b[0][1])[0];if(v&&!seen.has(v[1])){seen.add(v[1]);todo.push(v[1])}}}
      if(seen.size!==T.length)throw Error(q.name+' lost '+T.filter((t,i)=>!seen.has(i)).join(' | '))
      const on=([x,y])=>T.some(([a,b,c])=>y===b&&x>=a&&x<=a+c);for(const s of [...q.voices,q.relic,q.memory])if(!on(s))throw Error(q.name+' in the air '+s)
      if(!passages[q.area].tiles.some(([a,b,c])=>b===q.y&&q.x>=a&&q.x<=a+c))throw Error('door '+q.name)
      out[q.name]=T.length}return out}"""))
    # A complete visit with the real controls
    print(page.evaluate("""()=>{const out=[],go=(n)=>{for(let i=0;i<n;i++){update();pressed={}}},check=(ok,w)=>{if(!ok)throw Error(w)}
      start();tap('e');const put=(x,y)=>{p.x=x;p.y=y;p.vx=p.vy=0;p.inv=60;freeze=0;go(2)}
      for(const q of biomas.places){if(area!==q.area)room(q.area,q.area?108:930);foes=foes.slice(0,2);const left=foes.length;put(q.x,q.y);check(p.ground,'door '+q.name);draw()
        tap('e');go(2);check(biomas.at()===q&&zone().name===q.name,'closed '+q.name);draw();foes=[]
        put(q.memory[0],q.memory[1]);check(!interact(),'memory awake too soon');
        for(const [x,y] of q.voices)put(x,y);check(biomas.count(q)===3,'voices');draw()
        const n=relics.size;put(...q.relic);check(relics.size===n+1,'relic '+q.name)
        const full=life();put(q.memory[0],q.memory[1]);check(interact()?.[0]==='Escuchar','no memory');tap('e');go(1);tap('e');check(life()===full+1&&scene==='play','life');draw()
        tap('tab');draw();tap('tab');put(96,590);check(interact()?.[0]==='Volver','no way back');tap('e');go(2);check(!biomas.at()&&area===q.area&&Math.abs(p.x-q.x)<3&&p.y===q.y&&foes.length===left,'return '+q.name+p.y);draw();out.push([q.name,life()])}
      // Dying inside starts again at its door and keeps what was found.
      const q=biomas.places[2];biomas.heard.delete(6);put(q.x,q.y);tap('e');go(2);for(let i=0;i<20&&scene==='play';i++)damage(p.x,true);check(scene==='dead','alive');tap('enter');go(1);check(biomas.at()===q&&biomas.count(q)===2&&scene==='play','retry')
      tap('escape');tap('q');check(!biomas.at()||scene==='title','quit');start();check(!biomas.at()&&biomas.heard.size===0,'new game')
      return out}"""))
    rules = page.evaluate("""()=>{const go=(n)=>{for(let i=0;i<n;i++){update();pressed={}}},out={};start();tap('e')
      const enter=(n)=>{room(biomas.places[n].area,200);biomas.enter(n);foes=[];p.x=200;p.inv=0;go(3)}
      const top=()=>{let y=p.y;const a=y;tap('w');for(let i=0;i<140;i++){update();pressed={};y=Math.min(y,p.y);if(p.ground&&i>3)break}keys={};return Math.round(a-y)}
      const slide=()=>{keys.d=true;go(22);keys={};const x=p.x;go(50);return Math.round(p.x-x)}
      enter(0);out.ice=slide();enter(3);out.stone=slide();enter(3);out.land=top();enter(2);out.moon=top()
      enter(1);p.extra=true;let y=p.y;for(let i=0;i<5;i++){tap('w');go(22);keys={}}out.swim=Math.round(y-p.y)
      enter(3);let warn=0;const hp=p.hp;for(let i=0;i<400&&p.hp===hp;i++){go(1);warn++}out.burn=[hp-p.hp,warn];return out}""")
    print(rules)
    assert rules['ice'] > 60 > rules['stone'] and rules['moon'] > rules['land'] * 1.5 and rules['swim'] > 330 and rules['burn'][0] == 1 and rules['burn'][1] > 130
    assert not errors, errors
    browser.close()
print('Lugares ocultos correctos')
