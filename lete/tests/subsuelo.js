// Sin teletransportar a Lía. Se llega al Invernadero por el río antes de abrir la reja.
function cuenca() {
  const pos = () => p.x + (area ? 2120 : 0)
  const check = (v, s) => {
    if (!v) throw Error(JSON.stringify([s, scene, area, pos(), p.y, p.hp, p.crawl, p.dive, interact()?.[0]]))
  }
  function step(input='', n=1) {
    for(let i=0;i<n;i++) {
      for (const k of Object.keys(keys)) if (!input.includes(k)) keys[k]=false
      for (const k of input) if (!keys[k]) tap(k)
      update()
      pressed={}
      check(scene==='play','interruption')
    }
  }
  function walk(target,extra='') {
    const d=pos()<target?1:-1
    for (let t=0;t<900 && (target-pos())*d>9;t++) step((d>0?'d':'a')+extra)
    step('',9)
    check(abs(pos()-target)<36,'path '+target)
  }
  const use = () => {step('e');step()}
  const lift = () => {use(); step('',148);check(!p.hoist,'cabin')}
  check(subsuelo.inside() && p.camp===0,'new game')
  step('',50);draw()
  walk(-715,'j')
  check(historia.told.has('muro'),'crystals')
  step('a',12)
  check(pos()>=-724,'low ceiling')
  walk(-875,'s');draw()
  walk(-1120,'s')
  walk(-1780,'j')
  check(subsuelo.gathered()===1,'west')
  walk(-1520,'j');use()
  check(biomas.at()?.n===1,'grutas');draw()
  use()
  check(subsuelo.inside(),'return to the same cave')
  walk(-1010)
  step('d',24)
  check(pos()<=-995,'low ceiling from west')
  walk(-650,'s')
  walk(310);step('s',160)
  check(p.dive && p.y>3150,'dive')
  walk(2210);draw()
  check(subsuelo.gathered()===2 && !historia.told.has('contrapeso'),'underground')
  walk(4240);step('w',163);step()
  check(!p.dive && p.ground,'surface')
  walk(4520);use()
  check(historia.told.has('vapor'),'valve')
  walk(6040,'j')
  check(subsuelo.gathered()===3 && life()===6,'east')
  walk(5790,'j');use()
  check(biomas.at()?.n===3,'fragua')
  use()
  walk(3650,'j');lift()
  check(!p.under && area===1,'garden')
  // Pasarela de la superficie, sin saltar ni cambiar de pantalla.
  walk(2340,'j')
  const hp=p.hp
  walk(1970,'j')
  check(!area && fade===0 && p.hp>=hp,'bridge')
  walk(2310,'j')
  check(area===1 && fade===0,'reverse bridge')
  walk(810,'j');lift()
  walk(1420);use()
  check(historia.saved().told.includes('jardinRaiz') && p.guard>=1,'garden of seeds')
  return [life(),subsuelo.gathered(),historia.saved().told.includes('vapor')]
}
function contrapeso() {
  const go=(s,n)=>{for(let i=0;i<n;i++){
    for(const k of Object.keys(keys)) if (!s.includes(k)) keys[k]=false
    for(const k of s) if(!keys[k]) tap(k)
    update();pressed={}
  }}
  go('d',208)
  draw()
  if (!historia.told.has('contrapeso') || p.x<2490) throw Error('cart '+p.x)
  for(let n=0;n<410 && p.x>820;n++) go('a',1)
  go('',8)
  if (interact()?.[0]!=='Subir a la Ciudad') throw Error('city '+p.x)
  go('e',1);go('',152)
  if (p.y!==590 || p.under) throw Error('cabin')
  go('e',1);go('',152)
  return [p.under,p.y,!!historia.saved().told.includes('contrapeso')]
}
