import type {Section} from './construction'
import {ALUMINUM,CONCRETE,LIGHT,SANDED,WOOD,shade,type Tint} from './mesh'
import {ArtTechnologySide,cream,doorBlue,plaster,sash as blue,steelDark} from './artTechnologySide'
import {artTechnologyBlock,slotDoors} from './artTechnologyWalls'
import {arcade,bay,floors,foot,louvers,northDoor,northHood,northHoles,northMain,northRise,northSill,northStep,northWidth,planes,slot,
  southLoggia,southLoggias,squareHoles,stepHoles,tallHoles,tallRails,tower,towerDoor,towerSouthHoles,towerWestHoles,washroom,westDoor,
  westHoles,westLoggia,westLoggias,type ArtTechnologyHole} from './artTechnologyPlan'

type Hole=ArtTechnologyHole
type Side=ArtTechnologySide
const inner=.25,floorTint='#a39d93',louverBlue='#2f6a80'
export const ceilings=[3.05,10.62,15.58]

// Painted aluminium frame around one pane, with optional rails across the
// opening and mullions given as [position, from, to].
function sash(e:Side,film:Section|undefined,h:Hole,deep:number,rails:number[]=[],mullions:[number,number,number][]=[],w=.05,c:Tint=blue){
  e.pane(film,h.a,h.b,h.lo,h.hi,-deep)
  if(!e.detail)return
  const q=-deep-.035,o=-deep+.035
  e.bar(h.a,h.a+w,h.lo,h.hi,q,o,c)
  e.bar(h.b-w,h.b,h.lo,h.hi,q,o,c)
  for(const y of [h.lo+w/2,h.hi-w/2,...rails])e.bar(h.a+w,h.b-w,y-w/2,y+w/2,q,o,c,ALUMINUM,false)
  for(const [x,lo,hi] of mullions)e.bar(x-w/2,x+w/2,lo,hi,q,o+.006,c)
}

// Studio interior seen through the clear glass: finished surfaces, light
// lines, work tables and boards. Openings may replace either end wall.
function studio(e:Side,a:number,b:number,lo:number,hi:number,back:number,seed:number,ends=3,front=-inner){
  if(!e.detail)return
  const y=lo+.012,wall=seed%3===1?'#cfd6d6':plaster
  e.shelf(a,b,back,front,y,floorTint,CONCRETE)
  e.shelf(a,b,back,front,hi,'#d9d6cd',SANDED,false)
  e.sheet(a,b,y,hi,back,wall)
  if(ends&1)e.cheek(a,back,front,y,hi,1,plaster)
  if(ends&2)e.cheek(b,back,front,y,hi,-1,plaster)
  if(b-a<2.4)return
  const n=Math.max(1,Math.round((b-a)/3.1)),w=(b-a)/n,mid=(front+back)/2
  for(let i=0;i<n;i++){
    const c=a+w*(i+.5),k=(seed*5+i*3)%7
    e.box(c,hi-.34,mid+.5,Math.min(1.5,w*.6),.06,.16,'#fff2dc',LIGHT)
    e.box(c,y+.76,mid+(k%2?.25:-.5),1.6,.05,.78,'#b88f5f',WOOD)
    for(const u of [-.72,.72])e.box(c+u,y+.37,mid+(k%2?.25:-.5),.05,.73,.7,'#5d6163',ALUMINUM)
    // Pinned drawings, a canvas or shelving on the rear wall.
    if(k<3)for(const u of [-.75,0,.75])e.bar(c+u-.3,c+u+.3,y+1.05,y+1.95,back,back+.02,['#e9e4d6','#9fb2b8','#c4866a','#d8b767'][(k+Math.round(u+1))%4],SANDED)
    else if(k<5)e.bar(c-.8,c+.8,y+.9,y+2.1,back,back+.045,k===3?'#54748a':'#b5563f',SANDED)
    else for(let j=0;j<4;j++)e.bar(c-.85,c+.85,y+.4+.48*j,y+.44+.48*j,back,back+.32,'#8b8f8f',ALUMINUM)
  }
}

// Blue hollow metal door with its frame, lever and closer rail.
function leaf(e:Side,h:Hole,off:number,hinge=1,c:Tint=doorBlue){
  e.sheet(h.a,h.b,h.lo,h.hi,off,c,ALUMINUM)
  if(!e.detail)return
  const f=shade(c,.78)
  e.bar(h.a,h.a+.05,h.lo,h.hi,off,off+.05,f)
  e.bar(h.b-.05,h.b,h.lo,h.hi,off,off+.05,f)
  e.bar(h.a+.05,h.b-.05,h.hi-.05,h.hi,off,off+.05,f)
  const x=hinge>0?h.b-.16:h.a+.16
  e.box(x,h.lo+1.02,off+.02,.07,.2,.03,'#b9bfc3',ALUMINUM)
  e.box(x-hinge*.05,h.lo+1.05,off+.055,.15,.025,.03,'#c9ced1',ALUMINUM)
  e.bar(h.a+.05,h.b-.05,h.lo+.01,h.lo+.22,off,off+.008,'#8f979c')
}
// Pair of glazed leaves in a blue frame.
function glazedPair(e:Side,film:Section|undefined,h:Hole,deep:number){
  const c=(h.a+h.b)/2
  sash(e,film,h,deep,[h.lo+.26,h.lo+1.02],[[c-.045,h.lo,h.hi],[c+.045,h.lo,h.hi]],.075)
  if(e.detail)for(const x of [c-.13,c+.13])e.rod([x,h.lo+.85,-deep+.08],[x,h.lo+1.25,-deep+.08],.014,'#cfd4d6',6)
}

// Round bulkhead lamp with a frosted lens.
export function artTechnologyLamp(e:Side,x:number,y:number,r:number,off=0){
  const n=e.detail?14:6,at=(i:number,q:number,d:number)=>e.at(x+q*r*Math.cos(i*2*Math.PI/n),y+q*r*Math.sin(i*2*Math.PI/n),off+d)
  const g=e.s.g,flip=e.k>0,lens='#c2bdae'
  const band=(q0:number,d0:number,q1:number,d1:number,c:Tint,m:number)=>{
    for(let i=0;i<n;i++){
      const a=at(i,q0,d0),b=at(i,q1,d1),d=at(i+1,q1,d1),f=at(i+1,q0,d0)
      if(flip)g.quad(f,d,b,a,c,m)
      else g.quad(a,b,d,f,c,m)
    }
  }
  band(1,0,1,.07,steelDark,ALUMINUM)
  band(1,.07,.86,.075,steelDark,ALUMINUM)
  band(.86,.075,.62,.135,lens,LIGHT)
  for(let i=0;i<n;i++){
    const a=at(i,.62,.135),b=at(i+1,.62,.135),c=e.at(x,y,off+.15)
    if(flip)g.tri(a,b,c,lens,LIGHT)
    else g.tri(b,a,c,lens,LIGHT)
  }
}

// Two framed panels of fine horizontal bars across a gallery opening.
function galleryRail(e:Side,h:Hole,off:number){
  const y=h.lo,c=(h.a+h.b)/2,rail='#8fa4c4'
  if(!e.detail){
    for(const [lo,hi] of [[.96,1.01],[.7,.76],[.4,.46],[.1,.16]])e.sheet(h.a,h.b,y+lo,y+hi,off,rail,ALUMINUM)
    return
  }
  e.bar(h.a,h.b,y+.955,y+1.005,off-.03,off+.03,rail,ALUMINUM,false)
  for(const [l,r] of [[h.a,c-.03],[c+.03,h.b]]){
    for(const x of [l+.03,r-.03])e.bar(x-.022,x+.022,y+.07,y+.955,off-.022,off+.022,rail)
    e.bar(l+.052,r-.052,y+.07,y+.11,off-.018,off+.018,rail,ALUMINUM,false)
    for(let i=0;i<10;i++){
      const t=y+.185+i*.076
      e.bar(l+.052,r-.052,t-.011,t+.011,off-.012,off+.012,rail,ALUMINUM,false)
      const [p,q]=e.span(l+.052,r-.052)
      // Rear face, seen by someone standing in the gallery.
      e.s.g.quad(e.t.at(p,t-.011,off-.012),e.t.at(p,t+.011,off-.012),e.t.at(q,t+.011,off-.012),e.t.at(q,t-.011,off-.012),rail,ALUMINUM)
    }
  }
}
// Recessed gallery: stucco lining, concrete floor and a glazed door.
function gallery(e:Side,film:Section|undefined,h:Hole,back:number){
  e.reveal(h,back,0,cream,SANDED,false)
  e.shelf(h.a,h.b,back,0,h.lo+.01,'#aaa396',CONCRETE)
  const c=(h.a+h.b)/2,w=Math.min(1.84,h.b-h.a-.3),door:Hole={a:c-w/2,b:c+w/2,lo:h.lo+.01,hi:h.lo+2.7}
  e.wall(h.a,h.b,h.lo,h.hi,[door],cream,SANDED,back)
  if(e.detail)e.reveal(door,back-.2,back,cream,SANDED,false)
  glazedPair(e,film,door,-back+.1)
  studio(e,h.a+.03,h.b-.03,h.lo,h.hi-.2,back-2.2,5,3,back-.2)
  galleryRail(e,h,-.06)
}

// Blades of pressed steel in a blue frame.
function louver(e:Side,h:Hole){
  const n=Math.round((h.hi-h.lo-.08)/.145),p=(h.hi-h.lo-.08)/n,parts=h.b-h.a>1.5?3:1
  e.reveal(h,-.16,0,louverBlue,ALUMINUM)
  e.sheet(h.a,h.b,h.lo,h.hi,-.16,'#173744',ALUMINUM)
  const [l,r]=e.span(h.a+.03,h.b-.03),at=e.t.at,g=e.s.g
  for(let i=0;i<n;i++){
    const y=h.lo+.04+p*i,q=[at(r,y,-.012),at(r,y+p*.92,-.13),at(l,y+p*.92,-.13),at(l,y,-.012)]
    g.quad(q[0],q[1],q[2],q[3],louverBlue,ALUMINUM)
    if(e.detail){
      g.quad(q[3],q[2],q[1],q[0],shade(louverBlue,.7),ALUMINUM)
      e.sheet(h.a+.03,h.b-.03,y-.022,y+.002,-.01,shade(louverBlue,1.35),ALUMINUM)
    }
  }
  if(!e.detail)return
  for(const [a,b,lo,hi] of [[h.a-.01,h.b+.01,h.lo-.01,h.lo+.035],[h.a-.01,h.b+.01,h.hi-.035,h.hi+.01]])e.bar(a,b,lo,hi,-.1,.012,louverBlue)
  for(let i=0;i<=parts;i++){
    const x=h.a+(h.b-h.a)*i/parts,w=i%parts?.03:.022
    e.bar(x-w,x+w,h.lo+.035,h.hi-.035,-.1,.011,louverBlue)
  }
}

function upper(s:Section,film:Section|undefined,detail:boolean){
  const side=(kind:'S'|'N'|'W'|'E',plane:number)=>new ArtTechnologySide(s,kind,plane,detail)
  const S=side('S',planes.south),N=side('N',planes.north),K=side('N',planes.step),W=side('W',planes.west)
  const T=side('S',tower.south),U=side('W',tower.west),deep=.12
  // Floor-length windows: one light above, two casements, one light below.
  for(const [i,h] of tallHoles.entries()){
    const [low,high]=tallRails.map(y=>h.lo+y),c=(h.a+h.b)/2+(i%(tallHoles.length/2)===0?.07:-.33)
    S.reveal(h,detail?-inner:-deep,0,cream)
    sash(S,film,h,deep,[low,high],[[c,low,high]],.055)
    if(!detail)continue
    for(const [l,r] of [[h.a+.055,c-.03],[c+.03,h.b-.055]]){
      // The operable leaves have their own raised frames.
      for(const y of [low+.05,high-.05])S.bar(l,r,y-.022,y+.022,-deep,-deep+.05,blue,ALUMINUM,false)
      for(const x of [l+.02,r-.02])S.bar(x-.02,x+.02,low+.03,high-.03,-deep,-deep+.05,blue)
    }
  }
  const plain=(e:Side,holes:Hole[],w:number,setback=deep,cross=false)=>{
    for(const h of holes){
      e.reveal(h,detail?-inner:-setback,0,cream)
      sash(e,film,h,setback,[],cross?[[(h.a+h.b)/2,h.lo+w,h.hi-w]]:[],w)
    }
  }
  plain(S,squareHoles,.032,.1)
  plain(T,towerSouthHoles,.032,.1)
  plain(U,towerWestHoles,.032,.1)
  plain(W,westHoles,.05)
  plain(N,northHoles,.05,deep,true)
  plain(K,stepHoles,.05,deep,true)
  // Projecting trim above every north light.
  for(const [e,list] of [[N,northMain],[K,northStep]] as [Side,number[]][])for(const y of northSill)for(const c of list){
    const top=y+northRise
    if(detail)e.bar(c-northWidth/2-.06,c+northWidth/2+.06,top,top+northHood.rise,0,northHood.out,'#ded0ae',SANDED)
    else{
      e.sheet(c-northWidth/2-.06,c+northWidth/2+.06,top,top+northHood.rise,northHood.out,'#ded0ae')
      e.shelf(c-northWidth/2-.06,c+northWidth/2+.06,0,northHood.out,top+northHood.rise,'#ded0ae')
      e.shelf(c-northWidth/2-.06,c+northWidth/2+.06,0,northHood.out,top,'#ded0ae',SANDED,false)
    }
  }
  for(const h of southLoggias)gallery(S,film,h,southLoggia.back-planes.south)
  for(const h of westLoggias)gallery(W,film,h,planes.west-westLoggia.back)
  if(!detail)return
  for(const level of [1,2]){
    const lo=floors[level],hi=ceilings[level],west=planes.west+inner,north=planes.north+inner
    for(const [i,[a,b]] of [[slot.east+.2,-15.2],[-15.1,southLoggia.a-.05],[southLoggia.b+.05,6.53],[6.63,15.67],[15.77,planes.southEast-.2]].entries())
      studio(S,a,b,lo,hi,-6.3,level*7+i)
    for(const [i,[a,b]] of [[west,-21.15],[-21.05,-12],[-11.9,planes.stepWest-.15]].entries())studio(N,a,b,lo,hi,-6,level*5+i,i?3:2)
    for(const [i,[a,b]] of [[planes.stepWest+.15,6.28],[6.38,15.43],[15.53,planes.east-.2]].entries())studio(K,a,b,lo,hi,-4.4,level*3+i)
    // Inner faces of the corner rooms, visible through the other elevation.
    side('E',west).wall(north,planes.north+6,lo,hi,westHoles,plaster)
    side('S',north).wall(west,-21.15,lo,hi,northHoles,plaster)
    const x=tower.west+inner,z=tower.south-inner
    studio(T,x,tower.east-.2,lo,hi,tower.north+.2-tower.south,level+3,2)
    side('E',x).wall(tower.north+.2,z,lo,hi,towerWestHoles,plaster)
    side('N',z).wall(x,tower.east-.2,lo,hi,towerSouthHoles,plaster)
  }
}

export const arcadeDoors=[0,2,4].map(i=>arcadeHole(i,.93,2.16)),arcadeWindows=[1,3,5].map(i=>arcadeHole(i,1.2,2.5))
function arcadeHole(i:number,half:number,rise:number):Hole{
  const [a,b]=arcade.bays[i],c=(a+b)/2,lo=arcade.floor[i]+.02
  return {a:c-half,b:c+half,lo,hi:lo+rise}
}
function lower(s:Section,film:Section|undefined,detail:boolean){
  const side=(kind:'S'|'N'|'W'|'E',plane:number)=>new ArtTechnologySide(s,kind,plane,detail)
  const S=side('S',planes.southBlock)
  for(const h of louvers)louver(S,h)
  // Washroom lobby. The blue door stands in the east jamb.
  artTechnologyBlock(side('S',washroom.back),washroom.a,washroom.b,foot,washroom.hi)
  const J=side('W',washroom.b)
  leaf(J,{a:washroom.door[0],b:washroom.door[1],lo:washroom.floor+.01,hi:washroom.hi-.04},.02,-1)
  // Arcade rear wall.
  const R=side('S',arcade.back),ceiling=ceilings[0]
  artTechnologyBlock(R,arcade.bays[0][0],planes.southEast,foot,arcade.head,[...arcadeDoors,...arcadeWindows])
  for(const h of [...arcadeDoors,...arcadeWindows]){
    R.reveal(h,detail?-.2:-.1,0,shade(cream,.9))
    if(h.b-h.a<2)glazedPair(R,film,h,.1)
    else sash(R,film,h,.1,[h.lo+.85,h.hi-.45],[[h.a+.8,h.lo,h.hi],[h.b-.8,h.lo,h.hi]],.06)
  }
  for(const [i,[a,b]] of [[arcade.bays[0][0]+.1,1.9],[2,6.5],[6.6,11],[11.1,15.6],[15.7,planes.southEast-.2]].entries())
    studio(R,a,b,arcade.floor[Math.min(i,5)],ceiling,-4,i+11,3,-.2)
  // North entrance and the west one below the canopy.
  const P=side('N',northDoor.back),pair:Hole={a:-5.6,b:-3.7,lo:northDoor.floor+.01,hi:northDoor.floor+2.45}
  artTechnologyBlock(P,northDoor.a,northDoor.b,foot,northDoor.hi,[pair])
  P.reveal(pair,detail?-.2:-.1,0,shade(cream,.9),SANDED,false)
  glazedPair(P,film,pair,.1)
  studio(P,northDoor.a+.1,northDoor.b-.1,northDoor.floor,2.4,-3.2,23,3,-.2)
  const Q=side('W',westDoor.back),west:Hole={a:1.9,b:2.86,lo:westDoor.floor+.01,hi:westDoor.floor+2.16}
  artTechnologyBlock(Q,westDoor.a,westDoor.b,foot,westDoor.hi)
  leaf(Q,west,.012)
  // Tower entrance, set one inch behind the stucco.
  const T=side('S',tower.south),door:Hole={a:towerDoor.a,b:towerDoor.b,lo:towerDoor.floor,hi:towerDoor.hi}
  T.reveal({...door,lo:foot},-.09,0,cream,SANDED,false)
  leaf(T,door,-.09)
  T.sheet(door.a,door.b,foot,door.lo,-.02,'#a49c8f',CONCRETE)
  T.shelf(door.a,door.b,-.09,-.02,door.lo,'#a49c8f',CONCRETE)
  for(const h of slotDoors){
    const H=side('S',slot.back)
    H.reveal(h,-.09,0,cream,SANDED,false)
    leaf(H,h,-.09)
  }
  // Lamps: two beside the tower door, one above each landing and a row on
  // the north wall, all measured in the photograph or in the laser returns.
  for(const x of [-28.95,-26.67])artTechnologyLamp(T,x,2.05,.195)
  const Q1=side('W',slot.east),Q0=side('W',slot.eastBlock)
  for(const y of [11.33,6.57])artTechnologyLamp(Q1,8.56,y,.18)
  artTechnologyLamp(Q0,8.56,2.13,.18)
  for(let k=0;k<13;k++)artTechnologyLamp(side('N',planes.northBlock),-25.4+bay*k,4.35,.15)
  if(!detail)return
  J.box(8.33,washroom.floor+1.62,.05,.26,.24,.012,doorBlue,ALUMINUM)
  // Triangular sign and the plate below it.
  const [p,q,r]=[J.at(8.19,washroom.floor+1.52,.06),J.at(8.47,washroom.floor+1.52,.06),J.at(8.33,washroom.floor+1.75,.06)]
  s.g.tri(p,q,r,'#a9bed0',ALUMINUM)
  J.box(8.33,washroom.floor+1.38,.045,.2,.1,.012,'#c7ced2',ALUMINUM)
  J.box(8.32,washroom.hi-.13,.1,.4,.17,.16,'#c2a36c',SANDED)
  S.box(-20.27,1.26,.03,.21,.16,.06,'#b22a22',ALUMINUM)
  T.box(-27.13,.93,.008,.13,.13,.016,'#d5d8d8',ALUMINUM)
  // Square light boxes below the arcade soffit.
  for(const [a,b] of arcade.bays){
    S.box((a+b)/2,arcade.head-.1,-.34,.42,.2,.36,'#c4a772',SANDED)
    S.box((a+b)/2,arcade.head-.205,-.34,.34,.012,.28,'#ffe9c4',LIGHT)
  }
  side('N',northDoor.back).box(-4.65,1.86,.09,.5,.12,.16,'#ffe9c4',LIGHT)
}

export function artTechnologyOpenings(s:Section,film:Section|undefined,detail:boolean){
  upper(s,film,detail)
  lower(s,film,detail)
}
