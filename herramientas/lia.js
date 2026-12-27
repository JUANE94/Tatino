// Dibuja el cuerpo articulado de Lía para Ecos del Olympo y lo empaqueta en arte/lia.webp.
//   node herramientas/lia.js   (necesita Playwright y Pillow)
// El yelmo y el penacho siguen en arte/heroes.webp. Enseña las medidas que se copian en lete/cuerpo.js.
const { INK, P, grad, rad, clip, soft, spark4, at, G, render } = require('./trazos')
const I=['#5e7f92','#b9c6c6','#f1ead8','#ffffff'],B=['#0f2140','#23507c','#4f8fbd'],L=['#7b5a3c','#d8c7a4','#fff6df'],K=['#0a1226','#1d3352','#3f648c']
// Design: 5 units for one of the game. Each piece has its joint on (0, 0).
const pieces={
 pecho(){ // waist on (0,0), shoulders at -110
  const d='M-50 -112Q0 -130 54 -112Q70 -84 58 -48L50 2Q0 18 -46 4Q-64 -60 -50 -112Z'
  let s=P(d,rad(26,-96,120,I[3],I[2],I[1],I[0]),{s:10})+clip(d,P('M-60 -112Q-50 -40 -34 8L-70 8Z',I[0],{s:0,a:.8,x:soft(6)})+P('M-30 -86Q0 -62 28 -74Q48 -80 62 -92M-24 -52Q8 -38 56 -52M-20 -24Q10 -12 52 -24M16 -70V6',null,{s:5,c:'#7f98a4',a:.9})+P('M52 -108Q64 -80 52 -30',null,{s:6,c:'#8ff0ff',a:.8,x:soft(2)}))
  s+=P('M-46 -12Q4 4 54 -12L52 10Q4 26 -46 10Z',grad(-46,0,54,0,...G,'#a8741f'),{s:7})+spark4(12,2,15,G,4)
  return s+P('M20 -94L34 -76L22 -56L6 -74Z',grad(6,-94,34,-56,'#fff','#6fefff','#1580b4'),{s:6})},
 bufanda(){const d='M-64 -10Q0 -36 70 -10Q86 12 58 26Q4 48 -48 26Q-82 10 -64 -10Z'
  return P(d,grad(-60,30,60,-30,'#7d1430','#d8394a','#ff8f78'),{s:9})+clip(d,P('M-60 8Q4 30 72 4M-44 -8Q8 8 60 -8',null,{s:6,c:'#7d1430',a:.7})+P('M-48 16Q8 36 58 16',null,{s:4,c:'#ffb59d',a:.9}))},
 hombro(){return P('M-34 10Q-40 -34 2 -40Q42 -34 38 16Q0 0 -34 10Z',rad(10,-30,70,I[3],I[2],I[1]),{s:9})+P('M-36 12Q0 0 40 18',null,{s:14})+P('M-36 12Q0 0 40 18',null,{s:7,c:G[1]})+spark4(4,-14,15,G,5)},
 brazo(){return P('M-19 -14Q0 -24 19 -14L18 70Q0 84 -16 70Z',grad(-20,0,20,0,...K),{s:9})+P('M-17 34H18',null,{s:15})+P('M-16 34H17',null,{s:7,c:G[1]})},
 ante(){ // elbow on (0,0), closed hand at x=88
  let s=P('M-14 -22Q-26 0 -14 22L62 25L66 -24Z',grad(0,25,0,-25,'#7f98a4','#e9e6da','#ffffff'),{s:9})+P('M-9 -19Q-18 0 -9 20M56 -21Q50 0 54 22',null,{s:7,c:G[1]})+P('M6 -9L42 -12',null,{s:5,c:'#fff',a:.9})
  return s+P('M60 -27Q94 -40 118 -24Q130 0 118 25Q92 40 64 28Q54 0 60 -27Z',grad(60,32,118,-34,'#1d2c44','#46658c','#8fb7da'),{s:10})+P('M84 -30Q92 0 86 30M103 -30Q112 0 105 30',null,{s:5,c:'#1d2c44'})+P('M70 -20Q80 -27 92 -26',null,{s:5,c:'#d6efff',a:.8})},
 mano(){ // open hand, for balance
  let s=P('M-14 -20Q-26 0 -14 20L56 22L60 -21Z',grad(0,25,0,-25,'#7f98a4','#e9e6da','#ffffff'),{s:9})+P('M-9 -17Q-18 0 -9 18M50 -18Q45 0 49 19',null,{s:7,c:G[1]})
  return s+P('M56 -22Q74 -34 88 -28L122 -38Q132 -32 126 -24L104 -14L134 -12Q142 -4 134 2L106 4L126 16Q128 26 118 26L92 20Q74 32 58 22Z',grad(60,30,118,-34,'#1d2c44','#46658c','#8fb7da'),{s:8})},
 muslo(){return P('M-25 -10Q0 -24 26 -10L20 66Q0 80 -19 66Z',grad(-24,0,24,0,...K),{s:9})+P('M-10 0V50',null,{s:5,c:'#6f97bd',a:.5})},
 pierna(){ // knee on (0,0), ankle at 58
  let s=P('M-18 4L-14 60Q4 72 22 60L28 4Z',grad(-20,0,28,0,'#1c1420','#4a3440'),{s:9})
  s+=P('M-24 0Q4 -10 34 0L28 50Q4 58 -18 50Z',grad(-24,50,34,0,'#7f98a4','#e9e6da','#ffffff'),{s:8})+P('M8 6V46',null,{s:5,c:'#7f98a4'})
  return s+P('M-27 4Q-24 -26 6 -28Q38 -26 37 4Q6 -8 -27 4Z',rad(14,-18,46,I[3],I[2],I[1]),{s:8})+P('M-22 0Q6 -11 32 0',null,{s:6,c:G[1]})},
 bota(){ // ankle on (0,0), sole at 36
  return P('M-20 -8Q4 -16 28 -8L33 8Q64 12 70 28Q72 36 64 36H-20Q-29 16 -20 -8Z',grad(-20,32,60,-4,'#4a2a1a','#8f5a32','#d39a5c'),{s:10})+P('M-14 24Q22 30 56 26',null,{s:5,c:'#ffd9a0',a:.8})+P('M-18 -4Q4 -12 28 -4',null,{s:6,c:G[1]})},
}
// Three skirts, for three moments: at rest, thrown back and open in a turn
const strips=(l)=>l.map(([x,t])=>at(x,0,t,1,P('M-13 -4H13L12 44L0 56L-12 44Z',grad(-12,50,12,0,...L),{s:6})+`<circle cx="0" cy="38" r="4.5" fill="${G[1]}"/>`)).join('')
const skirt=(d,folds,hem,l)=>P(d,grad(-60,110,50,0,...B),{s:10})+clip(d,P(folds,null,{s:11,c:'#0c1a33',a:.75})+P(folds,null,{s:5,c:'#8fc6ea',a:.6,x:'transform="translate(9 0)"'})+P(hem,null,{s:9,c:G[1]}))+strips(l)
Object.assign(pieces,{
 falda(){return skirt('M-48 -8Q-62 50 -92 88Q-60 104 -44 94L-46 112Q-8 96 12 114Q40 98 66 110L70 92Q88 96 98 82Q74 40 54 -8Z','M-34 0Q-40 60 -58 110M2 0Q4 60 2 116M36 0Q48 60 60 110','M-96 78Q-60 92 -40 82L-40 100Q-8 84 12 102Q38 86 62 98L68 80Q88 84 100 70',[[-38,14],[-14,6],[10,0],[34,-7],[52,-14]])},
 falda_atras(){return skirt('M-48 -8Q-92 14 -160 10Q-138 34 -118 32L-140 58Q-100 66 -78 60L-84 86Q-40 82 -16 66L-8 86Q30 74 50 44Q60 20 54 -8Z','M-36 0Q-80 34 -150 34M-8 4Q-34 50 -104 76M22 4Q14 50 -10 84','M-168 0Q-140 24 -106 22L-126 48Q-96 56 -66 48L-70 74Q-36 70 -8 54L2 74Q34 62 56 30',[[-38,58],[-16,44],[8,28],[32,12],[50,-2]])},
 falda_giro(){return skirt('M-48 -8Q-96 2 -158 -14Q-160 12 -138 20L-152 44Q-106 52 -84 42L-78 64Q-30 56 0 46L16 66Q52 58 82 42L98 54Q132 40 146 20L164 24Q162 -4 150 -14Q96 0 54 -8Z','M-38 0Q-90 26 -146 24M-16 4Q-34 34 -74 56M10 4Q14 30 18 60M34 4Q60 30 94 48M46 -2Q90 16 154 14','M-164 2Q-150 6 -128 8L-140 34Q-104 40 -76 30L-70 52Q-30 44 2 34L18 54Q52 46 80 30L98 42Q126 30 142 8L170 14',[[-40,66],[-20,38],[4,4],[28,-34],[48,-62]])},
})
const F=1.1
render({lia:Object.entries(pieces).map(([n,f])=>[n,f,[-190,-150,380,300],[0,0],F])})
