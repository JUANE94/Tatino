// La línea de servicio. Los andenes son lugares del mundo y sólo las conexiones
// descubiertas viajan en la partida guardada. La posición de cada cabina es local.
const linea = (() => {
  const brass = '#ffc579', light = '#a4ffef', purple = '#dfafff'
  const routes = [
    {
      name: 'Colmena de Ámbar', hue: brass, area: 0, top: -80,
      story: 'Los polinizadores de cobre siguen trabajando. Su miel mantiene en marcha los motores del invernadero.',
      power: 'Aguijón', effect: 'El primer corte en el aire inflige dos puntos de daño extra por salto.',
      floors: [[0,590,400],[474,495,180],[720,407,195],[960,590,410],
        [1030,-80,325],[1410,-178,194],[1680,-271,181],[1890,-80,348],[2320,-177,186],[2600,-80,335],
        [2600,590,420],[3110,502,190],[3370,590,580]],
      side: [[465,382,136],[246,268,165],[1880,-377,184],[3110,375,148],[3330,261,175]],
      pieces: [[317,203],[1990,-437],[3420,198]],
      mobs: [[556,450,0],[865,407,0],[1520,-190,0],[2130,-80,1],[2440,-220,0],[3180,453,0],[3530,590,1]],
    },
    {
      name: 'Mina del Leviatán', hue: light, area: 0, top: -210,
      story: 'El esqueleto quedó al descubierto al vaciar el mar. Los mineros clavaron en sus costillas los raíles de la línea nueve.',
      power: 'Coraza de nácar', effect: 'Entras con un escudo. Con Piel de mármol, entras con dos.',
      floors: [[0,590,430],[745,590,630],[1025,-210,320],[1440,-105,190],[1710,6,185],
        [1880,-110,355],[2530,-210,390],[2600,590,445],[3370,590,580]],
      side: [[168,475,176],[380,362,157],[640,269,133],[1830,-225,175],[1990,-340,179],
        [2870,476,155],[3085,375,158],[3345,307,180]],
      pieces: [[708,205],[2086,-403],[3440,247]],
      mobs: [[330,590,1],[700,244,0],[890,590,1],[1530,-105,1],[2050,-110,1],[2630,-255,2],[2980,590,1],[3470,590,1]],
    },
    {
      name: 'Observatorio lunar', hue: purple, area: 1, top: -335,
      story: 'Aquí se calculaba la hora del amanecer. Una astrónoma dejó el telescopio apuntando al primer cielo que verían sus nietos.',
      power: 'Pulso astral', effect: 'Cada cuarto impacto del sable libera una onda que hiere también a los enemigos cercanos.',
      floors: [[0,590,380],[555,374,176],[900,590,470],[1020,-335,330],[1485,-470,180],
        [1890,-335,351],[2410,-530,138],[2610,-335,320],[2590,590,456],[3190,366,175],[3420,590,530]],
      side: [[80,367,144],[312,161,178],[119,0,158],[1770,-660,180],[2140,-566,135],[3420,138,169]],
      pieces: [[194,-61],[1840,-720],[3500,76]],
      mobs: [[384,99,2],[644,348,2],[994,590,1],[1548,-500,0],[2120,-388,2],[2490,-591,0],[2840,518,2],[3510,535,2]],
    },
  ]
  const kinds = [
    ['Avispón', 'Salta cuando fije la trayectoria de su aguijón.', brass],
    ['Bastión', 'Rompe la coraza con el tercer golpe o ataca por detrás.', light],
    ['Oráculo', 'Sal de la columna marcada y acércate cuando baje.', purple],
  ]
  const stops = ['Ciudad', 'Invernadero', 'Refugio', 'Vivero', 'Bombeo', 'Archivo']
  const places = [930, 1230, 1954, 2050, 2050, 2050]
  const found = key => historia.told.has(key)
  const mark = key => historia.told.add(key)
  const fixed = i => found('motor' + i)
  const collected = i => [0,1,2].filter(j => found('resina' + i + j)).length
  const total = () => collected(0) + collected(1) + collected(2)
  const power = i => !trial && collected(i) >= 2
  const current = () => !trial && biomas.at()?.rail !== undefined ? biomas.at() : null
  const at = () => {
    if (trial || boss || encargos.active() || current()) return -1
    if (vigias.current()) return 3 + vigias.current().chamber
    if (historia.inRefuge()) return 2
    return !biomas.at() && area < 2 ? area : -1
  }
  function access(n) {
    if (n < 3) return n === 0 || (fixed(n - 1) && vigias.has(n - 1))
    if (n === 3) return true
    if (n === 4) return fixed(0) || found('anden1') || bells > 0
    if (n === 5) return vigias.has(2)
    return found('anden' + (n - 3)) || flagBeacon(n - 6)
  }
  const flagBeacon = i => found('faro' + i) || vigias.has(i)
  function locked(n) {
    if (n === 1 || n === 2) return !fixed(n - 1) ? 'Reconecta ' + routes[n - 1].name : 'Vence a ' + vigias.chambers[n - 1].who
    if (n === 4) return 'Repara la Colmena o visita el invernadero'
    if (n === 5) return 'Vence al Archivista'
    return 'Enciende el primer faro de esta cámara'
  }
  let panel = null, trip = null, pulse = null
  function reset() {
    panel = trip = pulse = null
    if (power(1)) p.guard = max(arsenal.knows('marmol') ? 2 : 1, p.guard)
  }
  function enter(i, resume = false) {
    const src = routes[i]
    const tiles = [...src.floors, ...src.side]
    const q = { ...src, rail:i, n:20+i, w:3950, tiles, land:tiles, hunters:[], prizes:[], voices:[],
      image:vida.images.linea, flavor:src.area, look:biomas.places[[3,1,2][i]].look,
      lifts:[1190,2770].map((x,j) => ({x, y:j ? src.top : 590, top:src.top, motion:null})) }
    if (fixed(i)) tiles.push([1370,590,1240])
    q.relayY = src.floors.find(([a,,w]) => a <= 2040 && a+w >= 2040)[1]
    const [x,y] = resume && found('rele' + i) && !fixed(i) ? [2040,q.relayY] : [156,590]
    biomas.visit(q, x)
    Object.assign(p, {y, safe:[x,y], inv:48})
    viewY = cameraTarget()
    foes = src.mobs.map(([x,y,type], j) => {
      const hp = [3,5,4][type] + (i === 2 ? 1 : 0)
      return { x,y,ox:x,oy:y,dir:-1,phase:17*j,fly:type!==1,hp,max:hp,automata:type,hit:0,cool:45,wind:0,attack:0 }
    })
    historia.save()
  }
  const cabinNear = q => q.lifts.find(a => abs(a.x - p.x) < 90 && (p.y === a.top || p.y === 590))
  function drive(a, ride) {
    const dest = ride ? (p.y === 590 ? a.top : 590) : p.y
    a.motion = { ride, from:a.y, dest, tick:0 }
    if (ride) {
      p.x = a.x
      p.slash = p.vx = p.vy = p.dash = 0
      p.inv = 39
    }
    note(126, 0.6, 0.18, 'triangle', 0, 70)
  }
  function interact() {
    if (trial || !p.ground || boss || trip) return
    const n = at(), q = current()
    if (n >= 0 && p.y === 590 && abs(p.x - places[n]) < 64)
      return ['Red de ascensores', () => open(n + 3)]
    if (!q) return
    const i = q.rail
    const a = cabinNear(q)
    if (a && !a.motion) {
      const here = a.y === p.y
      return [!here ? 'Llamar cabina' : p.y === 590 ? 'Subir' : 'Bajar', () => drive(a, here)]
    }
    if (p.y === 590 && abs(p.x - 156) < 86) return ['Red de ascensores', () => open(i)]
    if (p.y === 590 && abs(p.x - 3790) < 104) {
      if (fixed(i)) return ['Red de ascensores', () => open(i)]
      if (!found('rele' + i)) return
      return ['Reconectar la línea', () => {
        mark('motor' + i)
        q.tiles.push([1370,590,1240])
        p.hp = life()
        chime()
        historia.save()
        read([q.name, q.story, ['Atajo abierto al invernadero. El puente inferior ya está desplegado.', 'El puente inferior vuelve a funcionar. Bronce puede abrirte el paso al Observatorio.', 'Los tres motores vuelven a girar. Las galerías están conectadas.'][i]], () => open(i))
      }]
    }
  }
  function open(n) {
    if (n >= 3) mark('anden' + (n-3))
    arsenal.gather()
    historia.save()
    panel = { source:n, selected:n < 3 ? 3 : 0, book:false }
    keys = {}
    scene = 'linea'
  }
  function close() {
    panel = null
    scene = 'play'
    keys = {}
    pressed = {}
  }
  function depart(n) {
    if (!access(n) || panel.source === n) return note(110, 0.25)
    close()
    trip = { n, tick:0, x:p.x, y:p.y }
    p.inv = 48
    p.slash = p.dash = p.vy = p.vx = 0
    note(85, 0.58, 0.19, 'triangle', 0, 250)
  }
  function arrive(n) {
    trip = null
    if (n < 3) enter(n)
    else if (n === 5) historia.enterRefuge(places[2])
    else if (n < 5) room(n-3, places[n-3])
    else {
      const i = n - 6
      // Un viaje a una cámara ya terminada nunca concede otra vez su don.
      mark('llave' + i)
      mark('faro' + i)
      vigias.enter(i, false, places[n-3])
    }
    p.inv = 48
    historia.save()
    chime()
  }
  // El desplazamiento y la colisión avanzan en la simulación, nunca en el dibujo.
  function move() {
    if (trial) return false
    if (trip) {
      const t = ++trip.tick
      p.y = trip.y - 7 * t * t / 24
      fade = clamp((t - 17) / 23, 0, 1)
      if (t >= 40) arrive(trip.n)
      return true
    }
    if (pulse && --pulse.t <= 0) pulse = null
    const q = current()
    let aboard = false
    if (q) for (const a of q.lifts) {
      const m = a.motion
      if (!m) continue
      const t = ++m.tick / 112
      a.y = m.from + (m.dest-m.from) * (t*t*(3-2*t))
      if (m.ride) {
        p.x = a.x
        p.y = a.y
        p.ground = aboard = true
        p.inv = 39
      }
      if (m.tick % 12 === 0) note(82, 0.12, 0.06, 'triangle', 0, 55)
      if (t >= 1) {
        a.motion = null
        a.y = m.dest
        if (m.ride) p.safe = [p.x,p.y]
        chime()
      }
    }
    return aboard
  }
  function step() {
    if (trial || trip) return
    if (p.ground) p.sting = false
    const n = at()
    if (n > 0 && p.y === 590 && abs(p.x - places[n]) < 95 && !found('anden'+n)) {
      mark('anden'+n)
      historia.save()
    }
    const q = current()
    if (!q) return
    const i = q.rail
    // El paso inferior acaba en una reja. Una caída desde la pasarela
    // superior conserva la trayectoria hasta el fondo del pozo.
    if (!found('rele'+i)) {
      if (p.y < 240) p.x = min(p.x, 2310)
      else if (p.x < 1400) p.x = min(p.x, 1360)
      else if (p.x > 2520) return damage(p.x,true)
    }
    if (!found('rele'+i) && abs(p.x - 2050) < 124 && p.ground && p.y === q.relayY) {
      mark('rele'+i)
      p.hp = life()
      historia.save()
      chime()
      guia.say('Relé conectado   ·   Punto de control', 125)
    }
    if (p.y > 920) return damage(p.x,true)
    q.pieces.forEach(([x,y], j) => {
      const id = 'resina' + i + j
      if (found(id) || hypot(x-p.x,y-p.y+52) > 61) return
      mark(id)
      const count = collected(i)
      p.hp = life()
      burst(x,y,q.hue,29)
      chime()
      historia.save()
      if (count === 2) read([q.power, q.effect, 'Habilidad permanente   ·   Consulta la red en cualquier andén.'], () => scene='play')
      else if (total() === 9) read(['El corazón de la línea', 'Las nueve piezas encajan en el interior de tu máscara.', 'Tu vida máxima aumenta en dos.'], () => scene='play')
      else guia.say('Engranaje   ·   ' + count + ' / 3', 140)
    })
  }
  // El ataque se decide al comenzar el aviso. La marca deja de seguir a Lía.
  function enemy(e) {
    if (e.hit) e.hit--
    const n = e.automata, dx = p.x-e.x, dy = p.y-e.y
    if (abs(dx) > 825 || abs(dy) > 550) {
      e.wind = e.attack = 0
      e.x = e.ox
      e.y = e.oy
      return
    }
    if (e.attack) {
      const t = 1 - --e.attack / e.duration
      if (n === 0) {
        const path = sin(PI * t)
        e.x = e.fromX + (e.tx - e.fromX) * path
        e.y = e.fromY + (e.ty - e.fromY) * path
        if (hypot(p.x - e.x, p.y - e.y) < 52) damage(e.x)
      } else if (n === 1) {
        if (t < 0.4 && abs(dx)<121 && abs(dy)<82 && dx*e.dir>-28) damage(e.x)
      } else {
        e.y = e.oy + 38 * sin(PI * t)
        if (t < 0.25 && abs(p.x-e.tx) < 40 && abs(p.y-e.ty) < 135) damage(e.tx)
      }
      if (!e.attack) e.cool = 65
      return
    }
    if (e.wind) {
      if (!--e.wind) {
        e.attack = e.duration = [52,56,72][n]
        e.fromX = e.x
        e.fromY = e.y
        note(184, 0.19, 0.13, 'triangle', 0, 68)
      }
      return
    }
    if (e.cool) e.cool--
    e.dir = dx < 0 ? -1 : 1
    if (e.fly) {
      e.x = e.ox + 48 * sin(clock * 0.037 + e.phase)
      e.y = e.oy + 14 * sin(clock * 0.062 + e.phase)
    } else e.x = clamp(e.x + e.dir * (abs(dx)>68 ? 0.82 : 0), e.ox - 48, e.ox + 48)
    if (!e.cool && abs(dx) <= [415,123,490][n] && abs(dy) < (e.fly ? 255 : 86)) {
      e.wind = [45,38,53][n]
      e.tx = p.x
      e.ty = p.y
      note(474, 0.22, 0.07, 'triangle', 0, 870)
      if (!found('observado'+n)) {
        mark('observado'+n)
        guia.say(kinds[n][0] + '   ·   ' + kinds[n][1], 154)
      }
    }
  }
  function blocks(e) {
    if (e.automata !== 1 || e.attack || (p.x-e.x)*e.dir < 0 || p.chain === 3 || arsenal.has.arm === 1) return false
    burst(e.x + e.dir * 38, e.y - 42, brass, 8)
    note(863, 0.24)
    return true
  }
  function bonus(e) {
    let extra = 0
    if (power(0) && !p.ground && !p.sting) {
      p.sting = true
      extra = 2
      burst(e.x,e.y-50,brass,14)
    }
    if (power(2)) {
      p.resonance = ((p.resonance || 0) + 1) % 4
      if (!p.resonance) {
        pulse = { x:e.x, y:e.y-55, t:23 }
        for (const o of foes)
          if (o !== e && o.hp > 0 && hypot(o.x-e.x,o.y-e.y) < 215) harm(o,3)
        extra += 3
      }
    }
    return extra
  }
  function sprite(n, x, y, d, scale, turn = 0) {
    const [sx,sy,w,h,width,height] = [
      [701,6,593,534,110,99], [0,635,673,500,118,86], [760,548,464,651,82,115],
    ][n]
    push(x,y,-d * scale,scale,turn)
    c.drawImage(vida.images.tornos,sx,sy,w,h,-width/2,-height,width,height)
    pop()
  }
  function render(e) {
    const n = e.automata
    if (n === undefined) return false
    const hue = kinds[n][2]
    const tilt = n === 0 ? sin(clock * 0.12 + e.phase)*0.1 : n === 1 && e.attack ? e.dir * 0.16 : 0
    glow(e.x, e.y-46, 75, hue, e.wind ? 0.64 : 0.18)
    sprite(n,e.x,e.y,e.dir,1,tilt)
    if (e.hit) star(e.x,e.y-45,e.hit*3,ivory)
    return true
  }
  function warning(e) {
    const n = e.automata
    if (n === undefined) return
    if (e.wind) star(e.x,e.y-97,14+4*sin(clock*0.4),rose)
    if (n === 0 && e.wind) {
      for (let j=0; j<11; j++) {
        const t = (j + (clock % 12)/12)/11
        oval(e.x+(e.tx-e.x)*t,e.y-42+(e.ty-e.y)*t,3,3,rose,ink,1)
      }
      star(e.tx,e.ty-40,11,ivory)
    }
    if (n === 1 && (e.wind || e.attack > 33)) {
      oval(e.x+e.dir*60,e.y-3,65,11,'#ff496445',rose,1.8)
      if (e.attack) {
        push(e.x, e.y-8, e.dir, 1)
        art('M0 0Q82 -14 136 -72Q112 -12 0 0Z',light)
        pop()
      }
    }
    if (n === 2 && (e.wind || e.attack > 54)) {
      const x = e.tx, y = e.ty
      rect(x-38,y-360,76,460,grad(x-38,0,x+38,0,'#dcd0ff10',e.wind ? '#fc77c06b' : ivory,'#dcd0ff10'))
      for (const s of [-1,1]) line(x+38*s,y-360,x+38*s,y+100,e.wind ? rose : purple,2)
      oval(x,y,46,9,'#a0345677',rose,2)
    }
    if (e.hp < e.max) {
      rect(e.x-31,e.y-129,62,7,ink)
      rect(e.x-30,e.y-128,60*e.hp/e.max,5,kinds[n][2])
    }
  }
  function gear(x,y,r,turn,hue) {
    push(x,y,r/36,r/36,turn)
    oval(0,0,29,29,ink,hue,4)
    for (let i=0;i<12;i++) {
      c.rotate(PI/6)
      rect(-4,-37,8,7,hue)
      if (i%2) line(0,0,0,-27,hue,4)
    }
    oval(0,0,11,11,ink,hue,3)
    pop()
  }
  function cabin(x,y,r,angle,open) {
    push(x,y,r)
    glow(0,-95,149,open ? brass : light,0.27)
    c.drawImage(vida.images.tornos,48,0,580,570,-125,-218,250,246)
    gear(0,-174,25,angle,brass)
    for (const d of [-1,1]) glow(105*d,-95,23,brass,0.58)
    pop()
  }
  function shaft(a) {
    if (abs(a.x-cam-640) > 848) return
    const x = a.x, roof = a.top-291, spool = (a.y-a.top)/36
    for (const d of [-1,1]) {
      const left = x + d*105
      line(left,roof,left,590,ink,12)
      line(left+3,roof,left+3,590,'#987454',2)
      const off = (a.y * d % 20 + 20) % 20
      for (let h=roof+off;h<595;h+=20)
        oval(left,h,4,10,null,'#998362',2)
      gear(left,roof,32,spool*d,brass)
    }
    const weight = 590 - a.y + a.top - 65
    rect(x+127,roof,4,weight-roof,ink)
    rect(x+112,weight-15,33,78,ink)
    for (let j=0;j<5;j++) rect(x+115,weight+j*10,26,4,'#c89e59')
    for (const h of [590,a.top]) {
      oval(x-130,h-42,14,14,ink,brass,2)
      star(x-130,h-42,9,a.y === h ? light : rose)
    }
    cabin(x,a.y,1,spool,true)
  }
  function world() {
    if (trial) return
    if (pulse) {
      const r = (24-pulse.t)*9
      oval(pulse.x,pulse.y,r,r,null,purple,3)
      glow(pulse.x,pulse.y,r+2,purple,pulse.t/45)
    }
    const q = current(), n = at()
    if (trip) {
      cabin(trip.x,p.y,1,trip.tick/6,true)
      return
    }
    if (n >= 0) {
      const x = places[n], k = n === 2 ? 0.66 : n === 0 ? 0.52 : 0.85
      cabin(x,590,k,clock*0.012,false)
      return
    }
    if (!q) return
    for (const a of q.lifts) shaft(a)
    for (const x of [156,3790]) cabin(x,590,0.94,clock*0.008,true)
    const i = q.rail
    for (const [j,[x,y]] of q.pieces.entries()) if (!found('resina'+i+j)) {
      const v = y + 6*sin(clock*0.055+j)
      glow(x,v,73,q.hue,0.55)
      gear(x,v,25,clock*0.027,q.hue)
      star(x,v,11,ivory)
    }
    const y = q.relayY
    glow(2050,y-76,105,q.hue,0.48)
    halo(2050,y-76,54,q.hue,18)
    gear(2050,y-76,43,clock*0.01,found('rele'+i) ? light : brass)
    if (fixed(i)) {
      // Pasarela extendida. Las lámparas se encienden hacia el motor.
      for (let x=1370;x<2600;x+=123) {
        const h = 0.3 + 0.22*sin(clock*0.07-x/88)
        line(x,580,x+61,648,ink,13)
        line(x+61,648,x+123,580,ink,13)
        line(x,580,x+61,648,'#84604e',3)
        line(x+61,648,x+123,580,'#84604e',3)
        line(x,520,x,591,ink,9)
        line(x,529,x+123,529,'#241822',7)
        glow(x,518,45,q.hue,h)
        oval(x,518,5,8,ivory,q.hue,2)
      }
      line(1370,587,2600,587,brass,3)
    } else {
      for (let j=0;j<5;j++) line(1370,555+j*7,2600,555+j*7,'#1513268a',3)
      if (!found('rele'+i)) {
        for (let x=2330;x<2360;x+=10) line(x,q.relayY-725,x,q.relayY+40,ink,8)
        for (let h=q.relayY-612;h<=q.relayY;h+=68) gear(2340,h,26,clock*0.015,brass)
        rect(1360,243,13,353,'#271728')
        for (let k=0;k<8;k++) gear(1366,271+42*k,18,clock*0.018,brass)
      }
    }
  }
  function target(q) {
    if (fixed(q.rail)) return 'Puente abierto   ·   ' + collected(q.rail) + ' / 3'
    return found('rele'+q.rail) ? 'Reconecta el motor   ›' : 'Activa el relé superior'
  }
  function tip(q) {
    if (riding() || guia.showingNotice || interact() || arrival || !p.ground) return ''
    if (fixed(q.rail)) return p.y === 590 && p.x < 1300 ? 'El puente inferior une ambos andenes' : ''
    if (found('rele'+q.rail)) {
      if (p.y === 590 && p.x > 2600) return 'El motor está al final de la galería'
      if (p.x < 1300 && p.y === 590) return 'Vuelve a subir para llegar al motor'
      if (p.y < 240 && q.rail === 1 && p.x < 2240) return 'Salta y usa el Velo para cruzar la sima'
      return p.y < 240 ? 'Baja por el ascensor del este y arranca el motor' : ''
    }
    return p.y < 240 ? 'Pisa la plataforma del relé en el piso superior' : 'Sube en la cabina del este para llegar al relé'
  }
  function station(mx,my,big) {
    const n = at()
    if (n < 0) return
    const x = mx(places[n]), y = my(590)
    gear(x,y-(big ? 17 : 5),big ? 11 : 4,0,brass)
  }
  function chart(mx,my,big) {
    const q = current()
    if (!q) return
    const r = big ? 7 : 3
    for (const a of q.lifts) {
      line(mx(a.x),my(590),mx(a.x),my(a.top),brass,r/2)
      rect(mx(a.x)-r,my(a.y)-r,r*2,r*2,brass)
    }
    q.pieces.forEach(([x,y],j)=>{
      if (!found('resina'+q.rail+j)) star(mx(x),my(y),r*1.6,q.hue)
    })
    for (const x of [156,3790]) oval(mx(x),my(590),r,r,light)
    if (!found('rele'+q.rail)) star(mx(2050),my(q.relayY),r*2,rose)
  }
  // Selector de destino y guía de campo. Las mismas coordenadas se usan para
  // pintar las estaciones y para el puntero.
  function key(k) {
    if (k === 'escape' || k === 'q') return close()
    if (k === 'tab' || k === 'g' || k === 'i') {
      panel.book = !panel.book
      return
    }
    if (panel.book) {
      if (['e','enter','j'].includes(k)) panel.book = false
      return
    }
    if (['e','enter','j'].includes(k)) return depart(panel.selected)
    const delta = { a:-1, d:1, s:3, w:-3 }[k]
    if (delta) {
      panel.selected = (panel.selected+delta+9)%9
      note(460,0.12)
    }
  }
  function pointer(x,y) {
    if (y > 615) {
      if (x < 302) close()
      else if (x > 960) key('tab')
      else if (panel.book) key('tab')
      return
    }
    if (panel.book) return
    const col = floor((x-55)/390)
    if (col < 0 || col > 2 || abs(x-(250+col*390)) > 181) return
    const row = y>=120 && y<=370 ? 0 : abs(y-434)<32 ? 1 : abs(y-511)<32 ? 2 : -1
    if (row === -1) return
    panel.selected = col + 3*row
    key('enter')
  }
  function brief(s,x,y,size,color) {
    historia.wrap(s,326,size).forEach((l,j)=>marco.say(l,x,y+j*(size+5),size,color,{face:'Georgia',room:329}))
  }
  function card(i,x) {
    const q = routes[i]
    if (panel.book) {
      const [name,info,hue] = kinds[i]
      marco.plate(x,348,363,462,false,hue)
      glow(x,225,129,hue,0.38)
      sprite(i,x,282,-1,1.35)
      marco.headline(name,x,308,28)
      brief(info,x,349,19,ivory)
      marco.say(q.power,x,424,23,hue)
      brief(q.effect,x,462,18,ivory)
      marco.say(power(i)?'Activa':'Engranajes   '+collected(i)+' / 2',x,542,19,hue)
      return
    }
    const selected = panel.selected === i
    marco.plate(x,246,364,246,selected,q.hue)
    c.drawImage(vida.images.linea,0,i*540+3,971,533,x-174,133,348,146)
    rect(x-174,133,348,146,grad(0,133,0,279,'#040b1e11','#02041012','#06081dea'))
    if (!access(i)) rect(x-174,133,348,146,'#06081699')
    sprite(i,x,258,-1,1.08)
    marco.headline(q.name,x,294,23,340)
    marco.say(!access(i) ? locked(i) : panel.source===i ? 'Estás aquí' : fixed(i) ? 'Puente abierto' : 'Explorar',x,327,18,access(i)?q.hue:'#ffc3a0',{face:'Georgia',room:315})
    for (let j=0;j<3;j++) gear(x+(j-1)*32,353,10,0,found('resina'+i+j)?brass:'#566282')
  }
  function menu() {
    rect(0,0,1280,720,'#020619')
    glow(640,126,477,'#56859e',0.21)
    marco.headline(panel.book ? 'Autómatas y habilidades' : 'Red de ascensores',640,57,44)
    marco.say('Engranajes   ' + total() + ' / 9     ·     ' + (total()===9 ? '+2 de vida máxima' : 'Dos por galería desbloquean una habilidad'),640,99,19,brass,{face:'Georgia'})
    for (let i=0;i<3;i++) card(i,250+390*i)
    if (!panel.book) {
      stops.forEach((s,i)=>{
        const x = 250+390*(i%3), y = i<3 ? 434 : 511, n = i+3
        marco.plate(x,y,354,60,n===panel.selected,access(n)?light:'#646d81')
        marco.say(s,x,y-6,21,access(n)?ivory:'#9ca1b3')
        marco.say(!access(n)?'Sin conexión':panel.source===n?'Estás aquí':i<3?'Andén':'Primer faro',x,y+16,15,access(n)?light:'#beabb2',{face:'Georgia'})
      })
      const n = panel.selected
      const msg = !access(n) ? locked(n) : n === panel.source ? 'Estás en este andén' : n < 3 ? routes[n].story : 'Viajar a ' + stops[n-3]
      marco.say(msg,640,585,21,ivory,{room:1120,face:'Georgia'})
    }
    marco.pill('Volver',174,658,230,54,false)
    marco.say(panel.book ? 'Dos engranajes de la misma galería activan su poder' : touch ? 'Toca un destino para viajar' : mandos.device === 'mando' ? 'Cruceta   Elegir     ·     A   Viajar' : 'A / D / W / S   Elegir     ·     Intro   Viajar',640,658,19,ivory,{room:580})
    marco.pill((touch?'':mandos.device === 'mando'?'Y   ':'Tab   ') + (panel.book?'Destinos':'Guía de campo'),1092,658,276,54,true)
  }
  const riding = () => !!trip || current()?.lifts.some(a=>a.motion?.ride)
  return {current, riding, station, enter, routes, reset, total, interact, move, step, enemy, blocks, bonus, render, warning, world, chart, target, tip, key, pointer, menu}
})()
