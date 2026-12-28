import type {Section} from './construction'
import {LIGHT,SANDED,TERRAZZO,shade} from './mesh'
import {attic,court,east,hall,pierLines as lines,recessS,shoulder,soffitS,south,storeys,west} from './merageTwoPlan'
import {under} from './merageTwoWall'

// Rooms behind the real window openings. No interior photograph is available:
// the storey levels follow the window rows, and the partitions are schematic.
const wall='#d5cbb8',carpet='#8b8478',ceiling='#e6e2d8',corridor=5.2

function room(s:Section,a:number,b:number,v:number,front:number,y:number,top:number){
  s.lid(a,b,v,front,y,carpet,SANDED)
  under(s,a,b,v,front,top,ceiling,0)
  for(let u=a+1.5;u<b-1;u+=3)s.box(u,top-.012,(v+front)/2,1.2,.024,.3,'#fff1d6',LIGHT)
}

export function merageTwoRooms(s:Section){
  const inner=.2,l=west+inner,r=east-inner,end=lines[7]
  for(const [i,y] of storeys.entries()){
    if(!i)continue
    const top=i===3?22.15:storeys[i+1]-.36
    const reach=i===3?attic.v-.08:south-inner
    for(const k of [-1,1]){
      // The court side has windows at the second level. The south does not.
      if(i===1&&k>0)continue
      const v0=k<0?-reach:corridor,v1=k<0?-corridor:reach
      room(s,lines[0],end,v0,v1,y,top)
      s.box((lines[0]+end)/2,(y+top)/2,k*corridor,end-lines[0],top-y,.12,wall,SANDED)
      for(const u of lines.slice(1,7))s.box(u,(y+top)/2,(v0+v1)/2,.12,top-y,v1-v0-.13,wall,SANDED)
    }
    // Full-width rooms at each gable let the corner lights see through. The
    // lower ones stop in front of the terrace lobbies, which reach v = 3.85.
    const south0=i===1?3.7:reach
    for(const [a,b] of [[l,lines[0]],[end,r]]){
      room(s,a,b,-reach,south0,y,top)
      const u=a===l?b:a
      s.box(u,(y+top)/2,(south0-reach)/2,.14,top-y,south0+reach,shade(wall,.97),SANDED)
      if(i===1)s.box((a+b)/2,(y+top)/2,south0,b-a,top-y,.12,wall,SANDED)
    }
  }
  // The space under each shoulder roof closes behind the clerestory sill.
  for(const k of [-1,1])s.box(0,(18.4+shoulder.y)/2,k*(attic.v-.14),r-l,shoulder.y-18.4,.1,wall,SANDED)
}

// Switchback stair behind the three glazed tiers of the east gable. The
// tiers fix the storey heights. Flight widths and treads are estimated.
export function hallStair(s:Section){
  const riser=2.045/12,tread=.29,run=12*tread,from=-run/2,mid=(east+hall.u)/2+.02
  const p=s.at,g=s.g,concrete='#b7b0a3',rail='#77736b'
  const flight=(u:number,y:number,dir:number)=>{
    const w=.95,at=(k:number)=>dir*(from+k*tread)
    for(let k=0;k<12;k++){
      const a=Math.min(at(k),at(k+1)),b=Math.max(at(k),at(k+1)),h=y+(k+1)*riser
      s.lid(u-w/2,u+w/2,a,b,h,concrete,TERRAZZO)
      const v=at(k),q=[p(u-w/2,h-riser,v),p(u-w/2,h,v),p(u+w/2,h,v),p(u+w/2,h-riser,v)]
      if(dir<0)q.reverse()
      g.quad(q[0],q[1],q[2],q[3],shade(concrete,.86))
    }
    // Sloping soffit and strings.
    const v0=at(0),v1=at(12),d=.2,top=y+12*riser
    const below=[p(u-w/2,y-d,v0),p(u+w/2,y-d,v0),p(u+w/2,top-d,v1),p(u-w/2,top-d,v1)]
    if(dir<0)below.reverse()
    g.quad(below[0],below[1],below[2],below[3],shade(concrete,.7))
    for(const m of [-1,1]){
      // Both faces of the string show, because it rises above the treads.
      const x=u+m*w/2
      for(const [e,n] of [[x+.015,dir],[x-.015,-dir]]){
        const q=[p(e,y-d,v0),p(e,y+riser,v0),p(e,top+riser,v1),p(e,top-d,v1)]
        if(n<0)q.reverse()
        g.quad(q[0],q[1],q[2],q[3],shade(concrete,.82))
      }
      s.pipe([x,y+.92+riser,v0],[x,top+.92,v1],.022,rail,6)
      for(let k=0;k<=12;k+=3)s.pipe([x,y+k*riser,at(k)],[x,y+k*riser+.95,at(k)],.013,rail,5)
    }
  }
  const side=hall.v-.16,upper=hall.gable-.16,w=hall.u-east,l=east+.02,r=hall.u-.17
  for(let i=0;i<3;i++){
    const y=i?storeys[i]:court,h=y+2.045
    flight(mid-.52,y,1)
    flight(mid+.52,h,-1)
    s.block(l,r,h-.2,h,-from,upper-.01,concrete,TERRAZZO)
    s.block(l,r,h+1.843,h+2.043,.01-upper,from,concrete,TERRAZZO)
    s.pipe([east+.1,h+2.96,from],[mid,h+2.96,from],.022,rail,6)
  }
  // Painted shaft. South of the arcade line it exists only above the soffit.
  const inward=(a:number,b:number,y:number,top:number)=>
    s.turn(east,b,-Math.PI/2).face(0,b-a,y,top,.01,wall,SANDED,b-a,top-y)
  inward(-side,recessS-.16,court,soffitS)
  inward(-side,side,soffitS,19.6)
  inward(-upper,upper,19.6,22.1)
  const south0=s.turn(hall.u,0,Math.PI),north0=s.turn(east,0)
  south0.face(.16,w,soffitS+.02,19.6,-side,wall,SANDED,w,7)
  south0.face(.16,w,court,soffitS+.02,.16-recessS,wall,SANDED,w,6)
  south0.face(.16,w,19.6,22.1,-upper,wall,SANDED,w,3)
  north0.face(0,w-.16,court,19.6,-side,wall,SANDED,w,13)
  north0.face(0,w-.16,19.6,22.1,-upper,wall,SANDED,w,3)
  under(s,l,r,-upper,upper,22.1,ceiling,0)
  for(const k of [-1,1]){
    const a=k<0?-side:upper,b=k<0?-upper:side
    under(s,l,r,a,b,19.59,ceiling,0)
    s.block(l,r,14.4,14.6,a,b,concrete,TERRAZZO)
  }
  s.lid(l,r,recessS-.16,side,soffitS+.02,concrete,TERRAZZO)
  for(const y of [13.85,17.95])s.box(mid,y,0,.2,.05,1.2,'#fff1d6',LIGHT)
}
