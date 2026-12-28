import type {Section} from './construction'
import {ALUMINUM,GLASS,GRANITE,LIGHT,SANDSTONE} from './mesh'
import type {XY} from './surveySites'
import {cream,halfPi,heights,ink,ivory,lime,nose,plum,shoulder,slate,slot,stone,tile} from './sciencePlan'
import {aisle,downlight,facet,ledge,soffitLine} from './scienceLibraryPlan'

const base=1.583,change=15.8,pane='#3e545c',ceiling='#d7d0bd'

// Pink end walls frame the open ground floor of both towers.
function front(s:Section,side:number,detail:boolean){
  const f=side>0?facet(s,[nose,slot],[nose,shoulder]):facet(s,[nose,-shoulder],[nose,-slot])
  const pier=side>0?0:f.w-(shoulder-aisle.front),end=side>0?shoulder-aisle.front:f.w
  f.q.face(0,f.w,soffitLine,change,0,stone,SANDSTONE)
  f.q.face(pier,end,base,soffitLine,0,stone,SANDSTONE)
  if(!detail)return
  f.q.face(0,f.w,heights[2]-.01,heights[2]+.01,.006,'#935d49')
  f.q.face(pier,end,heights[1]-.01,heights[1]+.01,.006,'#935d49')
  f.q.face(0,f.w,soffitLine,soffitLine+.06,.008,'#b7795f')
  for(let j=1;j<4;j++){
    const x=f.w*j/4
    f.q.face(x-.006,x+.006,soffitLine,ledge.foot,.005,'#a9705a')
  }
}

// The enclosed rooms converge on the passage. Their five tall windows are
// separated by projecting fins and stand on a continuous boxed sill.
function rooms(s:Section,side:number,detail:boolean){
  const a:XY=[nose,side*aisle.front],b:XY=[aisle.end,side*aisle.back]
  const {q,w,along}=side>0?facet(s,b,a):facet(s,a,b)
  const slope=(aisle.front-aisle.back)/(nose-aisle.end)
  const mark=(u:number)=>along([u,side*(aisle.front-slope*(nose-u))])
  const {sill,first,pitch}=aisle,depth=.52,under=sill-.66
  q.face(0,w,base,under,-depth,ivory,SANDSTONE)
  q.face(0,w,base,4.62,-depth+.03,plum,GRANITE)
  const marks=Array.from({length:6},(_,i)=>mark(first-i*pitch)).sort((x,y)=>x-y)
  const [left,right]=[marks[0],marks[5]]
  // Solid jambs run to the pink frame at one end and the court at the other.
  for(const [x,y] of [[0,left],[right,w]])q.face(x,y,under,soffitLine,0,ivory,SANDSTONE)
  q.block(left,right,under,sill,-depth,0,cream,SANDSTONE)
  s.g.quad(q.at(0,under,-depth),q.at(w,under,-depth),q.at(w,under,0),q.at(0,under,0),'#b8a78e',SANDSTONE)
  for(let i=0;i<5;i++){
    const x=marks[i],end=marks[i+1],mid=(x+end)/2,half=(end-x)/2
    q.face(x+.14,end-.14,sill,soffitLine,-.46,pane,GLASS,detail?2:1)
    if(detail){
      for(const h of [sill+.04,sill+.93,sill+1.62,soffitLine-.05])q.box(mid,h,-.43,2*half-.28,.066,.1,slate,ALUMINUM)
      q.face(x+.14,end-.14,sill+.05,sill+.9,-.452,ink)
      for(const u of [x+.17,end-.17])q.box(u,(sill+soffitLine)/2,-.43,.066,soffitLine-sill,.1,slate,ALUMINUM)
    }
  }
  for(const x of marks)q.box(x,(sill+soffitLine)/2,-.17,.28,soffitLine-sill,.66,ivory,SANDSTONE)
}

function aisles(s:Section,side:number,detail:boolean){
  front(s,side,detail)
  rooms(s,side,detail)
  // The back wall meets the lower drum beside the public passage.
  const inner=side*aisle.back,rear=side>0?s.turn(aisle.end,inner,-halfPi):s.turn(aisle.end,side*3.302,-halfPi)
  const w=aisle.back-3.302
  rear.face(0,w,base,soffitLine,0,stone,SANDSTONE)
  if(detail)rear.face(0,w,base,4.62,.01,plum,GRANITE)
  // One continuous soffit follows the sloping room wall, over the windows.
  const p=(u:number,v:number)=>s.at(u,soffitLine,side*v),over=.54
  const pts=[p(aisle.end,slot),p(nose,slot),p(nose,aisle.front+over),p(aisle.end,aisle.back+over)] as const
  if(side>0)s.g.quad(pts[0],pts[1],pts[2],pts[3],ceiling,SANDSTONE)
  else s.g.quad(pts[3],pts[2],pts[1],pts[0],ceiling,SANDSTONE)
  for(let i=0;i<5;i++){
    const x=45.133-i*3.77,v=side*4.05
    s.post(x,3.101,v,.348,soffitLine-3.101,ivory,detail?22:9,.348,SANDSTONE)
    if(!detail)continue
    s.post(x,soffitLine-.13,v,.36,.13,lime,22,.36,SANDSTONE)
    const u=x-1.86,wall=aisle.front-(aisle.front-aisle.back)*(nose-u)/(nose-aisle.end)
    // A single row of downlights runs beside the windows.
    const z=side*(slot+(wall-slot)*.8)
    downlight(s,u,soffitLine-.006,z,.13,slate,0,12)
    downlight(s,u,soffitLine-.012,z,.095,'#ffebc6',LIGHT,12)
    if(i)s.box((x*2+3.77)/2,soffitLine-.004,side*(slot+wall)/2,.016,.01,wall-slot,tile)
  }
}

export function scienceLibraryAisles(s:Section,detail:boolean){
  for(const side of [1,-1])aisles(s,side,detail)
}
