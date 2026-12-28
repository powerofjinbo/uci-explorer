import type {Section} from './construction'
import type {XY} from './surveySites'
import {ALUMINUM,GLASS,LIGHT,MULCH,POLISHED,WOOD} from './mesh'
import {cap,graphite} from './brandywineDetail'
import {circle,lightOpenings,soffit,span,terrace as y,wellEdge,wells} from './brandywinePlan'
import {oval} from './brandywineForecourt'

// Cross sections are surveyed corners, so the planks can fan around
// the change of direction without covering a planting curb or lens.
const route:[XY,XY][]=[
  [[-25.769,-7.612],[-25.769,-2.223]],
  [[-23.936,-7.612],[-21.837,-2.223]],
  [[-20.581,-3.727],[-20.989,-1.957]],
  [[-12.904,-1.556],[-12.562,.433]],
  [[-3.532,-5.619],[-2.062,-4.102]],
  [[.634,-6.457],[.548,-3.944]],
  [[6.482,-5.231],[7.165,-3.321]],
]
const [first,second,third,fourth,fifth,sixth,seventh]=route
export const terraceBeds:XY[][]=[
  [[-21.684,-9.871],[-14.281,-9.824],[-11.418,-4.893],[1.762,-9.569],[4.851,-9.569],
    seventh[0],sixth[0],fifth[0],fourth[0],third[0],[-21.668,-5.194]],
  [fourth[1],[-7.636,1.941],[.472,1.918],[7.829,-1.372],seventh[1],sixth[1],fifth[1]],
  [[-21.394,5.095],[-19.215,4.626],[-16.744,1.144],[-10.393,4.568],[-6.296,5.089]],
  [[-32.105,2.74],[-25.541,2.74],[-27.201,6.178],[-27.862,8.728],[-31.923,10.044]],
  [[-32.079,12.474],[-30.333,13.956],[-27.334,23.606],[-24.425,27.672],
    [-21.186,30.901],[-17.723,32.225],[-16.217,33.873],[-21.054,33.873],[-32.079,26.794]],
  oval(-21.38,1.632,2.184,1.142,-.421,28),
]
export const terraceSoil=y+.107
const point=(p:XY,q:XY,r:number):XY=>[p[0]+(q[0]-p[0])*r,p[1]+(q[1]-p[1])*r]

// The terrace-side green reflection and the broad diffuser visible below
// are separated by a real shaft. There is no solid deck through the lenses.
export function terraceGlass(s:Section,film:Section|undefined,detail:boolean) {
  const outer=wellEdge+.044,h=y+.259
  for(let n=0;n<wells.length;n++) {
    const [x,z]=wells[n],inner=lightOpenings[n],ring=circle(x,z,outer)
    if(!detail) {
      s.post(x,y-.024,z,outer,.26,graphite,12,outer,ALUMINUM)
      cap(s,inner,h,'#7aa2a0',GLASS)
      continue
    }
    const p=([a,b]:XY,h:number)=>s.at(a,h,b)
    const foot=soffit-.021
    for(let i=0,j=ring.length-1;i<ring.length;j=i++) {
      const a=ring[j],b=ring[i],c=inner[i],d=inner[j]
      s.g.quad(p(a,y-.011),p(a,h),p(b,h),p(b,y-.011),'#343637',ALUMINUM)
      s.g.quad(p(a,h),p(d,h),p(c,h),p(b,h),'#272928',ALUMINUM)
      s.g.quad(p(d,h),p(d,foot),p(c,foot),p(c,h),'#ddd9cf')
      s.g.quad(p(a,foot),p(b,foot),p(c,foot),p(d,foot),'#dbd6c9')
    }
    cap(s,inner,foot+.24,'#e6f4f4',LIGHT,true)
    cap(s,inner,foot+.241,'#89b9b5',POLISHED)
    const pane=film??s
    cap(pane,inner,h-.016,'#719693',GLASS)
    cap(pane,inner,h-.016,'#719693',GLASS,true)
  }
}

function planks(s:Section) {
  const wood=['#886653','#826552','#936e5b','#8c6955','#816151']
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[c,d]=route[i]
    const length=(span(a,c)+span(b,d))*.5
    const board=(t:number,h:number,v:boolean)=>{
      const [x,z]=v?point(b,d,t):point(a,c,t)
      return s.at(x,y+h,z)
    }
    const n=Math.ceil(length/.158)
    s.g.quad(board(0,.014,false),board(0,.014,true),board(1,.014,true),board(1,.014,false),'#514740')
    for(let j=0;j<n;j++){
      const t=(j+.018)/n,r=(j+.984)/n
      s.g.quad(board(t,.024,false),board(t,.024,true),board(r,.024,true),board(r,.024,false),
        wood[(i+7*j)%wood.length],WOOD)
    }
  }
  s.edges([first[0],second[0],third[0],fourth[0],fifth[0],sixth[0],seventh[0],seventh[1],
    sixth[1],fifth[1],fourth[1],third[1],second[1],first[1]],(e,_,l)=>e.face(0,l,y,y+.024,0,'#524238'))
}
export function seat(s:Section,x:number,z:number,h:number,w:number,turn:number,drop=0) {
  const f=s.turn(x,z,turn)
  f.box(0,h+.204-drop/2,0,w-.101,.414+drop,.506,'#5c5450',ALUMINUM)
  for(let i=0;i<6;i++){
    const v=(i-2.5)*.098
    f.box(0,h+.443,v,w,.058,.09,i%2?'#9b5e43':'#a96d4b',WOOD)
    for(const d of [-1,1])f.box(d*(w-.036)/2,h+.221,v,.037,.403,.089,'#8f5b43',WOOD)
  }
  for(const x of [-.361,.361])f.box(x*w,h+.474,0,.03,.009,.59,'#898179',ALUMINUM)
}
export function beacon(s:Section,x:number,z:number,h:number) {
  s.box(x,h+.367,z,.127,.737,.127,'#665a4e',ALUMINUM)
  s.box(x,h+.729,z,.147,.14,.145,'#fff0c7',LIGHT)
  s.box(x,h+.821,z,.168,.047,.164,graphite,ALUMINUM)
  for(const d of [-1,1])s.box(x+.073*d,h+.756,z,.009,.133,.15,'#6f6559',ALUMINUM)
}

export function commons(s:Section) {
  planks(s)
  terraceBeds.forEach((p,i)=>{
    const holes=i===0?lightOpenings.slice(0,3):i===1?lightOpenings.slice(3,5):i===2?lightOpenings.slice(5):[]
    cap(s,p,terraceSoil,i===5?'#6e714b':'#86674e',MULCH,false,holes)
    s.edges(p,(e,_,l)=>{
      e.box(l/2,y+.074,0,l+.009,.147,.045,i===5?'#696454':graphite,ALUMINUM)
    })
  })
  seat(s,-24.167,-4.593,y+.024,2.589,Math.PI/2)
  seat(s,-9.223,-3.499,y+.081,2.837,-.41)
  seat(s,1.074,-6.475,y+.053,2.209,.182)
  seat(s,-3.374,2.525,y,3.001,0)
  for(const [x,z] of [[-21.545,-4.51],[-13.59,-1.754],[-5.763,-4.921],[5.247,-5.39],
    [-8.13,1.723],[.358,1.695],[-20.635,4.43],[-26.945,4.396]])
    beacon(s,x,z,terraceSoil-.031)
}
