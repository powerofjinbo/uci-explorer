import {type Section} from './construction'
import {GLASS,BRICK,PLINTH_BLOCK,ALUMINUM,FORMED,CONCRETE,LIGHT,LOUVER} from './mesh'
import {greyWall,greyFace,service,gallery,overhang,floors,coping,street,endWall,portalSide,courtEast,
  courtNorth,tower} from './engineeringHallPlan'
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
    [service.to,end,9.9,top],[service.from,service.to,service.head,top],
    [gallery.from,service.from,9.9,top],[inner,gallery.from,9.9,15.46],
  ]
  for(const [from,to,y,h] of spans){
    const points=arc(from,to,near)
    for(let i=1;i<points.length;i++)run(s,points[i-1],points[i],(a,l)=>{
      const free=points[i][0]>street
      if(free)a.block(0,l,y,h,-d,0,grey,PLINTH_BLOCK)
      else a.face(0,l,y,h,0,grey,near?PLINTH_BLOCK:0)
      if(h===top&&near)a.block(-.004,l+.004,h,h+.045,-d-.02,.025,cap,ALUMINUM)
    })
  }
}

function serviceDoors(s:Section,near:boolean){
  const {from,to,head,depth}=service
  const l:XY=[to,greyFace(to)],r:XY=[from,greyFace(from)]
  run(s,l,r,(a,w)=>{
    a.face(0,w,9.9,head,-depth,bronze)
    a.lid(0,w,-depth,.02,10.4,'#a8a298')
    const p=a.at
    a.g.quad(p(0,9.9,.02),p(0,head,.02),p(0,head,-depth),p(0,9.9,-depth),warm)
    a.g.quad(p(w,9.9,-depth),p(w,head,-depth),p(w,head,.02),p(w,9.9,.02),warm)
    a.g.quad(p(w,head,-depth),p(0,head,-depth),p(0,head,.02),p(w,head,.02),warm)
    if(!near)return
    a.box(w/2,head+.035,.045,w+.12,.07,.07,cap,ALUMINUM)
    for(const x of [w/2-.34,w/2+.34])a.box(x,12.25,-depth+.02,.022,3.62,.03,'#a88b70')
    a.box(w/2,11.9,-depth+.05,.4,.52,.06,'#26282a',ALUMINUM)
    a.box(w/2,12.06,-depth+.085,.12,.09,.02,cap,ALUMINUM)
    for(const x of [w*.28,w*.62])downlight(a,x,-.45,head-.006,.1)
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

export function coveredPassage(s:Section,near:boolean){
  const deck=floors[1],{west,east}=bridgeEdges
  const north:XY[]=[[courtEast-.3,courtNorth],[3.45,-1.286],[8.814,-5.74],[portalSide,-5.74],[portalSide,tower.south]]
  const inner=greyWall.inner
  // The masonry changes to three straight runs west of the balcony.
  const southRuns:XY[]=[[inner,greyFace(inner)],[10.427,3.247],[6.89,6.843],[4.65,6.843]]
  for(let i=1;i<southRuns.length;i++)run(s,southRuns[i-1],southRuns[i],(a,l)=>{
    if(near)a.block(-.01,l+.01,9.9,15.46,-.36,0,grey,PLINTH_BLOCK)
    else a.face(0,l,9.9,15.46,0,grey)
    a.face(0,l,15.46,overhang,-.02,buff,near?FORMED:0)
    if(near&&l>4.5)a.ribbon(.7,l-.7,deck+.92,overhang-.35,.01,3,'#3a4d55',frame,.07)
  })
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
  s.block(west,east,deck-.31,deck,tower.south-.04,greyFace(east)+.02,'#c7b9a4',near?CONCRETE:0)
  s.block(west,east,deck-.31,deck,greyFace(east)+.02,1.16,'#c7b9a4',near?CONCRETE:0)
  const nose:XY[]=[[gallery.from,greyFace(gallery.from)],[17.2,greyFace(17.2)],[east,greyFace(east)]]
  for(let i=1;i<nose.length;i++){
    const [a,b]=[nose[i-1],nose[i]],p=s.at,q=(x:XY,h:number)=>p(x[0],h,x[1])
    s.g.quad(p(b[0],deck,b[1]),p(b[0],deck,1.16),p(a[0],deck,1.16),p(a[0],deck,a[1]),'#bcae99',near?CONCRETE:0)
    s.g.quad(q(b,deck-.31),q(b,deck),q(a,deck),q(a,deck-.31),pale)
    if(near)run(s,a,b,(f,l)=>cableRail(f,0,l,deck,-.05,1.07))
  }
  run(s,[gallery.from,1.16],[inner,1.16],(a,l)=>a.block(0,l,deck,overhang,-.24,0,buff,near?FORMED:0))
  run(s,[gallery.from,greyFace(gallery.from)+.1],[gallery.from,1.16],(a,l)=>a.block(0,l,deck,overhang,-.2,0,buff,near?FORMED:0))
  if(near){
    cableRail(s.turn(east-.05,0,-Math.PI/2),-greyFace(east),-tower.south-.08,deck,0,1.07)
    cableRail(s.turn(west+.05,0,Math.PI/2),tower.south+.08,1.1,deck,0,1.07)
    const balcony=s.turn(gallery.from,1.16,Math.PI)
    for(const x of [1.15,2.52]){
      balcony.box(x,deck+1.07,.035,1.02,2.14,.05,'#5d7180',ALUMINUM)
      balcony.box(x+.37,deck+1.02,.08,.05,.2,.05,cap,ALUMINUM)
    }
  }
  // Three pieces of soffit leave the court end open to daylight.
  s.block(courtEast,street-.02,overhang,overhang+.2,endWall+.36,courtNorth,warm,near?FORMED:0)
  s.block(courtEast+.02,street-.4,overhang,overhang+.2,courtNorth,7,warm,near?FORMED:0)
  s.block(tower.west,portalSide-.36,overhang,overhang+.2,tower.south+.02,endWall+.36,warm,near?FORMED:0)
  s.block(courtEast,4.65,9.9,overhang,5.43,6.86,buff,near?FORMED:0)
  if(!near)return
  s.block(courtEast-.04,4.7,9.9,coping,5.38,6.91,brick,BRICK)
  // Recessed downlights follow the photographed three-metre spacing.
  const lamps:XY[]=[...[26.1,23.1,20.1,17.1,14.1].flatMap(u=>[[u,-6.9],[u,-4.45]] as XY[]),
    [17.7,-.6],[14.9,-.2],[12.1,-1.7],[9.2,-.7],[6.3,.6]]
  for(const [u,v] of lamps)downlight(s,u,v,overhang-.008,.12)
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
