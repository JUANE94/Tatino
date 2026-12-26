"""Criaturas: cada una avisa antes de su segundo ataque, el escudo se puede superar y las élites premian."""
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
        page.wait_for_function("typeof criaturas==='object' && typeof learn==='function'", polling=50)
        page.evaluate('learn()')
        return page

    page = open_page('index.html')
    print(page.evaluate("""()=>{
      const check=(ok,why)=>{if(!ok)throw Error(why)},done=[]
      const begin=(sea,seed=91)=>{mode='menu';practice=sea;held.clear();select(1,seed);route.shrine=0}
      for(const [kind,sea,far] of [['shade',0,90],['wing',0,60],['guard',0,90],['crab',1,120],['jelly',1,40],['nereid',1,120]]){
        const run1=(still)=>{
          begin(!!sea)
          const e=route.enemies.find(q=>q.kind===kind&&!q.elite),mate=route.enemies.find(q=>q!==e)
          route.enemies=[e,mate];mate.x=e.x+90;mate.left=mate.right=mate.x;mate.hp=20;mate.rest=mate.next=99999
          const k=criaturas.plans[kind],[warn,act]=criaturas.times[k];e.rest=0;e.next=1
          let early=0,hits=0,planned=0
          for(let i=0;i<300;i++){
            const plan=e.plan,before=plan?plan.t:0
            hero.x=still||!plan||before<warn-10?e.x-far*(i<2||still?1:1):hero.x-(hero.x>20?4:0)
            hero.y=kind==='wing'?e.home+45:Math.min(223,e.home);hero.vy=0;hero.inv=0
            const hp=hero.hp;advance();if(hero.hp<hp){hits++;if(before<warn)early++;hero.hp=hero.max}
            if(e.plan)planned++;else if(planned)break
            if(e.plan&&i%9===0)draw()
          }
          check(planned>=warn,'No plan: '+kind);check(!early,'Hurt during the warning: '+kind)
          return [e,mate]
        }
        const [,mate]=run1(true)
        if(kind==='nereid')check(mate.hp>20,'The song heals no one')
        done.push(kind)
      }
      // The shield: weak from the front, open from behind, broken by a counterattack.
      begin(false);const g=route.enemies.find(q=>q.kind==='guard')
      const cover=()=>{g.hp=g.max;g.dir=-1;g.plan={k:'ward',t:40,x:g.x,y:g.y}}
      cover();hero.x=g.x-30;let hp=g.hp;damageEnemy(g,20,true);check(hp-g.hp===5,'Shield')
      cover();hero.x=g.x+30;hp=g.hp;damageEnemy(g,20,true);check(hp-g.hp===20,'Back')
      cover();hero.x=g.x-30;hero.answer=60;hp=g.hp;damageEnemy(g,20,true);check(hp-g.hp>=38&&!g.plan,'Counterattack')
      // Elites: two per route, the same for the same seed, and they pay.
      for(const sea of [false,true])for(const seed of [1,91,4242]){
        const list=()=>{begin(sea,seed);return route.enemies.map(e=>+!!e.elite)}
        const a=list(),b=list();check(String(a)===String(b)&&a.reduce((x,y)=>x+y)===2,'Elites')
      }
      const e=route.enemies.find(q=>q.elite),coins=run.coins;hero.hp=20;damageEnemy(e,999);check(run.coins===coins+11&&hero.hp===28,'Reward')
      return done}"""))

    page = open_page('lete/index.html')
    page.wait_for_function("scene==='title'", polling=50)
    print(page.evaluate("""()=>{
      const check=(ok,why)=>{if(!ok)throw Error(why)},done=[]
      for(const [k,fly,elite] of [['leap',0,0],['ward',0,1],['dive',1,0],['fan',1,1]]){
        beginTrial(2);trial.active=true;const e=foes.find(q=>!!q.fly===!!fly);foes=[e];e.elite=!!elite;e.next=1;e.cool=0;if(k==='fan')e.turn='dive'
        const warn=criaturas.times[k][0];let planned=0,early=0
        for(let i=0;i<330;i++){
          p.x=e.ox-(k==='leap'?125:150);p.y=fly&&k==='dive'?e.oy+150:e.oy;p.vy=0;p.inv=0;p.hp=full();freeze=0
          const t=e.plan?.t||0;update();pressed={};if(p.hp<full()&&t<warn)early++
          if(e.plan){planned++;check(e.plan.k===k,'Other plan '+e.plan.k);if(i%9===0)draw()}else if(planned)break}
        check(planned>warn&&!early,k+' '+planned+' '+early);done.push(k)}
      for(const i of [0,2,4]){beginTrial(i);check(foes.filter(e=>e.elite).length===2,'Elites');}
      const e=foes.find(q=>q.elite&&!q.fly)||foes.find(q=>q.elite);p.hp=3;p.energy=0;e.plan=null;wound(e,99,e.x,e.y);check(p.hp===5&&p.energy===100,'Reward '+p.hp)
      const g=foes.find(q=>!q.fly&&q.hp);g.plan={k:'ward',t:30};g.dir=-1;p.x=g.x-90;let hp=g.hp;wound(g,1,g.x,g.y);check(g.hp===hp,'Shield');p.x=g.x+90;wound(g,1,g.x,g.y);check(g.hp===hp-1,'Back')
      return done}"""))
    assert not errors, errors
    browser.close()
print('Criaturas correctas')
