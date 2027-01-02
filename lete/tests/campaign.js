function campaign(finalChoice) {
  let log = [],
    route = []
  function report() {
    log.push([
      route.length,
      scene,
      area,
      Math.round(p.x),
      Math.round(p.y),
      p.hp,
      p.ground,
      boss?.hp,
      boss?.stage,
      bells,
    ])
  }
  function go(next, n = 1) {
    for (let i = 0; i < n; i++) {
      route.push(next)
      for (const k of Object.keys(keys)) if (!next.includes(k)) keys[k] = false
      for (const k of next) if (!keys[k]) tap(k)
      update()
      pressed = {}
    }
  }
  function walk(x, key = 'dj') {
    for (let j = 0; j < 320 && scene === 'play' && (key.includes('d') ? p.x < x : p.x > x); j++) go(key)
    report()
  }
  // Traverse each chamber with the game's own controls, including the three duels.
  function chamber(i) {
    const fail = s => {throw Error(JSON.stringify([s,i,scene,p.x,p.y,p.hp,p.vy,clock,boss?.stage,boss?.hp,log.slice(-3)]))}
    const check = (v, s) => {if(!v)fail(s)}
    check(vigias.current()?.chamber === i,'entry')
    function stand(x, y, jump = false, dash = false, twice = false) {
      let air = !p.ground, second = false, used = false
      for (let t = 0; t < 180; t++) {
        if(scene==='story')go('e')
        if(scene!=='play')fail('stop '+x)
        if((!jump || air) && abs(p.x-x)<12 && p.ground && p.y===y) {
          go('', 6)
          if (scene==='story')go('e')
          report()
          return
        }
        let k = (p.x < x - 8 ? 'd' : p.x > x + 8 ? 'a' : '')+'j'
        if (jump && (!air || p.vy<0 || p.dash)) k+='w'
        if (twice && air && !second && p.vy>=1) {k+='w';second=true}
        if (dash && !used && (!jump || (air && p.vy>=-3)) && !p.dashWait) {k+='k';used=true}
        go(k)
        if (!p.ground)air=true
      }
      fail('land '+x+' y '+y)
    }
    const leap = (x,y) => stand(x,y,true)
    if(i===0) {
      stand(361,590); leap(573,500);stand(648,500)
      leap(840,397);leap(1060,290)
    } else if(i===1) {
      stand(325,590);stand(553,590,false,true);stand(609,590)
      stand(951,590,true,true)
      stand(1098,590);go('s');stand(1098,836)
    } else {
      stand(327,590);leap(533,545)
      leap(841,164)
      stand(1205,15,true,false,true)
    }
    go('e');go('')
    check(historia.told.has('llave'+i),'lever')
    if(i===0) {
      stand(1250,590);leap(1420,590);leap(1660,526);leap(1890,590)
    } else if(i===1) {
      leap(1322,729);leap(1486,590);leap(1684,492);leap(1890,590)
    } else {
      stand(1516,590);stand(1900,590,true,true)
    }
    stand(2115,590)
    check(historia.told.has('faro'+i),'beacon')
    if(i===0){
      leap(2320,487);stand(2406,487);leap(2610,381);leap(2800,282)
      stand(2950,590);leap(3175,488);leap(3405,401);leap(3650,590)
    }else if(i===1){
      leap(2330,490);stand(2520,385,true)
      leap(2530,385);go('s');stand(2535,590)
      stand(2750,590,false,true);stand(3070,590,true,true)
      stand(3222,590);leap(3430,506);leap(3640,590)
      stand(3880,590,false,true)
    }else{
      leap(2330,490);stand(2700,316,true,false,true);leap(2860,280);leap(3110,38)
      go('s');stand(3150,590)
      stand(3580,491,true,false,true);stand(3640,491);stand(3880,590,false,true)
    }
    walk(4150)
    check(scene==='charla','challenge')
    draw()
    go(['escape'])
    check(!!boss,'guardian')
    let phase=false
    for(let n=0; n<3000 && scene==='play' && boss;n++){
      const dx=boss.x-p.x
      let k=(abs(dx)>68 ? (dx>0?'d':'a'):'')+'j'
      if(boss.stage==='warning' && boss.t<10){
        if(boss.action==='beam')k='dk'
        else k+='w'
      }
      if(p.vy<0)k+='w'
      if(boss.enraged)phase=true
      go(k)
    }
    check(!boss && scene==='charla' && phase,'duel')
    draw()
    go(['escape'])
    check(vigias.has(i) && scene==='story','gift')
    go('');go('e')
  }
  historia.forget()
  scene = 'title'
  // Start directly in the hollow. The prologue at the tree is optional.
  go('e')
  if (!subsuelo.inside() || scene!=='play') throw Error('roots')
  go('')
  go('e')
  for (let i = 0; i < viaje.pages; i++) {
    if (scene !== 'prologo' || viaje.page !== i) throw Error('no prologue ' + scene)
    go('', 20)
    draw()
    go('e')
  }
  const travel = (n) => {
    if (scene !== 'viaje' || viaje.chapter() !== n) throw Error('no journey ' + [scene, viaje.chapter(), n])
    go('', 90)
    draw()
    go('e')
  }
  if (!subsuelo.inside() || scene!=='play') throw Error('prologue reset the game')
  go('');go(['tab']);draw();go(['d']);travel(0)
  walk(823,'a')
  go('',10);go('e');go('',160)
  if (p.under || p.y!==590) throw Error('city lift')

  walk(1490)
  go('dwj', 39)
  walk(1980)
  for(let t=0;t<70 && area===0;t++)go('dj')
  if (area!==1 || scene!=='play' || fade)throw Error('surface connection')
  go('', 5)
  walk(423)
  go('dwj', 29)
  walk(700)
  go('dwj', 29)
  walk(1600)
  go('dwj', 29)
  walk(1870)
  go('dwj', 29)
  walk(2370)
  go('', 14)
  report()
  go('e')
  chamber(0)
  if (area!==1 || scene!=='play') throw Error('garden bell')
  go('', 32)
  for(let t=0;t<560 && area===1;t++)go('aj')
  if(area!==0 || scene!=='play')throw Error('walk back to city')
  report()
  walk(791, 'a')
  go('aw', 15)
  go('awk', 13)
  walk(189, 'a')
  go('', 10)
  go('e')
  chamber(1)
  if (area!==0 || scene!=='play') throw Error('city bell')
  go('', 33)
  report()
  walk(1100, 'd')
  go('', 10)
  go('e')
  chamber(2)
  go('', 2)
  // The Refuge: the prisons have their own test, so here the titans are already free.
  if (!historia.inRefuge() || scene !== 'charla') throw Error('no refuge ' + JSON.stringify([scene, bells, area, p.x, p.y, p.hp, log]))
  go(['escape'])
  if (vigias.letters() !== 3 || !vigias.lifeBonus()) throw Error('missing letter')
  if (finalChoice) {
    walk(464, 'd')
    go('', 6)
    go('e')
    if (scene !== 'charla') throw Error('no mail')
    go(['escape'])
    go('e')
    go('', 2)
    if (!p.lumbre || !historia.saved().told.includes('lumbre')) throw Error('no companion')
    shots.push({x:p.x,y:p.y-42,vx:0,vy:0,t:5})
    const before = p.hp
    go('')
    if (p.hp !== before || p.lumbre.cool !== 480) throw Error('no interception')
  }
  for (const n of [0, 1, 2]) historia.freed.add(n)
  walk(1770, 'd')
  go('', 10)
  go('e')
  if (scene !== 'charla') throw Error('no council ' + scene)
  go(['escape'])
  travel(4)
  go('', 36)
  report()
  for (let i = 0; boss && i < 3000 && scene === 'play'; i++) {
    const dx = boss.x - p.x
    let m = (abs(dx) > 110 ? (dx > 0 ? 'd' : 'a') : '') + 'j'
    if ((boss.stage === 'aim' && boss.t < 12) || boss.stage === 'rush') {
      m += 'w'
      if (boss.stage === 'rush' && abs(dx) < 160) m += 'k'
    }
    if (boss.stage === 'stars' || boss.stage === 'fall') {
      const pos = boss.marks[0],
        dir = pos > 640 ? -1 : 1
      if (dir * (p.x - pos) < 99) m = (dir === 1 ? 'd' : 'a') + 'j'
      else m = 'j'
    }
    go(m)
    if (i % 70 === 0) report()
  }
  report()
  if (cleared) {
    walk(640, p.x > 640 ? 'a' : 'd')
    go('', 17)
    go('e')
    go('', 20)
    report()
    go(finalChoice ? 'd' : 'a')
    go('e')
    report()
  }
  return { log, scene, ending, bells, cleared }
}
