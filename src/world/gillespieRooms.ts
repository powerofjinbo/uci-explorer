import type {Section} from './construction'
import {ALUMINUM,LIGHT,WOOD,shade} from './mesh'
import {crossWalls,east,floorHigh,floorLow,lowHead,north,northOpenings,recessDepth,south,southOpenings,step,west,type Opening} from './gillespiePlan'
import {cream,paneBack} from './gillespieWall'

// Plain studios behind the panes. Their plan is not published: partitions
// stand below the measured cross walls, or on the nearest pier.
type Studio={a:number,b:number,floor:number,ceiling:number}
export const studios:Studio[]=[
  {a:west+.3,b:crossWalls[0].u-.1,floor:floorHigh,ceiling:7.05},
  {a:crossWalls[0].u+.1,b:2.74,floor:floorHigh,ceiling:7.05},
  {a:2.94,b:step-.3,floor:floorHigh,ceiling:7.05},
  {a:step+.1,b:crossWalls[2].u-.1,floor:floorLow,ceiling:5.95},
  {a:crossWalls[2].u+.1,b:east-.3,floor:floorLow,ceiling:5.95},
]
const oak='#a87f56',grey='#6f6c68'

// Inner leaf of an exterior wall, pierced by the same openings.
function leaf(s:Section,length:number,lo:number,hi:number,holes:Opening[]){
  const beds=[lo,...holes.flatMap(o=>[o.lo,o.hi]).filter(y=>y>lo+.01&&y<hi-.01),hi].sort((a,b)=>a-b)
  for(let i=1;i<beds.length;i++){
    const [y0,y1]=[beds[i-1],beds[i]]
    if(y1-y0<.005)continue
    let x=0
    for(const o of holes.filter(o=>o.lo<y1-.005&&o.hi>y0+.005).sort((p,q)=>p.a-q.a)){
      if(o.a>x+.005)s.face(x,o.a,y0,y1,0,cream)
      x=Math.max(x,o.b)
    }
    if(x<length-.005)s.face(x,length,y0,y1,0,cream)
  }
}

export function gillespieRooms(s:Section){
  // The lane wall is lined behind its recesses. Only the ribbons pierce it.
  const v0=north+paneBack,v1=south-recessDepth-.2,ribbons=southOpenings.filter(o=>o.kind==='ribbon')
  for(const [i,r] of studios.entries()){
    const width=r.b-r.a,p=s.at,clip=(list:Opening[],mirror:boolean)=>list.filter(o=>o.a>r.a-.3&&o.b<r.b+.3)
      .map(o=>mirror?{...o,a:r.b-o.b,b:r.b-o.a}:{...o,a:o.a-r.a,b:o.b-r.a}).map(o=>({...o,a:Math.max(0,o.a),b:Math.min(width,o.b)}))
    s.lid(r.a,r.b,v0,v1,r.floor,oak,WOOD)
    s.g.quad(p(r.a,r.ceiling,v0),p(r.b,r.ceiling,v0),p(r.b,r.ceiling,v1),p(r.a,r.ceiling,v1),shade(grey,.7))
    // Leaves face the room: the lane wall looks north, the walk wall south.
    leaf(s.turn(r.b,v1,Math.PI),width,r.floor,r.ceiling,clip(ribbons,true))
    leaf(s.turn(r.a,v0),width,r.floor,r.ceiling,clip(northOpenings,false))
    s.turn(r.a,v1,-Math.PI/2).face(0,v1-v0,r.floor,r.ceiling,0,cream)
    s.turn(r.b,v0,Math.PI/2).face(0,v1-v0,r.floor,r.ceiling,0,cream)
    // Reveals of the lane windows between the pane and the thicker leaf.
    for(const o of ribbons.filter(o=>o.a>r.a&&o.b<r.b)){
      const back=v1-.001,front=south-paneBack
      s.lid(o.a,o.b,back,front,o.lo,cream)
      s.g.quad(p(o.a,o.hi,back),p(o.b,o.hi,back),p(o.b,o.hi,front),p(o.a,o.hi,front),shade(cream,.85))
      s.turn(o.a,front,-Math.PI/2).face(0,front-back,o.lo,o.hi,0,cream)
      s.turn(o.b,back,Math.PI/2).face(0,front-back,o.lo,o.hi,0,cream)
    }
    // Lighting bars, a dance barre and mirrors along the partition.
    for(const v of [-3.6,.7,5])s.box((r.a+r.b)/2,r.ceiling-.42,v,width-1.6,.06,.12,'#2b2d30',ALUMINUM)
    const lamps=Math.max(3,Math.round(width/3.2))
    for(let k=0;k<lamps;k++)for(const v of [-3.6,.7,5])
      s.box(r.a+1.3+(width-2.6)*k/(lamps-1),r.ceiling-.5,v,1.1,.05,.14,'#fff1d6',LIGHT)
    if(i%2===1){
      const wall=s.turn(r.b,v0,Math.PI/2)
      wall.face(3.4,11.6,r.floor+.35,lowHead,.012,'#aebcc0',ALUMINUM)
      wall.pipe([3.4,r.floor+1.07,.12],[11.6,r.floor+1.07,.12],.022,'#8a653f',8)
    }
  }
}
