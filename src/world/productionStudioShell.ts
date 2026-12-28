import type {Section} from './construction'
import {PLINTH_BLOCK,SANDED,shade,type Tint,type XYZ} from './mesh'
import {productionStudioCorner,productionStudioCove,productionStudioCurtain,productionStudioDoorHead,productionStudioEastDoor,productionStudioEntry,
  productionStudioFloor,productionStudioFoot,productionStudioHall,productionStudioLouvre,productionStudioLowRim,productionStudioMid,productionStudioRed,
  productionStudioRedWindows,productionStudioSideDoor,productionStudioSlotDoor,productionStudioStreetEnd,productionStudioStreetLength,
  productionStudioStreetWindows,productionStudioTurn,productionStudioWestDoor,productionStudioWestWindows,productionStudioWindow} from './productionStudioPlan'

export const studioBlock='#c9bdac',studioStucco='#d8c8a9',studioRed='#a45c44',studioSeam='#a39781'
export type StudioHole={a:number,b:number,y:number,h:number}

// Tile a wall round its openings. An inner lining is seen from the room.
export function studioWall(t:Section,a:number,b:number,y:number,top:number,holes:StudioHole[],c:Tint,m:number,v=0,lining=false){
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
export function studioReveal(t:Section,{a,b,y,h}:StudioHole,d:number,c:Tint,m:number){
  const p=t.at,g=t.g
  g.quad(p(a,y,-d),p(a,h,-d),p(a,h,0),p(a,y,0),c,m,d,h-y)
  g.quad(p(b,y,0),p(b,h,0),p(b,h,-d),p(b,y,-d),c,m,d,h-y)
  g.quad(p(a,h,-d),p(b,h,-d),p(b,h,0),p(a,h,0),shade(c,.8),m,b-a,d)
  g.quad(p(a,y,-d),p(a,y,0),p(b,y,0),p(b,y,-d),c,m,b-a,d)
}

export function studioFrames(s:Section){
  const {west,east,north,south}=productionStudioHall,mid=productionStudioMid,half=Math.PI/2
  return {
    // Local x is v on west faces, -v on east faces and -u on north faces.
    west:s.turn(west,0,half),east:s.turn(east,0,-half),north:s.turn(0,north,Math.PI),south:s.turn(0,south),
    street:s.turn(...productionStudioCorner,productionStudioTurn),
    midWest:s.turn(mid.west,0,half),midEast:s.turn(mid.east,0,-half),midNorth:s.turn(0,mid.north,Math.PI),midSouth:s.turn(0,mid.south),
    slot:s.turn(mid.west,0,-half),red:s.turn(0,productionStudioRed.south),
  }
}
export const studioWindowHole=(x:number):StudioHole=>({
  a:x-productionStudioWindow.w/2,b:x+productionStudioWindow.w/2,y:productionStudioWindow.foot,h:productionStudioWindow.head,
})
const loading=(a:number,b:number):StudioHole=>({a,b,y:productionStudioFloor,h:productionStudioDoorHead})
const {a:sa,b:sb,head}=productionStudioSideDoor,entry=productionStudioEntry
export const studioHoles={
  west:loading(productionStudioWestDoor.a,productionStudioWestDoor.b),
  east:loading(-productionStudioEastDoor.b,-productionStudioEastDoor.a),
  slot:loading(-productionStudioSlotDoor.b,-productionStudioSlotDoor.a),
  side:{a:sa,b:sb,y:productionStudioFloor,h:head},
  entry:{a:-entry.b,b:-entry.a,y:entry.sill,h:entry.head},
}

// The section is followed round the four sides, with mitred corners. Going
// up the section always leaves the building on the same side of the face.
export type StudioRing=(a:[number,number],b:[number,number],draw:(q:[XYZ,XYZ,XYZ,XYZ],side:number,i:number,n:number)=>void,grain?:number)=>void
export function studioRing(s:Section):StudioRing{
  const {west,east,north,south}=productionStudioHall
  const corner=(k:number,o:number):[number,number]=>[[west-o,south+o],[east+o,south+o],[east+o,north-o],[west-o,north-o]][k%4] as [number,number]
  return ([o,y],[q,h],draw,grain=100)=>{
    for(let k=0;k<4;k++){
      const a=corner(k,o),b=corner(k+1,o),c=corner(k,q),d=corner(k+1,q)
      const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/grain))
      const at=(p:number[],r:number[],f:number,y:number)=>s.at(p[0]+(r[0]-p[0])*f,y,p[1]+(r[1]-p[1])*f)
      for(let i=0;i<n;i++)draw([at(a,b,(i+1)/n,y),at(c,d,(i+1)/n,h),at(c,d,i/n,h),at(a,b,i/n,y)],k,i,n)
    }
  }
}

function hall(s:Section,detail:boolean){
  const {west,east,north,south}=productionStudioHall,f=studioFrames(s),foot=productionStudioFoot
  const cove=detail?productionStudioCove:productionStudioCove.filter((_,i)=>i%3===0),top=cove[0][1]
  studioWall(f.west,north,south,foot,top,[studioHoles.west,studioHoles.side],studioStucco,SANDED)
  studioWall(f.east,-south,-north,foot,top,[studioHoles.east],studioStucco,SANDED)
  studioWall(f.north,-east,-west,foot,top,[],studioStucco,SANDED)
  studioWall(f.south,west,productionStudioMid.west,2,top,[],studioStucco,SANDED)
  studioWall(f.south,productionStudioMid.west,east,foot,top,[],studioStucco,SANDED)
  const ring=studioRing(s)
  for(let i=1;i<cove.length;i++)ring(cove[i-1],cove[i],q=>s.g.quad(...q,studioStucco,SANDED))
  studioReveal(f.west,studioHoles.west,productionStudioCurtain,studioStucco,SANDED)
  studioReveal(f.east,studioHoles.east,productionStudioCurtain,studioStucco,SANDED)
  if(!detail)return
  // Vertical joints seen above the loading door and over the low roof.
  // They follow the cove as far as the fascia.
  const joint=(t:Section,x:number,lo:number)=>{
    t.face(x-.009,x+.009,lo,top,.003,studioSeam)
    for(let i=1;i<cove.length;i++){
      const [o,y]=cove[i-1],[q,h]=cove[i],p=t.at
      t.g.quad(p(x+.009,y,o+.004),p(x+.009,h,q+.004),p(x-.009,h,q+.004),p(x-.009,y,o+.004),studioSeam)
    }
  }
  joint(f.west,-3.78,productionStudioDoorHead)
  joint(f.south,-15.62,2.6)
}

export function studioShell(s:Section,detail:boolean){
  hall(s,detail)
  const f=studioFrames(s),{south}=productionStudioHall,mid=productionStudioMid,red=productionStudioRed
  const foot=productionStudioFoot,rim=productionStudioLowRim,m=PLINTH_BLOCK
  const block=(t:Section,a:number,b:number,y:number,h:number,holes:StudioHole[]=[],c=studioBlock)=>studioWall(t,a,b,y,h,holes,c,m)
  block(f.west,south,productionStudioCorner[1],foot,rim,[...productionStudioWestWindows.map(studioWindowHole),productionStudioLouvre])
  block(f.street,0,productionStudioStreetLength,foot,rim,productionStudioStreetWindows.map(studioWindowHole))
  block(f.slot,-mid.north,-south,foot,rim)
  // The middle block rises behind the low roof and over the red storey.
  block(f.midWest,mid.north,mid.south,2,mid.rim)
  block(f.midNorth,-mid.east,-mid.west,foot,mid.rim,[studioHoles.slot])
  block(f.midEast,-mid.south,-mid.north,foot,mid.rim,[studioHoles.entry])
  block(f.midSouth,mid.west,mid.east,1,mid.rim)
  block(f.red,mid.west,mid.east,foot,red.rim,productionStudioRedWindows.map(studioWindowHole),studioRed)
  block(f.midEast,-red.south,-mid.south,foot,red.rim,[],studioRed)
  block(f.midWest,productionStudioStreetEnd[1],red.south,foot,red.rim,[],studioRed)
  studioReveal(f.midNorth,studioHoles.slot,productionStudioCurtain,studioBlock,m)
  studioReveal(f.midEast,studioHoles.entry,entry.depth,studioBlock,m)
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
