// Un solo eje de oeste a este. Cada barrio conserva sus coordenadas locales
// para que las puertas, cofres y partidas antiguas sigan siendo válidos.
const subsuelo = (() => {
  const seam = 2120, west = -2010, east = 6360, bed = 2300
  const mint = '#85ffe1', violet = '#d7afff', brass = '#ffc875', coal = '#050d21'
  const tunnels = [[-1520,1],[5790,3]]
  const camps = [[1420,'La raíz madre'],[-1160,'Cueva de las luciérnagas'],[3740,'La caldera'],[5430,'Fundición hundida']]
  const wells = [[810,'Ciudad'],[3650,'Invernadero']]
  const seeds = [[-1780,2332],[2210,3155],[6060,2228]]
  const vents = [2830,3120,3400,4910,5160]
  const open = () => !trial && !biomas.at() && area < 2
  const inside = () => open() && !!p?.under
  const off = () => area ? seam : 0
  const x = () => p.x + off()
  const mark = k => historia.told.add(k)
  const has = k => historia.told.has(k)
  const valid = i => Number.isInteger(i) && !!camps[i]
  const count = list => seeds.filter((_, i) => list.includes('brote'+i)).length
  const gathered = () => seeds.filter((_, i) => has('brote'+i)).length
  const wet = z => abs(z-310)<132 || abs(z-4240)<132
  const smooth = t => (1-cos(PI*clamp(t,0,1)))/2
  const ground = z => bed + 96*smooth((-z-620)/460) - 94*smooth((z-5320)/460)
  const bottom = z => 3260 - 165*smooth((z-2320)/420) + 165*smooth((z-3100)/400)
  const ceiling = z => 2860 + 92*sin(z/300)
  const tide = z => bed + 8 + 4*sin(z*0.05+clock*0.06)
  const name = () => p.dive ? 'Río de los ecos' : x() < 80 ? camps[1][1] : x()<2490 ? camps[0][1] : x()<4510 ? camps[2][1] : camps[3][1]
  const goal = () => p.hoist ? 'Pozo   ·   ' + p.hoist.name : 'Semillas   ' + gathered() + ' / 3'
  let cart, gate, steam, wake, lastPlace, report
  function populate(foe) {
    // La bomba de Bronce vuelve a dar corriente al puente levadizo.
    const street = zones[0].land
    const drawbridge = street.findIndex(tile => tile[3]==='drawbridge')
    if (bells===2 && drawbridge<0) street.push([365,590,390,'drawbridge'])
    if (bells<2 && drawbridge>=0) street.splice(drawbridge,1)
    // Conserva también a los enemigos del barrio vecino al cruzar el puente.
    for (const [,n] of tunnels) biomas.load(n)
    const side = 1-area, shift = side ? seam : -seam
    const others = side ? [[354,590],[877,403,true],[1450,590],[1710,451,true],[2350,590]] : bells ? [] : [[1380,590],[1830,508,true]]
    const first = foes.length
    for (const [a,b,f] of [...passages[side].hunters,...others]) foe(a+shift,b,f)
    for (const i of side ? [0,1] : [1]) {
      const e = foes[first+i]
      e.elite = true
      e.hp = e.max = e.fly ? 4 : 6
    }
    for (const [a,b] of [[-1400,2330],[-840,2280],[4650,2210],[5680,2110]]) foe(a-off(),b,true)
    cart = has('contrapeso') ? 2310 : 1940
    gate = has('contrapeso') ? 1 : 0
    steam = has('vapor') ? 0 : 1
    wake = report = 0
    lastPlace = ''
  }
  function restore(i, first = false) {
    if (!valid(i)) i = 0
    const z = camps[i][0], side = z >= seam ? 1 : 0
    room(side, z - side*seam)
    p.y = ground(z)
    p.safe = [p.x,p.y]
    p.under = true
    p.camp = i
    p.inv = 45
    if (has('jardinRaiz')) p.guard = max(1,p.guard)
    cam = camera(p.x-640)
    viewY = view()
    lastPlace = name()
    arrival = 0
    wake = first ? 540 : 0
    report = first ? 0 : 135
    if (first) {
      p.dir = 1
      historia.save()
      chime()
    }
  }
  function fromTunnel(n) {
    const [z] = tunnels.find(pair=>pair[1]===n)
    const hp=p.hp
    restore(n===1?1:3)
    p.hp=hp
    p.x=z-off()
    p.y=ground(z)
    p.safe=[p.x,p.y]
    cam=camera(p.x-640)
    viewY=view()
    historia.save()
  }
  function shiftTo(side) {
    if (area === side) return
    const delta = off() - side*seam
    area = side
    depths = passages[side]
    cam += delta
    p.x += delta
    p.safe[0] += delta
    for (const e of foes) {
      e.x += delta
      e.ox += delta
      if (e.plan?.tx != null) e.plan.tx += delta
    }
    for (const a of [...shots,...shades,...dust]) a.x += delta
    arsenal.translate(delta)
    if (!p.under) {
      p.safe = [side ? 48 : seam-48,590]
      guia.say(side ? 'Invernadero' : 'Ciudad sumergida',90)
    }
  }
  function horizontal() {
    const z = clamp(x()+p.vx,p.under ? west+34 : 25,p.under ? east-34 : seam+zones[1].w-25)
    p.x = z-off()
    if (!p.under) shiftTo(z>=seam ? 1 : 0)
  }
  function camera(pos) {
    if (!open()) return clamp(pos,0,zone().w-1280)
    return clamp(pos+off(),p.under ? west : 0,(p.under ? east : seam+zones[1].w)-1280)-off()
  }
  function view() {
    if (p.hoist) return p.y - 452
    return p.y - (p.dive ? 398 : 489) + clamp(p.vy*3,-40,48)
  }
  function save(key, msg) {
    mark(key)
    chime()
    historia.save()
    guia.say(msg,132)
  }
  function action() {
    if (!open() || !p.ground || p.hoist || p.dive) return
    const z = x()
    for (const [a,label] of wells) {
      if (abs(z-a)>57 || p.y!==(p.under ? bed : 590)) continue
      return [p.under ? (a===810 ? 'Subir a la Ciudad' : 'Subir al Invernadero') : 'Bajar a las raíces', () => {
        wake = report = 0
        p.hoist = {up:!!p.under,t:0,name:label}
        if (p.under) shiftTo(a>=seam ? 1 : 0)
        p.x = a-off()
        p.vx = p.vy = p.dash = p.slash = 0
        p.inv = 48
        note(85,1.3,0.18,'triangle',0,230)
      }]
    }
    if (!p.under) return
    for (const [a,n] of tunnels) if (abs(z-a)<62)
      return [biomas.places[n].name, () => biomas.enter(n,true)]
    if (abs(z-1410)<104) {
      if (gathered()===3 && !has('jardinRaiz')) return ['Plantar las tres semillas', () => {
        p.hp = life()
        p.guard = max(1,p.guard)
        burst(p.x,p.y-52,mint,50)
        save('jardinRaiz','Jardín despierto   ·   Las raíces te dan un escudo')
      }]
      return ['Escuchar a mamá', () => { wake=0; viaje.begin(true) }]
    }
    if (abs(z-2630)<82 && !has('contrapeso')) return ['Soltar el cerrojo', () => {
      cart = 2310
      save('contrapeso','Atajo al árbol abierto')
    }]
    if (abs(z-4520)<86 && !has('vapor')) return ['Cerrar el vapor', () => save('vapor','La caldera se ha apagado')]
  }
  function ride() {
    const h = p?.hoist
    if (!open() || !h) return false
    const u = smooth(++h.t/143)
    p.y = h.up ? bed-(bed-590)*u : 590+(bed-590)*u
    p.inv = 45
    if (h.t%16===0) note(103,0.16,0.075,'triangle',0,55)
    if (h.t>=143) {
      p.y = h.up ? 590 : bed
      p.under = !h.up
      p.hoist = null
      p.safe = [p.x,p.y]
      p.camp = area ? 2 : 0
      p.inv = 44
      lastPlace = name()
      report = p.under ? 125 : 0
      if (!p.under) arrival = 120
      historia.save()
      chime()
    }
    return true
  }
  const heat = a => (clock+floor(a*0.69))%178
  function contact(prev, local) {
    const old = local+off()
    let z = x()
    if (p.dive) {
      p.dash = p.plunge = p.buffer = 0
      p.vx = clamp(p.vx,-5.7,5.7)
      p.vy = clamp((Number(!!keys.s)-Number(!!keys.w))*6.7+sin(clock*0.06)*0.45,-7,7)
      p.y = prev+p.vy
      z = clamp(z,182,4368)
      if (p.y < ceiling(z)) {
        const a = old<2100 ? 310 : 4240
        if (prev<ceiling(old) && wet(old)) z = clamp(z,a-128,a+128)
        if (!wet(z)) p.y = ceiling(z)
      }
      p.y = min(p.y,bottom(z))
      if (p.y<=bed && wet(z)) {
        p.dive = false
        p.y = bed
        p.vy = 0
        p.ground = true
        burst(p.x,p.y,ice,20)
      }
      p.x = z-off()
      return
    }
    // Bajo las raíces hay que agacharse para entrar. Lía se incorpora al salir.
    p.crawl = false
    const under = a => a>-995 && a< -723
    if (under(z)) {
      if (under(old) || (keys.s && abs(prev-ground(old))<3)) {
        p.crawl = true
        p.vx = clamp(p.vx,-3.3,3.3)
        p.vy = p.dash = p.buffer = 0
        z = old+p.vx
        p.y = ground(z)
      } else z = old<= -995 ? -995 : -723
    }
    if (wet(z) && keys.s && prev>=bed-6 && p.vy>=0) {
      p.dive = true
      p.ground = false
      p.y = bed+10
      p.vy = p.dash = p.buffer = 0
      burst(p.x,p.y,ice,20)
      return
    }
    if (!has('muro') && abs(z+515)<140 && p.slash && p.dir*(z+515)<=0) {
      save('muro','Paso abierto a las luciérnagas')
      vida.rubble(-515-off(),bed-60,18)
      shake = 12
    }
    if (!has('muro')) z = old>-515 ? max(z,-467) : min(z,-563)
    if (!has('contrapeso') && old<2490) {
      if (z>cart-76 && prev>bed-65 && old<=cart-75) {
        cart = min(2310,cart+clamp(z-cart+76,0,3.8))
        z = cart-76
        if (clock%13===0 && keys.d) note(99,0.16,0.07,'triangle',0,58)
        if (cart===2310) save('contrapeso','Contrapeso encajado   ·   Paso abierto')
      }
      if (prev<=bed-65 && abs(z-cart)<66 && p.y>=bed-65) {
        p.ground = true
        p.y = bed-65
        p.vy = 0
      }
    }
    if (gate<0.92) z = old<2490 ? min(z,2450) : max(z,2530)
    p.x = z-off()
    const y = ground(z)
    if (p.y>=y || (prev===ground(old) && p.vy>=0)) {
      p.y = y
      p.ground = true
      p.vy = 0
      if (!wet(z)) p.safe = [p.x,p.y]
    }
    if (steam>0.5) for (const a of vents) {
      const t = heat(a)
      if (t>=115 && t<158 && abs(z-a)<40 && p.y>bed-110) damage(a-off())
    }
  }
  function step() {
    if (!inside() || p.hoist) return
    if (wake) wake--
    if (report) report--
    if (has('contrapeso')) gate = min(1,gate+0.035)
    if (has('vapor')) steam = max(0,steam-0.045)
    const z = x()
    if (abs(z-1420)>310) wake=0
    if (lastPlace!==name()) {
      lastPlace = name()
      report = 120
    }
    for (const [i,[a]] of camps.entries()) {
      if (i===p.camp || !p.ground || abs(z-a)>78) continue
      p.camp = i
      p.hp = life()
      if (has('jardinRaiz')) p.guard = max(1,p.guard)
      historia.save()
      chime()
      guia.say('Raíces enlazadas   ·   Partida guardada',110)
    }
    for (const [i,[a,b]] of seeds.entries()) {
      if (has('brote'+i) || hypot(z-a,p.y-48-b)>76) continue
      mark('brote'+i)
      p.hp = life()
      burst(a-off(),b,mint,26)
      chime()
      historia.save()
      guia.say(gathered()===3 ? '+1 de vida   ·   Planta las semillas en la raíz madre' : 'Semillas del subsuelo   ·   '+gathered()+' / 3',132)
    }
    // Medusas fijas. Los filamentos brillan justo antes de la descarga.
    if (p.dive) for (const [a,b] of jellies) {
      if (heat(a)>122 && hypot(z-a,p.y-50-b)<94) damage(a-off())
    }
  }
  const jellies = [[1130,3140],[1770,2940],[3120,3005],[3870,3140]]
  // El fondo se desplaza más despacio que la roca recortada del primer plano.
  function sky() {
    if (!open()) return false
    const left = cam+off(), mid = left+640
    const deep = p.hoist ? smooth((viewY-520)/960) : p.under ? 1 : 0
    if (deep<1) {
      const t = smooth((mid-1470)/1300)
      if (!deep && ((!t && !area) || (t===1 && area))) return false
      c.drawImage(backcloth(1510,false,0),-230*clamp(left/840,0,1),0,1510,720)
      push()
      c.globalAlpha = t
      c.drawImage(backcloth(1510,false,1),-230*clamp((left-seam)/1270,0,1),0,1510,720)
      pop()
      altitudeArt()
    }
    if (!deep) return true
    push()
    c.globalAlpha = deep
    const k = smooth((mid-1760)/1640)
    const water = max(smooth((viewY-1970)/530),smooth((760-mid)/1240))
    const dx = (mid-west)/(east-west)
    const paint = (n,v) => {
      if (!v) return
      c.globalAlpha = deep*v
      const u = n===0 ? clamp((mid-280)/2460,0,1) : dx
      c.drawImage(vida.images.cavernas,1,512*n+3,1022,505,-u*525,-92-42*sin(viewY/220),1805,900)
    }
    paint(0,1)
    paint(2,k)
    paint(1,water)
    c.globalAlpha = deep
    rect(0,0,1280,720,grad(0,0,0,720,'#02091fbf','#06143524','#09193349','#001022c4'))
    for(let i=0;i<62;i++) {
      const a = (i*397-left*0.52+18000+sin(time*0.012+i)*27)%1380-50
      const b = ((i*113-viewY*0.38-time*0.32)%800+800)%800-45
      const hue = i%3===0 ? brass : mint
      if (i%6===0) glow(a,b,24,hue,0.42)
      oval(a,b,1.7,1.7,hue)
    }
    pop()
    return true
  }
  function gear(a,b,r,turn,hue) {
    push(a,b,r/40,r/40,turn)
    oval(0,0,34,34,coal,hue,4)
    for (let j=0;j<12;j++) {
      c.rotate(PI/6)
      rect(-4,-41,8,7,hue)
      if (!(j%2)) line(0,0,0,-34,hue,4)
    }
    oval(0,0,11,11,ink,hue,3)
    pop()
  }
  function lift(a) {
    const y = p.hoist && abs(x()-a)<4 ? p.y : p.under ? bed : 590
    push(a,0)
    for (const d of [-1,1]) {
      const u = 83*d
      line(u,361,u,bed,coal,10)
      line(u+2,361,u+2,bed,'#b0875c',2)
      const low = max(0,floor((viewY-422)/24))
      for (let j=low;j<low+37;j++) oval(u,375+j*24+y%24,4,11,null,'#ceb68e',1.8)
      gear(u,383,27,y/56,brass)
    }
    push(0,y)
    c.drawImage(vida.images.tornos,48,0,580,570,-103,-184,206,206)
    gear(0,-149,21,y/26,brass)
    rect(-92,-3,184,9,coal)
    line(-92,-3,92,-3,brass,2)
    for (const d of [-1,1]) {
      glow(82*d,-83,44,mint,0.7)
      star(82*d,-83,10,ivory)
    }
    pop()
    pop()
  }
  function strata(a,b,edge,dir,hue) {
    const left = cam+off()
    a = max(a,floor((left-100)/60)*60)
    b = min(b,left+1420)
    if (a>b) return
    const path = new Path2D()
    path.moveTo(a,edge(a))
    for (let z=a;z<b;z+=20) path.lineTo(z,edge(z))
    path.lineTo(b,edge(b))
    path.lineTo(b,edge(b)+dir*590)
    path.lineTo(a,edge(a)+dir*590)
    path.closePath()
    c.fillStyle = coal
    c.fill(path)
    push()
    c.clip(path)
    for (let z=floor(a/53)*53;z<b;z+=53) {
      const y = edge(z)
      push(z,y,1,dir)
      const h = 60+105*seed(z)
      const fg = hue===brass ? '#4e3041' : '#203450'
      art('M-50 -14L-15 '+(0.7*h)+'L18 '+h+'L47 10L32 -27Z',grad(0,0,10,h,fg,'#080e23'),coal,3)
      art('M-36 0L-19 31L32 10L34 0Z',hue+'20')
      art('M-36 5L-2 12L27 6',null,hue+'80',1.6)
      pop()
    }
    pop()
    for (let z=Math.ceil(a/69)*69;z<b;z+=69) {
      const y = edge(z)
      if (dir===1) {
        foliage(z,y,0.45+seed(z)*0.43,coal,hue+'7a',abs(z)%12)
        for(let j=0;j<8;j++) {
          const u = z+6*j-20
          const t = 5+seed(z+j)*18
          line(u,edge(u)+2,u-5,edge(u)-t,hue+'7a',1)
        }
        if (seed(z+12)>0.56) {
          line(z,y,z+7,y-31,coal,3)
          glow(z+7,y-31,30,hue,0.38)
          oval(z+7,y-31,4,8,hue,null,0,0.3)
        }
      } else {
        const h = 18+seed(z)*55
        push(z,y)
        art('M-29 -6L-12 15L2 '+h+'L18 6L34 -7Z',coal,hue+'66',1)
        pop()
      }
    }
  }
  function sprout(a,y,r) {
    push(a,y,r)
    glow(0,-24,105,mint,0.65)
    art('M0 0Q-5 -39 27 -67M2 -32Q-9 -52 -37 -52',null,mint,3)
    art('M-3 -39Q-39 -30 -48 -61Q-13 -67 -3 -39M10 -49Q8 -82 48 -87Q45 -53 10 -49Z','#268e88',mint,2)
    art('M-41 -55L-4 -39M10 -49L42 -81',null,mint,1.4)
    star(0,-26,20,ivory)
    pop()
  }
  function sign(a,caption,d,y=bed) {
    push(a,y)
    line(0,0,0,-151,coal,10)
    line(2,0,2,-151,brass,1)
    push(0,-113,d,1)
    art('M-80 -21L66 -21L90 0L66 21L-80 21Z','#07182df5',brass,1.8)
    art('M61 -7L70 0L61 7',null,brass,2)
    pop()
    text(caption,-8*d,-112,17,ivory,'Georgia')
    pop()
  }
  function cartArt() {
    push(cart,bed)
    art('M-60 -76L60 -76L48 -23L-48 -23Z','#452b34',coal,5)
    for (let i=-2;i<=2;i++) {
      push(i*20,-69,0.7,0.75+0.34*seed(i),i*0.18)
      art('M-16 0L-14 -32L0 -47L16 -23L14 0Z','#146575',mint,2)
      art('M0 -47L4 0L14 -19Z','#8ffff8')
      pop()
    }
    for (const y of [-69,-30]) rect(-55,y,110,5,brass)
    for (const d of [-1,1]) gear(32*d,-16,16,cart/16,brass)
    glow(0,-66,66,mint,0.4)
    pop()
    rect(2240,bed-8,143,12,has('contrapeso')?mint:brass)
    push(2490,bed)
    for (const d of [-1,1]) {
      rect(41*d-5,-620,10,625,ink)
      gear(41*d,-242,31,gate*9*d,brass)
    }
    push(0,-320*gate)
    for(let j=-2;j<=2;j++) {
      rect(j*16-4,-750,9,750,coal)
      line(j*16,-750,j*16,-4,brass,1)
    }
    rect(-44,-27,88,21,coal)
    gear(0,-80,36,0,gate?mint:brass)
    pop()
    pop()
  }
  function pool(a) {
    const t = tide(a)
    rect(a-132,t,264,700,grad(a,t,a,t+670,'#5bfff9a1','#1265a252','#2d498573'))
    for(let i=0;i<32;i++){
      const u=a-128+i*8
      line(u,tide(u),u+9,tide(u+9),ice,2)
    }
    for(let j=0;j<5;j++) {
      const h = 47+(j*36+clock*0.8)%178
      push(a,t+h)
      art('M-14 -9L0 0L14 -9',null,ice,2)
      pop()
    }
  }
  function vent(a) {
    const t = heat(a)
    push(a,bed)
    rect(-41,-8,82,17,coal)
    for (let j=-3;j<=3;j++) rect(j*11-3,-7,7,10,'#b08b65')
    if (steam) {
      glow(0,-5,79,rose,steam*min(1,t/110))
      if (t>69 && t<115) oval(0,-5,38,7,'#ff553e66',rose,2)
      for (let j=0;j<8;j++) {
        const k = ((clock*3+13*j)%100)/100
        const height = t>=115 && t<158 ? 162 : 15+28*min(t/115,1)
        oval(30*sin(j*9+k*2),-k*height,6+10*k,11+14*k,t>=115 && t<158?'#ffe9c390':'#aaccdf45')
      }
    }
    pop()
  }
  function track(a,y,w) {
    // Pasarela peatonal de la vía vieja, bajo las rutas de salto originales.
    push(a,y)
    rect(-6,-1,w+12,21,coal)
    for (let i=0;i<w;i+=28) {
      rect(i,0,25,11,'#4e4350')
      rect(i,0,25,3,brass)
      if (i%112) continue
      const end=min(w,i+112)
      line(i,-48,i,90,coal,9)
      line(i,-40,end,-40,'#3f2a30',5)
      line(i,65,end,16,coal,10)
      line(i,65,end,16,'#7c584b',2)
      line(i,16,end,65,coal,8)
      if (i%224===0) {
        glow(i,-51,47,brass,0.42)
        oval(i,-51,4,8,brass)
      }
    }
    pop()
  }
  // La señal nace en el árbol y busca la máscara. El movimiento de Lía
  // sigue disponible mientras se forma la silueta de Mnemósine.
  function signal() {
    const age=540-wake
    const light=smooth(age/67)*smooth(wake/94)*smooth((315-abs(x()-1420))/148)
    if (!light) return
    const a=1633+8*sin(time*0.014), b=bed-31+9*sin(time*0.026)
    push(a,b,0.59)
    c.globalAlpha=0.85*light
    tierra.mother(0,0,1)
    pop()
    push()
    c.globalAlpha=light
    for (let j=0;j<35;j++) {
      const t=(age*0.005+j/35)%1
      const u=a-40+(x()-a+40)*t
      const v=b-159+(p.y-76-b+159)*t+sin(PI*t)*(65+15*cos(time*0.04+t*8))
      if (j%5===0) glow(u,v,17,mint,0.45)
      star(u,v,2+4*sin(PI*t),j%3 ? mint : ivory)
    }
    glow(x(),p.y-72,46,mint,0.6)
    pop()
  }
  function roots() {
    // Columna horadada por las raíces. El borde inferior sigue el desnivel.
    push(-988,ground(-988)-90)
    art('M0 0L-45 -158L-4 -316L-72 -694H243L203 -299L274 -206L246 -72Z','#081024','#172c44',3)
    for (let j=0;j<7;j++) {
      push(j*34,-j*11)
      art('M10 0Q-31 -81 1 -188T-48 -495',null,coal,26)
      art('M10 0Q-31 -81 1 -188T-48 -495',null,'#204452',14)
      art('M10 0Q-31 -81 1 -188T-48 -495',null,'#53918e',2)
      if (j%2) glow(4,-40,32,mint,0.28)
      pop()
    }
    pop()
  }
  function world() {
    if (!open()) return
    const left = cam+off(), visible = a => a>=left-160 && a<=left+1440
    push(-off(),0)
    if (viewY<1530) {
      // Los bordes de ambos barrios se ven a la vez desde el puente.
      const side = 1-area
      for (const [a,b,w,kind] of zones[side].land) {
        const u = a + side*seam
        if (u+w>left-20 && u<left+1300 && abs(b-viewY-360)<520) ledge(u,b,w,kind)
      }
      if (visible(seam)) {
        sign(seam-143,'Ciudad',-1,590)
        sign(seam+143,'Invernadero',1,590)
      }
    }
    if (viewY>1100) {
      const hue = x()>2520 ? brass : mint
      if (viewY<2490) {
        for (const [a,b] of [[west,178],[442,4108],[4372,east]]) strata(a,b,ground,1,hue)
        for (const a of [310,4240]) if (visible(a)) pool(a)
        for (const [i,[a]] of camps.entries()) {
          if (!visible(a)) continue
          const y = ground(a)
          halo(a,y-92,49,mint,18)
          sprout(a,y,0.96)
          if (has('jardinRaiz')) {
            for(let j=0;j<11;j++) {
              const u=a+(j-5)*22
              sprout(u,ground(u),0.29+0.28*seed(j))
            }
          }
          if (i===0) {
            if (wake) signal()
            sign(1060,'Ciudad',-1)
            sign(1715,'Caldera',1)
          }
        }
        if (visible(-848)) roots()
        if (visible(810)) sign(619,'Río',-1)
        if (visible(3650)) sign(3955,'Río',1)
        if (left<2620 && left+1380>1740) cartArt()
        if (!has('muro') && visible(-515)) {
          push(-515,bed)
          for(let j=-2;j<=2;j++) {
            push(j*15,0,0.9,1,0.08*j)
            art('M-21 0L-23 -153L5 -296L21 -183L20 0Z','#36265a',violet,2)
            art('M5 -296L8 -81L-18 -143Z','#b498ea')
            pop()
          }
          glow(0,-75,93,violet,0.53)
          pop()
        }
        for (const a of vents) if (visible(a)) vent(a)
        for (const a of [2630,4520]) if (visible(a)) {
          const on = has(a===2630?'contrapeso':'vapor')
          rect(a-8,bed-80,16,82,coal)
          gear(a,bed-83,38,on?0:clock*0.015,on?mint:brass)
        }
        // Un techo continuo de roca conecta el árbol, los túneles y la fundición.
        if (viewY>1650) strata(west,east,z=>1815+56*sin(z/198)+24*cos(z/67),-1,hue)
      }
      if (viewY>2060) {
        strata(178,4372,bottom,1,violet)
        strata(442,4108,z=>ceiling(z)-119,-1,violet)
        for (const [a,b] of jellies) if (visible(a)) {
          const danger = heat(a)>122
          push(a,b)
          glow(0,0,115,danger?rose:violet,danger?0.65:0.35)
          if (heat(a)>74) oval(0,0,94,94,danger?'#e3429744':null,rose,2)
          for (let j=-2;j<=2;j++) {
            const z=13*j
            line(z,1,z+14*sin(j+clock*0.09),58+15*sin(j+clock*0.1),danger?ivory:violet,2)
          }
          art('M-43 0C-43 -66 43 -66 43 0Q0 24 -43 0Z','#643c91',violet,3)
          star(0,-19,20,danger?rose:ivory)
          pop()
        }
      }
      for (const [i,[a,b]] of seeds.entries()) if (!has('brote'+i) && visible(a)) sprout(a,b+25+6*sin(clock*0.05),0.73)
      for (const a of [west,east]) if (visible(a)) {
        push(a,ground(a),a===west?1:-1,1)
        art('M-80 -610L92 -440L48 -272L7 -120L25 20L-80 60Z',coal)
        pop()
      }
    }
    for (const [a] of wells) if (visible(a)) lift(a)
    pop()
    if (viewY>1100 && viewY<2490) {
      for (const [a,n] of tunnels) if (visible(a)) {
        biomas.gate(a-off(),ground(a),biomas.places[n],false,0.94,true)
      }
    }
  }
  function front() {
    if (!inside() || p.hoist) return
    const left = cam+off()
    if (p.dive) {
      rect(cam,viewY,1280,720,'#18447840')
      for (let j=0;j<68;j++) {
        const a = cam+(j*351+sin(j+time/53)*40+1400)%1400-60
        const b = viewY+(j*465-time*1.1+72000)%760
        oval(a,b,1+j%4,2+j%4,null,'#95edff88',1)
      }
      glow(p.x,p.y-54,138,ice,0.27)
    }
    for (let j=floor(left/230)-1;j<(left+1400)/230;j++) {
      const a=j*230-off(),y=p.dive ? bottom(j*230) : ground(j*230)
      if (!p.dive && wet(j*230)) continue
      foliage(a,y+107,1.8+seed(j)*1.3,'#03081b','#174154',abs(j)%11)
    }
  }
  function hud() {
    if (!inside() || p.hoist || guia.showingNotice) return
    const z=x()
    if (wake || report) {
      push()
      c.globalAlpha = min(1,(wake || report)/25)
      marco.headline(name(),640,137,42)
      rule(640,170,170)
      if (wake) {
        marco.say('«Lía, si oyes mi voz, busca la campana del Invernadero».',640,205,21,ivory,{face:'Georgia'})
        if (!touch) marco.say(teclas.line(['ad','Mover'],['w','Saltar'],['j','Cortar'],['e','Usar'],['tab','Mapa']),640,663,20,ivory,{face:'Georgia'})
      }
      pop()
    }
    if (action() || wake) return
    const k=(a,b)=>touch?b:teclas.name(a)
    let msg
    if (gathered()===3 && !has('jardinRaiz') && !p.dive && z>1150 && z<1700) msg='Vuelve al árbol y planta las tres semillas'
    else if (p.dive) msg = wet(z) ? k('w','Salto')+'   Subir     ·     '+k('s','Bajar')+'   Sumergirse' : k('w','Salto')+' / '+k('s','Bajar')+'    Nadar entre las descargas'
    else if (wet(z)) msg = k('s','Bajar')+'   ·   Bucear bajo la montaña'
    else if (z> -1170 && z< -620) msg = k('s','Bajar')+'   ·   Mantén para pasar bajo las raíces'
    else if (abs(z+515)<300 && !has('muro')) msg = k('j','Corte')+'   ·   Romper el cristal'
    else if (z>1700 && z<2455 && !has('contrapeso')) msg = 'Empuja la vagoneta hacia la placa dorada   ›'
    else if (z>2730 && z<3520 && !has('vapor')) msg = 'Espera a que baje el vapor o salta la rejilla'
    else if (z>4360 && z<4800 && !has('vapor')) msg = 'Gira la válvula para apagar la caldera'
    if (msg) hint(msg,640,report ? 222 : 154,19)
  }
  function map(big) {
    const wide = big ? 1050 : 310, high = big ? 366 : 51
    const mx = a => (a-(east+west)*0.5)*wide/(east-west)
    const my = b => (b-1460)*high/3980
    const sw = big ? 5 : 1.7
    if (big) {
      rect(0,0,1280,720,'#02091cf7')
      marco.headline('La cuenca sumergida',640,69,42)
      marco.say('Semillas   '+gathered()+' / 3     ·     '+(has('contrapeso')?'Compuerta abierta':'Compuerta cerrada')+'     ·     '+(has('vapor')?'Caldera apagada':'Caldera activa'),640,115,20,mint)
    }
    push(big?640:1008,big?357:53)
    inset(0,0,wide+30,high+12,'#030b1ed9','#dbc69e78',9)
    for (const [i,q] of zones.slice(0,2).entries()) {
      for (const [a,b,w] of q.land) line(mx(a+i*seam),my(b),mx(a+i*seam+w),my(b),b===590 ? ivory:'#6a849d',sw)
      for (const [j,[a,b]] of passages[i].prizes.entries()) if (!relics.has(i*2+j)) star(mx(a+seam*i),my(b)-sw,sw*2,brass)
    }
    for (const q of biomas.places) oval(mx(q.x+q.area*seam),my(q.y),sw,sw,q.hue)
    for (const [a] of wells) line(mx(a),my(590),mx(a),my(bed),brass,sw)
    line(mx(west),my(bed),mx(east),my(bed),mint,sw)
    for (const a of [310,4240]) line(mx(a),my(bed),mx(a),my(3160),'#94baff',sw)
    line(mx(310),my(3160),mx(4240),my(3160),'#94baff',sw)
    for (const [a,n] of tunnels) {
      const q = biomas.places[n]
      if (big) {
        const to = mx(q.x+q.area*seam)
        const y = my(q.y)
        push()
        c.setLineDash([5,6])
        line(mx(a),my(bed),to,y,q.hue+'bb',2)
        pop()
        text(n===1?'Nácar':'Fragua',mx(a),my(bed)+28,16,q.hue,'Georgia')
      }
      oval(mx(a),my(bed),sw*1.35,sw*1.35,q.hue)
    }
    for (const [a] of camps) oval(mx(a),my(bed),sw,sw,ivory)
    for (const [i,[a,b]] of seeds.entries()) if (!has('brote'+i)) star(mx(a),my(b)-sw,sw*2.7,mint)
    for (const [a,id] of [[-515,'muro'],[2490,'contrapeso']]) if (!has(id)) line(mx(a),my(bed)-sw*2,mx(a),my(bed)+sw*2,rose,sw)
    for (const a of [152,1170,4530]) star(mx(a),my(590)-sw,sw*2.4,brass)
    for (const a of [930,3350]) rect(mx(a)-sw,my(590)-sw,sw*2,sw*2,brass)
    if (big) {
      for (const [a,b,label] of [[-1120,1880,'Luciérnagas'],[1450,1900,'Raíz madre'],[4800,1880,'Caldera'],[3200,2810,'Río de los ecos']])
        text(label,mx(a),my(b),17,ice,'Georgia')
      text('Ciudad',mx(-660),my(590),20,ivory,'Georgia')
      text('Invernadero',mx(5500),my(590),20,ivory,'Georgia')
    }
    glow(mx(x()),my(p.y),sw*6,mint,1)
    oval(mx(x()),my(p.y),sw*1.6,sw*1.6,ivory,coal,1.5)
    pop()
    if (big) {
      text('Dorado   Pozos y accesos      ·      Rojo   Barreras      ·      Azul   Río      ·      Verde   Cuevas',640,588,19,ice,'Georgia')
      text(touch?'Toca para volver':'Tab o Esc para volver',380,651,18,ivory,'Georgia')
      marco.pill(touch?'Mapa del viaje':'A / D   Mapa del viaje',900,650,330,40,true)
    }
  }
  return {open,inside,track,fromTunnel,valid,camps,count,restore,populate,goal,name,action,ride,contact,horizontal,step,view,camera,sky,world,front,hud,map,gathered}
})()
