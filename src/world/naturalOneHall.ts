import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,RAIL_GLASS,SANDED,SMOKED_GLASS,TERRAZZO,WALL,type Tint,type XYZ} from './mesh'
import {arcEnd,arcStart,divisions,doorCells,entry,floors,hall,parapet,roof,round,shades} from './naturalOnePlan'
import {cast,clear,green,guard,pale,seam,tint} from './naturalOneWall'

// The entrance court is a circle cut out of the building. Seen from its
// centre, angles increase to the right and every wall faces inwards.
export const step=(arcEnd-arcStart)/divisions
export const band=24.35,ceiling=20.2,gallery={y:floors[2],r:10}
export const lites=[12.31,13.56,14.47,15.38,16.29,17.2,18.12,19.05]

const at=(s:Section,r:number,a:number,y:number):XYZ=>{
  const [u,v]=round(r,a)
  return s.at(u,y,v)
}
// Curved wall with smooth normals. Side 1 faces the court.
function drum(s:Section,r:number,y:number,top:number,c:Tint,m:number,n=divisions,side=1){
  const d=(arcEnd-arcStart)/n
  const normal=(a:number):XYZ=>[-side*Math.cos(a+s.grid.angle),0,-side*Math.sin(a+s.grid.angle)]
  for(let i=0;i<n;i++){
    const l=arcStart+d*(side>0?i:i+1),q=arcStart+d*(side>0?i+1:i)
    s.g.smoothPanel([at(s,r,q,y),at(s,r,q,top),at(s,r,l,top),at(s,r,l,y)],
      [normal(q),normal(q),normal(l),normal(l)],c,m,r*d*i,y,r*d,top-y)
  }
}
// Level ring between two radii, facing up or down.
function ring(s:Section,r:number,out:number,y:number,c:Tint,m:number,up=true,n=divisions){
  const d=(arcEnd-arcStart)/n
  for(let i=0;i<n;i++){
    const a=arcStart+d*i,b=a+d
    const p=[at(s,out,a,y),at(s,r,a,y),at(s,r,b,y),at(s,out,b,y)]
    if(!up)p.reverse()
    s.g.quad(p[0],p[1],p[2],p[3],c,m,r*d,out-r)
  }
}
// Straight frame for one of the 24 facets of the curtain walls.
export function facet(s:Section,r:number,i:number){
  const a=round(r,arcStart+step*i),b=round(r,arcStart+step*(i+1))
  return {t:s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),w:Math.hypot(b[0]-a[0],b[1]-a[1])}
}

function parapetBand(s:Section,detail:boolean){
  const n=detail?divisions*2:divisions,cap=parapet+.06
  drum(s,hall.face,band,parapet,pale,SANDED,n)
  ring(s,hall.face,hall.upper,band,'#a3957c',SANDED,false,n)
  drum(s,hall.face-.03,parapet,cap,cast,SANDED,n)
  ring(s,hall.face-.03,hall.back+.03,cap,cast,SANDED,true,n)
  drum(s,hall.back,roof-.03,cap,'#bdae92',SANDED,n,-1)
  if(!detail)return
  // The formwork joints line up with the mullions below.
  for(let i=1;i<divisions;i++){
    const {t}=facet(s,hall.face,i)
    t.face(-.008,.008,band,parapet,.004,seam)
  }
}

function upperFloor(s:Section,detail:boolean){
  const y=floors[3],h=band-y
  for(let i=0;i<divisions;i++){
    const {t,w}=facet(s,hall.upper,i)
    t.face(0,w,y,band,0,tint,GLASS)
    if(!detail)continue
    t.box(0,y+h/2,.05,.07,h,.12,green,ALUMINUM)
    for(const q of [y+.06,23,band-.05])t.box(w/2,q,.05,w,.07,.11,green,ALUMINUM)
  }
  // Cheeks where the terrace runs back behind both concrete walls.
  s.turn(...round(hall.face,arcStart),arcStart).face(0,hall.upper-hall.face,y,band,0,pale,SANDED,.55,h)
  s.turn(...round(hall.upper,arcEnd),arcEnd+Math.PI).face(0,hall.upper-hall.face,y,band,0,pale,SANDED,.55,h)
  const lip=hall.glass-.05
  ring(s,lip,hall.upper,y,'#a49a8b',SANDED)
  drum(s,lip,ceiling-.02,y,green,WALL)
  ring(s,lip,hall.glass+.06,ceiling-.02,'#345d52',WALL,false)
  const r=hall.glass+.09,edge=(a:number):XYZ=>{
    const [u,v]=round(r,a)
    return [u,y,v]
  }
  for(let i=0;i<divisions;i++)guard(s,edge(arcStart+step*i),edge(arcStart+step*(i+1)),1,detail)
  for(const a of [arcStart+.012,arcEnd-.012]){
    const [u,v]=round(hall.face,a)
    guard(s,edge(a),[u,y,v],3,detail)
  }
}

// Clear storefront nearby. The distant mesh uses reflective glazing.
function lobbyGlass(s:Section,film:Section|undefined,detail:boolean){
  const y=entry,top=ceiling,f=film??s
  drum(s,hall.glass-.03,y-1.3,y+.05,'#9d9380',SANDED)
  ring(s,hall.glass-.03,hall.glass+.04,y+.05,green,WALL)
  const pane=(t:Section,w:number)=>film
    ?t.face(0,w,y+.05,top,0,clear,SMOKED_GLASS,1,4)
    :t.face(0,w,y+.05,top,0,tint,GLASS,1,4)
  for(let i=0;i<divisions;i++){
    const door=doorCells.includes(i),{t:g}=facet(f,hall.glass,i),{t,w}=facet(s,hall.glass,i)
    pane(g,w)
    if(!detail){
      if(door)t.face(.05,w-.05,y,y+2.2,.012,'#33564e',ALUMINUM)
      continue
    }
    if(i)t.box(0,(y+top)/2,.02,.07,top-y,.16,green,ALUMINUM)
    for(const q of lites)if(!door||q>13.5)t.box(w/2,q,.02,w-.05,.055,.12,green,ALUMINUM)
    t.box(w/2,top-.06,.02,w,.12,.15,green,ALUMINUM)
    if(!door){
      t.box(w/2,y+.1,.02,w,.14,.15,green,ALUMINUM)
      continue
    }
    // One glazed leaf per facet, hinged on the outer mullions.
    for(const u of [.085,w-.085])t.box(u,y+1.08,.02,.09,2.12,.07,green,ALUMINUM)
    for(const [q,h] of [[y+.15,.26],[y+2.11,.1]])t.box(w/2,q,.02,w-.2,h,.07,green,ALUMINUM)
    const k=i===doorCells[0]?w-.16:.16
    t.pipe([k,y+.82,.12],[k,y+1.36,.12],.016,'#c4c7c4',6)
    for(const q of [.85,1.33])t.pipe([k,y+q,.03],[k,y+q,.12],.012,'#c4c7c4',5)
    t.box(w/2,y+.055,.1,w,.03,.42,'#a5a49c',ALUMINUM)
  }
  // The glass returns to the concrete along a radius at both ends. A broad
  // green pylon covers each corner.
  const run=hall.face-hall.glass
  for(const [r,a,turn] of [[hall.face,arcStart,arcStart+Math.PI],[hall.glass,arcEnd,arcEnd]]){
    const t=s.turn(...round(r,a),turn)
    pane(f.turn(...round(r,a),turn),run)
    t.face(0,run,y-1.3,y+.05,.02,'#9d9380',SANDED)
    t.box(run/2,(ceiling+floors[3])/2+.01,0,run,floors[3]-ceiling+.06,.14,green,ALUMINUM)
    if(detail){
      for(const q of [y+.1,...lites])t.box(run/2,q,.02,run,.1,.13,green,ALUMINUM)
      t.box(r===hall.face?.06:run-.06,(y+top)/2,.02,.12,top-y,.13,green,ALUMINUM)
    }
    s.turn(...round(hall.glass,a),a).box(.02,(y-1.3+floors[3]+.05)/2,0,.42,floors[3]-y+1.35,.3,green,ALUMINUM)
  }
}

// Three rings of fixed blades on radial outriggers, hung from thin rods.
function sunshades(s:Section,detail:boolean){
  for(const {y,r,back} of shades){
    const n=detail?5:2,w=detail?.15:.34,pitch=(back-r-w)/n
    for(let k=0;k<n;k++){
      const q=r+.1+pitch*k
      ring(s,q,q+w,y+.004,green,WALL)
      ring(s,q,q+w,y,'#345d52',WALL,false)
    }
    drum(s,r,y-.06,y+.07,green,WALL)
    drum(s,r+.05,y-.06,y+.07,green,WALL,divisions,-1)
    ring(s,r,r+.05,y+.07,green,WALL)
    ring(s,r,r+.05,y-.06,'#345d52',WALL,false)
    if(!detail)continue
    for(let i=0;i<=divisions;i++){
      const a=arcStart+step*i,t=s.turn(...round(r,a),a)
      t.box((back-r)/2,y-.05,0,back-r,.09,.05,green,ALUMINUM)
      if(i%3===0)t.pipe([.2,y+.03,0],[back-r+.04,y+1.28,0],.013,'#aab2ae',5)
    }
  }
}

// The survey sees the floor for three metres behind the glass. The rear
// wall, columns and gallery complete that depth and stay plain.
function lobby(s:Section,film:Section){
  const y=entry,{room}=hall,wall='#cfc2aa',white='#ded8ca'
  ring(s,hall.glass,room,y+.01,'#b0a797',TERRAZZO)
  drum(s,room,y,ceiling,wall,SANDED)
  ring(s,hall.glass,room,ceiling-.01,white,WALL,false)
  ring(s,gallery.r,room,gallery.y,'#a89e8e',TERRAZZO)
  ring(s,gallery.r,room,gallery.y-.34,white,WALL,false)
  drum(s,gallery.r,gallery.y-.34,gallery.y+.03,green,WALL)
  drum(film,gallery.r+.03,gallery.y+.08,gallery.y+.98,'#a9bfba',RAIL_GLASS)
  const depth=room-hall.face
  for(const [r,a,turn] of [[hall.face,arcStart,arcStart],[room,arcEnd,arcEnd+Math.PI]])
    s.turn(...round(r,a),turn).face(0,depth,y,ceiling,0,wall,SANDED,depth,ceiling-y)
  for(let i=0;i<divisions;i++){
    const a=arcStart+step*i,b=a+step,p=round(gallery.r+.03,a),q=round(gallery.r+.03,b)
    s.pipe([p[0],gallery.y+1.02,p[1]],[q[0],gallery.y+1.02,q[1]],.026,green,5)
    const {t,w}=facet(s,room-.02,i)
    if(i%4===2)for(const h of [y,gallery.y])t.face(.12,w-.12,h+.02,h+2.15,.015,'#7a5c41',WALL)
    if(i%4===0&&i)s.post(...columnAt(a),.19,ceiling-y,'#d2cbbc',12)
    if(i%2){
      const [u,v]=round(9,a+step/2)
      s.box(u,ceiling-.03,v,.2,.03,.2,'#fff0d2',LIGHT)
      const [k,l]=round(11.3,a+step/2)
      s.box(k,gallery.y-.36,l,.2,.03,.2,'#fff0d2',LIGHT)
    }
  }
}
const columnAt=(a:number):[number,number,number]=>{
  const [u,v]=round(8.35,a)
  return [u,entry,v]
}

export function entranceHall(s:Section,detail:boolean,film?:Section){
  if(film)lobby(s,film)
  parapetBand(s,detail)
  upperFloor(s,detail)
  lobbyGlass(s,film,detail)
  sunshades(s,detail)
}
