import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT,SANDED,shade,type Batch} from './mesh'
import {merageTwoGrid} from './surveySites'
import {attic,chequer,court,east,hall,hallGlass,hallHalf,hallSide,lower,north,pierLines,recessS,roofY,shoulder,
  soffitN,soffitS,south,terrace,titles,upper,west,westGable,westLower,westUpper,yard} from './merageTwoPlan'
import {bayLines,bayWindows,brown,course,dark,even,glazed,hoodOut,joints,lining,metal,pierce,plaster,under,
  type Opening} from './merageTwoWall'
import {merageTwoArcade} from './merageTwoArcade'
import {merageTwoRoof} from './merageTwoRoof'
import {hallStair,merageTwoRooms} from './merageTwoRooms'
import {raised} from './merageTwoLetters'

const quarter=Math.PI/2,crown=shoulder.lip-.12,length=east-west,depth=south-north

// Wall sheet with one level foot and a top that follows the roof.
function slant(s:Section,a:number,b:number,y:number,left:number,right:number){
  const p=s.at
  s.g.quad(p(b,y,0),p(b,right,0),p(a,left,0),p(a,y,0),plaster,SANDED,b-a,1)
}

function longSides(s:Section,film:Section|undefined,detail:boolean){
  for(const side of ['north','south'] as const){
    const n=side==='north'
    const face=(q:Section)=>n?q.turn(east,north,Math.PI):q.turn(west,south)
    const t=face(s),glass=film&&face(film)
    const rows=[...bayWindows('upper',side),...(n?bayWindows('lower',side):[])]
    pierce(t,0,length,n?soffitN:soffitS,crown,rows)
    for(const h of rows)glazed(t,glass,h,detail)
    course(t,-.045,length+.045,upper.y)
    if(n)course(t,-.045,length+.045,lower.y)
    else{
      // The south overhang has a slightly prouder band along its lower edge.
      course(t,-.18,length+.18,13.76,.16,.18)
      t.block(-.1,length+.1,soffitS,13.6,-.02,.1,plaster,SANDED)
    }
    if(!detail)continue
    lining(t,.2,length-.2,n?soffitN:soffitS,shoulder.y,rows)
    joints(t,length,bayLines(side),n?[[upper.top+.05,crown],[lower.top+.05,upper.y-.11],[soffitN,lower.y-.11]]:
      [[upper.top+.05,crown],[13.76,upper.y-.11]],n?[upper.top,lower.top]:[upper.top],rows)
  }
  const n=s.turn(east,north,Math.PI)
  if(detail){
    const {at,h,rows}=titles.north
    for(const {text,y,w} of rows)raised(n.turn(east-at,0),text,w,y,h)
    // Round floodlight below the shoulder, visible at the west end in photo 14.
    n.pipe([east+22.05,19.33,-.01],[east+22.05,19.33,.2],.035,dark,8)
    n.pipe([east+22.05,19.33,.16],[east+22.05,19.27,.36],.115,metal,14)
    n.box(east+22.05,19.3,.34,.155,.155,.02,'#fff1d6',LIGHT)
  }
}

function westEnd(s:Section,film:Section|undefined,detail:boolean){
  const t=s.turn(west,north,quarter),glass=film?.turn(west,north,quarter)
  const x=(v:number)=>v-north
  const unit=([a,b]:[number,number],row:{y:number,top:number},rails:number):Opening=>{
    const n=Math.max(2,Math.round((b-a)/1.05))
    return {a:x(a),b:x(b),...row,stops:even(x(a),x(b),n),rails:even(row.y,row.top,rails),hood:true,
      corner:a===north?'a':b===south?'b':undefined}
  }
  const rows=[...westUpper.map(w=>unit(w,upper,2)),...westLower.map(w=>unit(w,lower,3))]
  const alcove:Opening={a:x(chequer.a),b:x(chequer.end),y:court-.6,top:chequer.top,stops:[],rails:[]}
  // The arcade is open below the south-west corner. Planting covers the foot.
  pierce(t,0,x(recessS),court-.6,crown,[...rows,alcove])
  pierce(t,x(recessS),depth,soffitS,crown,rows)
  for(const h of rows)glazed(t,glass,h,detail)
  const {a,b,y,top}=westGable,end=attic.end
  const gable:Opening={a:x(a),b:x(b),y,top,stops:even(x(a),x(b),10),rails:even(y,top,2),hood:true}
  pierce(t,x(-end),x(end),crown,top,[gable])
  slant(t,x(-end),x(0),top,roofY(end),roofY(0))
  slant(t,x(0),x(end),top,roofY(0),roofY(end))
  glazed(t,glass,gable,detail)
  wings(s,west,1)
  course(t,-.045,depth+.045,upper.y)
  course(t,-.045,x(-7.7),lower.y)
  course(t,x(5.3),depth+.18,13.76,.16,.18)
  t.block(x(recessS),depth+.1,soffitS,13.6,-.02,.1,plaster,SANDED)
  if(!detail)return
  lining(t,.2,x(recessS)-.16,chequer.top+.01,soffitS,rows)
  lining(t,.2,depth-.2,soffitS,shoulder.y,rows)
  lining(t,x(-attic.v),x(attic.v),shoulder.y,22.16,[gable])
  for(const {text,y,w} of titles.west.rows)raised(t.turn(x(titles.west.at),0),text,w,y,titles.west.h)
  joints(t,depth,[x(-3.47),x(0),x(3.61)],[[upper.top+.05,crown],[9.4,upper.y-.11]],[upper.top],rows)
}

// Short returns between the clerestory and the plane of the gable.
function wings(s:Section,u:number,m:number){
  for(const k of [-1,1]){
    const v0=k<0?-attic.end:attic.v-.01,v1=k<0?-attic.v+.01:attic.end
    s.block(Math.min(u+m*.01,u+m*.24),Math.max(u+m*.01,u+m*.24),shoulder.y-.02,roofY(attic.end)-.03,v0,v1,plaster,SANDED)
  }
}

function eastEnd(s:Section,film:Section|undefined,detail:boolean){
  const {u,v,gable}=hall
  // Main gable, visible on both sides of the stair hall.
  for(const k of [-1,1]){
    const start=k<0?-v:south,w=south-v,frame=(q:Section)=>q.turn(east,start,-quarter)
    const t=frame(s),glass=film&&frame(film)
    const corner=k<0?'b' as const:'a' as const
    const light=(row:{y:number,top:number},n:number):Opening=>({a:k<0?w-2.1:0,b:k<0?w:2.1,...row,
      stops:even(k<0?w-2.1:0,k<0?w:2.1,2),rails:even(row.y,row.top,n),hood:true,corner})
    const rows=k<0?[light(upper,2),light(lower,3)]:[light(upper,2)]
    pierce(t,0,w,k<0?soffitN:soffitS,crown,rows)
    for(const h of rows)glazed(t,glass,h,detail)
    course(t,k<0?0:-.045,k<0?w+.045:w,upper.y)
    if(k<0)course(t,0,w+.045,lower.y)
    else{
      // Returns at 26.39 and 7.95 show the south band turning both corners.
      course(t,-.18,w,13.76,.16,.18)
      t.block(-.1,w,soffitS,13.6,-.02,.1,plaster,SANDED)
      const side=s.turn(east,v)
      course(side,.17,u-east+.18,13.76,.16,.18)
      side.block(.09,u-east+.1,soffitS,13.6,-.02,.1,plaster,SANDED)
    }
    if(detail)lining(t,k<0?0:.2,k<0?w-.2:w,k<0?soffitN:soffitS,shoulder.y,rows)
    const top=s.turn(east,k<0?-gable:attic.end,-quarter),span=attic.end-gable
    slant(top,0,span,shoulder.y-.05,roofY(k<0?gable:attic.end),roofY(k<0?attic.end:gable))
  }
  wings(s,east,-1)
  const e=s.turn(u,v,-quarter),glass=film?.turn(u,v,-quarter),w=2*v,x=(q:number)=>v-q
  const tiers:Opening[]=hallGlass.map(({y,top},i)=>({a:x(hallHalf),b:x(-hallHalf),y,top,
    stops:even(x(hallHalf),x(-hallHalf),9),rails:even(y,top,i===1?3:2),hood:i!==1}))
  const pair:Opening[]=[-1,1].map(k=>{
    const [a,b]=k>0?[x(hallSide[1]),x(hallSide[0])]:[x(-hallSide[0]),x(-hallSide[1])]
    return {a,b,...upper,stops:even(a,b,2),rails:even(upper.y,upper.top,2),hood:true}
  })
  const door:Opening={a:x(-2.2),b:x(-3.2),y:yard.grade+.03,top:yard.grade+2.18,stops:[],rails:[]}
  // South of the arcade line the lower storey is open beneath the corner.
  pierce(e,0,x(recessS),soffitS,crown,[...tiers,...pair])
  pierce(e,x(recessS),w,court-.4,crown,[...tiers,...pair,door])
  pierce(e,x(gable),x(-gable),crown,hallGlass[2].top,tiers)
  slant(e,x(gable),x(0),hallGlass[2].top,roofY(gable),roofY(0))
  slant(e,x(0),x(-gable),hallGlass[2].top,roofY(0),roofY(gable))
  for(const h of [...tiers,...pair])glazed(e,glass,h,detail)
  course(e,-.045,w+.045,upper.y)
  course(e,-.18,x(hallHalf)-hoodOut,13.76,.16,.18)
  if(detail){
    lining(e,x(recessS)+.16,w-.16,court,soffitS,[...tiers,...pair,door])
    lining(e,.16,w-.16,soffitS,19.6,[...tiers,...pair])
    lining(e,x(gable-.16),x(.16-gable),19.6,22.1,tiers)
    const back=s.turn(east,v,-quarter)
    lining(back,x(recessS)+.16,w,terrace,soffitS,[],.16)
    lining(back,0,w,soffitS,shoulder.y,[],.16)
    lining(back,x(attic.v),x(-attic.v),shoulder.y,22.16,[],.16)
  }
  // A plain service door opens onto the walled yard. Its position is inferred.
  e.face(door.a,door.b,door.y,door.top,-.08,brown,ALUMINUM)
  for(const k of [-1,1]){
    const a=k>0?east:u,t=s.turn(a,k*v,k>0?0:Math.PI),d=u-east
    pierce(t,0,d,k>0?soffitS:court-.4,crown,[])
    course(t,0,d,upper.y)
    const wall=s.turn(a,k*gable,k>0?0:Math.PI)
    pierce(wall,0,d,shoulder.y-.05,roofY(gable),[])
    // Low roof beside the tiled gable, with the same metal-capped lip.
    const l=k>0?gable:-v,r=k>0?v:-gable
    s.lid(east,u-.1,l+(k<0?.1:0),r-(k>0?.1:0),19.62,'#d5cbab')
    t.block(0,d,19.72,19.87,-.16,.07,dark,ALUMINUM)
    s.block(u-.16,u+.07,19.72,19.87,l+(k<0?.16:0),r-(k>0?.16:0),dark,ALUMINUM)
    t.block(.01,d-.01,19.6,19.73,-.15,-.01,plaster,SANDED)
    s.block(u-.15,u-.01,19.6,19.73,l+.01,r-.01,plaster,SANDED)
  }
  under(s,east,u,recessS,v,soffitS,shade(plaster,.87).getStyle())
  if(detail)hallStair(s)
}

// Yard walls beside the stair hall: a freestanding screen 2.6 m high, and a
// retaining wall that stands about a metre above the lawn behind it.
function serviceYard(s:Section,detail:boolean){
  const {v,end,top,grade,back,ledge,level,far,low}=yard,a=hall.u-.01,wall='#c4b498',p=s.at
  s.block(a,end,grade-.5,top-.08,v-.1,v+.1,wall,EXPOSED)
  s.block(a,end+.03,top-.08,top,v-.14,v+.14,'#b7a98f',EXPOSED)
  const l=back-.15,r=back+.15,y=grade-.5
  s.block(a,level,y,ledge,l,r,wall,EXPOSED)
  s.g.quad(p(level,ledge,l),p(level,ledge,r),p(far,low,r),p(far,low,l),wall,EXPOSED,7,.3)
  s.g.quad(p(far,y,r),p(far,low,r),p(level,ledge,r),p(level,y,r),wall,EXPOSED,7,3)
  s.g.quad(p(level,y,l),p(level,ledge,l),p(far,low,l),p(far,y,l),wall,EXPOSED,7,3)
  s.g.quad(p(far,y,l),p(far,low,l),p(far,low,r),p(far,y,r),wall,EXPOSED,.3,2)
  if(detail)for(let u=a+3.05;u<end-1;u+=3.05){
    s.box(u,(grade+top)/2,v-.101,.012,top-grade-.1,.004,'#96876d')
    s.box(u,(grade+top)/2,v+.101,.012,top-grade-.1,.004,'#96876d')
  }
}

export function merageTwo(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,merageTwoGrid),detail=!!text
  const glass=film?new Section(film,merageTwoGrid):undefined
  longSides(s,glass,detail)
  westEnd(s,glass,detail)
  eastEnd(s,glass,detail)
  merageTwoArcade(s,glass,detail)
  merageTwoRoof(s,glass,detail)
  serviceYard(s,detail)
  if(!detail)return
  merageTwoRooms(s)
  // Shielded lamps between the south windows light the terrace doors.
  for(const u of pierLines)s.box(u,terrace+2.41,south-.25,.18,.05,.18,'#ffeccb',LIGHT)
}
