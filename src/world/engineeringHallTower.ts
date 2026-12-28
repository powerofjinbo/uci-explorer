import {type Section} from './construction'
import {GLASS,ALUMINUM,CONCRETE,LIGHT,MEMBRANE,FORMED,TERRAZZO} from './mesh'
import {tower,floors,crown,overhang,portalSide,slotV,street} from './engineeringHallPlan'
import {frame,pale} from './engineeringHallFacade'
import {flight} from './engineeringHallStairs'
import {bridgeEdges,downlight} from './engineeringHallPassage'
import {cableRail} from './metalwork'
import {channelLetters} from './studentLetters'

const gold='#c88f3d',nose='#a8722d',amber='#b9792f',steel='#4a4b48',clip='#8b8e8d'
const width=tower.north-tower.south
export const span=Math.abs(width)
export const skirt=11.31,topRail=37.15,lowRail=14.3,halfDrop=1.54,pair=.32
export const doors=[[2.95,5.25],[6.19,8.53]] as const
// Three pairs of deep fins on each public face, from the photographic fit.
export const fins={east:[2.02,2.91,5.29,6.15,8.57,9.49],north:[1.49,2.2,4.61,5.43,7.79,8.63]}
export const marquee={from:1.54,to:9.04,front:2.31,top:13.78}
export const portalName={at:5.7,length:4.05,height:.3}
export const westName={at:6.42,length:4.17,height:.35,y:22.2}

function lattice(a:Section,entrance:boolean,near:boolean){
  const d=tower.frame,x=entrance?fins.east:fins.north
  const l=entrance?.2:0,r=entrance?span+d:span-.02
  const foot=entrance?10.4:skirt
  for(const u of x){
    a.box(u,(foot+topRail)/2,d/2,.07,topRail-foot,d,gold,ALUMINUM)
    if(near)a.box(u,(foot+topRail)/2,d+.012,.115,topRail-foot,.026,nose)
  }
  const rail=(from:number,to:number,y:number,h=.075)=>{
    a.box((from+to)/2,y-h/2,d/2+.012,to-from,h,d+.024,gold,ALUMINUM)
    if(near)a.box((from+to)/2,y-h/2,d+.036,to-from,h+.024,.024,nose)
  }
  rail(l,r,topRail)
  rail(l,r,lowRail)
  for(const y of floors.slice(1)){
    // The two flat rails clasp the edge of a finished floor.
    rail(l,r,y)
    if(near)rail(l,r,y-pair)
    if(y>floors[1])entrance?rail(l,x[3]+.06,y-halfDrop):rail(x[2]-.06,r,y-halfDrop)
  }
  const panels=entrance?[[l,doors[0][0]],[doors[0][1],doors[1][0]],[doors[1][1],r]]:[[0,r]]
  for(const [from,to] of panels){
    a.block(from,to,10.38,skirt,.02,d-.02,amber,ALUMINUM)
    if(near){
      a.box((from+to)/2,skirt+.02,d/2,to-from,.04,d+.03,gold)
      for(const u of x)if(u>from&&u<to)a.box(u,10.85,d-.014,.018,.9,.008,'#7c4f20')
    }
  }
  if(!near)return
  // Discrete glass bolts follow the paired verticals at each storey.
  const bands=[skirt,lowRail,...floors.slice(1),topRail]
  for(let j=1;j<bands.length;j++)for(const u of x)for(const side of [-1,1]){
    const y=bands[j]-(j>1&&j<bands.length-1?.55:.2)
    if(entrance&&j===1&&doors.some(([p,q])=>u+side*.1>p&&u+side*.1<q))continue
    a.box(u+side*.105,y,.05,.15,.055,.12,clip,ALUMINUM)
  }
  for(let j=1;j<9;j++)a.box(j*span/9,(topRail+crown.soffit)/2,.014,.016,crown.soffit-topRail,.018,steel)
}

function glazing(s:Section,film:Section){
  const {east,north,south,west}=tower,top=crown.soffit
  const tint='#8c9da2',back='#8fa5ab',roof=33.95
  const e=film.turn(east,south,-Math.PI/2),n=film.turn(east,north,Math.PI)
  e.face(0,span,13,top,0,tint,GLASS,7,6)
  let at=0
  for(const [l,r] of [...doors,[span,span]]){
    if(l>at)e.face(at,l,skirt,13,0,tint,GLASS)
    at=r
  }
  n.face(0,east-west,skirt,top,0,tint,GLASS,7,6)
  // The two rear faces become transparent once they clear the main roof.
  film.turn(portalSide,south,0).face(0,east-portalSide,10.4,top,0,back,GLASS,3,6)
  film.turn(west,south,0).face(0,portalSide-west,roof,top,0,back,GLASS,4,1)
  const w=film.turn(west,north,Math.PI/2)
  w.face(0,slotV-north,10.4,top,0,back,GLASS,2,6)
  w.face(slotV-north,span,roof,top,0,back,GLASS,5,1)
  for(const [a,l,free] of [[s.turn(west,south,0),east-west,portalSide-west],[s.turn(west,north,Math.PI/2),span,slotV-north]] as const){
    for(const y of [topRail,floors[5]+1.7])a.box(l/2,y-.04,.09,l,.08,.18,gold,ALUMINUM)
    for(const k of [.19,.27,.5,.58,.81,.89])a.box(k*l,(roof+topRail)/2,.08,.07,topRail-roof,.16,gold,ALUMINUM)
    const from=a.grid.angle===s.grid.angle?free:0,to=a.grid.angle===s.grid.angle?l:free
    for(const y of floors.slice(1,-1))a.box((from+to)/2,y-.18,.08,to-from,.36,.16,gold,ALUMINUM)
  }
}

function portal(a:Section){
  const y=10.386,d=tower.frame
  a.block(.2,span-.1,y-.03,y+.012,-2.2,d+.02,'#a8a298',CONCRETE)
  for(const [l,r] of doors){
    const mid=(l+r)/2,w=r-l,leaf=w/2
    for(const u of [l+.05,mid,r-.05])a.box(u,y+1.28,.1,.1,2.56,.14,'#1f2224',ALUMINUM)
    for(const [h,t] of [[.13,.24],[.98,.13],[2.49,.15]])a.box(mid,y+h,.1,w,t,.13,'#1f2224',ALUMINUM)
    for(const side of [-1,1]){
      const u=mid+side*leaf/2
      a.face(u-leaf/2+.09,u+leaf/2-.09,y+1.04,y+2.42,.06,'#60737a',GLASS)
      a.face(u-leaf/2+.09,u+leaf/2-.09,y+.25,y+.92,.06,'#60737a',GLASS)
      a.box(mid+side*.13,y+1.2,.235,.034,.46,.034,'#b9bdba',ALUMINUM)
      for(const h of [1.0,1.4])a.box(mid+side*.13,y+h,.19,.03,.03,.09,'#b9bdba')
    }
    a.box(mid,y+.022,.16,w,.024,.34,'#c4c3ba',ALUMINUM)
    a.box(mid,12.965,.17,w+.06,.07,.34,gold,ALUMINUM)
  }
}

function canopy(a:Section,near:boolean){
  const {from,to,front,top}=marquee,d=tower.frame
  a.block(from,to,top-.05,top,d,front,amber,ALUMINUM)
  a.box((from+to)/2,top-.08,front-.03,to-from,.16,.06,near?'#5a4024':gold,ALUMINUM)
  if(!near)return
  for(const u of [from+.03,to-.03])a.box(u,top-.1,(d+front)/2,.06,.2,front-d,'#5a4024',ALUMINUM)
  a.box((from+to)/2,top-.13,d+.06,to-from,.22,.12,gold,ALUMINUM)
  for(let j=1;j<8;j++)a.box(from+j*(to-from)/8,top-.12,(d+front)/2,.06,.15,front-d-.1,gold,ALUMINUM)
  for(const u of [2.95,5.76,7.64])downlight(a,u,1.3,top-.06,.14)
  channelLetters(a.turn(portalName.at,0),'ENGINEERING HALL',portalName.length,top+.015,portalName.height,
    front-.075,'#38332d','#24211e','#24211e',.045)
}

function interior(s:Section,a:Section){
  const wall='#a5a8a7',slab='#d6d0c5',warm='#cdb294'
  const {west,south}=tower
  // Local u follows the entrance glass, negative v moves into the lobby.
  const inner=-10.32,edge=-4.55,near=-.38,l=.28,r=10.2,a0=1.9,b0=8.55
  s.block(west+.02,west+.24,10.38,33.96,slotV,south-.02,wall,CONCRETE)
  s.block(west+.24,portalSide,overhang,33.96,south-.2,south-.02,wall,CONCRETE)
  s.block(west+.24,bridgeEdges.west,10.38,overhang,south-.2,south-.02,wall,CONCRETE)
  s.block(bridgeEdges.west,portalSide,12.8,floors[1]-.32,south-.2,south-.02,wall,CONCRETE)
  a.block(0,span-.02,9.5,10.375,-10.55,-.02,'#c6bfb2',TERRAZZO)
  for(const [u,v] of [[3.55,-4.8],[8.35,-4.8],[3.55,-9.5],[8.35,-9.5]])
    a.post(u,10.38,v,.17,23.05,'#e0d3bf',12)
  const finish={tread:'#bfb9ad',side:'#dcd8cf',rail:'#b1b6b4',cables:4,waist:.27}
  for(let j=0;j<floors.length;j++){
    const y=floors[j]
    if(j>0){
      a.block(l,r,y-.3,y,inner,edge,slab,CONCRETE)
      a.block(l,a0,y-.3,y,edge,near,slab,CONCRETE)
      cableRail(a.turn(0,near-.05),l,a0,y,0,1.06)
      cableRail(a.turn(0,edge+.03),a0,r,y,0,1.06)
      for(const u of [2.1,5.35,8.6])downlight(a,u,-7.4,y-.31,.17,1.2)
      downlight(a,1.08,-2.4,y-.31,.13,.9)
    }
    const up=floors[j+1]
    if(!up)continue
    const mid=(y+up)/2
    a.block(b0,r,mid-.26,mid,edge,near,slab,CONCRETE)
    cableRail(a.turn(0,near-.05),b0,r,mid,0,1.06)
    cableRail(a.turn(r-.06,0,-Math.PI/2),-near,-edge,mid,0,1.06)
    downlight(a,9.4,-2.4,mid-.27,.13,.9)
    // The visible run beside the entrance glass climbs to the outside corner.
    flight(a,a0,b0,y,mid,-2.38,-.52,finish)
    flight(a,b0,a0,mid,up,-4.42,-2.56,finish)
    a.box(5.4,y+1.08,inner+.05,2.05,2.16,.08,warm)
    a.box(5.4,y+1.05,inner+.1,1.84,2.1,.04,'#7d8788',ALUMINUM)
  }
}

export function lanternRoof(s:Section,near:boolean){
  const {u0,u1,v0,v1,rim,deck,soffit}=crown
  const p=s.at,{g}=s,low=rim-.07
  const inside=[[tower.west-.05,tower.north-.05],[tower.east+.05,tower.north-.05],[tower.east+.05,tower.south+.05],[tower.west-.05,tower.south+.05]]
  const outside=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]
  for(let i=0;i<4;i++){
    const j=(i+1)%4,[a,b]=inside[i],[c,d]=inside[j],[e,f]=outside[i],[h,k]=outside[j]
    // Tapered eaves meet the glass below, with only a fine vertical edge.
    g.quad(p(a,soffit,b),p(e,low,f),p(h,low,k),p(c,soffit,d),'#bd8335',ALUMINUM)
    g.quad(p(e,low,f),p(e,rim,f),p(h,rim,k),p(h,low,k),'#d09a45',ALUMINUM)
  }
  const flat=(y:number,[a,b,c,d]:number[],tint:string,down=false,m=0)=>{
    const q=[p(a,y,c),p(a,y,d),p(b,y,d),p(b,y,c)]
    if(down)q.reverse()
    g.quad(q[0],q[1],q[2],q[3],tint,m)
  }
  flat(soffit,[inside[0][0],inside[1][0],inside[0][1],inside[2][1]],'#a86f2c',true,ALUMINUM)
  // Returns fall 17 cm from the thin metal rim to the middle of the roof.
  const e=.17,x=(u0+u1)/2,z=(v0+v1)/2,edge=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]
  const inner=[[u0+e,v0+e],[u1-e,v0+e],[u1-e,v1-e],[u0+e,v1-e]]
  for(let i=0;i<4;i++){
    const j=(i+1)%4,[a,b]=edge[i],[c,d]=edge[j],[q,w]=inner[i],[h,k]=inner[j]
    g.quad(p(q,rim-.012,w),p(h,rim-.012,k),p(c,rim,d),p(a,rim,b),'#d8a75c',ALUMINUM)
    g.tri(p(x,deck,z),p(h,rim-.012,k),p(q,rim-.012,w),'#e3dfd5',MEMBRANE)
  }
  if(near)s.post(x,deck-.02,z,.16,.3,'#96968e',9)
}

function westTitle(face:Section){
  channelLetters(face.turn(westName.at,0),'ENGINEERING HALL',westName.length,westName.y,westName.height,
    .02,'#4b3a30','#3b2d26','#3b2d26',.035)
}

export function lantern(s:Section,film:Section|undefined,near:boolean){
  const east=s.turn(tower.east,tower.south,-Math.PI/2),northern=s.turn(tower.east,tower.north,Math.PI)
  lattice(east,true,near)
  lattice(northern,false,near)
  canopy(east,near)
  lanternRoof(s,near)
  if(near&&film){
    glazing(s,film)
    interior(s,east)
    portal(east)
    return
  }
  const top=crown.soffit,c='#536a74',w=tower.east-tower.west
  east.face(0,span,10.4,top,0,c,GLASS,7,6)
  northern.face(0,w,10.4,top,0,c,GLASS,7,6)
  s.turn(portalSide,tower.south,0).face(0,tower.east-portalSide,10.4,top,0,c,GLASS,3,6)
  s.turn(tower.west,tower.south,0).face(0,portalSide-tower.west,33.8,top,0,c,GLASS,4)
  s.turn(tower.west,tower.north,Math.PI/2).face(0,span,10.4,top,0,c,GLASS,5,6)
}

export function titles(s:Section,west:Section){
  westTitle(west)
  // Small address panel on the street pier, documented in the plaza view.
  const plaque=s.turn(street-.72,-8,Math.PI)
  plaque.box(0,12.5,.0,.64,.15,.03,pale,ALUMINUM)
  plaque.box(0,12.5,.018,.5,.045,.006,frame,FORMED)
  for(const u of [-.28,.28])plaque.box(u,12.5,.02,.018,.018,.012,steel,LIGHT)
}
