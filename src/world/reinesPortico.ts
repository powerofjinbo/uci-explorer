import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,LIGHT,POLISHED,SANDED,STANDING_SEAM,type Batch} from './mesh'
import {revolve,sweep,spot,tangent} from './reinesArc'
import {side} from './reinesWings'
import {D,bay,bisector,canopy,columnAt,columns,cream,deep,frame,glass,grout,lamp,mainEnd,north,plaza,red,
  shadow,steel,storefront,tNorth,turn,turnEnd,west} from './reinesPlan'

const {r,seat,low,high,soffit,ceiling}=canopy
export const transomY=17.42
export const slope=(high-low)/(seat-13.95)
// About twenty folded ribs fall between two columns, on the photograph and
// on the 2024 aerial (.82 degrees).
export const rib=bay/20
export const canopyHeight=(radius:number)=>low+(seat-radius)*slope
export const words:[string,number,number][]=[['FREDERICK',2.73,1.97],['REINES',-1.72,1.19],['HALL',-4.94,.97]]

export function portico(s:Section,detail:boolean,text?:Inscriptions) {
  // Its ends pass a little way into both wings, behind their wall planes.
  const a=turnEnd(13.95),b=mainEnd(13.95)
  const from=turnEnd(r)-.012,to=mainEnd(r)+.012
  const n=Math.round((b-a)/rib)
  for(let i=0;i<4;i++){
    const p=seat+(13.95-seat)*i/4,q=seat+(13.95-seat)*(i+1)/4
    revolve(s,[p,canopyHeight(p)],[q,canopyHeight(q)],a,b,red,STANDING_SEAM,.05,(b-a)/n)
  }
  if(detail)for(let i=0;i<=n;i++){
    // Folded seams converge towards the drum.
    const az=a+(b-a)*i/n,h=.034
    const p=(radius:number,side:number,up:number)=>spot(s,radius,az+side/radius,canopyHeight(radius)+up)
    const w=.034
    s.g.quad(p(13.96,-w,0),p(13.96,0,h),p(seat,0,h),p(seat,-w,0),red)
    s.g.quad(p(seat,w,0),p(seat,0,h),p(13.96,0,h),p(13.96,w,0),red)
  }
  sweep(s,[[21.7,ceiling],[21.7,soffit],[r,soffit],[r,low-.03],[seat-.06,low-.03],[seat-.06,low-.22]],from,to,cream,SANDED)
  revolve(s,[storefront-.3,ceiling],[21.72,ceiling],from,to,deep,SANDED,.08)
  if(detail){
    revolve(s,[r+.006,low-.17],[r+.006,low-.15],from,to,grout)
    for(const k of [-3,-2,-1,1,2,3]){
      const az=columnAt(k),half=.009/r
      revolve(s,[r+.005,soffit],[r+.005,low-.05],az-half,az+half,grout)
    }
  }
  for(const k of columns){
    const t=tangent(s,columnAt(k))
    t.block(-.33,.33,plaza-.35,soffit+.03,21.4,22.25,cream,SANDED)
    if(!detail)continue
    t.box(0,plaza+.018,21.825,.69,.07,.88,grout)
    const lampAt=s.turn(0,0,columnAt(k)-Math.PI/2)
    for(const radius of [16.4,19.3]){
      lampAt.post(0,ceiling-.035,radius,.17,.04,frame,14,.17)
      lampAt.post(0,ceiling-.047,radius,.13,.012,lamp,14,.13,LIGHT)
    }
  }
  // Half columns engage the corners of the two wings.
  s.block(west-.68,west,plaza-.35,soffit+.03,north+.21,north+1.11,cream,SANDED)
  const t=s.turn(0,0,turn)
  t.block(-22,-21.1,plaza-.35,soffit+.03,tNorth-.68,tNorth,cream,SANDED)
  if(text)for(const [word,offset,width] of words){
    const az=bisector+offset*D
    const x=s.at((r+.022)*Math.cos(az),18.57,(r+.022)*Math.sin(az))
    text.put(x,s.grid.angle+az-Math.PI/2,word,width,.52,'#4b4138')
  }
}

// Glazed lobby below the drum. Panes and mullions follow the half bays.
export function lobby(s:Section,film:Batch|undefined,detail:boolean) {
  const a=turnEnd(storefront),b=mainEnd(storefront)
  const at=[a,...Array.from({length:15},(_,i)=>bisector+(i-7)*bay/2),b]
  const sill=plaza+.06
  for(let i=1;i<at.length;i++){
    const p=at[i-1],q=at[i]
    // +u runs towards decreasing azimuth in an outward facing frame.
    const x=[storefront*Math.cos(q),storefront*Math.sin(q)] as [number,number]
    const z=[storefront*Math.cos(p),storefront*Math.sin(p)] as [number,number]
    const [t,L]=side(s,x,z)
    if(film)new Section(film,t.grid).face(0,L,sill,ceiling,-.02,'#91abb0',GLASS)
    else t.face(0,L,sill,ceiling,-.02,glass,GLASS,2,2)
    t.box(L/2,sill-.03,.01,L,.12,.22,'#8d8a80')
    for(const y of [transomY,ceiling-.05])t.box(L/2,y,.03,L,.07,.13,frame,ALUMINUM)
    t.box(0,(sill+ceiling)/2,.03,.07,ceiling-sill,.15,frame,ALUMINUM)
    if(i===at.length-1)t.box(L,(sill+ceiling)/2,.03,.07,ceiling-sill,.15,frame,ALUMINUM)
    if(!detail)continue
    // Paired doors occupy the two modules beside the middle column.
    if(i===8||i===9){
      t.box(L/2,(sill+transomY)/2,.03,.07,transomY-sill,.12,frame,ALUMINUM)
      for(const side of [-1,1]){
        const c=L/2+side*L/4
        t.box(c,sill+.13,.03,L/2-.08,.24,.07,steel,ALUMINUM)
        t.box(c,plaza+1.05,.09,L/2-.17,.05,.05,steel,ALUMINUM)
        t.pipe([L/2+side*.13,plaza+.82,.13],[L/2+side*.13,plaza+1.42,.13],.016,steel)
      }
    }
  }
  if(!film)return
  // Room behind the clear panes: columns under the drum piers, a paler core
  // and a lit ceiling. Partitions deeper in the plan are not represented.
  const core=8.7
  revolve(s,[storefront-.05,plaza+.012],[core,plaza+.012],a,b,'#7d7568',POLISHED,.09)
  revolve(s,[core,ceiling-.03],[storefront,ceiling-.03],a,b,'#a39a89',SANDED,.09)
  revolve(s,[core,plaza],[core,ceiling],a,b,'#6f5f4b',SANDED,.09)
  for(const k of columns){
    const t=tangent(s,columnAt(k))
    t.block(-.31,.31,plaza,ceiling,12.05,12.66,cream,SANDED)
    if(!detail)continue
    for(const radius of [10.3])
      t.box(0,ceiling-.045,radius,1.18,.025,.3,lamp,LIGHT)
    t.box(0,plaza+1.32,core+.04,1.86,2.64,.07,k%2?shadow:'#7d6a53',SANDED)
  }
}

// French doors into the two wings, just outside the curved glass.
export function wingDoors(s:Section,detail:boolean) {
  const pair:[Section,number][]=[
    [side(s,[west,-16.55],[west,-15.25])[0],1.3],
    [side(s.turn(0,0,turn),[-13.75,tNorth],[-15.05,tNorth])[0],1.3],
  ]
  for(const [t,w] of pair){
    const top=17.31
    t.box(w/2,(plaza+top)/2+.02,.02,w+.22,top-plaza+.18,.07,cream,SANDED)
    t.face(0,w,plaza+.03,top,.062,glass,GLASS,2,1)
    if(!detail)continue
    for(const x of [.035,w/2-.03,w/2+.03,w-.035])t.box(x,(plaza+top)/2,.075,.07,top-plaza,.05,'#e8e3d5',ALUMINUM)
    for(let i=0;i<=6;i++)t.box(w/2,plaza+.12+(top-plaza-.16)*i/6,.075,w,i===0?.2:.045,.045,'#e8e3d5',ALUMINUM)
    for(const x of [.27,w-.27])t.box(x,(plaza+top)/2,.075,.028,top-plaza,.04,'#e8e3d5',ALUMINUM)
  }
}
