import type {Section} from './construction'
import {ALUMINUM,GLASS,LOUVER,SANDED} from './mesh'
import {cheek,revolve,sweep,spot,tangent} from './reinesArc'
import {bay,bisector,canopy,casing,columnAt,cream,deep,drum,drumCap,drumRoof,floors,frame,glass,grout,head,lantern,
  mainEnd,pitch,seam,shadow,steel,tan,turnEnd} from './reinesPlan'

// Eight groups of three lights, 16.36 degrees apart. The glass stands half a
// metre behind the face, from the cheeks visible in the oblique bays. Returns
// on the ledges slope up to that line. Beyond it they lie level, on the
// inside stools. All three rows show the same break.
export const fall=.27,stool=.06
const opening=(bay-2*drum.pier-2*drum.mullion)/3
export const lights=(k:number)=>{
  const start=columnAt(k)+drum.pier
  return [0,1,2].map(i=>start+i*(opening+drum.mullion)).map((a):[number,number]=>[a,a+opening])
}
export const transom:[number,number]=[2.31,2.54]

function storey(s:Section,floor:number,detail:boolean) {
  const {r,glass:back}=drum,top=floor+head,lip=floor-fall
  const [low,high]=transom
  const start=turnEnd(r),end=mainEnd(r)
  const solid=(a:number,b:number,face:number)=>{
    revolve(s,[face,lip],[face,top],a,b,cream,SANDED)
  }
  // Outer returns beside the wings are wider than an ordinary pier.
  solid(start,columnAt(drum.first)+drum.pier,r)
  for(let k=drum.first+1;k<drum.last;k++)solid(columnAt(k)-drum.pier,columnAt(k)+drum.pier,r)
  solid(columnAt(drum.last)-drum.pier,end,r)
  for(let k=drum.first;k<drum.last;k++){
    const panes=lights(k)
    for(let i=0;i<2;i++)solid(panes[i][1],panes[i+1][0],r-.02)
    panes.forEach(([a,b],i)=>{
      const left=i===0?r:r-.02,right=i===2?r:r-.02
      const foot=floor-stool
      revolve(s,[r,lip],[back,foot],a,b,cream,SANDED)
      revolve(s,[back,top],[r,top],a,b,deep,SANDED)
      revolve(s,[back,foot],[back,top],a,b,glass,GLASS,.08)
      cheek(s,back,left,a,lip,top,true,cream,SANDED,foot)
      cheek(s,back,right,b,lip,top,false,cream,SANDED,foot)
      sweep(s,[[back,floor+low],[r-.06,floor+low],[r-.06,floor+high],[back,floor+high]],a,b,cream,SANDED,.08)
      if(!detail)return
      const t=tangent(s,(a+b)/2),w=2*back*Math.sin((b-a)/2)
      for(const y of [foot+.03,floor+low-.03,floor+high+.03,top-.03])
        t.box(0,y,back+.02,w,.055,.055,frame,ALUMINUM)
    })
  }
}

export function rotunda(s:Section,detail:boolean) {
  const {r}=drum,a=turnEnd(r),b=mainEnd(r)
  const upper=floors.slice(3)
  // Foot of the drum behind the canopy, three glazed storeys and a crown.
  revolve(s,[r,canopy.soffit],[r,upper[0]-fall],a,b,cream,SANDED)
  for(const floor of upper){
    storey(s,floor,detail)
    if(floor<floors[5])revolve(s,[r,floor+head],[r,floor+pitch-fall],a,b,cream,SANDED)
  }
  const inner=13.2
  sweep(s,[[r,floors[5]+head],[r,drumCap-.05],[r+.03,drumCap-.05],[r+.03,drumCap],[inner,drumCap],[inner,drumRoof-.06]],
    a,b,cream,SANDED)
  if(detail){
    revolve(s,[r+.006,drumCap-.36],[r+.006,drumCap-.335],a,b,grout)
    for(let k=drum.first;k<=drum.last;k++){
      const half=.009/r,az=columnAt(k)+(k===drum.first?-.017:k===drum.last?.017:0)
      revolve(s,[r+.005,canopy.high],[r+.005,drumCap-.06],az-half,az+half,grout)
    }
  }
}

// The lantern is a cylinder with part of its roof left out over a plant
// space. The straight edge of that opening faces the courtyard.
export function crownLantern(parent:Section,detail:boolean) {
  const {r,cap,roof,chord}=lantern
  const s=parent.turn(lantern.u,lantern.v)
  const inner=r-.36,ring=2*Math.PI
  const step=ring/56
  revolve(s,[r,drumRoof-.05],[r,cap-.46],0,ring,tan,SANDED,step)
  sweep(s,[[r+.03,cap-.46],[r+.03,cap-.04],[r+.05,cap-.04],[r+.05,cap],[inner,cap],[inner,drumRoof]],0,ring,cream,SANDED,step)
  revolve(s,[r,cap-.46],[r+.03,cap-.46],0,ring,deep,SANDED,step)
  // Closed segment, seen from above. `out` points at the courtyard.
  const out=bisector+Math.PI
  const reach=Math.acos(chord/inner),from=out+reach,to=out-reach+ring
  const n=30
  for(let i=0;i<n;i++){
    const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n
    const middle=spot(s,0,0,roof-.03)
    s.g.tri(middle,spot(s,inner,b,roof),spot(s,inner,a,roof),'#94503f',SANDED)
  }
  const corner=(a:number,y:number)=>spot(s,inner,a,y)
  s.g.tri(spot(s,0,0,roof-.03),corner(from,roof),corner(out-reach,roof),'#94503f',SANDED)
  const w=inner*Math.sin(reach)
  const t=tangent(s,out)
  t.block(-w,w,drumRoof,roof+.09,chord-.18,chord,cream,SANDED)
  for(let i=0;i<2;i++){
    const x=-1.62+2.85*i
    t.box(x,drumRoof+.86,2.94,2.24,1.44,1.12,casing,ALUMINUM)
    t.box(x,drumRoof+.11,2.94,2.02,.2,.93,shadow)
    if(!detail)continue
    t.box(x,drumRoof+.93,3.51,1.84,1.02,.03,'#8f938f',LOUVER)
    t.post(x+.4,drumRoof+1.58,2.94,.27,.2,steel,12)
    t.pipe([x-.62,drumRoof+1.5,2.6],[x-.62,drumRoof+1.5,chord+.02],.1,steel,8)
  }
  t.box(-.2,drumRoof+1.32,2.94,.72,.58,.62,steel,ALUMINUM)
  if(!detail)return
  const joints=12
  for(let i=0;i<joints;i++){
    const az=bisector+ring*i/joints
    revolve(s,[r+.005,drumRoof+.31],[r+.005,cap-.46],az-.0016,az+.0016,seam)
  }
}
