import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT,LOUVER,SANDED,shade,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {concrete,coping,glazed,ivory,joints,metal,ochre,parapet,plate,sheet,shell,stucco} from './brenEventsForm'
import {brenEventsColumns,brenEventsDock,brenEventsEast,brenEventsFence as fence,brenEventsLevels as level,brenEventsLowRoof,
  brenEventsLowRoofOutline,brenEventsMiddleLobe,brenEventsNorthLobe,brenEventsNorthWing,brenEventsPiers,brenEventsPorch as porch,
  brenEventsSouthLobe,brenEventsStrip,brenEventsUndercroft as under,brenEventsWing} from './brenEventsPlan'
import type {GatewayShell} from './gatewayHumanitiesShell'

type Film=Section|undefined
const ground=-2.9,yard=-9.4,head=1.65

// Photographed openings. Sills behind the hedges come from the gaps in the
// laser returns, where glass gives no echo.
export const ticketWindows={first:9.64,pitch:.9425,width:.62,lo:-1.05,hi:.33,count:5}
export const cornerWindow={from:42,to:6.65,lo:-.9,hi:.38}
export const southWindow={a:33.9,b:38,lo:-1.45,hi:head}
export const eastWindow={a:44.6,b:39,lo:-1.45,hi:head}
export const courtWindow={a:35.4,b:31.02,lo:-.9,hi:head}
export const dockDoors={a:6.6,b:12.9,hi:-3.2,deep:.42}
export const northExit={a:-34,b:-37,hi:.22,deep:.24}
export const wingLouvre={a:45.45,b:37.88,lo:4,hi:5.93,posts:[44.2,42,39.83]}

// Wall-mounted lamp with a tilted lens, as beside both photographed fronts.
function lamp(e:GatewayShell,t:number,y:number){
  const k=e.station(t)
  k.block(-.17,.17,y-.1,y+.14,0,.08,'#4a4540',ALUMINUM)
  k.block(-.21,.21,y-.02,y+.16,.08,.34,'#4a4540',ALUMINUM)
  sheet(k,[[-.18,y-.1,.12],[.18,y-.1,.12],[.18,y-.02,.35],[-.18,y-.02,.35]],[0,-1,.4],'#e9e6da',LIGHT)
}
// Plain steel door leaves in a shallow frame.
function doors(e:GatewayShell,a:number,b:number,lo:number,hi:number,n:number,deep:number,c='#8d8a80'){
  e.cheek(a,-deep,0,lo,hi,1,ochre)
  e.cheek(b,-deep,0,lo,hi,-1,ochre)
  e.deck(a,b,-deep,0,hi,shade(ochre,.8),SANDED,false)
  e.face(a,b,lo,hi,-deep,c,ALUMINUM)
  if(!e.detail)return
  const w=(b-a)/n
  for(let i=0;i<=n;i++)e.chord(a+w*i-.012,a+w*i+.012,lo,hi,-deep+.004,'#57554f')
  for(let i=0;i<n;i++)e.stud(a+w*(i+(i%2?.12:.88)),.05,lo+.92,lo+1.12,-deep,-deep+.07,'#c9cbc8',ALUMINUM)
}

function ticketWing(s:Section,film:Film,detail:boolean){
  const e=shell(s,brenEventsWing,detail),f=film&&shell(film,brenEventsWing,true),{s:at,length}=e.line
  const front=(u:number)=>at[11]+u-4.96,side=(v:number)=>at[22]+46.5-v,west=(v:number)=>v-32.49
  const q=ticketWindows,w=cornerWindow,l=wingLouvre,cliff=front(7)
  const corner={a:west(w.from),b:front(w.to),lo:w.lo,hi:w.hi}
  const booths=Array.from({length:q.count},(_,i)=>{const a=front(q.first+i*q.pitch);return {a,b:a+q.width,lo:q.lo,hi:q.hi}})
  // The lower storey is open west of the plaza's retaining wall.
  stucco(e,0,cliff,level.undercroft,level.wing-.1,level.band,ivory,[corner],level.upperBand)
  stucco(e,cliff,at[22],ground,level.wing-.1,level.band,ivory,booths,level.upperBand)
  stucco(e,at[22],side(brenEventsEast.glass),ground,level.wing-.1,level.band,ivory,[{a:side(l.a),b:side(brenEventsEast.glass),lo:l.lo,hi:l.hi}])
  stucco(e,side(brenEventsEast.glass),length,3.4,level.wing-.1,level.band,ivory,[{a:side(brenEventsEast.glass),b:side(l.b),lo:l.lo,hi:l.hi}])
  e.chord(front(under.wing),cliff,yard,level.undercroft,0,ochre)
  joints(e,[at[1],(at[1]+at[11])/2,at[11]],level.undercroft,level.wing-.1)
  joints(e,[front(8.55),front(14.9),(at[12]+at[22])/2,at[22]],ground,level.wing-.1)

  const stops=[west(w.from),west(43.5),west(45),at[1]+.05,(at[1]+at[11])/2,at[11]-.42,front(5.56),front(w.to)]
  glazed(e,f,stops,[w.lo,w.hi],.2,{room:3,floor:-2.04})
  for(const b of booths)glazed(e,f,[b.a,b.b],[b.lo,b.hi],.12,{reveal:ochre,room:0})
  if(detail){
    // One shallow counter room behind the five ticket windows.
    const a=booths[0].a-.5,b=booths[4].b+.5
    e.deck(a,b,-2.6,-.2,-2.04,'#55534f')
    e.deck(a,b,-2.6,-.2,.6,'#d9d6cc',SANDED,false)
    e.face(a,b,-2.04,.6,-2.6,'#c9bfa9')
    e.cheek(a,-2.6,-.2,-2.04,.6,1,'#c9bfa9')
    e.cheek(b,-2.6,-.2,-2.04,.6,-1,'#c9bfa9')
    e.bar(a,b,-1.14,-1.08,-.62,-.14,'#7d6a53')
  }
  // Metal counter, the rounded ticket hood and the later square canopy.
  const counter=[front(9.36),front(14.4)]
  e.bar(counter[0],counter[1],-1.31,-1.09,0,.4,'#8a8782',ALUMINUM)
  const h=hood(s,detail)
  h.face(0,h.line.length,.35,1.03,0,ivory)
  h.face(0,h.line.length,1.03,1.16,.01,'#2a3a66',ALUMINUM)
  h.face(0,h.line.length,1.16,1.22,.03,coping)
  const plan=h.line.path
  plate(s,plan,1.22,coping,SANDED)
  plate(s,plan,.35,shade(ivory,.85),SANDED,false)
  e.bar(front(6.6),front(9.2),.45,1,0,.85,ivory)
  // Horizontal blades of the plant room above the entrance roof.
  const [a,b]=[side(l.a),side(l.b)]
  if(!detail)e.face(a,b,l.lo,l.hi,-.04,'#a79d8d',LOUVER)
  else{
    e.face(a,b,l.lo,l.hi,-.24,'#4e4a44')
    for(const [t,k] of [[a,1],[b,-1]])e.cheek(t,-.24,0,l.lo,l.hi,k,ivory)
    e.deck(a,b,-.24,0,l.hi,shade(ivory,.8),SANDED,false)
    for(let y=l.lo+.05;y<l.hi-.05;y+=.115)e.s.g.quad(e.at(b,y,-.02),e.at(b,y+.085,-.13),e.at(a,y+.085,-.13),e.at(a,y,-.02),'#b8ae9f',ALUMINUM)
    for(const v of l.posts)e.stud(side(v),.05,l.lo,l.hi,-.16,.012,'#c3bbad',ALUMINUM)
    const k=e.station(side(34.24))
    k.pipe([0,4.62,0],[0,4.62,.3],.25,'#a9a8a2',18)
    k.pipe([0,4.62,.3],[0,4.62,.34],.25,'#8e8d88',18,.02)
    lamp(e,front(11.9),6.4)
    e.chord(front(14.07),front(14.17),-1.84,-1.68,.02,'#9b9a93',ALUMINUM)
  }
}
// Front of the ticket hood, rounded back into the wall at both ends.
export function hood(s:Section,detail:boolean){
  const r=.6,y=49.6,n=detail?8:3,arc=(u:number,from:number,to:number):XY[]=>Array.from({length:n+1},(_,i)=>{
    const t=(from+(to-from)*i/n)*Math.PI/2
    return [u+r*Math.cos(t),y+r*Math.sin(t)]
  })
  return shell(s,[[9.2,49.55],...arc(9.8,2,1),...arc(14.8,1,0),[15.4,49.55]],detail)
}

function lobes(s:Section,film:Film,detail:boolean){
  const top=level.low-.1,opening=(e:GatewayShell,f:GatewayShell|undefined,a:number,b:number,lo:number,n:number)=>
    glazed(e,f,Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),[lo,.42,head],.26,{room:3.2,floor:-2.04})
  {
    const e=shell(s,brenEventsSouthLobe,detail),f=film&&shell(film,brenEventsSouthLobe,true),{s:at,length}=e.line
    const front=(u:number)=>at[11]+u-31.5,side=(v:number)=>at[22]+46.48-v,end=length-(39.59-37.54)
    const a={a:front(southWindow.a),b:front(southWindow.b),lo:southWindow.lo,hi:head},b={a:side(eastWindow.a),b:side(eastWindow.b),lo:eastWindow.lo,hi:head}
    stucco(e,0,at[1],ground,level.soffit,level.band)
    stucco(e,at[1],end,ground,top,level.band,ivory,[a,b])
    stucco(e,end,length,ground,level.soffit,level.band)
    opening(e,f,a.a,a.b,a.lo,2)
    opening(e,f,b.a,b.b,b.lo,3)
    joints(e,[(at[1]+at[11])/2,at[11],at[12],(at[12]+at[22])/2,at[22],at[23],(at[23]+at[33])/2],ground,top)
    if(detail)lamp(e,at[11]-.8,3.75)
  }
  {
    const e=shell(s,brenEventsMiddleLobe,detail),f=film&&shell(film,brenEventsMiddleLobe,true),{s:at,length}=e.line
    const start=39.59-37.54,court=(u:number)=>at[12]+42.93-u,w={a:court(courtWindow.a),b:court(courtWindow.b),lo:courtWindow.lo,hi:head}
    stucco(e,0,start,ground,level.soffit,level.band)
    stucco(e,start,court(porch.front),ground,top,level.band,ivory,[w])
    stucco(e,court(porch.front),length,ground,level.soffit,level.band)
    opening(e,f,w.a,w.b,w.lo,2)
    joints(e,[(at[1]+at[11])/2,at[11],at[11]+2.41],ground,top)
    if(detail){
      lamp(e,at[11]+17.55-14.05,3.3)
      lamp(e,court(35.95),2.85)
    }
  }
  {
    const e=shell(s,brenEventsNorthLobe,detail),{s:at,length}=e.line,inner=porch.front-porch.back,end=length-(36.87-34.82)
    stucco(e,0,inner,ground,level.soffit,level.band)
    stucco(e,inner,end,ground,top,level.band)
    stucco(e,end,length,ground,level.soffit,level.band)
    joints(e,[at[1]-6.1,at[2],(at[2]+at[12])/2,at[12]],ground,top)
  }
  const edge=shell(s,brenEventsLowRoofOutline.slice(1,-3),detail)
  // The inner face starts below the lowest fold of the roof.
  parapet(edge,0,edge.line.length,3.5,level.low)
}

function northWing(s:Section,detail:boolean){
  const e=shell(s,brenEventsNorthWing,detail),{s:at,length}=e.line,open=at[2]-(36.86-34.82)
  stucco(e,0,open,3.4,level.wing-.1,level.band,ivory)
  stucco(e,open,length,ground,level.wing-.1,level.band,ivory,[],level.upperBand)
  joints(e,[at[2],(at[2]+at[12])/2,at[12],at[13],(at[13]+at[23])/2,at[23],at[23]+7.1,at[23]+14.2,at[24],(at[24]+at[34])/2,at[34]],ground,level.wing-.1)
}

function strips(s:Section,detail:boolean){
  const e=shell(s,brenEventsStrip,detail),{s:at,length}=e.line,top=level.low-.1
  const north=(u:number)=>12.51-u,west=(v:number)=>at[1]+v+37.42,south=(u:number)=>at[2]+u+39.72
  const exit={a:north(northExit.a),b:north(northExit.b),lo:-2.07,hi:northExit.hi}
  const [p,q]=[north(9.4),north(3.2)]
  stucco(e,0,p,ground,top,level.band)
  stucco(e,p,q,-5.9,top,level.band,ivory,[{a:north(7.2),b:north(5.4),lo:-5.66,hi:-3.4}])
  stucco(e,q,at[1],ground,top,level.band,ivory,[exit])
  doors(e,exit.a,exit.b,exit.lo,exit.hi,4,northExit.deep)
  doors(e,north(7.2),north(5.4),-5.66,-3.4,2,.2)
  // The dock hides the middle of the west wall; the lower level is open
  // through its south end.
  stucco(e,at[1],at[2],yard,top,level.band,ivory,[{a:west(-16.8),b:west(13.5),lo:yard,hi:-.75},{a:west(under.back),b:west(30.9),lo:yard,hi:level.undercroft}])
  const landing={a:south(-38.7),b:south(-36.9),lo:-2.07,hi:.12}
  stucco(e,at[2],length,level.undercroft,top,level.band,ivory,[landing])
  doors(e,landing.a,landing.b,landing.lo,landing.hi,2,.2)
  const every=(a:number,b:number,step=6.1)=>Array.from({length:Math.max(0,Math.round((b-a)/step)-1)},(_,i)=>a+(b-a)*(i+1)/Math.round((b-a)/step))
  joints(e,every(q,at[1]).filter(t=>t<exit.a-.3||t>exit.b+.3),ground,top)
  joints(e,every(at[2],length,8.6).filter(t=>t>landing.b+.3),level.undercroft,top)
}

function dock(s:Section,detail:boolean){
  const e=shell(s,brenEventsDock,detail),{s:at,length}=e.line,d=dockDoors,a=at[3]+d.a-4.87,b=at[3]+d.b-4.87
  stucco(e,0,length,yard,level.dock-.1,level.band,ivory,[{a,b,lo:yard,hi:d.hi}])
  joints(e,[at[1]-12.5,at[1]-6.2,at[1]+7.2,at[1]+14.5,at[2]+5],yard,level.dock-.1)
  // Two sectional doors. Their recess is measured, their division is not.
  const mid=(a+b)/2
  for(const [l,r] of [[a,mid-.15],[mid+.15,b]]){
    e.face(l,r,level.yard,d.hi,-d.deep,'#b9b2a2',ALUMINUM)
    e.cheek(l,-d.deep,0,yard,d.hi,1,ochre)
    e.cheek(r,-d.deep,0,yard,d.hi,-1,ochre)
    e.deck(l,r,-d.deep,0,d.hi,shade(ochre,.75),SANDED,false)
    if(detail)for(let y=level.yard+.6;y<d.hi-.2;y+=.6)e.chord(l,r,y-.012,y+.012,-d.deep+.004,'#7f796c')
  }
  e.chord(mid-.15,mid+.15,yard,d.hi,0,ochre)
}

// Open level below the south strip and the ticket wing.
function lower(s:Section,detail:boolean){
  const y=level.undercroft,foot=level.yard+.06,arc=brenEventsWing.slice(1,12)
  const roof:XY[]=[[-39.72,under.back],[-39.72,32.49],[1.91,32.49],...arc,[7,49.55],[7,under.back]]
  plate(s,roof,y,shade(ivory,.85),SANDED,false)
  plate(s,[[-39.72,under.back],[-39.72,32.49],[1.91,32.49],...arc.slice(0,-1),[under.wing,49.5],[under.wing,under.back]],foot,concrete,EXPOSED)
  const e=shell(s,[[-39.72,under.back],[under.wing,under.back],[under.wing,49.53]],detail)
  e.face(0,e.line.length,yard,y,0,ochre)
  const f=shell(s,[[-39.72,32.49],[1.91,32.49],...arc],detail)
  f.face(0,f.line.length,yard,foot,0,concrete,EXPOSED)
  for(const [u,v,w,d] of brenEventsPiers)s.box(u,(yard+y)/2,v,w,y-yard,d,ochre,SANDED)
  if(!detail)return
  for(let u=-35;u<0;u+=8.65)for(const v of [28.6]){
    s.box(u,y-.05,v,1.2,.1,.2,'#d6d3c8',ALUMINUM)
    s.box(u,y-.105,v,1.1,.01,.14,'#fff1d2',LIGHT)
  }
}

// Covered side of the court: back wall, front beam, soffit and wells.
function gallery(s:Section,detail:boolean){
  const e=shell(s,[[porch.back,porch.a],[porch.back,porch.b]],detail),l=e.line.length,at=(v:number)=>porch.a-v
  stucco(e,0,l,ground,level.soffit,level.band)
  joints(e,porch.wells.flatMap(([a,b])=>[at(a),at(b)]),ground,level.soffit)
  const f=shell(s,[[porch.front,porch.a],[porch.front,porch.b]],detail)
  stucco(f,0,l,level.soffit,level.low-.1,level.band)
  const holes:XY[][]=porch.wells.map(([a,b])=>[[porch.back,a],[porch.inner,a],[porch.inner,b],[porch.back,b]])
  // Strips keep the triangulation free of openings that touch its border.
  const under=(u:number,to:number,a:number,b:number)=>plate(s,[[u,a],[to,a],[to,b],[u,b]],level.soffit,shade(ivory,.86),SANDED,false)
  under(porch.inner,porch.front,porch.b,porch.a)
  let v=porch.b
  for(const h of holes){
    under(porch.back,porch.inner,v,h[0][1])
    v=h[2][1]
  }
  under(porch.back,porch.inner,v,porch.a)
  plate(s,[[porch.back,porch.b],[porch.front,porch.b],[porch.front,porch.a],[porch.back,porch.a]],level.court,'#b7b1a3',EXPOSED)
  s.block(porch.front-.02,porch.front,ground,level.court,porch.b,porch.a,concrete,EXPOSED)
  // The beam needs supports, but none returned an echo: slim and inferred.
  for(const [u,z] of brenEventsColumns)s.post(u,-2.4,z,.21,level.soffit+2.4,ivory,detail?18:8,.21,SANDED)
  if(detail)for(const z of [-11.4,-5.55,-1.48,2.53,8.4]){
    s.box(27.9,level.soffit-.05,z,.6,.1,.6,'#ddd5c0')
    s.box(27.9,level.soffit-.105,z,.46,.01,.46,'#fff1d2',LIGHT)
  }
}
// Ribbed steel screen on the court's outer edge, with one gate beside the
// middle lobe as in the photograph.
function screen(s:Section,detail:boolean){
  const u=fence.u,e=shell(s,[[u,porch.a],[u,porch.b]],detail),l=e.line.length,tan='#cdbf98',lo=-2.12,hi=fence.top
  const back=shell(s,[[u,porch.b],[u,porch.a]],detail)
  if(!detail){
    e.face(0,l,-2.5,hi,.03,tan,LOUVER)
    back.face(0,l,-2.5,hi,.03,tan)
    return
  }
  const gate=[1.35,2.6],panels:[number,number][]=[[0,gate[0]],[gate[1],l]]
  for(const [a,b] of [...panels,[gate[0]+.05,gate[1]-.05] as [number,number]]){
    e.folds(a,b,lo,hi-.05,.02,.045,.19,tan,ALUMINUM)
    back.folds(l-b,l-a,lo,hi-.05,.02,.045,.19,shade(tan,.92),ALUMINUM)
  }
  const n=8,step=(l-gate[1])/n
  for(const t of [.05,gate[0],gate[1],...Array.from({length:n},(_,i)=>gate[1]+step*(i+1)-(i===n-1?.05:0))])e.stud(t,.09,-2.5,hi+.02,-.05,.05,'#bfb189',ALUMINUM)
  for(const y of [lo+.12,-.85,hi-.04])e.bar(0,l,y-.03,y+.03,-.04,.035,'#bfb189',ALUMINUM,false)
  e.stud(gate[1]-.16,.05,-1.16,-.96,.03,.1,metal,ALUMINUM)
}

export function brenEventsWalls(s:Section,film:Film,detail:boolean){
  ticketWing(s,film,detail)
  lobes(s,film,detail)
  northWing(s,detail)
  strips(s,detail)
  dock(s,detail)
  lower(s,detail)
  gallery(s,detail)
  screen(s,detail)
}
export type {XYZ}
export {brenEventsLowRoof}
