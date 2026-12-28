import {behaviorGrid,plazaGrid,metric,plan,type XY} from './surveySites'
import {lowWalk,mallRows,promenadeEast} from './behaviorSite'
import {northGutter} from './ecologyWalk'
import {triangulate} from './bonneyGrade'
import {profile,type CourtGrade} from './highBayGrade'
import type {Ground} from './studentGradeField'
import {campusGrid,SW,shop,drum,atX,atV,circle,between,interpolate,type Bed} from './merageCampusPlan'
import {eco,ecoToe,westEdge} from './merageCampusSouth'
import {arcHead,arcToe,arcade,arcBase,radial} from './merageCampusArc'

// Follow the surveyed stations of the neighbouring walks. Join the
// two differently rotated grids at their actual intersection.
const gateway=(x:number,v:number)=>metric(campusGrid,...plan(behaviorGrid,x,v))
const plaza=(x:number,v:number)=>metric(campusGrid,...plan(plazaGrid,x,v))
export const border=mallRows.map(([v])=>gateway(promenadeEast,v))
const corner=plaza(68.494,29.11),plazaEnd=plaza(68.494,39.054)
const apron=northGutter.flatMap(([x,u,z])=>[eco(x,z),eco(u,z)])
const start=atV(corner,plazaEnd,apron[0][1]),k=atV(corner,plazaEnd,apron[1][1])
const crossing=start+(k-start)*(start-apron[0][0])/(apron[1][0]-apron[0][0]-k+start)
apron[0]=[crossing,atX(apron[0],apron[1],crossing)]
const lane=[eco(47.063,-18.839),eco(49.381,-18.839),eco(49.381,-16.319),eco(49.381,-13.319),ecoToe]
const groveEnd=gateway(35.843,24.127+(26.136-24.127)*(35.843-34.382)/(44.713-34.382))
const cornerWest=[gateway(52.436,20.502),gateway(52.436,26.136),gateway(44.713,26.136),groveEnd]

export const wells=[
  {x:-56.944,z:-26.221,r:3.659,soil:7.171,rim:6.884},
  {x:-47.884,z:-29.345,r:2.563,soil:7.499,rim:6.673},
  // The southern bench stops just inside the existing Ecology walk.
  {x:-41.098,z:-19.649,r:3.531,soil:7.481,rim:7.088},
]
export const roundBeds:Bed[]=wells.map(({x,z,r,soil,rim})=>({
  name:'west round',ring:circle(x,z,r,40),
  height:(u,v)=>interpolate(soil,rim-.025,(Math.hypot(u-x,v-z)/r)**(r>3?6:4)),
}))
const sections=[
  [-64.324,6.55,6.538,6.589,6.563,6.528,6.502,6.451,6.407],
  [-59.562,6.473,6.468,6.523,6.482,6.471,6.392,6.321,6.277],
  [-54.525,6.421,6.404,6.368,6.349,6.289,6.181,6.161,6.111],
  [-51.23,6.36,6.329,6.316,6.265,6.257,6.121,6.075,6.039],
  [-46.3,6.329,6.288,6.251,6.165,6.102,6.017,5.96,5.914],
  [-42.61,6.339,6.247,6.237,6.152,6.096,5.953,5.866,5.773],
  [-39.17,6.299,6.294,6.247,6.191,6.113,5.932,5.774,5.661],
  [-36.788,6.274,6.285,6.278,6.222,6.18,5.955,5.768,5.535],
  [-34.024,6.307,6.318,6.308,6.282,6.263,6.063,5.815,5.502],
  [-31.172,6.338,6.36,6.356,6.336,6.301,6.218,5.948,5.521],
  [-28.021,6.361,6.394,6.399,6.394,6.388,6.306,6.172,5.577],
]
const vz=[-21.565,-24.33,-27.4,-30.746,-33.689,-38.479,-42.63,-47.344]
const anchors=sections.map(([x,...v])=>({x,y:profile(vz.map((k,i):XY=>[k,v[i]]).reverse())}))
const zFall=profile([[-21.565,6.288],[-17.06,6.304],[-14.344,6.325],[-10,6.402]])
export const westGrade:Ground=(u,v)=>{
  if(v< -47.344){
    const [x,z]=metric(behaviorGrid,...plan(campusGrid,u,v))
    return lowWalk(x,z)
  }
  if(v>=-21.565&&u>=-36.015){
    const edge=profile([[-21.565,6.382],[-18.423,6.358],[-14.341,6.341],[-10,6.4]])
    return interpolate(zFall(v),edge(v),(u-westEdge(v))/(SW[0]-westEdge(v)))
  }
  return profile(anchors.map(({x,y})=>[x,y(v)]))(u)
}

export function westCourt(field:CourtGrade){
  const heights=new Map<string,number>()
  const remember=(p:XY,h:number)=>{heights.set(p.join(),h);return p}
  const level:Ground=(u,v)=>heights.get([u,v].join())??westGrade(u,v)
  const outline:XY[]=[]
  function append(p:XY,h:number,dense=false){
    if(dense&&outline.length){
      const a=outline[outline.length-1],k=Math.ceil(Math.hypot(p[0]-a[0],p[1]-a[1])/2.92)
      for(let i=1;i<k;i++)outline.push(remember(between(a,p,i/k),interpolate(level(...a),h,i/k)))
    }
    outline.push(remember(p,h))
  }
  append(SW,6.379)
  for(const p of shop)append(p,6.399)
  append(drum[0],6.401)
  append(arcHead[0],arcade(...arcHead[0]))
  for(const p of arcToe)append(p,arcBase(radial(...p).s))
  for(let i=4;i<border.length;i++)append(border[i],lowWalk(promenadeEast,mallRows[i][0]))
  for(const [i,p] of cornerWest.entries())append(p,[5.995,6.106,6.281,6.356][i],true)
  append([groveEnd[0]+.187,-42.458],6.537,true)
  append([groveEnd[0]+.222,-31.258],6.555,true)
  append(corner,6.519)
  for(const [i,p] of apron.entries()){
    const q=northGutter[Math.floor(i/2)]
    append(p,i===0?6.519:q[3+i%2])
  }
  for(const [i,p] of lane.entries())append(p,[6.33,6.308,6.372,6.389,6.341][i])
  for(const z of [-14.344,-12.389,-10])append([westEdge(z),z],interpolate(6.341,6.4,(z-ecoToe[1])/(-10-ecoToe[1])))
  append([SW[0],-10],6.4)
  for(const [z,h] of [[-11.361,6.381],[-14.341,6.341],[-17.205,6.355],[-18.424,6.362],[-20.148,6.37]])
    append([SW[0],z],h)
  triangulate(field,outline,roundBeds.map(b=>b.ring),level,'red')
  field.skirt([...outline,outline[0]],level,.491)
  for(const {ring,height} of roundBeds){
    const c:XY=[ring.reduce((a,p)=>a+p[0],0)/ring.length,ring.reduce((a,p)=>a+p[1],0)/ring.length]
    const inner=ring.map(p=>between(c,p,.691)),lip=ring.map(p=>between(c,p,.907))
    for(let i=0;i<ring.length;i++){
      const j=(i+1)%ring.length
      field.polygon([inner[i],inner[j],c],height,'earth')
      field.polygon([inner[i],lip[i],lip[j],inner[j]],height,'earth')
      field.polygon([lip[i],ring[i],ring[j],lip[j]],height,'earth')
    }
    field.skirt([...ring,ring[0]],height,.805)
  }
}
