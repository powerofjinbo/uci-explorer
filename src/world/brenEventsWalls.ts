import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT,LOUVER,SANDED,shade} from './mesh'
import type {XY} from './surveySites'
import {concrete,coping,gable,glazed,ivory,joints,metal,ochre,parapet,plaster,plate,sheet,shell,stucco} from './brenEventsForm'
import {brenEventsColumns,brenEventsDock,brenEventsEast,brenEventsFence as fence,brenEventsLevels as level,
  brenEventsLowRoofOutline,brenEventsMiddleLobe,brenEventsNorthLobe,brenEventsNorthWing,brenEventsPiers,brenEventsPorch as porch,
  brenEventsSouthLobe,brenEventsStrip,brenEventsUndercroft as under,brenEventsWing} from './brenEventsPlan'
import type {GatewayShell} from './gatewayHumanitiesShell'

type Film=Section|undefined
const ground=-2.9,yard=-9.4,head=1.7

// Photographed openings. Sills behind the hedges and the retaining wall come
// from the gaps in the laser returns, where glass gives no echo.
export const ticketWindows={first:9.9,pitch:.928,width:.61,lo:-.96,hi:.38,count:5}
export const cornerWindow={from:46.2,turn:4.88,post:5.9,to:6.95,lo:-1.5,rail:-.82,hi:.4}
export const southWindow={a:33.3,b:38,lo:-1.45,hi:head,stops:[33.3,35.6,38]}
export const eastWindow={a:44.43,b:39.53,lo:-1.45,hi:head,stops:[44.43,42.59,40.49,39.53]}
export const courtWindow={a:35.39,b:31.02,lo:-.9,hi:head}
export const dockDoors={a:6.6,b:12.9,hi:-3.2,deep:.42}
export const northExit={a:-34,b:-37,hi:.22,deep:.24}
export const wingLouvre={a:45.42,b:37.85,lo:4,hi:5.92,posts:[44.19,42.04,39.87]}
export const ticketHood={a:9.25,b:15.07,r:.65,front:50.3,lo:.46,band:1.04,cap:1.14,top:1.2}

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
  // The glazing round the corner reaches further down than its flat part.
  const corner=[{a:west(w.from),b:front(w.turn),lo:w.lo,hi:w.hi},{a:front(w.turn),b:front(w.to),lo:w.rail,hi:w.hi}]
  const booths=Array.from({length:q.count},(_,i)=>{const a=front(q.first+i*q.pitch);return {a,b:a+q.width,lo:q.lo,hi:q.hi}})
  // The lower storey is open west of the plaza's retaining wall.
  stucco(e,0,cliff,level.undercroft,level.wing-.1,level.band,ivory,corner,level.upperBand)
  stucco(e,cliff,at[22],ground,level.wing-.1,level.band,ivory,booths,level.upperBand)
  // Behind the retaining wall the ground still falls to the lawn.
  e.face(cliff,front(11.5),yard,ground,0,ochre)
  stucco(e,at[22],side(brenEventsEast.glass),ground,level.wing-.1,level.band,ivory,[{a:side(l.a),b:side(brenEventsEast.glass),lo:l.lo,hi:l.hi}])
  stucco(e,side(brenEventsEast.glass),length,3.4,level.wing-.1,level.band,ivory,[{a:side(brenEventsEast.glass),b:side(l.b),lo:l.lo,hi:l.hi}])
  e.chord(front(under.wing),cliff,yard,level.undercroft,0,ochre)
  for(const [lo,hi] of [[level.undercroft,w.lo],[w.hi,level.wing-.1]])joints(e,[at[1],(at[1]+at[11])/2,at[11]],lo,hi)
  joints(e,[front(8.84),front(15.05),(at[12]+at[22])/2,at[22]],ground,level.wing-.1)

  const [c0,c1]=[corner[0].a,corner[0].b]
  glazed(e,f,[0,1,2,3,4].map(i=>c0+(c1-c0)*i/4),[w.lo,w.rail,w.hi],.2,{ends:[true,false]})
  glazed(e,f,[c1,front(w.post),front(w.to)],[w.rail,w.hi],.2,{ends:[false,true]})
  e.cheek(c1,-.2,0,w.lo,w.rail,-1,ochre)
  if(detail){
    // One small room behind both parts of the corner glazing.
    const x=e.line.cuts(c0,front(w.to),.1).map(t=>e.line.point(t,-.2)),[u,v]=[x[0][0],45.2],end=x[x.length-1][0]
    const plan:XY[]=[...x,[end,v],[u,v]],lo=-2.04,hi=w.hi
    // Its lining below the sills shows through the other side.
    for(let i=1;i<x.length;i++){
      const [p,q]=[x[i-1],x[i]],top=p[0]>w.turn-.02?w.rail:w.lo
      sheet(s,[[p[0],lo,p[1]],[p[0],top,p[1]],[q[0],top,q[1]],[q[0],lo,q[1]]],[q[1]-p[1],0,p[0]-q[0]],plaster)
    }
    plate(s,plan,lo,'#55534f',SANDED)
    plate(s,plan,hi,'#d9d6cc',SANDED,false)
    sheet(s,[[u,lo,v],[u,hi,v],[end,hi,v],[end,lo,v]],[0,0,1],plaster)
    sheet(s,[[u,lo,v],[u,hi,v],[u,hi,x[0][1]],[u,lo,x[0][1]]],[1,0,0],plaster)
    sheet(s,[[end,lo,v],[end,hi,v],[end,hi,x[x.length-1][1]],[end,lo,x[x.length-1][1]]],[-1,0,0],plaster)
  }
  for(const b of booths)glazed(e,f,[b.a,b.b],[b.lo,b.hi],.12,{reveal:ochre,room:0})
  if(detail){
    // One shallow counter room behind the five ticket windows.
    const a=booths[0].a-.5,b=booths[4].b+.5
    e.deck(a,b,-2.6,-.2,-2.04,'#55534f')
    e.deck(a,b,-2.6,-.2,.6,'#d9d6cc',SANDED,false)
    e.face(a,b,-2.04,.6,-2.6,'#c9bfa9')
    e.cheek(a,-2.6,-.2,-2.04,.6,1,'#c9bfa9')
    e.cheek(b,-2.6,-.2,-2.04,.6,-1,'#c9bfa9')
    e.bar(a,b,-1.05,-.99,-.62,-.14,'#7d6a53')
  }
  // Metal counter and the rounded ticket hood.
  e.bar(front(9.9),front(14.27),-1.19,-.98,0,.2,'#8a8782',ALUMINUM)
  const h=hood(s,detail),o=ticketHood
  h.face(0,h.line.length,o.lo,o.band,0,ivory)
  h.face(0,h.line.length,o.band,o.cap,.01,'#2a3a66',ALUMINUM)
  h.deck(0,h.line.length,0,.01,o.band,'#22305a',ALUMINUM,false)
  h.face(0,h.line.length,o.cap,o.top,-.05,coping)
  h.deck(0,h.line.length,-.05,.01,o.cap,coping)
  const plan=h.line.path
  plate(s,h.line.s.map(t=>h.line.point(t,-.05)),o.top,coping,SANDED)
  plate(s,plan,o.lo,shade(ivory,.85),SANDED,false)
  // The sloping awning beside it returns laser echoes and shows on both roof
  // photographs, but is missing from the older entrance photograph.
  const [p,q0,y0,y1,z0,z1]=[6.85,9.1,1.02,.6,49.55,50.75]
  sheet(s,[[p,y0,z0],[p,y1,z1],[q0,y1,z1],[q0,y0,z0]],[0,1,.3],ivory)
  sheet(s,[[p,y0-.12,z0],[p,y1-.12,z1],[q0,y1-.12,z1],[q0,y0-.12,z0]],[0,-1,-.3],shade(ivory,.85))
  sheet(s,[[p,y1-.12,z1],[p,y1,z1],[q0,y1,z1],[q0,y1-.12,z1]],[0,0,1],ivory)
  for(const [u,k] of [[p,-1],[q0,1]] as [number,-1|1][])gable(s,u,[[z0,y0-.12],[z1,y1-.12],[z1,y1],[z0,y0]],k,ivory)
  // Horizontal blades of the plant room above the entrance roof.
  const [a,b]=[side(l.a),side(l.b)]
  if(!detail)e.face(a,b,l.lo,l.hi,0,'#a79d8d',LOUVER)
  else{
    e.face(a,b,l.lo,l.hi,-.24,'#4e4a44')
    for(const [t,k] of [[a,1],[b,-1]])e.cheek(t,-.24,0,l.lo,l.hi,k,ivory)
    e.deck(a,b,-.24,0,l.hi,shade(ivory,.8),SANDED,false)
    for(let y=l.lo+.05;y<l.hi-.05;y+=.115){
      e.s.g.quad(e.at(b,y,-.02),e.at(b,y+.085,-.13),e.at(a,y+.085,-.13),e.at(a,y,-.02),'#b8ae9f',ALUMINUM)
      e.s.g.quad(e.at(a,y-.008,-.02),e.at(a,y+.077,-.13),e.at(b,y+.077,-.13),e.at(b,y-.008,-.02),shade('#b8ae9f',.7),ALUMINUM)
      e.chord(a,b,y-.008,y,-.02,'#b8ae9f',ALUMINUM)
    }
    for(const v of l.posts)e.stud(side(v),.05,l.lo,l.hi,-.16,.012,'#c3bbad',ALUMINUM)
    const k=e.station(side(34.21))
    k.pipe([0,4.62,0],[0,4.62,.3],.25,'#a9a8a2',18)
    k.pipe([0,4.62,.3],[0,4.62,.34],.25,'#8e8d88',18,.02)
    lamp(e,front(11.86),6.36)
    e.stud(front(14.42),.2,-1.86,-1.62,0,.07,'#9b9a93',ALUMINUM)
  }
}
// Front of the ticket hood, rounded back into the wall at both ends.
export function hood(s:Section,detail:boolean){
  const {a,b,r,front}=ticketHood,y=front-r,n=detail?8:2,arc=(u:number,from:number,to:number):XY[]=>Array.from({length:n+1},(_,i)=>{
    const t=(from+(to-from)*i/n)*Math.PI/2
    return [u+r*Math.cos(t),y+r*Math.sin(t)]
  })
  return shell(s,[[a,49.55],...arc(a+r,2,1),...arc(b-r,1,0),[b,49.55]],detail)
}

function lobes(s:Section,film:Film,detail:boolean){
  const top=level.low-.1,opening=(e:GatewayShell,f:GatewayShell|undefined,stops:number[],lo:number)=>
    glazed(e,f,stops,[lo,.5,head],.26,{room:3.2,floor:-2.04})
  {
    const e=shell(s,brenEventsSouthLobe,detail),f=film&&shell(film,brenEventsSouthLobe,true),{s:at,length}=e.line
    const front=(u:number)=>at[11]+u-31.5,side=(v:number)=>at[22]+46.48-v,end=length-(39.59-37.54)
    const a={a:front(southWindow.a),b:front(southWindow.b),lo:southWindow.lo,hi:head},b={a:side(eastWindow.a),b:side(eastWindow.b),lo:eastWindow.lo,hi:head}
    stucco(e,0,at[1],ground,level.soffit,level.band)
    stucco(e,at[1],end,ground,top,level.band,ivory,[a,b])
    stucco(e,end,length,ground,level.soffit,level.band)
    opening(e,f,southWindow.stops.map(front),a.lo)
    opening(e,f,eastWindow.stops.map(side),b.lo)
    joints(e,[(at[1]+at[11])/2,at[11],at[12],(at[12]+at[22])/2,at[22],at[23],(at[23]+at[33])/2],ground,top)
    if(detail)lamp(e,at[11]-.8,3.75)
  }
  {
    const e=shell(s,brenEventsMiddleLobe,detail),f=film&&shell(film,brenEventsMiddleLobe,true),{s:at,length}=e.line
    const start=39.59-37.54,court=(u:number)=>at[12]+42.93-u,w={a:court(courtWindow.a),b:court(courtWindow.b),lo:courtWindow.lo,hi:head}
    stucco(e,0,start,ground,level.soffit,level.band)
    stucco(e,start,court(porch.front),ground,top,level.band,ivory,[w])
    stucco(e,court(porch.front),length,ground,level.porch,level.band)
    opening(e,f,[w.a,(w.a+w.b)/2,w.b],w.lo)
    joints(e,[(at[1]+at[11])/2,at[11],at[11]+2.4,at[11]+4.65],ground,top)
    if(detail){
      lamp(e,at[11]+17.55-14.06,3.3)
      lamp(e,court(35.89),2.85)
    }
  }
  {
    const e=shell(s,brenEventsNorthLobe,detail),{s:at,length}=e.line,inner=porch.front-porch.back,end=length-(36.87-34.82)
    stucco(e,0,inner,ground,level.porch,level.band)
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
  stucco(e,0,p,-6,top,level.band)
  stucco(e,p,q,-6,top,level.band,ivory,[{a:north(7.2),b:north(5.4),lo:-5.66,hi:-3.4}])
  stucco(e,q,at[1],ground,top,level.band,ivory,[exit])
  e.face(q,north(0),-6,ground,0,ochre)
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
    e.deck(l,r,-d.deep,0,-8.894,concrete,EXPOSED)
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
  stucco(e,0,l,ground,level.porch,level.band)
  joints(e,porch.wells.flatMap(([a,b])=>[at(a),at(b)]),ground,level.porch)
  const f=shell(s,[[porch.front,porch.a],[porch.front,porch.b]],detail)
  stucco(f,0,l,level.porch,level.low-.1,level.band)
  const holes:XY[][]=porch.wells.map(([a,b])=>[[porch.back,a],[porch.inner,a],[porch.inner,b],[porch.back,b]])
  // Strips keep the triangulation free of openings that touch its border.
  const under=(u:number,to:number,a:number,b:number)=>plate(s,[[u,a],[to,a],[to,b],[u,b]],level.porch,shade(ivory,.86),SANDED,false)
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
  for(const [u,z] of brenEventsColumns)s.post(u,-2.4,z,.21,level.porch+2.4,ivory,detail?18:8,.21,SANDED)
  if(detail)for(const z of [-11.4,-5.55,-1.48,2.53,8.4]){
    s.box(27.9,level.porch-.05,z,.6,.1,.6,'#ddd5c0')
    s.box(27.9,level.porch-.105,z,.46,.01,.46,'#fff1d2',LIGHT)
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
  const gate=[1.11,2.34],panels:[number,number][]=[[0,gate[0]],[gate[1],l]]
  for(const [a,b] of [...panels,[gate[0]+.05,gate[1]-.05] as [number,number]]){
    e.folds(a,b,lo,hi-.05,.05,.045,.19,tan,ALUMINUM)
    back.folds(l-b,l-a,lo,hi-.05,.05,.045,.19,shade(tan,.92),ALUMINUM)
  }
  const n=8,step=(l-gate[1])/n
  for(const t of [.05,gate[0],gate[1],...Array.from({length:n},(_,i)=>gate[1]+step*(i+1)-(i===n-1?.05:0))])e.stud(t,.09,-2.5,hi+.02,-.07,.07,'#bfb189',ALUMINUM)
  for(const y of [lo+.03,-.85,hi-.04]){
    e.bar(0,l,y-.03,y+.03,0,.06,'#bfb189',ALUMINUM,false)
    back.bar(0,l,y-.03,y+.03,0,.06,'#bfb189',ALUMINUM,false)
  }
  e.stud(gate[1]-.16,.05,-1.16,-.96,.05,.12,metal,ALUMINUM)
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
