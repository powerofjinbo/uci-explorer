import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT,SANDED,type XYZ} from './mesh'
import {plan} from './surveySites'
import type {Luminaire} from './siteField'
import {knot,line,mallGrid,polarPoint} from './humanitiesMallPlan'
import {arcs,cap,lightCentre,plazaBeds,wallEnds,wallRadius,wallWidth} from './humanitiesMallGateway'
import type {MallGrade} from './humanitiesMallGrade'
import {course} from './humanitiesMallWalls'

// The fittings on the lawn side of the seat wall are flush power boxes.
// Five poles support individual spans running across to the lobby soffit.
const concrete='#c6c2b8',metal='#abaeac'
export const spans=[
  [-66.45,-36.29,22.466],[-53.023,-35.374,25.917],[-39.59,-33.799,29.383],
  [-26.166,-31.33,33.206],[-12.73,-29.14,36.836],
].map(([a,x,z])=>{
  const [u,v]=polarPoint(lightCentre,wallRadius-.059,a)
  const top=cap(a)+3.187
  return {u,v,h:cap(a),top,x,z}
})

export function gatewayLights():Luminaire[]{
  return spans.map(p=>{
    const [x,z]=plan(mallGrid,(p.u+p.x)/2,(p.v+p.z)/2)
    return {x,z,y:(p.top+3.786)/2-.442,reach:5.29,intensity:.273}
  })
}

function strings(s:Section){
  for(const {u,v,h,top,x,z} of spans){
    s.post(u,h-.071,v,.099,.126,metal,10,.098,ALUMINUM)
    s.post(u,h+.039,v,.059,top-h,metal,9,.048,ALUMINUM)
    s.post(u,top+.025,v,.063,.037,'#dad9ca',8,.064,ALUMINUM)
    const n=Math.round(Math.hypot(u-x,v-z)/.467)
    const point=(t:number):XYZ=>[u+(x-u)*t,top+(3.786-top)*t-1.532*t*(1-t),v+(z-v)*t]
    for(let i=1;i<=n;i++){
      const b=point(i/n)
      s.pipe(point((i-1)/n),b,.009,'#52534d',4)
      if(i===n)continue
      const [a,y,c]=b
      s.post(a,y-.05,c,.025,.053,'#51514a',5,.02)
      s.post(a,y-.096,c,.024,.027,'#fbe7ba',7,.046,LIGHT)
      s.post(a,y-.069,c,.046,.037,'#ffebc8',7,.024,LIGHT)
    }
    s.box(x,3.771,z,.115,.136,.102,metal,ALUMINUM)
  }
}
function socket(s:Section,h:number){
  s.box(0,h,0,.14,.184,.022,'#8b8c84',ALUMINUM)
  s.box(0,h+.013,.013,.104,.141,.018,'#bbbcb2',ALUMINUM)
  s.box(0,h+.077,.014,.124,.021,.027,'#8b8c83',ALUMINUM)
}
function rim(s:Section){
  const [a,b]=wallEnds
  for(const t of line(a,b,8).slice(0,-1)){
    const end=t+(b-a)/8
    const path=line(t+.044,end-.044,4).map(d=>knot(polarPoint(lightCentre,wallRadius,d),cap(d)))
    course(s,path,wallWidth,-.595,-.018,'#b8afa1',EXPOSED)
    course(s,path,wallWidth+.012,-.018,0,concrete,SANDED)
    const m=(t+end)/2
    socket(s.turn(...polarPoint(lightCentre,wallRadius-wallWidth/2-.006,m),m*Math.PI/180+Math.PI/2),cap(m)-.178)
  }
  strings(s)
}
function fins(s:Section,mallGrade:MallGrade){
  for(const [k,{c,r,a,b}] of plazaBeds.entries()){
    const h=arcs[k]
    const path=line(a,b,8).map(d=>knot(polarPoint(c,r,d),h))
    const pad=line(a-1.8,b+1.8,8).map(d=>{
      const q=polarPoint(c,r,d)
      return knot(q,(mallGrade.level(...q)??h-.371)+.041)
    })
    course(s,pad,1.121,-.22,.009,'#bcb2a1',EXPOSED)
    course(s,path,.577,-.593,-.032,concrete,EXPOSED)
    course(s,path,.575,-.032,0,'#d0ccbf')
    const t=(a+b)/2
    socket(s.turn(...polarPoint(c,r-.286,t),t*Math.PI/180+Math.PI/2),h-.153)
  }
}

export function gatewaySeats(s:Section,mallGrade:MallGrade){
  rim(s)
  fins(s,mallGrade)
}
