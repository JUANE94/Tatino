// Recorre las galerías con los controles de Lía, sin moverla por código.
function pilot(i) {
  bells=i
  for(let n=0;n<i;n++) historia.told.add('don'+n)
  // Cada galería exige el motor anterior y el don de su vigía.
  tap('e');update();pressed={}
  if(scene!=='linea') throw Error('entrada '+[scene,area,p.x,p.y])
  for(let n=0;n<i;n++) tap('d')
  tap('enter')
  let log=[],frames=0
  function report(){log.push([Math.round(p.x),p.y,p.hp,linea.total()])}
  function go(next, n = 1) {
    for (let i = 0; i < n; i++) {
      frames++
      for (const k of Object.keys(keys)) if (!next.includes(k)) keys[k] = false
      for (const k of next) if (!keys[k]) tap(k)
      update()
      pressed = {}
    }
  }
  const fail = s => {throw Error(JSON.stringify([s,i,scene,p.x,p.y,p.hp,p.vy,clock,boss?.stage,boss?.hp,log.slice(-3)]))}
  const check = (v, s) => {if(!v)fail(s)}
  function stand(x, y, jump = false, dash = false, twice = false) {
    let air = !p.ground, second = false, used = false
    for (let t = 0; t < 180; t++) {
      if(scene==="story")tap("enter")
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
  const twice = (x,y) => stand(x,y,true,false,true)
  const dash = (x,y) => stand(x,y,true,true)
  function ride(y){
    go('');go('e');go('',117)
    check(p.ground && p.y===y,'lift')
  }
  go('',43)
  check(linea.current()?.rail===i,'gallery')
  const q=linea.current()
  if(i===0){
    stand(370,590); leap(530,495);leap(517,382);leap(322,268)
    stand(530,382);leap(747,407);stand(865,407);leap(1060,590)
  }else if(i===1){
    leap(299,475);leap(463,362);stand(522,362);leap(696,269);stand(886,590)
  }else{
    twice(165,367);twice(366,161);twice(185,0)
    stand(448,161);stand(672,374);leap(928,590)
  }
  stand(1190,590);ride(q.top)
  // Regreso a pie y llamada de la cabina desde el andén opuesto.
  go('s');stand(1190,590)
  check(interact()?.[0]==='Llamar cabina','call')
  go('e');go('',117)
  check(interact()?.[0]==='Subir','called')
  ride(q.top)
  if(i===0){
    stand(1325,-80);leap(1490,-178);stand(1580,-178);leap(1740,-271);stand(1833,-271)
    leap(1990,-377);go('s');stand(2050,-80)
  }else if(i===1){
    stand(1310,-210);leap(1530,-105);leap(1780,6);leap(1940,-110);leap(1930,-225)
    leap(2090,-340);go('s');stand(2050,-110)
  }else{
    stand(1330,-335);twice(1550,-470);stand(1640,-470);twice(1840,-660)
    stand(2030,-335)
  }
  check(historia.told.has('rele'+i),'relay')
  if(i===0){
    stand(2200,-80);leap(2390,-177);stand(2470,-177);leap(2670,-80)
  }else if(i===1){
    stand(2210,-110);dash(2600,-210)
  }else{
    stand(2220,-335);twice(2460,-530);leap(2670,-335)
  }
  stand(2770,q.top);ride(590)
  if(i===0){
    stand(2990,590);leap(3160,502);leap(3160,375);stand(3230,375);leap(3420,261)
  }else if(i===1){
    leap(2950,476);leap(3130,375);stand(3220,375);leap(3440,307)
  }else{
    stand(3010,590);twice(3270,366);twice(3500,138)
  }
  go('s');stand(3790,590)
  check(linea.total()===3*(i+1),'gears')
  go('e');go('')
  check(scene==='story','motor')
  tap('enter')
  check(scene==='linea','map')
  check(q.land.some(([x,y,w]) => x===1370 && y===590 && w>=1230),'bridge')
  tap('enter');go('',45)
  check(!biomas.at() && !area,'return')
  return [i,p.hp,linea.total(),frames]
}
