import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {divisions,type Finish} from './studentGradeField'
import type {XYZ} from './mesh'
import {metric} from './surveySites'
import {bridgeLamps,jaoEdge,jaoGrid,mallEast,mallRow,mallWest,mallY,mouth,pathAxis,pathHalf,
  pathHeight,rim,signLamp,soffit,span,spring,stations,wallEast,wallTop} from './jaoBridgePlan'

// Two independently triangulated surfaces. Do not bridge from one to
// the other at the portals: that would put a triangle across the opening.
export const upper=new CourtGrade(),lower=new CourtGrade()
const strip=(field:CourtGrade,a:XYZ[],b:XYZ[],finish:Finish,materials?:Finish[])=>{
  for(let i=1;i<a.length;i++)field.patch(a[i-1],a[i],b[i],b[i-1],materials?.[i-1]??finish)
}
function edge(field:CourtGrade,a:XYZ,b:XYZ,depth=.61){
  field.side(a,b,depth,'road')
}

const westSlope=profile([[-31,-8.095],[-28,-8.092],[-24,-8.25],[-21,-8.061],[-19,-8.006],
  [-16,-8.035],[0,-7.807],[17,-7.552],[20,-7.52],[24,-7.601],[28,-7.633],[31,-7.707]])
const eastSlope=profile([[-31,-7.892],[-28,-8.024],[-24,-8.18],[-20,-8.37],[-16,-8.398],
  [0,-7.8],[16,-7.181],[19,-7.165],[24,-6.97],[28,-6.78],[31,-6.674]])
const toe=(u:number,v:number)=>u<0?westSlope(v):eastSlope(v)
function section(v:number):XYZ[]{
  const x=pathAxis(v),w=pathHalf(v)
  const p=(side:number,t:number):XYZ=>{
    const a=x+w*side,u=a*(1-t)+side*span*t
    const h=pathHeight(a,v)
    return [u,h+(toe(side,v)-h)*t**1.19,v]
  }
  return [p(-1,1),p(-1,.61),p(-1,.28),p(-1,0),[x,pathHeight(x,v),v],p(1,0),p(1,.28),p(1,.61),p(1,1)]
}
const lane=[-31,-28,-26,-24,-21,-19,-17,-15,-12,-10.6,-8,-6,-4,-2,0,2,4,6,8,10,
  11.9,14,16,18,20,22,24,26,28,30,31]
const sections=lane.map(section)
for(let i=1;i<sections.length;i++){
  strip(lower,sections[i-1],sections[i],'road',['road','road','road','stall','stall','road','road','road'])
}
for(const row of [sections[0],sections[sections.length-1]])
  for(let i=1;i<row.length;i++)edge(lower,row[i-1],row[i])

const street=divisions(mallWest,mallEast,1.41,[26.371,26.82])
for(let i=1;i<street.length;i++){
  const a=mallRow(street[i-1]),b=mallRow(street[i])
  strip(upper,a,b,street[i-1]>=26.82?'stone':street[i-1]>=26.371?'red':'stall')
  for(const j of [0,4])edge(upper,a[j],b[j],.92)
  if(i===street.length-1)for(let j=1;j<b.length;j++)edge(upper,b[j-1],b[j])
}

// The abrupt cut is restricted to the arch. Along each flank a fan of
// grass triangles returns to the old one-metre contour, leaving the two
// neighbouring courtyards and their drainage levels untouched.
const left=-10,right=7.95
const distantWest=profile([[-31,-8],[-28,-8.021],[-24,-8.017],[-21,-7.663],[-19,-7.532],
  [-17,-7.252],[-16,-6.947],[-14,-6.183],[-12,-5.177],[-10,-3.919],[-8,-2.66],[-6,-1.62],
  [-5,-1.177],[5,-1.341],[6,-1.642],[8,-2.572],[10,-3.636],[12,-4.693],[14,-5.622],
  [16,-6.362],[17,-6.595],[19,-6.789],[21,-6.82],[24,-6.808],[28,-6.609],[31,-6.51]])
const distantEast=profile([[-31,-7.702],[-28,-7.773],[-24,-7.904],[-21,-8.017],[-19,-7.924],
  [-17,-7.803],[-16,-7.595],[-14,-6.967],[-12,-6.177],[-10,-4.838],[-8,-2.748],[-6,-1.409],
  [-5,-1.136],[5,-1.228],[6,-1.48],[8,-2.25],[10,-3.393],[12,-4.724],[14,-5.922],
  [16,-6.672],[17,-6.814],[19,-6.893],[21,-6.872],[24,-6.69],[28,-6.491],[31,-6.346]])
const turf=(u:number,v:number)=>u<0?distantWest(v):distantEast(v)
const linear=(a:number,b:number,t:number)=>a+(b-a)*t
const blend=(a:XYZ,b:XYZ,t:number):XYZ=>[linear(a[0],b[0],t),linear(a[1],b[1],t),linear(a[2],b[2],t)]
export const overhang=.586
function bank(u:number,side:number):XYZ[]{
  const d=mouth(u,side)-side*overhang
  const y=mallY(u,side<0?0:1)
  const low=rim(u,side)-.057
  const row:XYZ[]=[[u,y-.132,jaoEdge(u,side)-side*.073]]
  const h=y-(side<0?.322:.347)-.096*(u/span)**2
  for(let i=0;i<=7;i++){
    const t=i/7
    // Measured grass grades flatten immediately below the coping.
    const rise=side<0?.127:.25+.044*Math.max(0,u)
    const curve=rise*Math.sin(Math.PI*t)+(side<0?.046:.024)*Math.sin(Math.PI*2*t)
    row.push([u,linear(h,low,t)+curve,linear(side*5.58,d,t)])
  }
  return row
}
function flanks(u:number,side:number){
  const border=u<0?left:right
  const start=bank(u,side)
  const v=mouth(u,side)
  // Join the buried spring of the vault to the low shoulder. These are
  // the only common points between the grass above and the grass below.
  start.push([u,spring(u,side),v])
  for(const t of [18,19,21,24,26,28,30,31]){
    if(t<=Math.abs(v))continue
    start.push([u,toe(u,side*t),side*t])
  }
  const end=start.map(([,y,z],i):XYZ=>i===0?[border,y,jaoEdge(border,side)-side*.073]:
    [border,turf(border,z),z])
  const mid=start.map((p,i)=>blend(p,end[i],.5))
  strip(upper,start,mid,'road')
  strip(upper,mid,end,'road')
  for(let j=1;j<end.length;j++)edge(upper,end[j-1],end[j],1.21)
  edge(upper,start[start.length-1],end[end.length-1])
}
for(const side of [-1,1]){
  for(let i=1;i<stations.length;i++)strip(upper,bank(stations[i-1],side),bank(stations[i],side),'road')
  flanks(-span,side)
  flanks(span,side)
}

const cap=courtSurface(upper,jaoGrid,40),base=courtSurface(lower,jaoGrid,40)
export const nearJaoBridge=(x:number,z:number)=>x> -42&&x<7&&z> -288&&z< -222
export function underJaoBridge(x:number,z:number,raw:number){
  if(!nearJaoBridge(x,z))return raw
  return base.under(x,z,cap.under(x,z,raw))
}
export function jaoBridgeLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!nearJaoBridge(x,z))return
  const [u,v]=metric(jaoGrid,x,z)
  const top=upper.level(u,v),low=lower.level(u,v)
  if(low===undefined)return top
  if(top===undefined||top>ceiling)return low
  if(previous!==undefined&&Math.abs(previous-low)<Math.abs(previous-top))return low
  return top
}
// The roof is curved in cross section. A head clears more of the width
// on the central path than it does beside the two sloping springings.
function vault(u:number,v:number){
  return Math.abs(u)<=span&&v>=mouth(u,-1)&&v<=mouth(u,1)
}
export function jaoBridgeObstacle(x:number,z:number,y:number,r=.24){
  if(Math.abs(z-signLamp.z)<r+.143&&(x-signLamp.x)**2+(z-signLamp.z)**2<(r+.143)**2&&y< -3.31)return true
  if(!nearJaoBridge(x,z))return false
  const [u,v]=metric(jaoGrid,x,z)
  for(const side of [-1,1]){
    if(u>mallWest-r&&u<wallEast(side)+r&&Math.abs(v-jaoEdge(u,side))<r+.311&&
        y>mallY(u,side<0?0:1)-.565&&y<wallTop(u)+.107)return true
  }
  // The neighbouring HIB seat wall turns into the northern parapet.
  if(u<mallWest+r&&u> -21.52-r&&y> -1.61&&y<.01){
    const t=Math.max(0,Math.min(1,(u+21.516)/(mallWest+21.516)))
    if(Math.abs(v-linear(-5.687,jaoEdge(mallWest,-1),t))<.235+r)return true
  }
  if(y> -2.37)return false
  for(const [a,b] of bridgeLamps)if((u-a)**2+(v-b)**2<(r+.119)**2&&y< -4.49)return true
  if(Math.abs(u)>span+r||v< -18-r||v>18+r)return false
  const a=Math.sign(u)*Math.min(span,Math.abs(u)+r)
  const b=v-Math.sign(v)*Math.min(Math.abs(v),r)
  if(!vault(a,b))return false
  const top=upper.level(u,v)
  if(top!==undefined&&y>=top-.143)return false
  return y+1.943>soffit(a,b)
}
export function jaoBridgeCameraHit(x:number,z:number,y:number){
  if(!nearJaoBridge(x,z))return false
  const [u,v]=metric(jaoGrid,x,z)
  if(y> -2.08&&y<wallTop(u)+.14){
    const side=v>0?1:-1
    if(u>=mallWest-.09&&u<=wallEast(side)+.09&&Math.abs(v-jaoEdge(u,side))<.436)return true
  }
  const ground=upper.level(u,v)
  if(ground!==undefined&&y>=ground+.092)return false
  if(vault(u,v))return y>soffit(u,v)-.174
  return ground!==undefined&&y<=ground+.092
}
