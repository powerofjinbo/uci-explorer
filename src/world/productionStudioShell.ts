import type {Section} from './construction'
import type {XY} from './surveySites'
import {PLINTH_BLOCK,SANDED,shade,type Tint,type XYZ} from './mesh'
import {productionStudioCorner,productionStudioCove,productionStudioCurtain,productionStudioDoorHead,productionStudioEastDoor,productionStudioEntry,
  productionStudioFloor,productionStudioFoot,productionStudioHall,productionStudioLouvre,productionStudioLowRim,productionStudioMid,productionStudioRed,
  productionStudioRedWindows,productionStudioSideDoor,productionStudioSlotDoor,productionStudioStreetEnd,productionStudioStreetLength,
  productionStudioStreetWindows,productionStudioTurn,productionStudioWestDoor,productionStudioWestWindows,productionStudioWindow} from './productionStudioPlan'

export const productionStudioBlock='#c9bdac',productionStudioStucco='#d8c8a9',productionStudioRedBlock='#a45c44',productionStudioSeam='#a39781'
export type ProductionStudioHole={a:number,b:number,y:number,h:number}

// Tile a wall round its openings. An inner lining is seen from the room.
export function productionStudioWall(t:Section,a:number,b:number,y:number,top:number,holes:ProductionStudioHole[],c:Tint,m:number,v=0,lining=false){
  const p=t.at
  const sheet=(l:number,r:number,lo:number,hi:number)=>{
    if(r-l<.002||hi-lo<.002)return
    if(lining)t.g.quad(p(l,lo,v),p(l,hi,v),p(r,hi,v),p(r,lo,v),c,m,r-l,hi-lo)
    else t.g.quad(p(r,lo,v),p(r,hi,v),p(l,hi,v),p(l,lo,v),c,m,r-l,hi-lo,.9)
  }
  const list=holes.slice().sort((q,r)=>q.a-r.a),cuts=[a,...list.flatMap(q=>[q.a,q.b]),b].sort((q,r)=>q-r)
  for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],r=cuts[i],x=(l+r)/2
    let lo=y
    for(const q of list.filter(q=>x>q.a&&x<q.b).sort((q,r)=>q.y-r.y)){
      sheet(l,r,lo,q.y)
      lo=q.h
    }
    sheet(l,r,lo,top)
  }
}

// Jambs, head and sill of an opening of depth d.
export function productionStudioReveal(t:Section,{a,b,y,h}:ProductionStudioHole,d:number,c:Tint,m:number){
  const p=t.at,g=t.g
  g.quad(p(a,y,-d),p(a,h,-d),p(a,h,0),p(a,y,0),c,m,d,h-y)
  g.quad(p(b,y,0),p(b,h,0),p(b,h,-d),p(b,y,-d),c,m,d,h-y)
  g.quad(p(a,h,-d),p(b,h,-d),p(b,h,0),p(a,h,0),shade(c,.8),m,b-a,d)
  g.quad(p(a,y,-d),p(a,y,0),p(b,y,0),p(b,y,-d),c,m,b-a,d)
}

export function productionStudioFrames(s:Section){
  const {west,east,north,south}=productionStudioHall,mid=productionStudioMid,half=Math.PI/2
  return {
    // Local x is v on west faces, -v on east faces and -u on north faces.
    west:s.turn(west,0,half),east:s.turn(east,0,-half),north:s.turn(0,north,Math.PI),south:s.turn(0,south),
    street:s.turn(...productionStudioCorner,productionStudioTurn),
    midWest:s.turn(mid.west,0,half),midEast:s.turn(mid.east,0,-half),midNorth:s.turn(0,mid.north,Math.PI),midSouth:s.turn(0,mid.south),
    slot:s.turn(mid.west,0,-half),red:s.turn(0,productionStudioRed.south),
  }
}
export const productionStudioWindowHole=(x:number):ProductionStudioHole=>({
  a:x-productionStudioWindow.w/2,b:x+productionStudioWindow.w/2,y:productionStudioWindow.foot,h:productionStudioWindow.head,
})
const loading=(a:number,b:number):ProductionStudioHole=>({a,b,y:productionStudioFloor,h:productionStudioDoorHead})
const {a:sa,b:sb,head}=productionStudioSideDoor,entry=productionStudioEntry
export const productionStudioHoles={
  west:loading(productionStudioWestDoor.a,productionStudioWestDoor.b),
  east:loading(-productionStudioEastDoor.b,-productionStudioEastDoor.a),
  slot:loading(-productionStudioSlotDoor.b,-productionStudioSlotDoor.a),
  side:{a:sa,b:sb,y:productionStudioFloor,h:head},
  entry:{a:-entry.b,b:-entry.a,y:entry.sill,h:entry.head},
}

// Carry a section of [outward offset, height] points round the four sides of
// the hall, with mitred corners. The outside is always on the same side of
// the section. Curved parts take a common normal at each point.
export function productionStudioBand(s:Section,path:XY[],tint:Tint|((side:number,strip:number,part:number)=>Tint),finish:number,smooth=false,grain=100){
  const {west,east,north,south}=productionStudioHall,zero=s.at(0,0,0),sides:XY[]=[[0,1],[1,0],[0,-1],[-1,0]]
  const corner=(k:number,o:number)=>([[west-o,south+o],[east+o,south+o],[east+o,north-o],[west-o,north-o]] as XY[])[k%4]
  const slopes=path.slice(1).map(([o,y],i):XY=>{
    const a=o-path[i][0],b=y-path[i][1],l=Math.hypot(a,b)
    return [b/l,-a/l]
  })
  const normal=(i:number,k:number):XYZ=>{
    const a=slopes[Math.max(0,i-1)],b=slopes[Math.min(slopes.length-1,i)],l=Math.hypot(a[0]+b[0],a[1]+b[1]),x=(a[0]+b[0])/l
    const q=s.at(sides[k][0]*x,0,sides[k][1]*x)
    return [q[0]-zero[0],(a[1]+b[1])/l,q[2]-zero[2]]
  }
  for(let i=1;i<path.length;i++)for(let k=0;k<4;k++){
    const [o,y]=path[i-1],[q,h]=path[i],a=corner(k,o),b=corner(k+1,o),c=corner(k,q),d=corner(k+1,q)
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/grain)),rise=Math.hypot(q-o,h-y)
    const at=(p:XY,r:XY,f:number,z:number)=>s.at(p[0]+(r[0]-p[0])*f,z,p[1]+(r[1]-p[1])*f)
    for(let j=0;j<n;j++){
      const w:[XYZ,XYZ,XYZ,XYZ]=[at(a,b,(j+1)/n,y),at(c,d,(j+1)/n,h),at(c,d,j/n,h),at(a,b,j/n,y)],color=typeof tint==='function'?tint(k,j,i):tint
      if(smooth){
        const e=normal(i-1,k),f=normal(i,k)
        s.g.smoothPanel(w,[e,f,f,e],color,finish,j*l/n,y,l/n,rise)
      }else s.g.quad(...w,color,finish,l/n,rise)
    }
  }
}

function hall(s:Section,detail:boolean){
  const {west,east,north,south}=productionStudioHall,f=productionStudioFrames(s),foot=productionStudioFoot
  const cove=detail?productionStudioCove:productionStudioCove.filter((_,i)=>i%3===0),top=cove[0][1]
  productionStudioWall(f.west,north,south,foot,top,[productionStudioHoles.west,productionStudioHoles.side],productionStudioStucco,SANDED)
  productionStudioWall(f.east,-south,-north,foot,top,[productionStudioHoles.east],productionStudioStucco,SANDED)
  productionStudioWall(f.north,-east,-west,foot,top,[],productionStudioStucco,SANDED)
  productionStudioWall(f.south,west,productionStudioMid.west,2,top,[],productionStudioStucco,SANDED)
  productionStudioWall(f.south,productionStudioMid.west,east,foot,top,[],productionStudioStucco,SANDED)
  productionStudioBand(s,cove,productionStudioStucco,SANDED,true)
  productionStudioReveal(f.west,productionStudioHoles.west,productionStudioCurtain,productionStudioStucco,SANDED)
  productionStudioReveal(f.east,productionStudioHoles.east,productionStudioCurtain,productionStudioStucco,SANDED)
  if(!detail)return
  // Vertical joints seen above the loading door and over the low roof.
  // They follow the cove as far as the fascia.
  const joint=(t:Section,x:number,lo:number)=>{
    t.face(x-.015,x+.015,lo,top,.003,productionStudioSeam)
    for(let i=1;i<cove.length;i++){
      const [o,y]=cove[i-1],[q,h]=cove[i],p=t.at
      t.g.quad(p(x+.015,y,o+.004),p(x+.015,h,q+.004),p(x-.015,h,q+.004),p(x-.015,y,o+.004),productionStudioSeam)
    }
  }
  joint(f.west,-3.7,productionStudioDoorHead)
  joint(f.south,-15.2,2.6)
}

export function productionStudioShell(s:Section,detail:boolean){
  hall(s,detail)
  const f=productionStudioFrames(s),{south}=productionStudioHall,mid=productionStudioMid,red=productionStudioRed
  const foot=productionStudioFoot,rim=productionStudioLowRim,m=PLINTH_BLOCK
  const block=(t:Section,a:number,b:number,y:number,h:number,holes:ProductionStudioHole[]=[],c=productionStudioBlock)=>productionStudioWall(t,a,b,y,h,holes,c,m)
  block(f.west,south,productionStudioCorner[1],foot,rim,[...productionStudioWestWindows.map(productionStudioWindowHole),productionStudioLouvre])
  block(f.street,0,productionStudioStreetLength,foot,rim,productionStudioStreetWindows.map(productionStudioWindowHole))
  block(f.slot,-mid.north,-south,foot,rim)
  // The middle block rises behind the low roof and over the red storey.
  block(f.midWest,mid.north,mid.south,red.rim-.1,mid.rim)
  block(f.midNorth,-mid.east,-mid.west,foot,mid.rim,[productionStudioHoles.slot])
  block(f.midEast,-mid.south,-mid.north,foot,mid.rim,[productionStudioHoles.entry])
  block(f.midSouth,mid.west,mid.east,1,mid.rim)
  block(f.red,mid.west,mid.east,foot,red.rim,productionStudioRedWindows.map(productionStudioWindowHole),productionStudioRedBlock)
  block(f.midEast,-red.south,-mid.south,foot,red.rim,[],productionStudioRedBlock)
  block(f.midWest,productionStudioStreetEnd[1],red.south,foot,red.rim,[],productionStudioRedBlock)
  productionStudioReveal(f.midNorth,productionStudioHoles.slot,productionStudioCurtain,productionStudioBlock,m)
  productionStudioReveal(f.midEast,productionStudioHoles.entry,entry.depth,productionStudioBlock,m)
  if(!detail)return
  // Three struck beds divide the red block.
  for(const y of [-2.75,-1.12,-.32]){
    let x=mid.west
    for(const c of [...productionStudioRedWindows,99]){
      const h=y>productionStudioWindow.foot&&y<productionStudioWindow.head,end=c>90?mid.east:h?c-productionStudioWindow.w/2:mid.west
      if(end>x+.01)f.red.face(x,end,y-.007,y+.007,.003,'#78412f')
      if(h&&c<90)x=c+productionStudioWindow.w/2
    }
    f.midWest.face(productionStudioStreetEnd[1],red.south,y-.007,y+.007,.003,'#78412f')
  }
  // Raking flashing where the low parapet dies against the hall.
  f.west.box(south+.16,rim+.03,-.12,.5,.16,.4,'#a9b3bc')
}
