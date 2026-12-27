import type {Section} from './construction'
import {ALUMINUM,SANDED} from './mesh'
import {cheek,revolve,sweep} from './reinesArc'
import {elevation,type Elevation} from './reinesWall'
import {side} from './reinesWings'
import type {XY} from './surveySites'
import {D,cream,deep,floors,footing,grout,mainCap,mainRoof,nose,pitch,shadow,steel,step,tStep,tan,turnCap,turnRoof} from './reinesPlan'

// Escape stairs with a rounded landing at the end of each wing. Landings
// lie half a storey above the floors. Between their deep cream edges the
// landing is open to the air on the side away from the courtyard.
export const landing=2.14,edge=.45,lintel=34.2
export const openRun=3.36 // straight part of each opening, beside the flights
const wall=.24

type Tower={
  s:Section            // frame of the wing
  main:boolean
  levels:number[]
  cap:number
  lintel:number
  open:[number,number] // azimuth of the opening, from the nose centre
  closed:[number,number]
}
export const towers=(main:Section,turned:Section):Tower[]=>[
  {s:main,main:true,levels:floors.slice(0,5),cap:mainCap,lintel,open:[-90*D,-25*D],closed:[-25*D,90*D]},
  {s:turned,main:false,levels:floors.slice(0,4),cap:turnCap,lintel:lintel-pitch,open:[115*D,180*D],closed:[0,115*D]},
]

export function endStair(tower:Tower,detail:boolean) {
  const {s,main,levels,cap,open,closed}=tower,{r}=nose
  const c=s.turn(...(main?nose.main:nose.turned))
  const roof=main?mainRoof:turnRoof
  const top=tower.lintel,all:[number,number]=[Math.min(open[0],closed[0]),Math.max(open[1],closed[1])]
  const g=Math.PI/32
  // Rounded wall. The blind part continues to the ground.
  revolve(c,[r,footing],[r,roof],...closed,tan,SANDED,g)
  revolve(c,[r,footing],[r,levels[0]+edge],...open,tan,SANDED,g)
  sweep(c,[[r-wall,top],[r,top],[r,roof-1.08]],...open,tan,SANDED,g)
  sweep(c,[[r,roof-1.08],[r+.045,roof-1.08],[r+.045,cap-.05],[r+.07,cap-.05],[r+.07,cap+.012],[r-.36,cap+.012],[r-.36,roof-.1]],
    ...all,cream,SANDED,g)
  if(detail)revolve(c,[r+.051,cap-.36],[r+.051,cap-.335],...all,grout,0,g)
  // The lining stops at the jambs, leaving each opening clear both ways.
  revolve(c,[r-wall,roof-.4],[r-wall,footing],...closed,shadow,SANDED,g)
  revolve(c,[r-wall,roof-.4],[r-wall,top],...open,shadow,SANDED,g)
  for(const [azimuth,ahead] of [[open[0],true],[open[1],false]] as [number,boolean][])
    cheek(c,r-wall,r,azimuth,levels[0]+edge,top,ahead,tan,SANDED)
  for(const y of levels){
    const low=y+edge,high=y+landing
    sweep(c,[[r-wall,low],[r+.04,low],[r+.04,high],[r-wall,high]],...all,cream,SANDED,g)
    revolve(c,[r-wall,high],[r-wall,low],...open,deep,SANDED,g)
    // Landing slab and its underside.
    revolve(c,[r-.1,high-.03],[.01,high-.03],...all,'#aaa395',SANDED,g)
    revolve(c,[.01,high-.3],[r-.1,high-.3],...all,deep,SANDED,g)
    if(detail)for(const h of [.38,.72,1.06])
      for(let i=0;i<6;i++){
        const at=(k:number)=>{
          const t=open[0]+(open[1]-open[0])*k/6
          return [(r-.12)*Math.cos(t),high+h,(r-.12)*Math.sin(t)] as [number,number,number]
        }
        c.pipe(at(i),at(i+1),.021,steel,5)
      }
  }
  // Long outer face. It is open beside the flights and solid at the wing.
  const face:[XY,XY]=main?[[nose.main[0],-15.74],[step,-15.74]]:[[-15.84,tStep],[-15.84,nose.turned[1]]]
  const [t,L]=side(s,...face)
  const from=main?openRun:0,to=main?L:L-openRun
  const u=main?0:L-openRun,w=main?openRun:L
  const solid=t.turn(from,0)
  const storeys:Elevation['storeys']=[...levels,...(main?[floors[5]]:[floors[4]])].map(floor=>({floor,at:[]}))
  elevation(solid,{length:to-from,roof:roof-.01,storeys,crowns:[{from:0,to:to-from,y:roof-.03,top:cap}],
    ends:[0,0],joints:[]},detail)
  t.block(u,w,footing,levels[0]+edge,-wall,0,tan,SANDED)
  t.block(u,w,top,roof-1.08,-wall,0,tan,SANDED)
  t.block(u,w,roof-1.08,roof-.03,-.22,.045,cream,SANDED)
  t.block(u,w,roof-.03,cap,-.36,.045,cream,SANDED)
  t.block(u,w,cap-.05,cap+.012,-.39,.07,cream,SANDED)
  if(detail)t.face(u,w,cap-.36,cap-.335,.051,grout)
  for(const y of levels){
    t.block(u,w,y+edge,y+landing,-wall,.04,cream,SANDED)
    if(detail)for(const h of [.38,.72,1.06])t.box((u+w)/2,y+landing+h,-.12,openRun,.036,.036,steel,ALUMINUM)
  }
  // Inner face towards the recess by the end wall.
  const back:[XY,XY]=main?[[48.1,-12],[nose.main[0],-12]]:[[-12.1,nose.turned[1]],[-12.1,41.1]]
  const [b,l]=side(s,...back)
  b.block(0,l,footing,roof-1.08,-wall,0,tan,SANDED)
  b.block(0,l,roof-1.08,cap,-.36,.045,cream,SANDED)
  for(const y of levels)b.block(0,l,y+edge,y+landing,-.1,.04,cream,SANDED)
  // Shaft lining and the pair of flights.
  const span=(u:number,v:number,y:number,a:number,b:number,h:number,tint:string,finish=SANDED)=>{
    // Distances from the wing outwards, and from the open side inwards.
    if(main)s.block(u,v,y,h,-15.74+a,-15.74+b,tint,finish)
    else s.block(-15.84+a,-15.84+b,y,h,u-step+tStep,v-step+tStep,tint,finish)
  }
  const start=nose.main[0]-openRun
  span(start-.2,start,footing,.02,3.7,roof-.3,shadow)
  span(start,nose.main[0]+(main?0:-.3),footing,3.5,3.7,roof-.3,'#8b7356')
  span(start,nose.main[0],roof-.42,.05,3.6,roof-.2,deep)
  if(!detail)return
  const n=12
  for(const y of levels)for(let i=0;i<n;i++){
    const run=openRun/n,rise=landing/n
    span(start+run*i,start+run*(i+1),y+rise*i-.16,.3,1.78,y+rise*(i+1),'#a39c8e')
    if(y+landing<roof-pitch)
      span(start+run*(n-1-i),start+run*(n-i),y+landing+rise*i-.16,1.92,3.42,y+landing+rise*(i+1),'#a39c8e')
  }
}
