// Dibuja las láminas de los héroes (yelmos, llama, penacho y ropa de Lía) y de Medusa, y las empaqueta.
//   node herramientas/personajes.js   (necesita Playwright y Pillow)
// Escribe arte/heroes.webp y arte/medusa.webp, y enseña las medidas de cada pieza: x, y, ancho, alto y eje.
const fs = require('fs')
const { execFileSync } = require('child_process')
const { chromium } = require('playwright')
const base = require('path').join(__dirname, '..')
const INK='#0b0d18'
let id=0
const P=(d,f,o={})=>`<path d="${d}" fill="${f||'none'}" ${o.s===0?'':`stroke="${o.c||INK}" stroke-width="${o.s||7}"`} stroke-linejoin="round" stroke-linecap="round" ${o.a?`opacity="${o.a}"`:''} ${o.x||''}/>`
const grad=(x1,y1,x2,y2,...st)=>{const n='g'+id++;defs.push(`<linearGradient id="${n}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map((c,i)=>`<stop offset="${i/(st.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`);return `url(#${n})`}
const rad=(x,y,r,...st)=>{const n='g'+id++;defs.push(`<radialGradient id="${n}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">${st.map((c,i)=>`<stop offset="${i/(st.length-1)}" stop-color="${c}"/>`).join('')}</radialGradient>`);return `url(#${n})`}
const clip=(d,inner)=>{const n='k'+id++;defs.push(`<clipPath id="${n}"><path d="${d}"/></clipPath>`);return `<g clip-path="url(#${n})">${inner}</g>`}
const soft=(n)=>`filter="url(#b${n})"`
let defs=[]
const lock=(d,dark,mid,light,strands='',o={})=>P(d,grad(...(o.g||[120,90,220,260]),light,mid,dark),{s:o.s||7})+clip(d,strands.split('|').filter(Boolean).map((q,i)=>P(q,null,{s:i%2?5:8,c:i%2?light:dark,a:.75})).join(''))
const FACE='M118 168C120 116 262 112 268 176C272 206 266 222 270 246C268 280 252 304 236 318C224 328 204 330 188 322C156 308 130 288 122 258Z'
// Living shadow: almost black, with the planes of a face barely lit and two sharp eyes
function shadow(h,o={}){
 let s=P('M136 270L126 352Q170 378 220 350L214 300Z',grad(130,350,220,280,'#04050c',h.deep))
 s+=P(FACE,rad(214,250,120,h.deep,'#0a0b18','#04050c'))
 s+=clip(FACE,P('M262 190Q256 220 264 246Q258 286 236 312Q252 270 250 246Q248 214 254 190Z',h.hue,{s:0,a:.6,x:soft(3)})
  +P('M160 268Q186 290 214 282Q196 304 168 292Z',h.hue,{s:0,a:.16,x:soft(6)})+P('M206 296Q224 304 242 294',null,{s:4,c:h.hue,a:.28,x:soft(2)})
  +`<ellipse cx="184" cy="236" rx="46" ry="24" fill="${rad(184,236,46,h.hue,h.hue+'00')}" opacity=".55"/><ellipse cx="252" cy="236" rx="26" ry="22" fill="${rad(252,236,26,h.hue,h.hue+'00')}" opacity=".5"/>`)
 const near=o.near||'M154 226Q184 224 214 244Q198 258 178 254Q160 248 154 226Z',far=o.far||'M266 226Q252 226 240 244Q246 254 256 250Q264 244 266 226Z'
 s+=`<g ${soft(6)} opacity=".95">${P(near+far,h.hue,{s:10,c:h.hue})}</g>`+P(near+far,h.hue,{s:3,c:h.hue})
 s+=clip(near+far,P('M160 232Q186 232 206 245Q190 252 178 249Q166 246 160 232ZM263 231Q254 232 245 245Q250 249 256 246Q262 241 263 231Z','#ffffff',{s:0,x:soft(2)}))
 return s}
const SHELL='M280 200Q250 180 214 184Q176 186 150 206Q142 236 154 266Q168 292 200 312L196 348Q140 344 106 306Q74 264 80 204C82 122 138 84 196 86C254 90 288 144 280 200Z'
const EDGE='M280 200Q250 180 214 184Q176 186 150 206Q142 236 154 266Q168 292 200 312L196 348'
function shell(cols,trim,o={}){
 let s=P(SHELL,rad(232,118,250,cols[3],cols[2],cols[1],cols[0]),{s:8})
 s+=clip(SHELL,P('M70 200Q90 300 200 356L60 380Z',cols[0],{s:0,a:.75,x:soft(9)})
  +P('M176 104Q236 96 262 146Q228 116 180 122Z','#ffffff',{s:0,a:o.shine||.55,x:soft(4)})+P('M206 106Q236 108 250 128',null,{s:5,c:'#fff',a:.85})
  +(o.engrave||'')
  +P('M86 270Q110 326 190 344',null,{s:6,c:o.back||'#9fb4ff',a:.5,x:soft(2)}))
 s+=P(EDGE,null,{s:19})+P(EDGE,null,{s:10,c:trim[1]})+P(EDGE,null,{s:3.4,c:trim[2]})
 return s}
const guard=(t)=>P('M220 180L250 182L247 244Q242 264 235 246Z',grad(220,190,250,200,t[0],t[1],t[2]),{s:6})+P('M238 190L240 240',null,{s:3,c:'#fff',a:.7})
const rivet=(x,y,t,r=7)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${rad(x-2,y-2,r*1.3,'#fff',t[1],t[0])}" stroke="${INK}" stroke-width="4"/>`
const spark4=(x,y,r,c,s=5)=>P(`M${x} ${y-r}L${x+r*.24} ${y-r*.24}L${x+r} ${y}L${x+r*.24} ${y+r*.24}L${x} ${y+r}L${x-r*.24} ${y+r*.24}L${x-r} ${y}L${x-r*.24} ${y-r*.24}Z`,grad(x-r,y-r,x+r,y+r,'#fff',c[1],c[0]),{s})
const wisps=(hue,deep)=>['M196 330Q214 348 246 340Q232 356 206 356Q220 368 236 368Q204 378 184 352Z','M130 318Q112 344 88 346Q102 354 120 350Q108 366 92 370Q128 376 150 342Z'].map(d=>P(d,grad(100,320,230,370,'#05060f',deep),{s:4})+P(d,null,{s:1.6,c:hue,a:.55})).join('')
const G=['#7a4a18','#d9a04a','#ffeeb4'],BR=['#4a2110','#8f5226','#cf8a45','#ffd9a0']
const pieces = {
 atlas(){const h={hue:'#ffad3a',deep:'#3a1608'};let s=wisps(h.hue,h.deep)+shadow(h)
  // Crown of peaks that grows out of the helm
  const crown='M88 178L62 88L112 122L128 44L170 96L204 26L228 98L280 54L270 128L288 178Q190 104 88 178Z'
  const back=P(crown,grad(80,180,270,50,'#3a1a10','#6d3920','#b9743c','#ffcf8a'),{s:8})+clip(crown,P('M128 44L142 150M204 26L200 130M280 54L252 150M62 88L100 170',null,{s:12,c:'#2c120b',a:.55})+P('M134 60L148 130M208 42L208 120M274 66L250 134M70 100L104 150',null,{s:4,c:'#ffdca6',a:.8}))
  s=back+s+shell(BR,G,{engrave:P('M104 190Q120 128 180 112M96 226Q92 250 104 274M116 214Q112 250 128 282',null,{s:4,c:'#5b2c12',a:.9})+P('M107 192Q123 131 182 115M99 226Q95 250 107 274',null,{s:2.4,c:'#ffdca6',a:.8})+P('M128 190Q160 150 216 148Q250 148 270 166',null,{s:10,c:'#5b2c12',a:.8})+P('M128 190Q160 150 216 148Q250 148 270 166',null,{s:4,c:G[1]})})
  // Heavy jaw guard
  const jaw='M156 272Q176 296 214 296Q244 296 262 274L256 312Q236 338 200 340Q168 334 146 312Z'
  s+=P(jaw,grad(150,340,260,270,...BR),{s:7})+clip(jaw,P('M160 280Q200 306 260 282',null,{s:4,c:'#ffe2b0',a:.9})+[176,198,220,241].map(x=>P(`M${x} 304L${x-3} 326`,null,{s:7,c:'#1c0a06'})).join(''))
  return s+guard(BR.slice(1))+spark4(214,152,24,G)+rivet(122,298,G)+rivet(104,250,G)},
 cronos(){const h={hue:'#b26bff',deep:'#28104e'},I=['#6f5f9a','#c3b6de','#f3eefb','#ffffff'],hair=['#6b6298','#c6bfe4','#ffffff']
  let s=lock('M150 96C96 84 62 118 66 162C44 170 18 160 4 146C12 180 34 200 60 204C42 226 18 232 -2 226C12 256 44 264 70 252C58 284 36 306 12 310C44 328 80 316 98 292C94 322 82 344 64 358C108 356 142 326 150 288L180 170Z',...hair,'M126 116Q86 144 88 200|M80 168Q52 184 20 172|M88 212Q58 238 20 240|M98 246Q80 282 42 304|M118 262Q116 312 88 344|M106 146Q96 220 110 272|M70 194Q46 194 26 184|M84 232Q60 256 36 254',{g:[20,340,170,110],s:8})
  s+=wisps(h.hue,h.deep)+shadow(h,{near:'M152 222Q186 226 214 246Q196 256 178 252Q160 246 152 222Z',far:'M268 222Q252 226 240 246Q246 254 256 249Q265 242 268 222Z'})
  s+=shell(I,G,{shine:.9,back:'#a98bff',engrave:P('M100 200Q112 138 168 116M112 214Q104 256 134 294M126 206Q118 246 142 282',null,{s:3.6,c:'#7f6cab',a:.9})+P('M100 226q14 8 6 22q-8 12 6 22M172 128q18 -8 30 2q10 10 -2 16',null,{s:4,c:G[1]})})
  const horn=(d,l,k)=>P(d,grad(100,0,280,130,'#fff4c0','#e0ac45','#8d5a17','#4c2d0a'),{s:8})+clip(d,P(l,null,{s:5,c:'#6b4212',a:.8})+P(k,null,{s:5,c:'#fff8dc',a:.85}))
  s+=horn('M106 134C72 100 72 38 112 -4C108 40 132 76 164 104Z','M80 88l40 -16M82 62l32 -10M92 112l48 -26M90 36l20 -4M98 16l14 0','M98 100C84 66 92 34 104 16')
  s+=horn('M240 104C268 80 280 36 268 -2C310 34 316 96 280 144Z','M258 88l44 20M270 60l40 12M276 32l30 6M274 12l16 4','M286 116C300 84 296 48 282 26')
  s+=P('M94 172Q190 92 288 164L286 146Q190 76 96 150Z',grad(94,140,288,160,...G,'#a8741f'),{s:6})
  return s+guard(G)+P('M196 84L216 118L198 154L180 118Z',grad(180,84,216,154,'#fff','#c58bff','#4f1da0'),{s:6})+P('M196 96L206 118L198 138',null,{s:3,c:'#fff',a:.9})+rivet(112,300,G)},
 prometeo(){const h={hue:'#2ff5dc',deep:'#06343a'},I=['#5d3d22','#b98a58','#ecd3a4','#fff8e4'],f=['#075862','#17bdb4','#a8ffee']
  let s=''
  s+=wisps(h.hue,h.deep)+shadow(h,{near:'M154 232Q180 220 212 240Q200 260 178 257Q160 250 154 232Z',far:'M266 232Q252 222 240 240Q246 258 256 254Q264 248 266 232Z'})
  s+=shell(I,G,{shine:.9,back:'#4ff0dc',engrave:P('M102 196Q116 140 172 118M112 222q18 10 8 28q-10 14 8 26M96 236q-4 24 10 40',null,{s:4,c:'#8a5f32',a:.9})+P('M132 196q-10 -26 14 -46q0 18 14 14q4 -20 26 -28q-6 18 10 20',null,{s:5,c:'#16a79f',a:.95})})
  return s+guard(I.slice(1))+P('M92 170Q190 100 286 166L285 150Q190 84 94 150Z',grad(94,140,288,160,...G,'#a8741f'),{s:6})+spark4(212,130,32,['#0f8f8a','#8ffcea'],6)+rivet(114,300,G)},
 lia(){const h={hue:'#6fefff',deep:'#0a2c4e'},I=['#5e7f92','#b9c6c6','#f1ead8','#ffffff'],R=['#6d1026','#cf3344','#ff9a7a']
  // Swept crest, like a wing of fire
  let s=''
  s+=wisps(h.hue,h.deep)+shadow(h,{near:'M156 230Q184 218 212 238Q200 262 178 258Q160 252 156 230Z',far:'M266 230Q252 220 241 238Q246 258 256 255Q264 248 266 230Z'})
  s+=shell(I,G,{shine:.95,back:'#7ddcff',engrave:P('M100 204Q112 140 172 114M112 222Q106 262 138 298M128 210Q120 250 146 286',null,{s:3.6,c:'#7f98a4',a:.95})+P('M118 246q10 -16 26 -8M112 268q14 -12 30 2',null,{s:4,c:G[1]})})
  const wing='M112 196C82 190 56 166 48 132C66 146 84 150 100 148C84 134 74 114 74 92C92 118 122 132 146 160Z'
  s+=P(wing,grad(60,110,140,190,...G.slice().reverse()),{s:7})+P('M66 146Q92 164 124 172M86 116Q104 142 134 160',null,{s:4,c:'#7a4a18'})
  return s+guard(I.slice(1))+P('M148 176Q200 128 286 166L284 150Q210 110 142 158Z',grad(140,150,288,160,...G,'#a8741f'),{s:6})+P('M216 118L230 142L218 168L204 142Z',grad(204,118,230,168,'#fff','#6fefff','#1580b4'),{s:6})+rivet(114,300,G)},

 flame(){const f=['#075862','#17bdb4','#a8ffee']
  let s=lock('M96 214C62 196 46 158 62 122C40 118 30 92 38 64C50 86 70 88 82 76C64 42 80 2 114 -18C108 18 128 36 146 34C146 0 172 -28 212 -38C196 -8 208 14 226 24C244 16 252 0 250 -18C284 12 294 54 278 86C296 84 304 70 306 54C322 96 304 146 274 170L180 190Z',...f,'M92 184Q70 154 92 112|M100 124Q80 84 102 42|M136 104Q124 64 144 52|M176 96Q158 46 192 4|M214 98Q208 56 230 42|M252 110Q270 78 262 34|M120 164Q100 134 122 94|M236 120Q250 88 242 60',{g:[120,210,200,-30],s:8})
  s+=`<g ${soft(6)} opacity=".85">${P('M112 150C102 112 134 84 154 92C156 54 180 40 190 26C188 64 220 68 230 88C250 88 256 114 246 146Z','#e2fff8',{s:0})}</g>`
  return s},
 crest(){const R=['#6d1026','#cf3344','#ff9a7a']
  let s=lock('M214 90C196 34 130 22 86 48C60 40 30 44 4 30C12 60 34 78 58 82C36 92 10 92 -10 82C4 114 36 128 64 122C48 142 24 152 4 148C26 176 66 178 92 158L150 130Z',...R,'M190 74Q140 44 92 66|M88 60Q56 60 26 46|M80 92Q48 106 14 100|M88 122Q62 148 30 156|M170 90Q120 72 80 100|M150 108Q110 104 88 138',{g:[20,150,200,40],s:8})
  return s},
 // ---- Lía. Four units of these for one of the game.
 tunic(){const I=['#5e7f92','#b9c6c6','#f1ead8','#ffffff'],B=['#0f2140','#23507c','#4f8fbd'],L=['#7b5a3c','#d8c7a4','#fff6df']
  const skirt='M170 214Q150 262 92 298Q120 308 140 300L134 322Q170 304 196 322Q226 306 252 320L258 300Q284 304 300 292Q272 258 262 210Z'
  let s=P(skirt,grad(120,300,280,210,...B),{s:9})+clip(skirt,P('M176 220Q168 270 128 306M206 220Q206 270 196 322M236 220Q246 270 254 318',null,{s:9,c:'#0c1a33',a:.75})+P('M190 220Q186 270 164 312M222 220Q230 270 228 314',null,{s:5,c:'#8fc6ea',a:.7})+P('M84 290Q120 298 142 288L140 308Q170 292 196 308Q226 292 254 306L260 288Q284 292 306 282',null,{s:7,c:G[1]}))
  // Strips of the armour
  for(const [x,t] of [[166,14],[190,6],[214,0],[238,-6],[260,-13]]) s+=`<g transform="rotate(${t} ${x} 226)">${P(`M${x-11} 222H${x+11}L${x+10} 262L${x} 272L${x-10} 262Z`,grad(x-10,222,x+10,270,...L.slice().reverse()),{s:5})}<circle cx="${x}" cy="256" r="4" fill="${G[1]}"/></g>`
  const cuir='M160 150Q196 136 262 148Q276 170 266 198L262 230Q214 244 168 232Q152 190 160 150Z'
  s+=P(cuir,rad(232,166,110,I[3],I[2],I[1],I[0]),{s:9})+clip(cuir,P('M150 150Q158 210 172 240L140 240Z',I[0],{s:0,a:.8,x:soft(6)})+P('M178 172Q206 192 232 184Q252 180 268 168M184 200Q214 212 264 200M224 186V236',null,{s:4,c:'#7f98a4',a:.9})+P('M262 152Q272 180 262 226',null,{s:5,c:'#8ff0ff',a:.8,x:soft(2)}))
  s+=P('M166 226Q214 240 264 224L264 240Q214 256 168 242Z',grad(166,230,264,240,...G,'#a8741f'),{s:6})
  s+=P('M224 170L236 184L226 202L212 186Z',grad(212,170,236,202,'#fff','#6fefff','#1580b4'),{s:5})
  // Scarf
  const scarf='M142 126Q204 108 270 128Q286 146 262 158Q216 176 158 158Q128 146 142 126Z'
  s+=P(scarf,grad(140,170,260,110,'#7d1430','#d8394a','#ff8f78'),{s:8})+clip(scarf,P('M146 142Q204 160 272 140M160 130Q210 142 262 128',null,{s:5,c:'#7d1430',a:.7})+P('M156 148Q210 166 262 150',null,{s:3,c:'#ffb59d',a:.9}))
  // Shoulder guard, on the side of the sword
  const pad='M224 130Q262 118 286 148Q292 172 276 184Q250 170 226 176Q214 150 224 130Z'
  s+=P(pad,rad(262,136,60,I[3],I[2],I[1]),{s:7})+P('M226 176Q250 170 276 184',null,{s:12})+P('M226 176Q250 170 276 184',null,{s:6,c:G[1]})+spark4(252,150,14,G,4)
  return s},
 boot(){let s=P('M180 82Q172 130 180 168L226 168Q232 120 226 82Z',grad(176,90,226,160,'#1c1420','#4a3440','#2a1c28'),{s:9})
  s+=P('M176 160L230 160L232 180Q262 186 264 202Q236 210 178 204Q170 184 176 160Z',grad(176,200,260,160,'#4a2a1a','#8f5a32','#d39a5c'),{s:9})
  s+=P('M172 122Q204 112 236 122L232 170Q204 180 178 170Z',grad(172,170,236,118,'#7f98a4','#e9e6da','#ffffff'),{s:7})+P('M176 128Q204 118 232 128',null,{s:6,c:G[1]})+P('M208 132V166',null,{s:4,c:'#7f98a4'})+P('M184 188Q214 196 246 194',null,{s:4,c:'#ffd9a0',a:.8})
  return s},
 glove(){let s=P('M112 210Q100 228 112 250L186 256L190 204Z',grad(110,250,190,200,'#7f98a4','#e9e6da','#ffffff'),{s:8})+P('M118 214Q110 230 118 248M180 208Q174 230 178 252',null,{s:6,c:G[1]})+P('M132 222L168 220',null,{s:4,c:'#fff',a:.9})
  s+=P('M184 204Q214 194 236 208Q246 226 236 248Q214 262 188 254Q178 230 184 204Z',grad(184,256,236,200,'#1d2c44','#46658c','#8fb7da'),{s:8})+P('M206 204Q214 226 208 250M222 204Q230 226 224 250',null,{s:4,c:'#1d2c44'})+P('M192 212Q200 206 212 206',null,{s:4,c:'#d6efff',a:.8})
  return s},
}

// ---- Medusa: the same living shadow, with a mask of tarnished gold.
const V=['#0b2a22','#1f6b4b','#63c987','#d8ffc9'],OLD=['#3d2c0e','#9a7a2c','#e6cf74','#fffbd0']
const medusa = {
 mask(){const h={hue:'#7dff9a',deep:'#0a3324'}
  let s=P('M136 270L126 372Q170 392 226 368L214 300Z',grad(130,350,220,280,'#04050c',h.deep))
  const skull='M96 214C84 120 150 82 208 88C268 92 292 140 276 200C278 230 264 292 236 322Q200 340 164 318C124 300 100 260 96 214Z'
  s+=P(skull,rad(210,230,170,'#0f3a2a','#081a18','#04060c'),{s:8})
  s+=shadow(h,{near:'M148 216Q186 216 216 246Q196 262 174 252Q156 240 148 216Z',far:'M272 216Q252 222 240 246Q248 258 258 250Q268 238 272 216Z'})
  s+=clip(skull,[[112,180],[106,212],[110,246],[122,278],[140,300],[128,196],[126,230],[136,262]].map(([x,y])=>P(`M${x-9} ${y}Q${x} ${y-12} ${x+9} ${y}Q${x} ${y+12} ${x-9} ${y}Z`,'#1f6b4b',{s:2.5,c:'#63c987',a:.75})).join(''))
  // Half mask that covers the brow and the cheek
  const mask='M100 176Q150 110 214 120Q262 122 286 168Q280 196 262 206Q242 196 230 212L224 244L212 214Q178 194 142 208Q150 250 178 286Q188 306 184 322Q130 300 108 246Q98 212 100 176Z'
  s+=P(mask,rad(224,136,200,OLD[3],OLD[2],OLD[1],OLD[0]),{s:8})+clip(mask,P('M112 190Q160 142 216 148Q256 150 276 176M116 224Q128 262 158 294M126 210Q136 250 168 286',null,{s:5,c:'#5d4414',a:.9})+P('M150 134Q190 118 226 128',null,{s:6,c:'#fff',a:.85})+P('M106 216Q116 262 176 312',null,{s:5,c:'#7dffb0',a:.7,x:soft(2)}))
  s+=P('M176 190Q214 176 268 188',null,{s:4,c:'#5d4414'})
  s+=P('M216 126L232 152L218 182L202 154Z',grad(202,126,232,182,'#fff','#7dff9a','#0f7a48'),{s:6})
  // Fangs of light
  s+=P('M196 292Q220 300 246 288L240 294L234 308L228 296L210 298L204 312L200 296Z','#d8ffc9',{s:2,c:h.hue})
  return s},
 snake(){const d='M20 236C60 196 104 266 150 232C196 198 230 214 268 222C296 206 344 204 372 226Q384 238 370 248Q338 268 292 262Q262 256 236 250C204 244 180 268 146 276C100 288 60 244 24 258Z'
  let s=P(d,grad(20,280,60,190,V[1],V[2],V[3]),{s:9})+clip(d,P('M20 254C60 236 104 280 150 262C196 236 230 246 300 262L300 300H20Z',V[0],{s:0,a:.75})+[50,80,112,144,176,208,240].map((x,i)=>P(`M${x} ${[226,236,250,240,224,220,224][i]}l12 -10l12 12l-12 12Z`,OLD[1],{s:3,c:V[0]})).join('')+P('M282 218Q320 208 356 222',null,{s:5,c:'#fff',a:.7}))
  s+=P('M330 222Q346 218 352 230Q340 236 330 222Z','#fff3a0',{s:4})+P('M372 240L396 236M372 240L394 248',null,{s:4,c:'#ff5a72'})
  return s},
 bust(){let s=''
  const waist='M160 230Q176 300 148 366Q210 392 268 362Q246 300 262 228Z'
  s+=P(waist,grad(150,360,260,230,V[0],V[1],V[2]),{s:9})+clip(waist,P('M196 236Q214 300 204 380L262 376L264 230Z','#cdeaa0',{s:0,a:.35})+[256,280,304,328,352].map(y=>P(`M190 ${y}Q226 ${y+12} 262 ${y-2}`,null,{s:4,c:V[0],a:.8})).join(''))
  const cuir='M130 124Q208 96 284 126Q296 176 272 218Q264 246 214 256Q166 252 148 222Q124 176 130 124Z'
  s+=P(cuir,rad(238,140,150,OLD[3],OLD[2],OLD[1],OLD[0]),{s:9})+clip(cuir,P('M150 176Q180 214 212 192Q246 212 280 170M212 130V252M158 224Q212 246 268 216',null,{s:6,c:'#5d4414',a:.9})+P('M236 122Q270 128 276 156',null,{s:6,c:'#fff',a:.8})+P('M136 140Q134 196 160 236',null,{s:7,c:'#7dffb0',a:.5,x:soft(3)}))
  s+=P('M212 168Q234 176 230 200L212 222L194 200Q190 176 212 168Z',grad(194,168,232,222,'#fff','#7dff9a','#0f7a48'),{s:6})
  s+=P('M118 116Q208 74 296 118L290 140Q208 108 126 138Z',grad(118,130,296,120,...OLD),{s:7})
  for(const x of [138,276])s+=P(`M${x-34} 142Q${x-28} 100 ${x+4} 102Q${x+36} 108 ${x+34} 146Q${x} 126 ${x-34} 142Z`,rad(x+8,110,60,...OLD.slice().reverse()),{s:8})+P(`M${x} 102l8 -30l10 34Z`,OLD[2],{s:6})
  return s},
 claw(){let s=P('M176 96Q160 170 180 240L222 240Q240 170 222 96Z',grad(170,100,230,230,V[2],V[1],V[0]),{s:9})
  s+=P('M168 176Q200 160 234 176L240 256Q204 276 170 256Z',grad(168,260,240,170,...OLD),{s:8})+P('M172 186Q202 172 232 186M174 248Q204 264 238 248',null,{s:5,c:'#5d4414'})+P('M204 176V262',null,{s:5,c:'#fffbd0',a:.8})
  for(const [x,t] of [[176,14],[198,4],[220,-8],[240,-24]])s+=`<g transform="rotate(${t} ${x} 262)">${P(`M${x-9} 256Q${x-12} 296 ${x} 330Q${x+14} 296 ${x+10} 256Z`,grad(x,256,x,330,V[1],V[2],V[3]),{s:7})}</g>`
  return s},
 coil(){const back='M210 262C300 252 396 282 392 330C388 366 320 372 262 370L150 370C80 372 8 356 10 316C12 280 90 262 210 262Z'
  let s=P('M20 338C-30 330 -22 280 14 270C-6 262 -14 244 -4 230C10 252 34 254 52 270C70 290 60 336 20 338Z',grad(-10,340,50,230,V[0],V[1],V[2]),{s:9})
  const ring=(cx,cy,rx,ry)=>{const d=`M${cx-rx} ${cy}C${cx-rx} ${cy-ry*1.4} ${cx+rx} ${cy-ry*1.4} ${cx+rx} ${cy}C${cx+rx} ${cy+ry*1.4} ${cx-rx} ${cy+ry*1.4} ${cx-rx} ${cy}Z`
   let q=P(d,grad(cx,cy-ry,cx,cy+ry,V[2],V[1],V[0]),{s:9})
   let g='';for(let i=0;i<13;i++){const x=cx-rx+(i+.5)*rx*2/13;g+=P(`M${x} ${cy-ry*.7}l13 14l-13 14l-13 -14Z`,i%2?OLD[1]:V[0],{s:3,c:V[0],a:.85})}
   return q+clip(d,g+P(`M${cx-rx} ${cy+ry*.3}Q${cx} ${cy+ry*1.3} ${cx+rx} ${cy+ry*.3}`,null,{s:12,c:'#cdeaa0',a:.35})+P(`M${cx-rx*.6} ${cy-ry*.82}Q${cx} ${cy-ry*1.1} ${cx+rx*.7} ${cy-ry*.75}`,null,{s:7,c:V[3],a:.7}))}
  s+=ring(196,334,186,44)+ring(204,292,146,40)+ring(210,254,104,36)
  return s},
 // Someone who looked
 statue(){const T=['#2c3440','#66727c','#a9b4b2','#e4ebdf']
  let s=P('M96 392H318V366H300L292 350H122L112 366H96Z',grad(96,390,300,350,T[0],T[1],T[2]),{s:8})
  s+=P('M150 352L160 250H198L204 352ZM214 352L212 250H252L268 352Z',grad(150,352,260,250,T[0],T[1],T[2]),{s:8})
  s+=P('M140 150Q206 128 268 152L262 268Q206 288 150 268Z',rad(232,166,150,T[3],T[2],T[1],T[0]),{s:8})+P('M160 176Q206 200 254 176M206 150V276M152 240Q206 258 260 240',null,{s:5,c:T[0],a:.8})
  s+=P('M142 156Q96 150 78 100L62 30Q88 20 98 40L112 96Q132 124 168 130Z',grad(70,150,150,40,T[0],T[1],T[2]),{s:8})
  s+=P('M262 156Q312 186 304 250Q252 282 230 240Q226 186 262 156Z',rad(276,200,70,T[3],T[2],T[1]),{s:8})+spark4(268,220,24,[T[0],T[2]],5)
  s+=P('M160 104Q154 44 208 42Q260 44 254 96L246 128Q206 150 172 132Z',rad(228,64,100,T[3],T[2],T[1],T[0]),{s:8})+P('M190 92L250 88L240 122L212 126L210 100Z',T[0],{s:5})+P('M150 60Q160 6 230 12Q276 24 268 60Q230 30 186 46Z',grad(150,60,260,10,T[0],T[1],T[2]),{s:7})
  s+=P('M232 60L222 92L238 110L226 140L240 170L228 206M150 262L172 236L166 206',null,{s:5,c:T[0]})
  s+=P('M98 392Q90 360 116 350Q108 372 124 392ZM300 392Q320 366 300 346Q306 372 286 392Z','#2f7a55',{s:5})
  return s},
}

// Where each piece turns, in the box of the drawing
const pivots = { flame: [198, 300], crest: [198, 300], tunic: [212, 228], boot: [203, 100], glove: [212, 228], mask: [180, 340], snake: [24, 246], bust: [208, 360], claw: [200, 110], coil: [208, 372], statue: [208, 390] }
const box = [-28, -60, 432, 460]
const svg = (fn) => {
  defs = []
  const body = fn()
  const blur = [2, 3, 4, 5, 6, 8, 9].map((n) => `<filter id="b${n}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${n}"/></filter>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${box[2]}" height="${box[3]}" viewBox="${box.join(' ')}"><defs>${blur}${defs.join('')}</defs>${body}</svg>`
}
const pack = String.raw`
import sys, json, io
from base64 import b64decode
from PIL import Image
job = json.load(sys.stdin)
for sheet, items in job['sheets'].items():
    cut = []
    for name, data, (u, v) in items:
        im = Image.open(io.BytesIO(b64decode(data))).convert('RGBA')
        a, b, c, d = im.getchannel('A').point(lambda q: 255 if q > 6 else 0).getbbox()
        cut.append((name, im.crop((a, b, c, d)), u - a, v - b))
    x = y = row = wide = 0; spots = []
    for name, im, u, v in cut:
        if x + im.width > 1500: x = 0; y += row + 4; row = 0
        spots.append((x, y)); x += im.width + 4; row = max(row, im.height); wide = max(wide, x)
    page = Image.new('RGBA', (wide, y + row))
    for (name, im, u, v), at in zip(cut, spots):
        page.paste(im, at); print(f'{name}: [{at[0]}, {at[1]}, {im.width}, {im.height}, {round(u)}, {round(v)}],')
    page.save(f"{job['base']}/arte/{sheet}.webp", quality=90, method=6); print(sheet, page.size)
`
;(async () => {
  const browser = await chromium.launch()
  const sheets = { heroes: [], medusa: [] }
  for (const [sheet, list] of [['heroes', pieces], ['medusa', medusa]])
    for (const [name, fn] of Object.entries(list)) {
      const text = svg(() => fn.call(list)),
        page = await browser.newPage({ viewport: { width: box[2], height: box[3] } })
      await page.setContent('<style>body{margin:0}svg{display:block}</style>' + text)
      const shot = await page.screenshot({ omitBackground: true }),
        [u, v] = pivots[name] || [198, 300]
      sheets[sheet].push([name, shot.toString('base64'), [u - box[0], v - box[1]]])
      await page.close()
    }
  await browser.close()
  console.log(execFileSync(process.env.PYTHON || 'python3', ['-c', pack], { input: JSON.stringify({ base, sheets }), maxBuffer: 1e8 }).toString())
})()
