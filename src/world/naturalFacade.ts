import type {Section} from './construction'
import type {XY} from './surveySites'
import {ALUMINUM,FORMED,GLASS,GRANITE,PLINTH_BLOCK,type Tint} from './mesh'
import {footing,ground,heads,plinth,sills} from './naturalPlan'

// Cast-in-place walls with green slate linings, red granite at grade and
// oxblood window frames. +v is outside and u runs along the finished face.
export const concrete='#9f9789',ledge='#c6c1b4',slate='#6b6f69',slateDark='#595e59'
export const granite='#83706a',oxblood='#4d2c30',pane='#8da4b0',seam='#5d584e'
export const bronze='#3f342f',steel='#b6b9b7',panel='#8f9c9b'
export const reveal=.3

export type Bay={a:number,b:number,lights:number[],lab?:boolean,from?:number,to?:number}
export type Gap=[a:number,b:number,lo:number,hi:number]

// The outside of a wall is to the right when walking from a to b.
export function run(s:Section,a:XY,b:XY,draw:(t:Section,d:number)=>void) {
  draw(s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),Math.hypot(b[0]-a[0],b[1]-a[1]))
}
// Solid wall between y and top around a row of openings.
export function pierced(s:Section,d:number,y:number,top:number,gaps:Gap[],c:Tint,m:number,v=0) {
  const rows=[...gaps].sort((a,b)=>a[0]-b[0])
  let at=0
  const fill=(a:number,b:number,lo:number,hi:number)=>{
    if(b-a>.002&&hi-lo>.002)s.face(a,b,lo,hi,v,c,m,-1,-1)
  }
  for(const [a,b,lo,hi] of rows){
    fill(at,a,y,top);fill(a,b,y,lo);fill(a,b,hi,top);at=b
  }
  fill(at,d,y,top)
}
// Glass, oxblood jambs and individual lights. Fractions divide the width.
export function sash(s:Section,a:number,b:number,lo:number,hi:number,v:number,lights:number[],detail:boolean,
  frame:Tint=oxblood) {
  const total=lights.reduce((x,y)=>x+y,0),w=.062
  if(!detail){s.face(a,b,lo,hi,v,pane,GLASS,lights.length);return}
  let x=a
  for(const part of lights){
    const next=x+(b-a)*part/total
    s.face(x,next,lo,hi,v-.035,pane,GLASS,1)
    if(x>a+.01)s.box(x,(lo+hi)/2,v,w,hi-lo-w,.09,frame,ALUMINUM)
    x=next
  }
  for(const u of [a+w/2,b-w/2])s.box(u,(lo+hi)/2,v+.012,w,hi-lo,.1,frame,ALUMINUM)
  for(const h of [lo+w/2,hi-w/2])s.box((a+b)/2,h,v+.012,b-a,w,.1,frame,ALUMINUM)
}
// A window set into a slate-lined recess. At an open corner, from or to is
// the inward shift of the recessed plane per metre of depth.
export function recess(s:Section,bay:Bay,lo:number,hi:number,detail:boolean) {
  const {a,b,lights,from,to}=bay,e=reveal,p=s.at
  const a1=a+(from??0)*e,b1=b-(to??0)*e
  // Grade-level openings pass from the set-back granite to the concrete.
  const stone=lo<plinth,f=stone?-.085:0
  s.g.quad(p(b1,hi,-e),p(b,hi,0),p(a,hi,0),p(a1,hi,-e),concrete)
  s.g.quad(p(a1,lo,-e),p(a-(from??0)*f,lo,f),p(b+(to??0)*f,lo,f),p(b1,lo,-e),ledge)
  for(const [y,top,v,c] of stone?[[lo,plinth,f,granite],[plinth,hi,0,concrete]] as const:[[lo,hi,0,concrete]] as const){
    if(from===undefined)s.g.quad(p(a,y,-e),p(a,top,-e),p(a,top,v),p(a,y,v),c)
    if(to===undefined)s.g.quad(p(b,y,v),p(b,top,v),p(b,top,-e),p(b,y,-e),c)
  }
  // The lab wing has a single taller light with narrow returns. The
  // office windows use a broad surround and a narrow centre light.
  const jamb=bay.lab?.225:.47
  const wa=from===undefined?a+jamb:a1,wb=to===undefined?b-jamb:b1
  const base=lo+.07,top=hi-(bay.lab?.182:.39)
  if(from===undefined)s.face(a1,wa,lo,hi,-e,slate,PLINTH_BLOCK,-1,-1)
  if(to===undefined)s.face(wb,b1,lo,hi,-e,slate,PLINTH_BLOCK,-1,-1)
  s.face(wa,wb,top,hi,-e,slate,PLINTH_BLOCK,-1,-1)
  s.face(wa,wb,lo,base,-e,slateDark)
  sash(s,wa,wb,base,top,-e-.015,lights,detail)
  // The pale sill laps each jamb and casts a thin line on the concrete.
  const l=from===undefined?a-.07:a,r=to===undefined?b+.07:b
  s.box((l+r)/2,lo-.046,f-.008,r-l,.106,.126,ledge)
  if(detail){
    s.face(l,r,lo-.093,lo-.067,f+.058,'#8b877d',ALUMINUM)
    s.lid(wa-.015,wb+.015,-e+.04,f+.062,lo+.012,'#c9c6bc',ALUMINUM)
    s.face(wa-.015,wb+.015,lo-.024,lo+.012,f+.062,'#b9b4a8',ALUMINUM)
  }
}
// Thirteen horizontal rustication grooves span the solid between windows.
export function rustication(s:Section,a:number,b:number,lo:number,hi:number) {
  const n=13,step=(hi-lo-.24)/(n-1),p=s.at,z=-.026
  let bottom=lo
  for(let i=0;i<n;i++){
    const y=lo+.12+i*step,x=y-.018,h=y+.013
    s.face(a,b,bottom,x,0,concrete,FORMED,-1,-1)
    s.face(a,b,x,h,z,'#524e47')
    s.lid(a,b,z,0,x,'#c2b7a9')
    s.g.quad(p(a,h,z),p(b,h,z),p(b,h,0),p(a,h,0),'#6a635a')
    s.g.quad(p(a,x,z),p(a,h,z),p(a,h,0),p(a,x,0),concrete)
    s.g.quad(p(b,x,0),p(b,h,0),p(b,h,z),p(b,x,z),concrete)
    bottom=h
  }
  s.face(a,b,bottom,hi,0,concrete,FORMED,-1,-1)
}
export type Elevation={
  bays:Bay[],grooves?:[number,number][],joints?:number[],levels?:number[],top:number
  // An opening from the lobby floor to the underside of the first beam.
  lobby?:[number,number]
}
// Repeat a surveyed elevation over the four concrete storeys. The base is
// stone up to a continuous shadow line below the first spandrel.
export function elevation(s:Section,d:number,e:Elevation,detail:boolean) {
  const rows=e.levels??[0,1,2,3]
  const gaps=(i:number):Gap[]=>{
    if(!rows.includes(i))return []
    const cuts:Gap[]=e.bays.map(b=>[b.a,b.b,sills[i],heads[i]])
    if(detail&&i)for(const [a,b] of e.grooves??[])cuts.push([a,b,sills[i]+.03,heads[i]-.1])
    return cuts
  }
  const low:Gap[]=e.lobby?[[...e.lobby,ground-.4,14.95]]:gaps(0)
  pierced(s,d,footing,plinth,low.map(([a,b,lo])=>[a,b,lo,plinth]),granite,GRANITE,-.085)
  const p=s.at
  s.g.quad(p(d,plinth,-.09),p(d,plinth,0),p(0,plinth,0),p(0,plinth,-.09),concrete)
  if(detail)graniteJoints(s,d,low)
  pierced(s,d,plinth,15.9,low.map(([a,b,,hi])=>[a,b,plinth,hi]),concrete,FORMED)
  for(let i=1;i<4;i++)pierced(s,d,i===1?15.9:heads[i-1]+.6,i===3?e.top:heads[i]+.6,gaps(i),concrete,FORMED)
  for(const i of rows)for(const bay of e.bays)recess(s,bay,sills[i],heads[i],detail)
  if(!detail)return
  // Shadow gap between granite and concrete, then full-height joints.
  let shoulder=0
  for(const [a,b] of [...low].sort((a,b)=>a[0]-b[0])){
    if(a>shoulder+.001)s.face(shoulder,a,plinth-.034,plinth-.004,-.08,'#403932')
    shoulder=b
  }
  if(d>shoulder+.001)s.face(shoulder,d,plinth-.034,plinth-.004,-.08,'#403932')
  for(const i of rows)if(i)for(const [a,b] of e.grooves??[])rustication(s,a,b,sills[i]+.03,heads[i]-.1)
  for(const u of e.joints??[]){
    // End each joint at the actual openings on this floor. The lab and
    // courtyard elevations have windows only above their stone base.
    let y=plinth
    for(let i=0;i<4;i++){
      const row=i?gaps(i):low
      const cut=row.find(([a,b])=>u>a&&u<b)
      if(!cut)continue
      if(cut[2]-.13>y)s.face(u-.011,u+.011,y,cut[2]-.13,.004,seam)
      y=Math.max(y,cut[3]+.02)
    }
    if(e.top-.12>y)s.face(u-.011,u+.011,y,e.top-.12,.004,seam)
  }
}
function graniteJoints(s:Section,d:number,gaps:Gap[]) {
  const free:[number,number][]=[]
  let at=0
  for(const [a,b] of [...gaps].sort((a,b)=>a[0]-b[0])){free.push([at,a]);at=b}
  free.push([at,d])
  for(const [a,b] of free){
    if(b-a<.1)continue
    for(const y of [12.08,12.98,13.88])s.face(a,b,y-.006,y+.006,-.08,'#5c3d3a')
    const n=Math.max(1,Math.round((b-a)/1.22))
    for(let i=1;i<n;i++){
      const u=a+(b-a)*i/n
      s.face(u-.006,u+.006,footing,plinth-.03,-.08,'#5c3d3a')
    }
  }
}
// Pale coping with a small drip on the outer face.
export function parapet(s:Section,d:number,roof:number,top:number,c:Tint,m:number,trim:Tint=ledge,t=.3) {
  s.box(d/2,(roof+top)/2-.02,-t/2-.004,d,top-roof+.02,t-.01,c,m)
  s.box(d/2,top-.035,-t/2+.012,d+.05,.075,t+.075,trim)
}
// Slate top storey with punched, frameless windows close to the tile face.
export type Punch={a:number,b:number,lights:number[],from?:boolean,to?:boolean}
export const upperSill=30.86,upperHead=32.67
export function upper(s:Section,d:number,y:number,top:number,list:Punch[],detail:boolean) {
  pierced(s,d,y,top,list.map(p=>[p.a,p.b,upperSill,upperHead]),slate,PLINTH_BLOCK)
  for(const p of list){
    const e=.09,q=s.at,a=p.a+(p.from?e*.87:0),b=p.b-(p.to?e*.87:0)
    s.g.quad(q(b,upperHead,-e),q(p.b,upperHead,0),q(p.a,upperHead,0),q(a,upperHead,-e),slateDark)
    s.g.quad(q(a,upperSill,-e),q(p.a,upperSill,0),q(p.b,upperSill,0),q(b,upperSill,-e),slateDark)
    if(!p.from)s.g.quad(q(p.a,upperSill,-e),q(p.a,upperHead,-e),q(p.a,upperHead,0),q(p.a,upperSill,0),slateDark)
    if(!p.to)s.g.quad(q(p.b,upperSill,0),q(p.b,upperHead,0),q(p.b,upperHead,-e),q(p.b,upperSill,-e),slateDark)
    sash(s,a,b,upperSill,upperHead,-e,p.lights,detail)
  }
  if(!detail)return
  s.box(d/2,top-.05,-.1,d+.06,.11,.33,'#4d4744',ALUMINUM)
}
