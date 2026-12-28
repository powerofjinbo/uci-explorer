import type {Ground,Finish} from './studentGradeField'
import type {XY} from './surveySites'
import type {XYZ} from './mesh'
import {profile,type CourtGrade} from './highBayGrade'
import {lowWalk,mallRows,promenadeEast} from './behaviorSite'
import {groundNorth,mainStair,woodCore,grade} from './merageOnePlan'
import {fromOne,toOne,eastTop,northEnd,rect,interpolate,type Bed} from './merageCampusPlan'
import {arcToe,arcHead,lastArc,arcTread,northJoint} from './merageCampusArc'
import {border} from './merageCampusWest'
import {driveEdge} from './merageCampusEast'

// Longitudinal profiles in Merage I coordinates, measured independently
// at the curb, at the inner sidewalk joint and beside the building.
export const northLanding=-12.655,northToe=-14.436,northEdge=-15.593
export const northLo=-4.572,northHi=-2.592,northRisers=6,northBase=5.602
export const northStep=(i:number)=>interpolate(northToe,northLanding,i/(northRisers-1))
export const northY=(i:number)=>interpolate(northBase,6.381,i/northRisers)
export const northL=-34.434,northR=41.9
export const curbZ=profile([[northL,-21.226],[-16.366,-20.648],[-6.175,-20.315],
  [6.082,-20.188],[31.071,-20.313],[36.61,-20.622],[42.37,-20.885]])
const edgeY=profile([[northL,4.825],[-29.338,4.907],[-21.932,5.052],[-15.896,5.138],
  [-10.165,5.242],[-5.897,5.32],[-2.302,5.418],[4.006,5.592],[10.541,5.729],
  [16.882,5.879],[22.833,6.012],[26.076,6.107],[28.616,6.182],[34.938,6.344],
  [38.676,6.452],[42.37,6.487],[45.667,6.571]])
const pathY=profile([[northL,4.961],[-30.024,5.024],[-26.788,5.062],[-22.018,5.158],
  [-17.902,5.227],[-13.824,5.341],[-9.081,5.479],[-6.626,5.503],[-2.054,5.616],
  [3.874,5.787],[10.694,5.946],[18.305,6.118],[22.514,6.038],[26.34,6.133],
  [30.149,6.308],[34.946,6.543],[37.131,6.573],[41.844,6.541],[45.667,6.593]])
export const walkNorth:Ground=(u,v)=>{
  const center=pathY(u),lip=curbZ(u),turn=lip+1.318
  return v<turn?interpolate(edgeY(u),center,(v-lip)/(turn-lip)):center+.0142*(v-turn)
}
const inner=profile([[northL,5.32],[-32.1,6.021],[-29.965,6.176],[-26,6.177],[-19.023,6.297],
  [-10.5,6.351],[-5.037,6.381],[-2.005,6.381],[8.17,6.287],[17.624,6.312],[26.03,6.36],
  [33.379,6.369],[37.681,6.506],[northR,6.537]])
const peak=profile([[northL,5.168],[-31.55,5.654],[-29.442,6.035],[-24.943,6.29],[-20.596,6.268],
  [-18.32,6.411],[-13.97,6.563],[-9.65,6.538],[-6.611,6.407],[northLo,6.214],
  [northHi,6.182],[-.908,6.097],[1.772,6.871],[5.315,6.616],[9.654,6.7],[14.558,6.73],
  [18.311,6.8],[22.126,6.874],[26.117,6.947],[33.214,6.979],[37,7.101],[northR,6.947]])
export const northBank:Ground=(u,v)=>{
  const a=walkNorth(u,northEdge),b=peak(u),c=inner(u)
  return v< -14.428?interpolate(a+.199,b,(v-northEdge)/1.165):interpolate(b,c+.043,(v+14.428)/1.773)
}
const apron:Ground=(u,v)=>interpolate(inner(u),grade+Math.max(0,u-34.57)*.0181,(v-northLanding)/2.055)
const bed=(name:string,x:number,z:number,r:number,v:number,level:Ground):Bed=>({
  name,ring:rect(x,z,r,v).map(p=>fromOne(...p)),height:(u,d)=>level(...toOne(u,d)),
})
export const northBeds:Bed[]=[
  bed('northwest slope',northL,northEdge,northLo,northLanding,northBank),
  bed('north slope',northHi,northEdge,northR,northLanding,northBank),
]
const end:XY=[driveEdge,eastTop[1]],last=toOne(...end)
const walker=[northL,-32.52,-30.185,-29.965,-26.518,-23.031,-19.568,-18.7,-16.366,-13.512,
  -11.694,mainStair.u[0]-.4,-7.871,-6.175,northLo,woodCore.u[0],northHi,-.908,1.772,4.119,6.082,8.973,11.655,14.589,17.07,
  18.305,21.711,23.845,26.172,28.625,31.071,33.277,34.946,36.61,38.676,northR,42.37,last[0]]
const lip=(x:number)=>curbZ(x)+.264
const planting=(x:number)=>curbZ(x)+1.318

export const vergeSpans=[[northL,-7.871],[14.589,21.711],[26.172,31.071]] as const
export const northVergeBeds:Bed[]=vergeSpans.map(([a,b])=>{
  const cuts=walker.filter(u=>u>=a&&u<=b)
  const ring=[...cuts.map(u=>fromOne(u,lip(u))),...cuts.map(u=>fromOne(u,planting(u))).reverse()]
  return {name:'road verge',ring,height:(x,v)=>walkNorth(...toOne(x,v))}
})

export function northCourt(field:CourtGrade){
  const pos=(x:number,z:number,h:number):XYZ=>{
    const [a,b]=fromOne(x,z)
    return [a,h,b]
  }
  const pad=(x:number,r:number,z:number,v:number,h:Ground,f:Finish,d=0)=>{
    const a=pos(x,z,h(x,z)),b=pos(x,v,h(x,v)),c=pos(r,v,h(r,v)),e=pos(r,z,h(r,z))
    field.patch(a,b,c,e,f)
    if(d){field.side(a,b,d);field.side(b,c,d);field.side(c,e,d);field.side(e,a,d)}
  }
  for(let j=1;j<walker.length;j++){
    const a=walker[j-1],b=walker[j],mid=(a+b)/2
    const point=(x:number,v:number)=>pos(x,v,walkNorth(x,v))
    const strip=(l:(x:number)=>number,r:(x:number)=>number,f:Finish)=>{
      const p=point(a,l(a)),q=point(a,r(a)),s=point(b,r(b)),t=point(b,l(b))
      field.patch(p,q,s,t,f)
      if(l===curbZ)field.side(p,t,.41)
    }
    strip(curbZ,lip,'curb')
    strip(lip,planting,vergeSpans.some(([u,v])=>mid>u&&mid<v)?'earth':'walk')
    strip(planting,()=>northEdge,mid>38.676?'road':'stall')
    if(mid>northR)continue
    if(mid>northLo&&mid<northHi){
      pad(a,b,northEdge,northToe,(_x,v)=>interpolate(walkNorth(mid,northEdge),northBase,
        (v-northEdge)/(northToe-northEdge)),'walk')
      for(let i=0;i<northRisers;i++){
        const z=northStep(i),y=northY(i+1)
        if(i+1<northRisers)pad(a,b,z,northStep(i+1),()=>y,'curb')
        field.side(pos(a,z,y),pos(b,z,y),.169)
      }
    }else {
      for(const [z,v] of [[northEdge,-14.887],[-14.887,-14.064],[-14.064,-13.378],[-13.378,northLanding]])
        pad(a,b,z,v,northBank,'earth',.341)
    }
    if(mid< -18.7)continue
    pad(a,b,northLanding,groundNorth,apron,'walk',.356)
  }
  // The last flight meets the oblique path from the Gateway. Match each
  // tread end on the west and the last five posts of the adjacent plaza.
  const west=[...border.slice(0,5),arcToe[arcToe.length-1]]
  const outer=[arcHead[arcHead.length-1],northJoint,fromOne(northL,northLanding)]
  const l0=fromOne(northL,northEdge),l1=fromOne(northL,planting(northL)),l2=fromOne(northL,lip(northL))
  const outline=[...west,...outer,l0,l1,l2,fromOne(northL,curbZ(northL))]
  const transition:Ground=(u,v)=>{
    const i=west.findIndex(([x,z])=>x===u&&z===v)
    if(i>=0&&i<5)return lowWalk(promenadeEast,mallRows[i][0])
    if(i===5)return arcTread(lastArc,8,8)-.047
    if(u===outer[0][0]||u===northJoint[0])return arcTread(lastArc,0,8)
    const [x,z]=toOne(u,v)
    return z<northEdge?walkNorth(x,z):northBank(x,z)
  }
  field.slab(outline,transition,'red',.68)
  const e=[fromOne(northR,northEdge),fromOne(42.37,northEdge),fromOne(last[0],northEdge),
    end,eastTop,northEnd,fromOne(northR,northLanding)]
  field.slab(e,(u,v)=>{
    if(u===end[0])return 6.802
    if(u===eastTop[0])return 6.563
    const [x,z]=toOne(u,v)
    return z<northLanding?walkNorth(x,z):apron(x,z)
  },'walk')
}
