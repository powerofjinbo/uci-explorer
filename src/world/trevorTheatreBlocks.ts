import type {Section} from './construction'
import {ALUMINUM,CONCRETE,MEMBRANE,SANDED} from './mesh'
import {annex,bridge,dock,floorY,house,northBlock,northShelves,shelfOut,southBlock,southShelves,stage,terrace} from './trevorTheatrePlan'
import {concrete,doorway,drape,grating,guard,rect,steel,stucco,under,white} from './trevorTheatreFabric'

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

function shelves(s:Section,u:number,{n,s:f,levels}:{n:number,s:number,levels:number[]},detail:boolean){
  for(const y of levels){
    grating(s,u,u+shelfOut,n,f,y,detail)
    if(detail)for(const v of [n+.35,(n+f)/2,f-.35])s.pipe([u,y-.68,v],[u+shelfOut-.12,y-.15,v],.022,steel,6)
  }
}

const steps=6,going=.24,head=26.1
function southSide(s:Section,detail:boolean){
  const b=southBlock,d=bridge,rail=1.02
  south(s,[b.w,b.e],b.s,b.foot,b.roof)
  east(s,b.e,[house.s,b.s],b.foot,b.roof)
  west(s,b.w,[stage.s,b.s],-8.6,b.roof)
  lid(s,b.w,b.e,b.n,b.s,b.roof,b.top,'wse')
  s.block(stage.e,b.e,b.roof-.02,4.02,b.n,b.n+.1,stucco,SANDED)
  shelves(s,b.e,southShelves,detail)
  // An open landing stands between plaster parapets over the lower stair.
  grating(s,b.e,d.e-.2,house.s,d.s-.2,d.y,detail)
  s.block(d.e-.2,d.e,-5.9,rail,d.walk,d.s,stucco,SANDED)
  s.block(b.e,d.e-.2,d.y-.36,rail,d.s-.2,d.s,stucco,SANDED)
  // A narrower gallery follows the auditorium to the portico.
  grating(s,d.e,d.end,house.s,d.walk,d.y,detail)
  const n=7,rise=(d.y-floorY)/n
  for(let i=1;i<n;i++)s.block(d.end+(i-1)*.31,d.end+i*.31,-2.8,d.y-rise*i,house.s,d.walk,concrete,CONCRETE)
  s.lid(b.e,d.e-.2,house.s,head,d.ground,concrete,CONCRETE)
  if(!detail){
    const end=head+steps*going,e=d.e-.2
    s.g.quad(s.at(b.e,d.ground,head),s.at(b.e,d.path,end),s.at(e,d.path,end),s.at(e,d.ground,head),concrete,CONCRETE)
    return
  }
  // Six risers under the grating lead down to the southern path.
  const drop=(d.ground-d.path)/steps
  for(let i=0;i<steps;i++)
    s.block(b.e+.05,d.e-.22,-6.6,d.ground-drop*(i+1),head+i*going,head+(i+1)*going,concrete,CONCRETE)
  s.face(b.e,d.e-.2,-6.6,d.ground,head,concrete,CONCRETE)
  doorway(s.turn(b.e,0,-quarter),-24.6,-23,d.ground+.01,-2.1,0,2,true)
  for(const u of [b.e+.16,d.e-.34]){
    const end=head+steps*going
    s.pipe([u,d.ground+.92,head-.3],[u,d.ground+.92,head],.024,steel,8)
    s.pipe([u,d.ground+.92,head],[u,d.path+.92,end],.024,steel,8)
    s.pipe([u,d.path+.92,end],[u,d.path+.92,end+.3],.024,steel,8)
    s.pipe([u,d.ground,head-.3],[u,d.ground+.92,head-.3],.022,steel,6)
    s.pipe([u,d.path-.5,end+.3],[u,d.path+.92,end+.3],.022,steel,6)
  }
  for(const u of [-4.1,-1.2])s.pipe([u,-4.4,d.walk-.08],[u,d.y-.1,d.walk-.08],.055,steel,8)
  guard(s,[[d.e,d.walk-.05],[d.end,d.walk-.05]],d.y)
  const e=d.end+(n-1)*.31
  s.pipe([d.end,d.y+1.02,d.walk-.05],[e,floorY+rise+1.02,d.walk-.05],.026,steel,6)
  s.pipe([e,floorY,d.walk-.05],[e,floorY+rise+1.02,d.walk-.05],.022,steel,6)
  guard(s,[[stage.e+.3,b.s-.12],[b.e-.12,b.s-.12],[b.e-.12,b.n+.4]],b.top,1.12)
}

function northSide(s:Section,detail:boolean){
  const b=northBlock,t=terrace,a=annex,d=dock
  north(s,[b.w,b.e],b.n,b.foot-.5,b.roof)
  east(s,b.e,[b.n,house.n],b.foot,b.roof)
  west(s,b.w,[b.n,stage.n],b.foot-.5,b.roof)
  lid(s,b.w,b.e,b.n,b.s,b.roof,b.top,'wne')
  shelves(s,b.e,northShelves,detail)
  // Solid terrace beside the auditorium, with a grated outer walkway.
  drape(s,rect(t.w,t.edge,t.e,t.s),[[0,0,t.y]],concrete,0,CONCRETE)
  north(s,[t.w,t.e],t.edge,-4.8,t.y)
  east(s,t.e,[t.edge,t.s],-4.8,t.y)
  grating(s,t.w,t.e,t.n,t.edge,t.y,detail)
  // One low room projects past the terrace towards the portico.
  north(s,[a.w,a.e],a.n,-1.6,a.roof)
  west(s,a.w,[a.n,a.s],t.y,a.roof)
  east(s,a.e,[a.n,a.s],-1.6,a.roof)
  under(s,t.e,a.e,a.n,a.s,-1.58,stucco)
  drape(s,rect(a.w,a.n,a.e,a.s),[[0,0,a.roof]],white,.001,MEMBRANE)
  // Returns on both the ledge and the pavement below it mark the
  // through passage from the garden to the north portico steps.
  grating(s,d.w,t.w,d.n,d.s,d.y,detail)
  grating(s,t.w,d.e,d.n,t.edge-.01,d.y,detail)
  doorway(s.turn(b.e,b.n,Math.PI),.55,2.6,-3.55,-1.35,0,2,detail,'#8d8a80')
  if(!detail)return
  doorway(s.turn(a.w,0,quarter),-11.2,-10.2,t.y,2.52,0,1,true)
  doorway(s.turn(b.e,0,-quarter),10,11.8,t.y,1.84,0,2,true)
  guard(s,[[b.w+.12,-10.9],[b.w+.12,b.n+.12],[b.e-.12,b.n+.12],[b.e-.12,b.s-.4]],b.top,1.12)
  guard(s,[[t.w+.05,b.n],[t.w+.05,t.n+.05],[t.e-.05,t.n+.05],[t.e-.05,a.n]],t.y,.96)
  for(const u of [-7.2,-5,-2.85])s.pipe([u,-4.4,t.n+.1],[u,t.y-.1,t.n+.1],.055,steel,8)
  s.block(d.w,d.e,d.y-.2,d.y-.08,d.n-.09,d.n,'#5c5951',ALUMINUM)
  for(let u=d.w+.4;u<d.e;u+=1.9)s.box(u,d.y-.42,d.n-.07,.26,.42,.14,'#3a3937',ALUMINUM)
}

export function trevorTheatreBlocks(s:Section,detail:boolean){
  southSide(s,detail)
  northSide(s,detail)
}
