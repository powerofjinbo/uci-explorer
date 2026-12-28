import type {Section} from './construction'
import {ALUMINUM,LIGHT} from './mesh'
import {fascia,nickel,paint,tar,teak} from './culturalMaterials'

const rose='#b18173',edge='#c19585',brown='#714d45'

// An upper flange catches the light on each slat. Split the two
// longitudinal members and three transverse channels at their bearings.
export function culturalCanopy(p:Section,x:number,z:number,u:number,v:number,n:number,detail:boolean){
  const mx=(x+u)/2,mz=(z+v)/2
  for(const a of [x,u]){
    p.box(a,5.791,mz,.173,.38,v-z+.036,rose,ALUMINUM)
    p.box(a,5.984,mz,.21,.029,v-z+.025,edge,ALUMINUM)
    if(!detail)continue
    p.box(a,5.601,mz,.209,.028,v-z,paint,ALUMINUM)
    p.box(a,5.584,mz,.102,.012,v-z,teak,ALUMINUM)
  }
  for(const a of [z+.084,mz,v-.084]){
    p.box(mx,5.679,a,u-x,.188,.093,brown,ALUMINUM)
    for(const h of [5.586,5.775])p.box(mx,h,a,u-x+.083,.036,.201,fascia,ALUMINUM)
    if(!detail)continue
    for(const w of [x+.136,u-.136]){
      p.box(w,5.683,a,.142,.214,.219,paint,ALUMINUM)
      for(const b of [-1,1])p.box(w,5.563,a+b*.054,.028,.02,.03,tar,ALUMINUM)
    }
  }
  const d=(u-x)/n
  for(let i=1;i<n;i++){
    const a=x+i*d
    p.box(a,5.891,mz,d*.698,.194,v-z-.017,'#bc8a78',ALUMINUM)
    if(detail){
      p.box(a,5.795,mz,d*.8,.021,v-z-.018,'#cca092',ALUMINUM)
      p.box(a,5.978,mz,d*.739,.026,v-z-.013,edge,ALUMINUM)
    }
  }
  if(!detail)return
  const lamps=n>9?[x+(u-x)*.299,x+(u-x)*.833]:[(x+u)/2]
  for(const b of [(z+mz)/2,(v+mz)/2])for(const a of lamps){
    p.box(a,5.762,b,.186,.064,.211,brown,ALUMINUM)
    p.post(a,5.703,b,.071,.037,tar,10,.071,ALUMINUM)
    // These fixtures are seen from underneath. A cylinder only supplies
    // the top cap, so close the lower reflector explicitly.
    const lens=(j:number)=>p.at(a+.054*Math.cos(j*Math.PI/5),5.703,b+.054*Math.sin(j*Math.PI/5))
    for(let j=0;j<10;j++)p.g.tri(p.at(a,5.703,b),lens(j),lens(j+1),'#f6e9cc',LIGHT)
  }
}

// Outside light above the beam, on a short articulated bracket.
export function porchLight(p:Section){
  const t=p.turn(.406,-4.026,.055)
  t.box(0,6.014,0,.151,.048,.159,nickel,ALUMINUM)
  t.pipe([0,6.02,0],[-.066,6.103,0],.026,paint)
  t.pipe([-.076,6.12,-.139],[-.076,6.12,.139],.021,nickel)
  const pt=(x:number,h:number,b:number)=>t.at(-.083+.957*x-.29*h,6.121+.291*x+.957*h,b)
  const shell=(x:number,w:number,h:number)=>[
    pt(x,-h,-w),pt(x,-h,w),pt(x,h,w),pt(x,h,-w),
  ]
  const rim=shell(-.075,.138,.077),back=shell(.073,.105,.051)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    t.g.quad(rim[i],back[i],back[j],rim[j],'#bfbdb1',ALUMINUM)
  }
  t.g.quad(rim[0],rim[1],rim[2],rim[3],'#e6dfc7',LIGHT)
  t.g.quad(back[3],back[2],back[1],back[0],nickel,ALUMINUM)
}
