import type {Section} from './construction'
import {ALUMINUM,CONCRETE,MEMBRANE,SANDED,shade} from './mesh'
import {annex,bridge,dock,floorY,house,northBlock,southBlock,stage,terrace} from './trevorTheatrePlan'
import {concrete,doorway,drape,guard,rect,steel,stucco,under,white} from './trevorTheatreFabric'

const quarter=Math.PI/2
type Range=[a:number,b:number]
// Vertical sheets named by the compass side they face.
const south=(s:Section,[a,b]:Range,v:number,lo:number,hi:number)=>s.turn(a,v).face(0,b-a,lo,hi,0,stucco,SANDED,b-a,hi-lo)
const north=(s:Section,[a,b]:Range,v:number,lo:number,hi:number)=>s.turn(b,v,Math.PI).face(0,b-a,lo,hi,0,stucco,SANDED,b-a,hi-lo)
const east=(s:Section,u:number,[n,f]:Range,lo:number,hi:number)=>s.turn(u,f,-quarter).face(0,f-n,lo,hi,0,stucco,SANDED,f-n,hi-lo)
const west=(s:Section,u:number,[n,f]:Range,lo:number,hi:number)=>s.turn(u,n,quarter).face(0,f-n,lo,hi,0,stucco,SANDED,f-n,hi-lo)

// The raised outer lip and shallow roof of each solid stair block.
function lid(s:Section,a:number,b:number,n:number,f:number,roof:number,top:number,sides:string){
  const t=.24
  drape(s,rect(a,n,b,f),[[0,0,roof]],white)
  if(sides.includes('n'))s.block(a,b,roof-.02,top,n,n+t,stucco,SANDED)
  if(sides.includes('s'))s.block(a,b,roof-.02,top,f-t,f,stucco,SANDED)
  const lo=sides.includes('n')?n+t:n,hi=sides.includes('s')?f-t:f
  if(sides.includes('w'))s.block(a,a+t,roof-.02,top,lo,hi,stucco,SANDED)
  if(sides.includes('e'))s.block(b-t,b,roof-.02,top,lo,hi,stucco,SANDED)
}

function shelves(s:Section,u:number,n:number,f:number,levels:number[],detail:boolean){
  for(const y of levels){
    s.block(u,u+1.05,y-.15,y,n,f,concrete,CONCRETE)
    if(!detail)continue
    s.box(u+1.06,y-.075,(n+f)/2,.03,.17,f-n+.03,'#6b5a4e',ALUMINUM)
    for(const v of [n+.35,f-.35])s.pipe([u,y-.62,v],[u+.86,y-.15,v],.022,steel,6)
  }
}

function southSide(s:Section,detail:boolean){
  const b=southBlock,d=bridge
  south(s,[b.w,b.e],b.s,b.foot,b.roof)
  east(s,b.e,[house.s,b.s],b.foot,b.roof)
  west(s,b.w,[stage.s,b.s],-8.6,b.roof)
  lid(s,b.w,b.e,b.n,b.s,b.roof,b.top,'wse')
  s.block(stage.e,b.e,b.roof-.02,4.02,b.n,b.n+.1,stucco,SANDED)
  shelves(s,b.e,20.8,25,[4.15,2.15],detail)
  // Upper landing. Its south and east parapets hide the lower flight.
  const t=.2,rail=.97,drop=.34
  drape(s,rect(b.e,house.s,d.e,d.s),[[0,0,d.y]],concrete,0,CONCRETE)
  under(s,b.e,d.e,d.walk,d.s,d.y-drop,shade(concrete,.75),CONCRETE)
  s.block(b.e,d.e,d.y-drop,rail,d.s-t,d.s,stucco,SANDED)
  s.block(d.e-t,d.e,d.y-drop,rail,d.walk,d.s-t,stucco,SANDED)
  s.block(d.e-.36,d.e,-5.8,d.y-drop,d.walk,d.s-.05,stucco,SANDED)
  // Solid retaining wall below the narrow gallery along the auditorium.
  drape(s,rect(d.e,house.s,d.end,d.walk),[[0,0,d.y]],concrete,0,CONCRETE)
  south(s,[d.e,d.end],d.walk,-4.6,d.y)
  s.turn(b.e,d.walk).face(0,d.e-b.e,-5.9,d.y-drop,0,stucco,SANDED,3.9,5)
  // Seven risers join the gallery to the open portico.
  const n=7,rise=(d.y-floorY)/n
  for(let i=1;i<n;i++)s.block(d.end+(i-1)*.31,d.end+i*.31,-2.8,d.y-rise*i,house.s,d.walk,concrete,CONCRETE)
  // The steps under the landing meet the path along the south side.
  if(detail){
    for(let i=0;i<6;i++)s.block(-10.45,-7.31,-6.6,-5.2+(i+1)/6,25.8+(5-i)*.35,25.8+(6-i)*.35,concrete,CONCRETE)
    s.lid(b.e,d.e-.36,d.walk,25.82,-4.2,concrete,CONCRETE)
    doorway(s.turn(b.e,0,-quarter),-24.6,-23,-4.19,-2.05,0,2,true)
    for(const u of [-10.38,-7.45])
      s.pipe([u,-4.2+.92,25.6],[u,-5.2+.92,28.1],.024,steel,8)
    for(const u of [-10.38,-7.45])for(const [v,y] of [[25.6,-4.2],[28.1,-5.6]])s.pipe([u,y,v],[u,v>27?-4.28:-3.28,v],.022,steel,6)
    guard(s,[[d.e,d.walk-.08],[d.end,d.walk-.08]],d.y)
    const e=d.end+(n-1)*.31
    s.pipe([d.end,d.y+1.02,d.walk-.08],[e,floorY+rise+1.02,d.walk-.08],.026,steel,6)
    s.pipe([e,floorY,d.walk-.08],[e,floorY+rise+1.02,d.walk-.08],.022,steel,6)
    guard(s,[[stage.e+.3,b.s-.12],[b.e-.12,b.s-.12],[b.e-.12,b.n+.4]],b.top,1.12)
  }else{
    const a=-10.45,e=-7.31
    s.g.quad(s.at(a,-4.2,25.8),s.at(a,-5.2,27.9),s.at(e,-5.2,27.9),s.at(e,-4.2,25.8),concrete,CONCRETE)
  }
}

function northSide(s:Section,detail:boolean){
  const b=northBlock,t=terrace,a=annex,d=dock
  north(s,[b.w,b.e],b.n,b.foot-.5,b.roof)
  east(s,b.e,[b.n,house.n],b.foot,b.roof)
  west(s,b.w,[b.n,stage.n],b.foot-.5,b.roof)
  lid(s,b.w,b.e,b.n,b.s,b.roof,b.top,'wne')
  shelves(s,b.e,-12.7,-9,[4.05,2.02],detail)
  // The north terrace is raised above a service ledge.
  drape(s,rect(t.w,t.n,t.e,t.s),[[0,0,t.y]],concrete,0,CONCRETE)
  north(s,[t.w,t.e],t.n,-4.8,t.y)
  east(s,t.e,[t.n,t.s],-4.8,t.y)
  west(s,t.w,[t.n,b.n],-4.8,t.y)
  s.block(t.w,t.e,t.y,1.35,t.n,t.n+.2,stucco,SANDED)
  s.block(t.e-.2,t.e,t.y,1.35,t.n+.2,a.n,stucco,SANDED)
  s.block(t.w,t.w+.2,t.y,1.35,t.n+.2,b.n,stucco,SANDED)
  // One low room projects past the terrace towards the portico.
  north(s,[a.w,a.e],a.n,-1.6,a.roof)
  west(s,a.w,[a.n,a.s],t.y,a.roof)
  east(s,a.e,[a.n,a.s],-1.6,a.roof)
  under(s,t.e,a.e,a.n,a.s,-1.58,stucco)
  drape(s,rect(a.w,a.n,a.e,a.s),[[0,0,a.roof]],white,.001,MEMBRANE)
  if(detail){
    doorway(s.turn(a.w,0,quarter),-11.2,-10.2,t.y,2.52,0,1,true)
    doorway(s.turn(b.e,0,-quarter),10,11.8,t.y,1.86,0,2,true)
    guard(s,[[b.w+.12,-10.9],[b.w+.12,b.n+.12],[b.e-.12,b.n+.12],[b.e-.12,b.s-.4]],b.top,1.12)
  }
  // Service ledge, with a roller door into the block.
  s.block(d.w,t.w,d.foot-.7,d.y,d.n,d.s,concrete,CONCRETE)
  s.block(t.w,d.e,d.foot-.7,d.y,d.n,t.n,concrete,CONCRETE)
  const w=s.turn(b.e,b.n,Math.PI)
  doorway(w,.55,2.6,d.y,1.7,0,2,detail,'#8d8a80')
  if(!detail)return
  s.block(d.w,d.e,d.y-.2,d.y-.08,d.n-.09,d.n,'#5c5951',ALUMINUM)
  for(let u=d.w+.4;u<d.e;u+=1.9)s.box(u,d.y-.42,d.n-.07,.26,.42,.14,'#3a3937',ALUMINUM)
}

export function trevorTheatreBlocks(s:Section,detail:boolean){
  southSide(s,detail)
  northSide(s,detail)
}
