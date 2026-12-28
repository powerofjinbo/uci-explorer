import type {Section} from './construction'
import {ALUMINUM,CONCRETE,GLASS,LIGHT,MEMBRANE,SANDED,shade} from './mesh'
import {capital,columns,eaves,flareY,floorY,foyerRoof,house,shaft,slab,vitrine as box,type P,type Plane} from './trevorTheatrePlan'
import {bronze,concrete,curbWhite,doorway,drape,rect,stucco,sweep,under,white} from './trevorTheatreFabric'
import {mats} from './trevorTheatreCrown'

const quarter=Math.PI/2
const ribbed='#c6bba7'
export const roofPlane:Plane[]=[[.0105,0,6.76]]
// Coffers follow the column rhythm: ten squares between adjacent columns.
export const coffer={u:.945,v:.938,rib:.16,depth:.36}
const edgeU=(i:number)=>9+coffer.u*i,edgeV=(j:number)=>5.95+coffer.v*j

// The three parts of the slab outside the auditorium walls.
export const slabs=[
  {a:house.e,b:slab.e,n:eaves.n,s:slab.s},
  {a:slab.w,b:house.e,n:house.s,s:slab.s},
  {a:eaves.w,b:house.e,n:eaves.n,s:house.n},
]

function waffle(s:Section,detail:boolean){
  if(!detail){
    for(const q of slabs)under(s,q.a,q.b,q.n,q.s,slab.soffit,shade(ribbed,.72),CONCRETE)
    return
  }
  const p=s.at,y=slab.soffit,top=y+coffer.depth,r=coffer.rib/2
  const solid=(i:number,j:number)=>columns.some(([u,v])=>Math.abs(edgeU(i+.5)-u)<.95&&Math.abs(edgeV(j+.5)-v)<.94)
  const flat=(a:number,b:number,n:number,f:number)=>{if(b-a>.002&&f-n>.002)under(s,a,b,n,f,y,ribbed,CONCRETE)}
  for(const q of slabs){
    const first=Math.ceil((q.a-9)/coffer.u+.12),last=Math.floor((q.b-9)/coffer.u-.12)
    const low=Math.ceil((q.n-5.95)/coffer.v+.12),high=Math.floor((q.s-5.95)/coffer.v-.12)
    const [l,e,n,f]=[edgeU(first),edgeU(last),edgeV(low),edgeV(high)]
    flat(q.a,l,q.n,q.s);flat(e,q.b,q.n,q.s);flat(l,e,q.n,n);flat(l,e,f,q.s)
    for(let i=first;i<last;i++)for(let j=low;j<high;j++){
      const [a,b,c,d]=[edgeU(i),edgeU(i+1),edgeV(j),edgeV(j+1)]
      if(solid(i,j)){flat(a,b,c,d);continue}
      const [A,B,C,D]=[a+r,b-r,c+r,d-r],k=.035
      flat(a,b,c,C);flat(a,b,D,d);flat(a,A,C,D);flat(B,b,C,D)
      // Slightly splayed sides leave clean shadow lines inside each square.
      const lo:[number,number][]=[[A,C],[B,C],[B,D],[A,D]],hi:[number,number][]=[[A+k,C+k],[B-k,C+k],[B-k,D-k],[A+k,D-k]]
      for(let m=0;m<4;m++){
        const o=(m+1)%4
        s.g.quad(p(lo[o][0],y,lo[o][1]),p(hi[o][0],top,hi[o][1]),p(hi[m][0],top,hi[m][1]),p(lo[m][0],y,lo[m][1]),shade(ribbed,.9),CONCRETE)
      }
      under(s,A+k,B-k,C+k,D-k,top,shade(ribbed,.82),CONCRETE)
    }
  }
}

// Small recessed fittings along the auditorium wall and the open edge.
export const lamps:P[]=[]
for(let j=-20;j<21;j+=3)for(const i of [-6,-3])lamps.push([edgeU(i+.5),edgeV(j+.5)])

const chamfered=([u,v]:P,w:number,k=.09):P[]=>{
  const r=w/2
  return [[u-r+k,v+r],[u+r-k,v+r],[u+r,v+r-k],[u+r,v-r+k],[u+r-k,v-r],[u-r+k,v-r],[u-r,v-r+k],[u-r,v+r-k]]
}
// The mushroom heads curve out only in their last two metres.
export const capitalAt=(y:number)=>(capital-shaft)/2*Math.max(0,Math.min(1,(y-flareY)/(slab.soffit-flareY)))**1.8
function shafts(s:Section,detail:boolean){
  const n=detail?8:3
  for(const c of columns){
    const ring=chamfered(c,shaft)
    sweep(s,ring,true,[[0,-2.4],[0,flareY]],ribbed,SANDED,false)
    sweep(s,ring,true,Array.from({length:n+1},(_,i):P=>{
      const y=flareY+(slab.soffit-flareY)*(i/n)**.8
      return [capitalAt(y),y]
    }),ribbed)
  }
}

function floors(s:Section,detail:boolean){
  // Skirts reach the falling ground below the two outer slab corners.
  const parts=[[house.e,11.2,eaves.n,24.4],[eaves.w,house.e,eaves.n,house.n]]
  for(const [a,b,n,f] of parts)s.block(a,b,-2.9,floorY,n,f,concrete,CONCRETE)
  if(!detail)return
  const joint=shade(concrete,.62)
  for(let v=-9;v<24;v+=4.69)s.lid(house.e,11.2,v-.007,v+.007,floorY+.005,joint)
  s.lid(6.6,6.614,eaves.n,24.4,floorY+.005,joint)
}

function roof(s:Section,detail:boolean){
  const {e,s:f,w,curb}=slab,t=.25,y=curb,x=eaves.joint
  drape(s,rect(house.e,house.n,e-t,f-t),roofPlane,white)
  drape(s,rect(w+t,house.s,house.e,f-t),roofPlane,white)
  drape(s,rect(eaves.w+t,eaves.n+t,x,house.n),roofPlane,white)
  drape(s,rect(e-t,house.n,x,eaves.s-t),roofPlane,white)
  // The slab edge carries a low concrete upstand behind the glass screen.
  s.block(w,e,slab.soffit,y,f-t,f,ribbed,CONCRETE)
  s.block(e-t,e,slab.soffit,y,eaves.s,f-t,ribbed,CONCRETE)
  s.block(w,w+t,slab.soffit,y,house.s,f-t,ribbed,CONCRETE)
  // Expansion joint between the portico slab and the long office wing.
  s.block(x-.11,x+.11,6.7,6.97,eaves.n+.3,eaves.s-.3,curbWhite,MEMBRANE)
  if(!detail)return
  mats(s,[[[3.75,-4.2],[3.75,17.2]],[[3.3,-4.3],[13,-4.3]],[[7.15,-8.3],[7.15,-5.1]]],roofPlane)
  for(const [u,v,r,h] of [[9,-7.9,.3,.62],[5.5,1.7,.11,.34],[3.4,19.1,.11,.34]]){
    const z=foyerRoof(u)
    s.post(u,z-.05,v,r*.7,h*.7,'#9ba09f',12);s.post(u,z+h*.6,v,r,h*.36,'#a9adab',12,r*.55)
  }
  for(const [u,v] of [[9.9,-12.6],[9.9,25.4],[-1.3,25.4],[-1.8,-13.2]]){
    s.post(u,foyerRoof(u)-.02,v,.17,.05,'#75787a',12);s.post(u,foyerRoof(u)+.03,v,.11,.06,'#4b4f51',10,.07)
  }
}

// A frameless poster case is fixed to the auditorium wall. Its south end
// is cut diagonally, which is visible in the evening photograph.
function vitrine(s:Section,film:Section|undefined,detail:boolean){
  const w=house.e,foot:P[]=[[w,box.n],[w,box.wall],[box.u,box.s],[box.u,box.n]]
  const runs:[P,P][]=[[foot[1],foot[2]],[foot[2],foot[3]],[foot[3],foot[0]]]
  for(const [a,b] of runs){
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]),angle=Math.atan2(b[1]-a[1],b[0]-a[0])
    const t=s.turn(a[0],a[1],angle),n=Math.max(2,Math.round(l/1.25))
    t.face(0,l,-2.4,box.plinth,0,stucco,SANDED,l,1)
    ;(film?film.turn(a[0],a[1],angle):t).face(0,l,box.plinth,box.top,-.05,'#8fa39d',GLASS,n)
    t.box(l/2,box.top+.025,-.05,l+.04,.05,.09,'#b7b9b3',ALUMINUM)
    if(detail)for(let i=1;i<n;i++)t.box(l*i/n,(box.plinth+box.top)/2,-.05,.012,box.top-box.plinth,.02,'#87968f',ALUMINUM)
  }
  drape(s,foot,[[0,0,box.plinth+.002]],'#d8d4c6',0,SANDED)
  drape(s,foot,[[0,0,box.top+.05]],'#c3c4bd',0,ALUMINUM)
  if(!detail)return
  const t=s.turn(w,box.wall-.1,-quarter),l=box.wall-box.n-.2
  t.face(0,l,box.plinth+.02,box.top-.02,.02,'#dde0d5',SANDED)
  // Abstract sheets stand in for changing posters and photographs.
  const hues=['#8a4b46','#4c6478','#b28d55','#58705c','#76536b']
  hues.forEach((c,i)=>t.block(.3+i*1.2,1.14+i*1.2,-.42,1.5,.02,.045,c))
  s.box(w+.75,box.top-.03,(box.n+box.wall)/2,.1,.035,l-.6,'#fff3da',LIGHT)
}

export function trevorTheatreFoyer(s:Section,film:Section|undefined,detail:boolean){
  floors(s,detail)
  shafts(s,detail)
  waffle(s,detail)
  roof(s,detail)
  vitrine(s,film,detail)
  // Dark openings north of the case mark the way into the auditorium.
  const wall=s.turn(house.e,0,-quarter)
  doorway(wall,4.2,5.75,floorY,1.35,0,2,detail)
  doorway(wall,5.85,7.4,floorY,1.35,0,2,detail)
  if(!detail)return
  for(const v of [12.4,-1.5])wall.box(-v,.25,.025,.7,.7,.05,bronze,ALUMINUM)
  for(const [u,v] of lamps)
    if(slabs.some(q=>u>q.a+.6&&u<q.b-.6&&v>q.n+.6&&v<q.s-.6))s.box(u,slab.soffit+coffer.depth-.04,v,.42,.07,.42,'#fff0d2',LIGHT)
}
