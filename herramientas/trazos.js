// Trazos comunes de las láminas dibujadas: tinta, metales, sombra viva y empaquetado.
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
const mir=(s,cx=0)=>s+`<g transform="translate(${2*cx} 0) scale(-1 1)">${s}</g>`
const at=(x,y,r,s,b)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${Array.isArray(s)?s.join(' '):s})">${b}</g>`
const orb=(x,y,r,c,a=.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${rad(x,y,r,c,c+'00')}" opacity="${a}"/>`
const BLUR = [2, 3, 4, 5, 6, 8, 9].map((n) => `<filter id="b${n}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${n}"/></filter>`).join('')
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
// sheets: { file: [[name, draw, [x, y, width, height], [u, v], scale]] }
async function render(sheets) {
  const browser = await chromium.launch(),
    job = {}
  for (const [sheet, list] of Object.entries(sheets)) {
    job[sheet] = []
    for (const [name, draw, box, [u, v], k = 1] of list) {
      defs = []
      const body = draw(),
        w = Math.ceil(box[2] * k),
        h = Math.ceil(box[3] * k),
        page = await browser.newPage({ viewport: { width: w, height: h } })
      await page.setContent(`<style>body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box[0]} ${box[1]} ${w / k} ${h / k}"><defs>${BLUR}${defs.join('')}</defs>${body}</svg>`)
      job[sheet].push([name, (await page.screenshot({ omitBackground: true })).toString('base64'), [(u - box[0]) * k, (v - box[1]) * k]])
      await page.close()
    }
  }
  await browser.close()
  console.log(execFileSync(process.env.PYTHON || 'python3', ['-c', pack], { input: JSON.stringify({ base, sheets: job }), maxBuffer: 1e8 }).toString())
}
module.exports = { INK, P, grad, rad, clip, soft, lock, shadow, shell, guard, rivet, spark4, wisps, mir, at, orb, G, BR, render }
