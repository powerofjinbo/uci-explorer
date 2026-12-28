import {type Section} from './construction'
import {GLASS,BRICK,PLINTH_BLOCK,ALUMINUM,FORMED,CONCRETE,LIGHT,LOUVER} from './mesh'
import {greyWall,greyFace,service,gallery,overhang,floors,coping,street,endWall,portalSide,courtEast,
  courtNorth,tower,balcony,soffitLamps} from './engineeringHallPlan'
import {brick,buff,pale,frame} from './engineeringHallFacade'
import {cableRail} from './metalwork'
import {type XY} from './surveySites'

const grey='#77797f',dark='#5b5d63',cap='#c3c5c5',bronze='#6b4a33',warm='#a07a58'
export const bridgeEdges={west:12.97,east:15.78}

// The luminous lens faces the ground. Optional length makes a linear lamp.
export function downlight(s:Section,u:number,v:number,y:number,r:number,length=0){
  const p=s.at,w=length?length/2:r
  s.box(u,y+.012,v,2*w+.05,.02,2*r+.05,frame)
  s.g.quad(p(u-w,y,v-r),p(u+w,y,v-r),p(u+w,y,v+r),p(u-w,y,v+r),'#fff1da',LIGHT)
}

// A run between two plan points. Local +v is on the visible side.
function run(s:Section,a:XY,b:XY,draw:(q:Section,length:number)=>void){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1])
  draw(s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),l)
}
const arc=(from:number,to:number,near:boolean):XY[]=>{
  const n=Math.max(1,Math.ceil((to-from)/(near?.78:2.6)))
  return Array.from({length:n+1},(_,i)=>{const u=to-(to-from)*i/n;return [u,greyFace(u)]})
}

export function masonryArc(s:Section,near:boolean){
  const {end,inner,cap:top,thickness:d}=greyWall
  // Blocks run from the exposed east end, behind the pier and into shade.
  const spans:[number,number,number,number][]=[
    [service.to,end,9.9,top],[gallery.from,service.to,service.head,top],
    [service.from,gallery.from,service.head,15.46],[inner,service.from,9.9,15.46],
  ]
  for(const [from,to,y,h] of spans){
    const points=arc(from,to,near)
    for(let i=1;i<points.length;i++)run(s,points[i-1],points[i],(a,l)=>{
      const free=points[i-1][0]>street+.01
      if(free)a.block(0,l,y,h,-d,0,grey,PLINTH_BLOCK)
      else a.face(0,l,y,h,0,grey,near?PLINTH_BLOCK:0)
      if(h===top&&near)a.block(-.004,l+.004,h,h+.045,-d-.02,.025,cap,ALUMINUM)
    })
  }
}

function serviceDoors(s:Section,near:boolean){
  const {from,to,head,depth}=service
  const l:XY=[to,greyFace(to)],r:XY=[from,greyFace(from)]
  const edge=arc(from,to,near)
  run(s,l,r,(a,w)=>{
    const p=a.at,{g}=a
    a.face(0,w,9.9,head,-depth,bronze)
    g.quad(p(0,9.9,-depth),p(0,head,-depth),p(0,head,0),p(0,9.9,0),warm)
    g.quad(p(w,9.9,0),p(w,head,0),p(w,head,-depth),p(w,9.9,-depth),warm)
    // The front of the soffit and threshold follows the masonry arc.
    for(let i=1;i<edge.length;i++){
      const [x,z]=[i-1,i].map(j=>w*(to-edge[j][0])/(to-from))
      const [q,t]=[edge[i-1],edge[i]]
      g.quad(p(x,head,-depth),p(z,head,-depth),s.at(t[0],head,t[1]),s.at(q[0],head,q[1]),warm)
      g.quad(s.at(q[0],10.14,q[1]),s.at(t[0],10.14,t[1]),p(z,10.14,-depth),p(x,10.14,-depth),'#a8a298')
      if(!near)continue
      run(s,q,t,(c,len)=>c.box(len/2,head+.03,.012,len+.012,.06,.03,cap,ALUMINUM))
    }
    if(!near)return
    for(const x of [2.72,3.57])a.box(x,11.9,-depth+.012,.022,3.5,.02,'#a88b70')
    a.box(3.12,11.78,-depth+.045,.4,.52,.06,'#26282a',ALUMINUM)
    a.box(3.12,11.94,-depth+.08,.12,.09,.02,cap,ALUMINUM)
    for(const x of [1,3.4])downlight(a,x,-.3,head-.012,.1)
  })
}

function upperGallery(s:Section,near:boolean){
  const {from,to}=gallery,y=greyWall.cap+.045,head=overhang
  const l:XY=[to,greyFace(to)+.1],r:XY=[from,greyFace(from)+.1],end:XY=[street,greyFace(street)+.1]
  run(s,end,l,(a,w)=>a.block(0,w,y-.05,head,-.35,0,buff,near?FORMED:0))
  run(s,l,r,(a,w)=>{
    if(near)a.ribbon(0,w,y,head-.02,-.12,5,'#83969b',frame,.075)
    else a.face(0,w,y,head,-.12,'#83969b',GLASS,5)
  })
}

function upperRooms(s:Section,near:boolean){
  const y=floors[1],h=overhang,m=near?FORMED:0,{start,rear,end,far,court}=balcony
  // A short pier closes the gallery before the wall steps back.
  const pier:XY=[17.93,greyFace(17.93)+.1]
  run(s,[gallery.from,greyFace(gallery.from)+.1],pier,(a,l)=>a.block(0,l,y,h,-.3,0,buff,m))
  s.block(pier[0],gallery.from-.02,y,h,pier[1]+.05,.3,buff,m)
  run(s,start,rear,(a,l)=>{
    a.face(0,l,y,h,0,buff,m)
    if(!near)return
    a.box(2.62,y+1.08,.02,1.1,2.16,.05,'#5d7180',ALUMINUM)
    a.box(3.02,y+1.02,.075,.05,.2,.05,cap,ALUMINUM)
    a.box(3.76,y+1.98,.03,.13,.16,.05,'#a3392f')
  })
  run(s,rear,end,(a,l)=>{
    a.face(0,l,y,h,0,buff,m)
    if(!near)return
    a.box(.49,y+1.08,.02,.74,2.16,.05,'#263c3d',ALUMINUM)
    a.face(.92,1.17,y+.05,y+2.13,.02,'#2f484c',GLASS)
    a.box(1.045,y+2.14,.03,.29,.05,.06,frame,ALUMINUM)
    a.box(1.86,y+1.73,.012,1,.2,.012,'#756553')
  })
  run(s,end,far,(a,l)=>{
    a.face(0,l,y-.31,h,0,buff,m)
    if(near)a.ribbon(.4,l-.35,y+.08,h-.12,.012,3,'#7c9296',frame,.06)
  })
  run(s,far,court,(a,l)=>a.face(0,l,y-.31,h,0,buff,m))
}

export function coveredPassage(s:Section,near:boolean){
  const deck=floors[1],{west,east}=bridgeEdges
  const north:XY[]=[[courtEast-.3,courtNorth],[3.45,-1.286],[8.814,-5.74],[portalSide,-5.74],[portalSide,tower.south]]
  const inner=greyWall.inner
  // The masonry changes to three straight runs west of the balcony.
  const southRuns:XY[]=[[inner,greyFace(inner)],[10.427,3.247],[6.89,6.843],[4.65,6.843]]
  for(let i=1;i<southRuns.length;i++)run(s,southRuns[i-1],southRuns[i],(a,l)=>{
    if(near)a.block(-.01,l+.01,9.9,15.46,-.36,0,grey,PLINTH_BLOCK)
    else a.face(0,l,9.9,15.46,0,grey)
  })
  for(const [a,b] of [[balcony.court,southRuns[2]],[southRuns[2],southRuns[3]]])
    run(s,a,b,(q,l)=>q.face(0,l,15.4,overhang,-.02,buff,near?FORMED:0))
  upperRooms(s,near)
  for(let i=1;i<north.length;i++)run(s,north[i-1],north[i],(a,l)=>{
    if(near){
      a.block(0,l,9.9,coping-.1,-.4,.045,brick,BRICK)
      a.block(0,l,coping-.1,coping,-.4,.085,pale)
      a.block(0,l,coping,overhang,-.37,0,buff,FORMED)
      if(i===2||i===3){
        a.ribbon(.75,l-.75,deck+.95,overhang-.33,.015,Math.round(l/1.6),'#3a4d55',frame,.07)
        if(i===2)a.ribbon(1.1,l-1.1,11.15,14.1,.06,4,'#3a4d55',frame,.07,13.3)
      }
    }else a.face(0,l,9.9,overhang,0,buff)
  })
  // Continuous upper balcony and link to the lantern's second level.
  const {corner}=balcony,first:XY=[gallery.from,-1.47],under=deck-.31
  s.block(west,east,under,deck,tower.south-.04,corner[1],'#c7b9a4',near?CONCRETE:0)
  const floor:XY[]=[[west,corner[1]],[west,-.24],balcony.end,balcony.rear,balcony.start,first]
  const q=(x:XY,h:number)=>s.at(x[0],h,x[1])
  for(let i=1;i<floor.length;i++){
    s.g.tri(q(corner,deck),q(floor[i-1],deck),q(floor[i],deck),'#bcae99',near?CONCRETE:0)
    s.g.tri(q(corner,under),q(floor[i],under),q(floor[i-1],under),'#a99d8c',near?CONCRETE:0)
  }
  for(const [a,b] of [[first,corner],[floor[1],balcony.end],[floor[0],floor[1]]])
    run(s,a,b,(f,l)=>f.face(0,l,under,deck,0,pale))
  // The rooms west of the balcony oversail the lower masonry.
  const room=[balcony.rear,balcony.end,balcony.far,balcony.court]
  s.g.quad(q(room[3],under),q(room[2],under),q(room[1],under),q(room[0],under),warm,near?FORMED:0)
  if(near){
    run(s,[17.9,first[1]],corner,(f,l)=>cableRail(f,0,l,deck,-.05,1.07))
    cableRail(s.turn(east-.05,0,-Math.PI/2),-corner[1],-tower.south-.08,deck,0,1.07)
    cableRail(s.turn(west+.05,0,Math.PI/2),tower.south+.08,-.3,deck,0,1.07)
    // One surface lamp hangs beneath the bridge.
    s.post(15.02,under-.2,-2.85,.13,.2,'#8f8c84',10)
    downlight(s,15.02,-2.85,under-.215,.1)
  }
  // Three pieces of soffit leave the court end open to daylight.
  s.block(courtEast,street-.02,overhang,overhang+.2,endWall+.36,courtNorth,warm,near?FORMED:0)
  s.block(courtEast+.02,street-.4,overhang,overhang+.2,courtNorth,7,warm,near?FORMED:0)
  s.block(tower.west,portalSide-.36,overhang,overhang+.2,tower.south+.02,endWall+.36,warm,near?FORMED:0)
  s.block(courtEast,4.65,9.9,overhang,5.43,6.86,buff,near?FORMED:0)
  if(!near)return
  s.block(courtEast-.04,4.7,9.9,coping,5.38,6.91,brick,BRICK)
  // Recessed downlights stand in three rows concentric with the masonry.
  for(const [u,v] of soffitLamps)downlight(s,u,v,overhang-.008,.12)
  s.block(14.2,15.4,16.3,17.6,tower.south+.03,tower.south+.1,'#777a77',LOUVER)
}

export function hallPassage(s:Section,near:boolean){
  masonryArc(s,near)
  serviceDoors(s,near)
  upperGallery(s,near)
  coveredPassage(s,near)
  if(near){
    // Thin saw joints divide the long arc without inventing a bond size.
    for(const u of [32.4,30.95,28.1,23.8,20.9])
      s.box(u,(u<service.to?service.head:9.9)/2+greyWall.cap/2,greyFace(u)-.003,.014,greyWall.cap-(u<service.to?service.head:9.9),.008,dark)
  }
}
