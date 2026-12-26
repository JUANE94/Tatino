"""Voces y percusión: se oyen, no saturan, responden a cada suceso y no alteran la partida."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools
import http.server
import shutil
import threading

root = Path(__file__).resolve().parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--autoplay-policy=no-user-gesture-required'])
    errors = []

    def open_page(path):
        page = browser.new_page(viewport={'width': 640, 'height': 360})
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script('window.requestAnimationFrame=()=>0')
        page.goto(f'http://127.0.0.1:{server.server_port}/{path}')
        page.wait_for_function("typeof voces==='object' && typeof learn==='function'", polling=50)
        page.evaluate('learn()')
        return page

    page = open_page('index.html')
    levels = page.evaluate("""async()=>{const out={},R=22050
      for(const n in voces.cast)for(const m in voces.moods){
        const a=new OfflineAudioContext(2,R*4,R),len=voces.voice(a,a.destination,n,m,0),d=(await a.startRendering()).getChannelData(0).slice(0,len*R)
        let peak=0,sum=0;for(const x of d){peak=Math.max(peak,Math.abs(x));sum+=x*x}
        out[n+' '+m]=[+peak.toFixed(2),+Math.sqrt(sum/d.length).toFixed(3)]}
      return out}""")
    for name, (peak, rms) in levels.items():
        assert 0.05 < peak < 0.8 and rms > 0.01, (name, peak, rms)
    print({k: v for k, v in levels.items() if 'aviso' in k or 'rugido' in k})

    print(page.evaluate("""async()=>{
      const check=(ok,why)=>{if(!ok)throw Error(why)},wait=ms=>new Promise(r=>setTimeout(r,ms))
      audio=new AudioContext();await audio.resume();muted=false;tunes=true
      const said=[],beats=[],voice=voces.speaker
      const osc=AudioContext.prototype.createOscillator;let made=0
      AudioContext.prototype.createOscillator=function(){made++;return osc.call(this)}
      const go=n=>{for(let i=0;i<n;i++){hero.hp=hero.max;hero.inv=9;advance()}}
      // The same run with and without sound ends in the same place.
      const run1=on=>{muted=!on;mode='menu';practice=false;held.clear();select(1,91);held.add('j');go(260);held.clear();const s=JSON.stringify([hero,route.enemies,run.seed,frame]);return s}
      const a=run1(false),b=run1(true);check(a===b,'Sound changes the run')
      mode='menu';select(1,91);level=0;route=null;resetFight();go(20);made=0
      boss.hp=boss.max/2;go(2);check(made>3,'No roar')
      musica.update();for(let i=0;i<60&&!0;i++){await wait(25);musica.update()}
      go(90);check(!boss.awe,'Endless roar');made=0
      for(let i=0;i<400&&made<2;i++){await wait(25);musica.update()}
      check(made>=2,'No drums '+made);const drums=made
      mode='pause';musica.update();made=0;for(let i=0;i<20;i++){await wait(25);musica.update()}
      check(!made,'Drums in the pause');mode='play'
      tunes=false;musica.update();made=0;for(let i=0;i<20;i++){await wait(25);musica.update()}
      check(!made,'Drums without music')
      return 'El asalto suena'}"""))

    page = open_page('lete/index.html')
    page.wait_for_function("scene==='title'", polling=50)
    print(page.evaluate("""async()=>{
      const check=(ok,why)=>{if(!ok)throw Error(why)},wait=ms=>new Promise(r=>setTimeout(r,ms))
      soundOn();await ac.resume()
      const osc=AudioContext.prototype.createOscillator;let made=0
      AudioContext.prototype.createOscillator=function(){made++;return osc.call(this)}
      const go=n=>{for(let i=0;i<n;i++){p.hp=full();p.inv=9;update();listen();pressed={}}}
      beginTrial(0);trial.active=true;const e=foes[0];p.x=e.x-200;p.y=e.y;listen();made=0;e.wind=30;listen();check(made>1,'No warning')
      made=0;wound(e,99,e.x,e.y);foes=foes.filter(f=>f.hp>0);made=0;listen();check(made>1,'No last voice')
      beginTrial(1);trial.active=true;go(5);music();for(let i=0;i<80&&!concert.source;i++)await wait(25)
      boss.hp=boss.max/2;for(let i=0;i<900&&!boss.awe;i++)go(1);check(boss.awe,'No roar');music();check(concert.volume===0.3,'The song does not hold its breath')
      go(80);made=0;for(let i=0;i<400&&made<2;i++){await wait(25);music()}
      check(concert.volume===1.06&&made>=2,'No drums '+made);const drums=made
      tap('escape');music();made=0;for(let i=0;i<20;i++){await wait(25);music()}
      check(!made,'Drums in the pause')
      return 'Ecos suena'}"""))
    assert not errors, errors
    browser.close()
server.shutdown()
print('Voces correctas')
