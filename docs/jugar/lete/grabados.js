// Recortes en píxeles de los originales. Las siluetas irregulares separan
// las colas y plumas que entran en la celda contigua de la lámina.
const grabados = (() => {
  const regions = ['hielo','nacar','luna','fragua','atlas','cronos','prometeo','medusa']
  const figures = [
    [3,53,314,226], [317,31,311,262], [628,15,314,289], [944,15,310,274],
    [0,342,346,237,'M0 0H346V96L302 139V237H0Z'],
    [307,306,323,305,'M0 0H323V305H0V172L42 128V43H0Z'],
    [624,368,313,214,'M0 0H313V214H0V92L13 70V0Z'], [943,318,311,269],
    [0,615,315,307,'M0 0H315V142L298 176V307H0Z'],
    [300,627,323,310,'M21 0H323V310H0V135L21 123Z'],
    [615,629,326,289,'M0 0H326V289H0V146L13 136V0Z'],
    [936,641,318,265,'M9 0H318V265H0V97L9 79Z'],
    [0,930,310,289], [310,934,288,280,'M0 0H288V210L279 280H0Z'],
    [587,922,354,317,'M19 0H354V317H0V198L19 157Z'], [942,935,312,312]
  ]
  const scenery = {
    hielo:[4,0,305,309], nacar:[326,9,294,300], luna:[656,0,264,309], fragua:[948,4,306,305],
    atlas:[20,311,274,318], cronos:[347,310,251,319], prometeo:[636,310,283,317], medusa:[947,310,307,319],
    flores:[18,631,264,305], coral:[317,632,302,298], esfera:[660,628,251,309], tubos:[941,637,313,292],
    lumbre:[3,938,310,306], rueda:[320,936,306,307], brote:[653,945,265,296], amatista:[938,937,316,301]
  }
  // Se separan las articulaciones una sola vez. Cada recorte gira sobre su
  // propio eje; el resto del dibujo queda anclado al cuerpo de la criatura.
  const joints = [
    [206,153,'M149 147L208 134L314 226H204Z'],
    [236,158,'M205 163L244 119H312V262H202Z'],
    [229,150,'M211 144L214 15H314V217L239 209Z'],
    [226,174,'M220 153L275 144L310 175V274H211Z'],
    [224,168,'M172 169L232 152L266 237H180Z'],
    [208,162,'M197 153L323 41V210L210 183Z'],
    [227,162,'M195 159L238 151L287 214H216Z'],
    [216,185,'M173 182L219 170L304 269H227Z'],
    [175,167,'M0 0H209L193 145L159 181L0 202Z'],
    [170,116,'M0 124L126 127L197 94L235 105L219 310H0Z'],
    [178,131,'M0 0H171L196 141L133 142L0 157Z'],
    [163,112,'M0 0H200L176 131L129 139L0 210Z'],
    [170,135,'M0 0H197L183 146L128 170L0 117Z'],
    [158,107,'M0 0H181L178 107L140 137L0 142Z'],
    [193,138,'M0 0H175L230 142L157 181L0 165Z'],
    [167,123,'M0 0H158L197 111L116 152L0 129Z']
  ]
  const cache = new Map()
  function cut(name, src, bounds, parts) {
    if (cache.has(name)) return cache.get(name)
    const [x,y,w,h,mask] = bounds
    const layer = () => {
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      return canvas.getContext('2d')
    }
    const base = layer()
    if (mask) base.clip(new Path2D(mask))
    base.drawImage(src,x,y,w,h,0,0,w,h)
    const limbs = parts.map(([u,v,path]) => {
      const piece = layer(), edge = new Path2D(path)
      piece.clip(edge)
      piece.drawImage(base.canvas,0,0)
      base.globalCompositeOperation = 'destination-out'
      base.fill(edge)
      // Mantén una franja de solape en la unión para que no se vea el fondo.
      base.save()
      base.globalCompositeOperation = 'source-over'
      base.lineWidth = 19
      base.strokeStyle = base.createPattern(piece.canvas,'no-repeat')
      base.stroke(edge)
      base.restore()
      return [u,v,piece.canvas]
    })
    const fig = {base:base.canvas, limbs}
    cache.set(name,fig)
    return fig
  }
  function pose(fig, angle) {
    c.drawImage(fig.base,0,0)
    for (const [u,v,part] of fig.limbs) {
      push(u,v,1,1,angle * (fig.limbs.length>1 && u>155 ? -1 : 1))
      c.drawImage(part,-u,-v)
      pop()
    }
  }
  const widths = [138,123,116,124,138,132,142,134,124,110,123,123,126,112,131,119]
  function animal(index, x, y, d, width, angle, motion) {
    const [, ,w,h] = figures[index], s = width/w
    const fig = cut(index,vida.images.bestiario,figures[index],[joints[index]])
    push(x,y,d*s,s,d*angle)
    c.translate(-w*0.5,-h*0.5)
    pose(fig,motion)
    pop()
  }
  function creature(e, region) {
    const n = regions.indexOf(region)
    if (n<0) return false
    const i = n + (e.fly ? 8 : 0), cue = e.wind>0
    const phase = clock*(e.fly ? 0.21 : 0.15) + e.phase
    const beat = sin(phase), stride = cos(phase)
    const width = widths[i]*(e.elite ? 1.09 : 1)
    const height = width*figures[i][3]/figures[i][2]
    const y = e.y - (e.fly ? 43+beat*4 : height/2+abs(beat)*2)
    const turn = e.fly ? (cue ? -0.22 : 0.07*stride) : (cue ? -0.1 : 0.025*beat)
    const motion = e.fly ? 0.19*beat : cue ? -0.24 : 0.1*stride
    glow(e.x,y,width*0.65,cue ? rose : zone().hue,cue ? 0.54 : 0.18)
    animal(i,e.x,y,e.dir||1,width,turn,motion)
    if (cue) {
      const a = e.x + e.dir*width*0.31
      glow(a,y,40,rose,0.84)
      star(a,y,9+3*beat,ivory)
    }
    return true
  }
  function jelly(x,y,active) {
    const wave = clock*0.073+x
    animal(9,x-10,y+5*sin(wave),1,124,-0.23+0.07*cos(wave),sin(wave)*0.18)
    glow(x+7,y-23,42,active ? rose : violet,active ? 0.95 : 0.45)
  }
  function owl(x,y,scale,lit) {
    const fig = cut('owl',vida.images.monumentos,scenery.lumbre,[
      [108,154,'M0 0H109L123 87L110 149L89 203H0Z'],
      [212,154,'M201 0H310V208H214L199 148L201 110Z']
    ])
    const k=scale*0.235
    push(x,y+sin(clock*0.18)*2,k)
    if (lit) glow(0,0,235,'#9cffe2',0.44)
    else c.globalAlpha *= 0.7
    c.translate(-155,-150)
    pose(fig,0.32+0.33*sin(clock*0.25))
    pop()
  }
  function decor(name,x,y,w,h,context=c) {
    context.drawImage(vida.images.monumentos,...scenery[name],x,y,w,h)
  }
  return {creature,jelly,owl,decor}
})()
