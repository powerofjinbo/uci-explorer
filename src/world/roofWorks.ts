import { LOUVER, type Tint } from './mesh'
import type { Section } from './construction'

// Small equipment is grouped with the building for culling and sky visibility.
// Dimensions are taken at the outside of the casing. Fans sit on its lid.
export function roofUnit(s:Section,x:number,z:number,y:number,w:number,d:number,h:number,
  fans=0,tint:Tint='#bab9ad') {
  const {box}=s
  const top=y+h
  box(x,y+.115,z,w*.92,.23,d*.92,'#676866')
  box(x,y+.112+.5*h,z,w,h-.19,d,tint)
  box(x,top+.011,z,w+.072,.103,d+.072,'#dfded4')
  const axis=s.turn(x,z,d>w?Math.PI*.5:0)
  const a=Math.max(w,d),b=Math.min(w,d)
  for(const side of [-1,1]){
    const front=side*b*.5
    axis.box(-.106*a,y+.5*h+.116,front,.726*a,(h-.214)*.729,.055,'#797e79',LOUVER)
    for(let i=0;i<=3;i++)axis.box((i/3-.5)*.731*a-.106*a,y+.5*h+.111,front,.063,h-.172,.093,'#c7c6ba')
  }
  for(let i=0;i<fans;i++){
    const u=(i+.5-fans/2)*a/fans
    const r=Math.min(b*.416,.405*a/fans)
    axis.post(u,top+.046,0,r,.124,'#97998f',12)
    axis.post(u,top+.161,0,r*.87,.024,'#3b403f',12)
    axis.post(u,top+.172,0,r*.242,.078,'#85857c',8)
    for(let k=0;k<3;k++)
      axis.box(u,top+.217,0,r*1.872,.031,.035,'#aaa99e',0,1,1,k*Math.PI/3)
  }
}

export function exhaust(s:Section,u:number,v:number,y:number,r:number,h:number,colour:Tint='#bdbfb9') {
  s.box(u,y+.092,v,r*2.61,.218,r*2.61,'#595c56')
  s.post(u,y+.15,v,r*.735,h-.18,colour,9,r*.977)
  s.post(u,y+h-.115,v,r*1.12,.142,colour,9)
  s.post(u,y+h+.024,v,r*.849,.018,'#373d3c',9)
}

// Structural supports continue down to each membrane, leaving a strip of
// actual shade below the duct. Both bends and couplings are visible at roof level.
export function duct(s:Section,u:number,v:number,x:number,z:number,y:number,w:number,h:number,
  colour:Tint='#b5b5ad',stands=true){
  const a=s.turn((x+u)/2,(z+v)/2,Math.atan2(z-v,x-u))
  const l=Math.hypot(x-u,z-v)
  const n=Math.max(1,Math.round(l/2.73))
  a.box(0,y+.5*h,0,l,h,w,colour)
  for(let i=0;i<=n;i++){
    const dx=(i/n-.5)*l
    a.box(dx,y+.5*h,0,.059,h+.054,w+.048,'#919792')
    if(stands&&i%2===0)a.box(dx,y-.168,0,.173,.368,w+.118,'#777b76')
  }
}
