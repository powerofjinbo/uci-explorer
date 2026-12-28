// The paving and the timber light boxes are laid out in 721's frame.
// The two far edges meet 722 and the actual curved stair of 725.
import {axis,contemporaryGrid,metric,plan,type XY} from './surveySites'
import {type CourtGrade,profile} from './highBayGrade'
import {box,exitStair,front,plaza,sideWall,terrace,tower} from './contemporaryPlan'
import {add,arts,atU,atV,cuts,flat,gardenUV,rect,ribbon,seamHeight,seamX,sections,studioPoint,
  studioSeam,vertex,type Bed} from './trevorCourtPlan'
import {exitBack} from './trevorCourtEast'

const studioFour=axis(-273.4588,-466.985,-.47027)
export const fourth=(a:number,b:number)=>metric(contemporaryGrid,...plan(studioFour,a,b))
const seam=(v:number)=>gardenUV(...studioPoint(v))
const start=seam(-55),turn=seam(-31.28)
const end=gardenUV(seamX(exitBack[1]),exitBack[1])
const near=(x:number)=>atU(start,turn,x)
const frontY=sections([start[0],-41.5,-38.5,-36,-33,-30,-28,-26.4,-24.9,front],[
  -22.68,-20.5,-17.5,-13.25,-9.5,-5,1,4.5,7.4,
],[
  [-50,-50,-52,-54,-54,-58,-60,-63,-65,-67],
  [-50,-50,-57,-54,-53,-52,-53,-55,-58,-54],
  [-49,-50,-58,-59,-57,-53,-52,-50,-47,-50],
  [-46,-52,-55,-58,-58,-56,-50,-50,-46,-50],
  [-43,-48,-60,-60,-58,-58,-55,-52,-46,-50],
  [-45,-50,-54,-60,-56,-56,-57,-53,-47,-50],
  [-42,-46,-54,-59,-60,-59,-55,-53,-49,-50],
  [-34,-38,-52,-58,-60,-57,-49,-50,-47,-50],
  [-32,-38,-58,-56,-62,-59,-50,-48,-49,-50],
])

// Plant beds run along the lighter bands. At the middle seat the soil
// continues behind its short side, while the box rests on a hard pad.
const boxes=[
  [-42.86,-22.27,-40.76,-14.65],[-43.36,-11.93,-41.37,-6.99],
  [-42.11,-1.51,-39.19,6.37],[start[0],1.54,-43.76,4.86],
  [-33.69,-21.9,-31.63,-17.79],[-34.14,-15.29,-31.75,-12.71],
  [-33.36,-12.71,-31.75,-11.01],[-34.14,-11.01,-31.75,-2.69],
  [-34.11,5.83,-31.83,7.4],[-29.57,-1.6,-27.4,7.38],[-25.98,3.45,-23.96,6.6],
  [-29.52,-19.12,-27.82,-16.1],
]
export const forecourtBeds:Bed[]=boxes.map(([u,v,x,z],i)=>({
  name:'Canopy court '+(i+1),ring:rect(u,v,x,z),
}))
export const lightBoxes:XY[]=[
  [-28.67,-19.97],[-35.65,-18.26],[-34.21,-11.86],[-24.05,.54],
  [-43.58,-5.89],[-36.41,-1.34],[-35.26,4.77],
]
export const forecourtLamps:XY[]=[[-34.45,-14.35],[-41.53,-13.25],[-38.2,-4.1]]

// Narrow running-bond bands measured in the clear spaces between crowns.
const charcoal=[
  [-43.76,-42.73],[-42.4,-41.13],[-39.84,-39.28],[-38.95,-38.12],
  [-37.32,-35.86],[-35.53,-35.22],[-34.54,-33.25],[-31.4,-30.06],
  [-30.03,-29.52],[-28.55,-27.95],[-27.88,-26.45],[-25.32,-25.11],[-24.25,-23.65],
]
function entry(f:CourtGrade){
  const us=cuts(start[0],front,-41.5,-36,-33,-30,-28,-26.4,-24.9,...charcoal.flat(),
    ...boxes.flatMap(([a,,b])=>[a,b]))
  for(let j=1;j<us.length;j++){
    const a=us[j-1],b=us[j],x=(a+b)/2
    const beds=boxes.filter(([l,,r])=>x>l&&x<r)
    const zs=cuts(-20.5,-17.5,-13.25,-9.5,-5,1,4.5,7.4,...beds.flatMap(([,v,,d])=>[v,d]))
    const tint=charcoal.some(([l,r])=>x>l&&x<r)?'red':'stone'
    for(let i=0;i<zs.length;i++){
      const lo=i?flat(zs[i-1]):near
      const z=(lo(x)+zs[i])/2
      if(beds.some(([,n,,s])=>z>n&&z<s)){
        f.run([a,b],lo,()=>zs[i],(u,v)=>frontY(u,v)-.044,'earth')
      }else f.run([a,b],lo,()=>zs[i],frontY,tint)
    }
  }
  add(f,[front,tower.u],[tower.v,7.4],flat(plaza),'stone')

  // The neighbouring ramp comes down along the straight jamb. Use the
  // same twenty chords as the concentric treads on its other side.
  const edge:XY[]=[[22.3,-9],[22.3,-1.88],[23.32,-1.88],[23.32,-1.63],
    [23.2,-1.63],[23.2,1.33],[23.32,1.33],[23.32,1.58],[22.3,1.58],
    [22.3,3.55],[23.32,3.55],[23.32,3.8],[22.98,3.8],[22.98,5.4]]
  for(let k=1;k<=20;k++)edge.push([19.88+3.1*Math.cos(k*Math.PI/40),5.4+3.1*Math.sin(k*Math.PI/40)])
  const arc=edge.map(p=>fourth(...p))
  const low=arc[arc.length-1]
  const stop:XY=[atV(low,fourth(17.05,8.5),terrace.v),terrace.v]
  // Split each return along the perpendiculars of 725. A long fan
  // here would give thin slivers and extrapolate steep planes into
  // the terrain samples behind the bottom step.
  const bias=atV(arc[1],arc[2],1)-atV(arc[1],arc[2],0)
  const foot=([u,v]:XY)=>u-(v-7.4)*bias
  const heights=(x:number,z:number)=>frontY(x,z)-(.313+frontY(arc[0][0],7.4))*Math.max(0,1-(x-arc[0][0])/1.6)
  const approach=cuts(start[0],...us.filter(x=>x<foot(arc[0])),foot(arc[0]))
  ribbon(f,approach.map(x=>{
    const u=x===start[0]?x:x+(arc[0][1]-7.4)*bias
    return [vertex([x,7.4],frontY(x,7.4)),vertex([u,arc[0][1]],-.313)]
  }),'stone')
  for(let i=1;i<arc.length;i++){
    const a=arc[i-1],b=arc[i],l=foot(a),r=foot(b)
    if(r-l<.00001)continue
    const ts=cuts(l,r,...us.filter(x=>x>l&&x<r))
    ribbon(f,ts.map(x=>{
      const v=a[1]+(b[1]-a[1])*(x-l)/(r-l),u=x+(v-7.4)*bias
      return [vertex([x,7.4],frontY(x,7.4)),vertex([u,v],heights(u,v))]
    }),'stone')
  }
  f.polygon([[foot(low),7.4],low,stop,[tower.u,terrace.v],[tower.u,7.4]],frontY,'stone')
}

function east(f:CourtGrade){
  const xs=[front,...studioSeam.map(([v])=>seam(v)[0]).filter(q=>q<end[0]),box.back,exitStair.u]
  const wall=profile([[front,-.54],[-18,-.5],[-12,-.51],[-6,-.52],[0,-.50],[box.back,-.5],[exitStair.end,-.497]])
  const side=profile([[front,frontY(front,near(front))],[turn[0],-.68]])
  for(const [left,right,z] of [[front,box.back,sideWall],[box.back,exitStair.end,exitStair.v]]){
    const last=right===exitStair.end
    const ts=cuts(left,right,...xs.filter(x=>x>left&&x<right))
    ribbon(f,ts.map(u=>{
      const b:XY=last&&u===right?end:[u,near(u)]
      const y=u<=turn[0]?side(u):seamHeight(arts(...b)[1])
      return [vertex(b,y),vertex([u,z],wall(u))]
    }))
  }
  const e=exitStair
  add(f,[e.u,e.end],[e.v,e.back],flat(plaza),'step')
}

export function galleryEntry(f:CourtGrade){
  entry(f)
  east(f)
}
