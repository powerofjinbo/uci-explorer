import type {Section} from './construction'
import {ALUMINUM,CONCRETE,PLINTH_BLOCK,SANDED} from './mesh'
import {ArtTechnologySide,block,concrete,cream,ochre,seam,trim} from './artTechnologySide'
import {artTechnologyStrip} from './artTechnologyStrip'
import {arcade,bandHeight,bandLevels,floors,foot,housings,jointLevels,ledge,louvers,lowRoof,northDoor,northHoles,planes,rim,slot,
  southJoints,southLoggias,squareHoles,stepHoles,tallHoles,tower,towerDoor,towerSouthHoles,towerWestHoles,washroom,westDoor,
  westHoles,westLoggias,yard,type ArtTechnologyHole,type ArtTechnologyPoint} from './artTechnologyPlan'

type Hole=ArtTechnologyHole
type P=ArtTechnologyPoint
export const southBlockHoles:Hole[]=[...louvers,{a:washroom.a,b:washroom.b,lo:foot,hi:washroom.hi},
  ...arcade.bays.map(([a,b])=>({a,b,lo:foot,hi:arcade.head}))]
export const northBlockHoles:Hole[]=[{a:northDoor.a,b:northDoor.b,lo:foot,hi:northDoor.hi}]
export const westBlockHoles:Hole[]=[{a:westDoor.a,b:westDoor.b,lo:foot,hi:westDoor.hi}]
export const towerDoorHole:Hole={a:towerDoor.a,b:towerDoor.b,lo:foot,hi:towerDoor.hi}
// Doors from the rear landings of the stair into both upper floors.
export const slotDoors:Hole[]=[floors[1],floors[2]].map(y=>({a:-24.45,b:-23.45,lo:y,hi:y+2.13}))

// Block between its ochre courses, split so no two sheets coincide.
export function artTechnologyBlock(e:ArtTechnologySide,a:number,b:number,lo:number,hi:number,holes:Hole[]=[],off=0,bands=bandLevels){
  let y=lo
  for(const level of bands){
    if(level<lo||level+bandHeight>hi+.002)continue
    e.wall(a,b,y,level,holes,block,PLINTH_BLOCK,off)
    e.wall(a,b,level,level+bandHeight,holes,ochre,PLINTH_BLOCK,off)
    y=level+bandHeight
  }
  e.wall(a,b,y,hi,holes,block,PLINTH_BLOCK,off)
}
// The same courses turned round a corner into a recess.
export function artTechnologyJamb(e:ArtTechnologySide,x:number,face:number,back:number,front:number,lo:number,hi:number){
  let y=lo
  for(const level of bandLevels){
    if(level<lo||level+bandHeight>hi)continue
    e.cheek(x,back,front,y,level,face,block,PLINTH_BLOCK)
    e.cheek(x,back,front,level,level+bandHeight,face,ochre,PLINTH_BLOCK)
    y=level+bandHeight
  }
  e.cheek(x,back,front,y,hi,face,block,PLINTH_BLOCK)
}

// Plan paths of the parapets. The stair well and the tower separate the two
// halves of the main one.
const {a,b}=housings
export const highRims:P[][]=[
  [[planes.southEast,b.south],[planes.southEast,planes.south],[slot.east,planes.south],[slot.east,slot.head],[slot.west,slot.head]],
  [[planes.west,tower.north],[planes.west,planes.north],[planes.stepWest,planes.north],[planes.stepWest,planes.step],
    [planes.east,planes.step],[planes.east,a.north]],
]
export const lowRim:P[]=[[planes.stepWest,planes.north],[planes.lowEast,planes.north],[planes.lowEast,planes.lowSouth],[a.east,planes.lowSouth]]
const ring=(q:{west:number,east:number,north:number,south:number}):P[]=>[[q.west,q.south],[q.west,q.north],[q.east,q.north],[q.east,q.south]]

function coping(s:Section,path:P[],under:number,top:number,inset:number,deck:number,closed=false){
  artTechnologyStrip(s,path,under,top,-inset,.028,trim,ALUMINUM,{closed,inner:true,under:true})
  // Stucco upstand between the membrane and the metal.
  artTechnologyStrip(s,path,deck,under,-inset+.035,0,cream,SANDED,{closed,outer:false,inner:true,top:false})
}

export function artTechnologyWalls(s:Section,detail:boolean){
  const side=(kind:'S'|'N'|'W'|'E',plane:number)=>new ArtTechnologySide(s,kind,plane,detail)
  const S=side('S',planes.south),N=side('N',planes.north),K=side('N',planes.step),W=side('W',planes.west)
  const hi=rim.under+.01,lo=ledge.top,[yardHigh,yardLow]=yard.roof
  // Stucco storeys.
  S.wall(slot.east,planes.southEast,lo,hi,[...tallHoles,...squareHoles,...southLoggias],cream)
  N.wall(planes.west,planes.stepWest,lo,hi,northHoles,cream)
  K.wall(planes.stepWest,planes.east,lowRoof.strip-.25,hi,stepHoles,cream)
  side('E',planes.stepWest).sheet(planes.north,planes.step,lowRoof.strip-.25,hi,0,cream)
  W.wall(planes.north,tower.north,lo,hi,[...westHoles,...westLoggias],cream)
  side('E',planes.east).sheet(planes.step,a.north,5.8,hi,0,cream)
  side('E',planes.southEast).sheet(b.south,planes.south,ledge.under+.02,hi,0,cream)
  // Stair and lift housings rise through the main roof.
  const roof=15.8
  side('N',a.north).sheet(a.west,planes.east,roof,a.under,0,cream)
  side('N',a.north).sheet(planes.east,a.east,5.8,a.under,0,cream)
  side('E',a.east).sheet(a.north,a.south,yardLow-.1,a.under,0,cream)
  side('W',a.west).sheet(a.north,a.south,roof,a.under,0,cream)
  side('S',a.south).sheet(b.east,a.east,yardLow-.1,a.under,0,cream)
  side('S',a.south).sheet(a.west,b.east,b.roof-.02,a.under,0,cream)
  side('E',b.east).sheet(a.south,b.south,yardLow-.1,b.under,0,cream)
  side('S',b.south).sheet(b.west,planes.southEast,roof,b.under,0,cream)
  side('S',b.south).sheet(planes.southEast,b.east,yardLow-.1,b.under,0,cream)
  side('W',b.west).sheet(b.north,b.south,roof,b.under,0,cream)
  side('N',b.north).sheet(b.west,a.west,roof,b.under,0,cream)
  // One-storey range on the north and east.
  N.sheet(planes.stepWest,planes.lowEast,lo,lowRoof.under+.01,0,cream)
  side('E',planes.lowEast).sheet(planes.north,planes.lowSouth,lo,lowRoof.under+.01,0,cream)
  side('S',planes.lowSouth).sheet(a.east,planes.lowEast,yardHigh-.1,lowRoof.under+.01,0,cream)

  // Tower: smooth stucco down to a single ochre course.
  const T=side('S',tower.south),U=side('W',tower.west),V=side('E',tower.east),door=[towerDoorHole]
  const base=tower.plinth+bandHeight,crown=tower.under+.01
  T.wall(tower.west,tower.east,base,crown,[...towerSouthHoles,...door],cream)
  U.wall(tower.north,tower.south,base,crown,towerWestHoles,cream)
  side('N',tower.north).sheet(tower.west,tower.east,roof,crown,0,cream)
  V.sheet(slot.back,tower.south,base,crown,0,cream)
  V.sheet(tower.north,slot.back,roof,crown,0,cream)
  artTechnologyBlock(T,tower.west,tower.east,foot,base,door,0,[tower.plinth])
  artTechnologyBlock(U,tower.north,tower.south,foot,base,[],0,[tower.plinth])
  artTechnologyBlock(V,slot.back,tower.south,foot,base,[],0,[tower.plinth])

  // Block storey, three inches proud of the stucco.
  const under=ledge.under+.02
  artTechnologyBlock(side('S',planes.southBlock),slot.eastBlock,planes.southEast,foot,under,southBlockHoles)
  artTechnologyBlock(side('N',planes.northBlock),planes.westBlock,planes.lowEastBlock,foot,under,northBlockHoles)
  artTechnologyBlock(side('W',planes.westBlock),planes.northBlock,tower.north,foot,under,westBlockHoles)
  artTechnologyBlock(side('E',planes.lowEastBlock),planes.northBlock,planes.lowSouth,foot,under)
  // The courses run round the housings below the yard roof.
  artTechnologyBlock(side('S',planes.lowSouth),a.east,planes.lowEastBlock,foot,yardHigh-.1)
  artTechnologyBlock(side('E',a.east),planes.lowSouth,a.south,foot,yardLow-.1)
  artTechnologyBlock(side('S',a.south),b.east,a.east,foot,yardLow-.1)
  artTechnologyBlock(side('E',b.east),a.south,b.south,foot,yardLow-.1)
  artTechnologyBlock(side('S',b.south),planes.southEast,b.east,foot,yardLow-.1)
  // The arcade opens into the yard behind its last pier.
  const X=side('E',planes.southEast),pier=planes.southBlock-arcade.pier
  artTechnologyBlock(X,pier,planes.southBlock,foot,under)
  artTechnologyBlock(X,b.south,pier,arcade.head,under)
  artTechnologyBlock(X,b.south,arcade.back,foot,arcade.head)

  // Stair well. The rear part lies under the roof.
  const Q=side('W',slot.east),H=side('S',slot.back),L=side('S',slot.head)
  Q.sheet(slot.back,planes.south,lo,slot.soffit,0,cream)
  Q.sheet(slot.head,planes.south,slot.soffit,hi,0,cream)
  artTechnologyBlock(side('W',slot.eastBlock),slot.back,planes.southBlock,foot,under)
  H.wall(slot.west,slot.east,lo,slot.soffit,slotDoors,cream)
  artTechnologyBlock(H,slot.west,slot.eastBlock,foot,lo)
  L.sheet(slot.west,slot.east,slot.soffit,hi,0,cream)
  L.shelf(slot.west,slot.east,slot.back-slot.head,0,slot.soffit,cream,SANDED,false)

  // Blue flashing where the thicker block storey ends.
  const flash=(path:P[])=>artTechnologyStrip(s,path,ledge.under,ledge.top,-.16,.022,trim,ALUMINUM,{under:detail})
  flash([[planes.southEast,planes.southBlock],[slot.eastBlock,planes.southBlock],[slot.eastBlock,slot.back]])
  flash([[planes.westBlock,tower.north],[planes.westBlock,planes.northBlock],[planes.lowEastBlock,planes.northBlock],[planes.lowEastBlock,planes.lowSouth]])
  for(const path of highRims)coping(s,path,rim.under,rim.top,rim.inset,15.86)
  coping(s,lowRim,lowRoof.under,lowRoof.top,lowRoof.inset,5.9)
  coping(s,ring(tower),tower.under,tower.top,tower.inset,16.1,true)
  coping(s,ring(a),a.under,a.top,a.inset,a.roof-.02,true)
  coping(s,ring(b),b.under,b.top,b.inset,b.roof-.02,true)

  if(!detail)return
  // Reveals of the stucco. A vertical one stops wherever an opening or a
  // horizontal reveal crosses it.
  const holes=[...tallHoles,...squareHoles,...southLoggias]
  for(const y of jointLevels)S.wall(slot.east,planes.southEast,y-.009,y+.009,holes,seam,SANDED,.003)
  const stops=[lo,...jointLevels,hi]
  for(const u of southJoints)for(let i=1;i<stops.length;i++)
    S.wall(u-.009,u+.009,stops[i-1]+.01,stops[i]-.01,holes,seam,SANDED,.003)
}

// Jambs, soffits and paving of the recesses in the block storey.
export function artTechnologyRecesses(s:Section,detail:boolean){
  const side=(kind:'S'|'N'|'W'|'E',plane:number)=>new ArtTechnologySide(s,kind,plane,detail)
  const recess=(e:ArtTechnologySide,h:Hole,back:number,floor:number,edge:number)=>{
    artTechnologyJamb(e,h.a,1,back,0,foot,h.hi)
    artTechnologyJamb(e,h.b,-1,back,0,foot,h.hi)
    e.shelf(h.a,h.b,back,0,h.hi,cream,SANDED,false)
    const [l,r]=e.span(h.a,h.b),p=e.t.at
    s.g.quad(p(l,floor,back),p(l,edge,.02),p(r,edge,.02),p(r,floor,back),concrete,CONCRETE)
    e.sheet(h.a,h.b,foot,edge,.02,concrete,CONCRETE)
  }
  const S=side('S',planes.southBlock)
  recess(S,southBlockHoles[louvers.length],washroom.back-planes.southBlock,washroom.floor,washroom.edge)
  recess(side('N',planes.northBlock),northBlockHoles[0],planes.northBlock-northDoor.back,northDoor.floor,northDoor.edge)
  recess(side('W',planes.westBlock),westBlockHoles[0],planes.westBlock-westDoor.back,westDoor.floor,westDoor.edge)
  // Arcade: shallow piers in front of one continuous walk.
  const deep=arcade.back-planes.southBlock,west=arcade.bays[0][0],back=side('N',planes.southBlock-arcade.pier)
  artTechnologyJamb(S,west,1,deep,0,foot,arcade.head)
  for(const [i,[l,r]] of arcade.bays.entries()){
    if(i)artTechnologyJamb(S,l,1,-arcade.pier,0,foot,arcade.head)
    artTechnologyJamb(S,r,-1,-arcade.pier,0,foot,arcade.head)
    artTechnologyBlock(back,r,arcade.bays[i+1]?.[0]??planes.southEast,foot,arcade.head)
  }
  S.shelf(west,planes.southEast,deep,0,arcade.head,cream,SANDED,false)
  // The paving falls with the court and out from the rear wall.
  const u=[west,...arcade.bays.map(([l,r])=>(l+r)/2),planes.southEast]
  const {ends}=arcade,rear=[ends.floor[0],...arcade.floor,ends.floor[1]],front=[ends.edge[0],...arcade.edge,ends.edge[1]]
  for(let i=1;i<u.length;i++){
    const p=(k:number,off:number,y:number)=>S.at(u[k],y,off)
    s.g.quad(p(i-1,deep,rear[i-1]),p(i-1,.03,front[i-1]),p(i,.03,front[i]),p(i,deep,rear[i]),concrete,CONCRETE)
    s.g.quad(p(i,.03,foot),p(i,.03,front[i]),p(i-1,.03,front[i-1]),p(i-1,.03,foot),concrete,CONCRETE)
  }
}
