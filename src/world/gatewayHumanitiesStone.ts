import type {Section} from './construction'
import {ALUMINUM,BOND,EXPOSED,GLASS,LIGHT,MEMBRANE,SANDED,TIED_PANEL,WOOD,shade} from './mesh'
import {GatewayLine,GatewayShell} from './gatewayHumanitiesShell'
import {arcade,floors,hallNorth,long,longFace,longFourth,northFace,notchFace,plazaFace,plazaPiers,roofs,slot,soffits,southBlock,
  southCorner,southEnd,southPoint,type GatewayPoint} from './gatewayHumanitiesPlan'
import {hallSideWindows,longWindows,northWindows,notchWindows,opening,plazaWindows} from './gatewayHumanitiesRhythm'

type P=GatewayPoint
export const warm='#c6a47c',ribbed='#b08e68',brick='#a55f49',cast='#a8a59d',soffit='#8d857a',frame='#c4c6c3'
export const ribMetal='#858b86',tint='#5b8f86',blind='#7fbcad',cream='#cdc0a6',carpet='#4d4b4a',white='#dcdee1'
const joint='#6f5a43'
// The grey belt steps back above its lower lip; the crown does the reverse.
export const belt={lo:4.1,step:4.5,hi:4.9,lip:.33,face:.2}
const crown={lo:14.9,step:15.17,hi:15.86,face:.13,lip:.34}
const rowOf=[4.9,6.73,8.55,10.36,12.2,14.03]

// Panes, blinds and a shallow furnished room. The far mesh uses one opaque
// sheet per window instead.
export function gatewayPane(e:GatewayShell,film:GatewayShell|undefined,a:number,b:number,lo:number,hi:number,off:number,seed:number,blinds=true){
  if(!film){
    e.chord(a,b,lo,hi,off,tint,GLASS)
    return
  }
  film.chord(a,b,lo,hi,off,'#8fb3ac',GLASS)
  if(!blinds)return
  const k=(seed*7919+13)%10
  if(k<5)e.folds(a+.02,b-.02,lo+.03,hi-.02,off-.13,.045,.115,shade(blind,.9+.03*(k%4)))
  else if(k<7){
    // Vanes drawn to one side.
    const w=(b-a)*.32
    e.folds(k===5?a+.02:b-w,k===5?a+w:b-.02,lo+.03,hi-.02,off-.13,.07,.075,blind)
  }
}

function sash(e:GatewayShell,film:GatewayShell|undefined,c:number,w:number,lo:number,hi:number,rail:number,deep:number,seed:number){
  const a=c-w/2,b=c+w/2,wall=lo<4?cast:warm
  if(!film){
    e.chord(a,b,lo,hi,.022,tint,GLASS)
    return
  }
  e.cheek(a,-deep-.05,0,lo,hi,1,wall)
  e.cheek(b,-deep-.05,0,lo,hi,-1,wall)
  e.deck(a,b,-deep-.05,0,hi,shade(wall,.8),SANDED,false)
  e.deck(a,b,-deep-.05,0,lo,wall)
  gatewayPane(e,film,a,b,lo,hi,-deep,seed)
  const t=e.station(c)
  for(const u of [-1,1])t.box(u*(w/2-.028),(lo+hi)/2,-deep+.02,.056,hi-lo,.09,frame,ALUMINUM)
  for(const [y,h] of [[lo+.03,.06],[hi-.03,.06],[rail,.055]])t.box(0,y,-deep+.02,w-.11,h,.085,frame,ALUMINUM)
}

// Plastered inner face of an outer wall, seen through windows at an angle.
export function inside(e:GatewayShell,a:number,b:number,lo:number,hi:number,off=-.24){
  if(b-a<.02||hi-lo<.02)return
  const x=e.line.cuts(a,b,1.2)
  for(let i=1;i<x.length;i++)e.s.g.quad(e.at(x[i-1],lo,off),e.at(x[i-1],hi,off),e.at(x[i],hi,off),e.at(x[i],lo,off),cream)
}

type Storey={level:number,centres:number[],w:number,sill:number,head:number,rail:number,ribs?:[number,number]}
const second=(centres:number[]):Storey=>({level:1,centres,w:1.2,sill:4.95,head:6.73,rail:6.28,ribs:[6.8,8.22]})
const third=(centres:number[]):Storey=>({level:2,centres,w:1.2,sill:8.58,head:10.36,rail:9.91,ribs:[10.43,11.85]})
const fourth=(centres:number[]):Storey=>({level:3,centres,w:.88,sill:12.27,head:14.03,rail:12.74})

// One cast concrete storey: tied panels, recessed sashes and the fluted
// casting above each opening.
function storey(e:GatewayShell,film:GatewayShell|undefined,a:number,b:number,q:Storey,seed:number,from=a,to=b,corner:Corner={}){
  const lo=rowOf[(q.level-1)*2],mid=rowOf[(q.level-1)*2+1],hi=q.level===3?crown.lo:rowOf[q.level*2]
  const panel=(l:number,r:number,y:number,h:number)=>e.face(l,r,y,h,0,warm,TIED_PANEL,.77)
  const list=q.centres.filter(c=>c-q.w/2>a+.05&&c+q.w/2<b-.05)
  if(!film){
    panel(a,b,lo,mid)
    panel(a,b,mid,hi)
    for(const [i,c] of list.entries()){
      sash(e,film,c,q.w,q.sill,q.head,q.rail,.2,seed+i)
      if(q.ribs)e.chord(c-.76,c+.76,...q.ribs,.012,ribbed)
    }
    return
  }
  let x=a
  const floor=floors[q.level],ceiling=soffits[q.level]
  for(const [i,c] of list.entries()){
    inside(e,x,c-q.w/2,floor,ceiling)
    inside(e,c-q.w/2,c+q.w/2,floor,q.sill)
    inside(e,c-q.w/2,c+q.w/2,q.head,ceiling)
    panel(x,c-q.w/2,lo,mid)
    e.face(c-q.w/2,c+q.w/2,lo,q.sill,0,warm)
    e.face(c-q.w/2,c+q.w/2,q.head,mid,0,warm)
    sash(e,film,c,q.w,q.sill,q.head,q.rail,.2,seed+i)
    x=c+q.w/2
  }
  inside(e,x,b,floor,ceiling)
  panel(x,b,lo,mid)
  if(q.ribs){
    x=a
    for(const c of list){
      const l=Math.max(a,c-.765),r=Math.min(b,c+.765)
      panel(x,l,mid,hi)
      e.face(l,r,mid,q.ribs[0],0,warm)
      e.face(l,r,q.ribs[1],hi,0,warm)
      e.folds(l,r,...q.ribs,-.004,.03,.1,ribbed)
      x=r
    }
    panel(x,b,mid,hi)
  }else panel(a,b,mid,hi)
  // Reveals between the lifts are 30 mm wide in the photographs.
  for(const y of [lo,mid])if(y>5)e.face(a,b,y-.015,y+.015,.004,joint)
  const walls=list.slice(1).map((c,i)=>(c+list[i])/2).filter((t,i)=>(q.level<3||i%2===1)&&t>from+1.2&&t<to-1.2)
  if(to-from>.5)rooms(e,from,to,q.level,3.7,walls,seed,-.24,3,corner)
}

// The strip of rooms behind an elevation: carpet, ceiling, corridor wall,
// cross walls and enough furniture to give the lit windows a depth.
// Windows of the adjoining elevation, as distances from their corner.
export type Corner={a?:number[][],b?:number[][]}
const openings=[[.88,3.1],[4.95,6.73],[8.58,10.36],[12.27,14.03]]
function lining(e:GatewayShell,t:number,back:number,front:number,lo:number,hi:number,side:number,holes:number[][],level:number,rear=false){
  if(!rear)lining(e,t-side*.03,back,front,lo,hi,-side,holes,level,true)
  const [sill,head]=openings[level]
  e.cheek(t,back,front,lo,sill,side,cream)
  e.cheek(t,back,front,head,hi,side,cream)
  let x=back
  for(const [n,f] of holes.slice().sort((p,q)=>q[0]-p[0])){
    if(-f>x)e.cheek(t,x,-f,sill,head,side,cream)
    x=Math.max(x,-n)
  }
  if(front>x)e.cheek(t,x,front,sill,head,side,cream)
}
export function rooms(e:GatewayShell,a:number,b:number,level:number,depth:number,walls:number[],seed:number,front=-.24,ends=3,corner:Corner={}){
  const lo=floors[level]+.012,hi=soffits[level]-.02,back=-depth
  e.deck(a,b,back,front,lo,carpet)
  e.deck(a,b,back,front,hi,soffit,EXPOSED,false)
  e.face(a,b,lo,hi,back,cream)
  // Partitions are also seen from the rooms of an adjoining elevation.
  const rear=e.line.cuts(a,b,1.2)
  for(let i=1;i<rear.length;i++)e.s.g.quad(e.at(rear[i-1],lo,back-.05),e.at(rear[i-1],hi,back-.05),e.at(rear[i],hi,back-.05),e.at(rear[i],lo,back-.05),cream)
  const stops=[a,...walls,b]
  for(const t of walls){
    e.cheek(t-.05,back,front,lo,hi,-1,cream)
    e.cheek(t+.05,back,front,lo,hi,1,cream)
  }
  if(corner.a)lining(e,a+.27,back,front,lo,hi,1,corner.a,level)
  else if(ends&1){
    e.cheek(a+.05,back,front,lo,hi,1,cream)
    e.cheek(a+.01,back,front,lo,hi,-1,cream)
  }
  if(corner.b)lining(e,b-.27,back,front,lo,hi,-1,corner.b,level)
  else if(ends&2){
    e.cheek(b-.05,back,front,lo,hi,-1,cream)
    e.cheek(b-.01,back,front,lo,hi,1,cream)
  }
  for(let i=1;i<stops.length;i++){
    const c=(stops[i]+stops[i-1])/2,w=stops[i]-stops[i-1],k=(seed*31+i*17+level*5)%7
    if(w<1.6)continue
    const t=e.station(c),r=Math.min(w/2-.5,1.3)
    if(k<3)t.face(-w/2+.06,w/2-.06,lo,hi,back+.006,k?'#b9ad93':'#2f6394')
    t.block(-r,-r+.95,lo,lo+2.12,back+.004,back+.03,k%2?'#a97b4d':'#8d6238',WOOD)
    t.box(r-.45,lo+.74,-1.5,1.5,.05,.75,'#8d6a48',WOOD)
    t.box(r-.45,lo+.36,-1.75,1.4,.7,.06,'#6d6962')
    t.box(r-.4,lo+1.08,-1.72,.52,.34,.04,'#23282b',ALUMINUM)
    t.block(-r+1.15,-r+2,lo,lo+1.95,back+.01,back+.33,k%3?'#7a5a3b':'#d7d4cc',WOOD)
    t.box(0,hi-.09,-depth*.52,Math.min(1.25,w*.5),.05,.17,'#fff3da',LIGHT)
  }
}

export function gatewayBelt(e:GatewayShell,a:number,b:number,ends=true){
  const q=belt
  e.bar(a,b,q.lo,q.step,-.02,q.lip,cast,EXPOSED,ends)
  e.bar(a,b,q.step,q.hi,-.02,q.face,cast,EXPOSED,ends)
  if(!e.detail)return
  e.deck(a,b,q.lip-.05,q.lip,q.lo-.003,'#5d5a55',SANDED,false)
}

function crowning(e:GatewayShell,a:number,b:number,drop=0,ends=true){
  const q=crown,y=(h:number)=>h-drop
  e.bar(a,b,y(q.lo),y(q.step),-.02,q.face,warm,SANDED,ends)
  e.bar(a,b,y(q.step),y(q.hi),-.45,q.lip,warm,SANDED,ends)
  if(e.detail)e.face(a,b,y(q.lo)-.02,y(q.lo)+.012,.006,joint)
}
// Inner face of a parapet, down to the roof membrane.
export function upstand(e:GatewayShell,a:number,b:number,lo:number,hi:number,off=-.45){
  const x=e.line.cuts(a,b,1.2)
  for(let i=1;i<x.length;i++)e.s.g.quad(e.at(x[i-1],lo,off),e.at(x[i-1],hi,off),e.at(x[i],hi,off),e.at(x[i],lo,off),'#d9d5cb',MEMBRANE,x[i]-x[i-1],hi-lo)
}

// Brick storey with its projecting sills and corrugated heads.
export function brickStorey(e:GatewayShell,film:GatewayShell|undefined,a:number,b:number,centres:number[],seed:number,doors:{at:number,w:number,head?:number}[]=[]){
  const lo=-.55,hi=belt.lo+.01
  let x=a
  const items=[...centres.map(at=>({at,w:1.5,door:false,head:3.1})),...doors.map(d=>({head:0,...d,door:true}))].sort((p,q)=>p.at-q.at)
  for(const [i,{at,w,door,head:high}] of items.entries()){
    const l=at-w/2,r=at+w/2,foot=door?-.05:.88,head=high||2.2
    e.chord(x,l,lo,hi,0,brick,BOND)
    if(e.detail){
      inside(e,x,l,0,soffits[0],-.29)
      if(!door)inside(e,l,r,head,soffits[0],-.29)
      e.cheek(l,-.3,0,foot,hi,1,brick,BOND)
      e.cheek(r,-.3,0,foot,hi,-1,brick,BOND)
    }
    // Brick closes the wall above a door of given height, ribbed metal the rest.
    if(door&&high)e.bar(l,r,head,hi,-.2,0,brick,BOND,false)
    else if(e.detail)e.folds(l,r,head,hi,-.07,.03,.09,ribMetal,ALUMINUM)
    else e.chord(l,r,head,hi,-.07,ribMetal,ALUMINUM)
    if(door){
      e.chord(l,r,lo,head,-.16,'#d7d8d6',ALUMINUM)
      if(e.detail){
        const t=e.station(at)
        t.box(0,head/2,-.15,.02,head,.03,'#6f7373')
        for(const u of [-1,1])t.box(u*.12,1.02,-.12,.03,.24,.05,'#8a8d8c',ALUMINUM)
        for(const u of [-1,1])t.box(u*(w/2-.03),head/2,-.13,.06,head,.09,'#c9cbc9',ALUMINUM)
      }
    }else{
      e.bar(l+.01,r-.01,lo,.86,-.3,.13,cast,EXPOSED)
      if(film){
        sash(e,film,at,w-.02,.88,head,2.65,.17,seed+i)
      }else e.chord(l,r,.86,head,-.06,tint,GLASS)
    }
    x=r
  }
  e.chord(x,b,lo,hi,0,brick,BOND)
  if(e.detail)inside(e,x,b,0,soffits[0],-.29)
}

function line(s:Section,film:Section|undefined,path:P[],detail:boolean):[GatewayShell,GatewayShell|undefined]{
  const l=new GatewayLine(path)
  return [new GatewayShell(s,l,detail),film&&new GatewayShell(film,l,detail)]
}

function plazaFront(s:Section,film:Section|undefined,detail:boolean){
  const [e,f]=line(s,film,plazaFace,detail),w=e.line.length,{a,b}=opening
  brickStorey(e,f,0,9.15,plazaWindows.ground,2)
  if(detail)rooms(e,0,9.1,0,3.6,[3.42,6.53],3,-.24,3,{a:[[.84,2.32]]})
  for(const [l,r] of [[0,a],[b,w]]){
    gatewayBelt(e,l,r)
    const corner=l?{b:[[1,2.2]]}:{a:[[.98,2.18]]}
    storey(e,f,l,r,second(plazaWindows.upper),11,l,r,corner)
    storey(e,f,l,r,third(plazaWindows.upper),23,l,r,corner)
    // Casting returns into the open bay.
    const side=l?-1:1,t=l?b:a
    e.cheek(t,-3.3,0,belt.lo,rowOf[4]-.55,side,warm,TIED_PANEL)
  }
  storey(e,f,0,w,fourth(plazaWindows.fourth),37,0,w,{a:[[1,1.88]],b:[[.46,1.34],[1.97,2.85]]})
  crowning(e,0,w)
  upstand(e,0,w,roofs.main,crown.hi)
  // The fourth floor spans the opening on a deep edge beam.
  e.deck(a,b,-.6,0,soffits[2],shade(cast,.8),EXPOSED,false)
  e.face(a,b,soffits[2],rowOf[4],0,warm)
  // Edge of the slab over the two loggias.
  for(const [l,r] of [[9.15,a],[b,w]])e.face(l,r,soffits[0],belt.lo+.01,0,cast,EXPOSED)
  // Free-standing brick piers of the two loggias.
  for(const [i,t] of plazaPiers.entries()){
    const p=e.station(t,-.47),r=i===plazaPiers.length-1?.39:.42
    p.block(-r,r,-.55,belt.lo+.01,-.42,.42,brick,BOND)
  }
}

function longFront(s:Section,film:Section|undefined,detail:boolean){
  const [e,f]=line(s,film,longFace,detail),w=e.line.length,start=southEnd-longFourth
  brickStorey(e,f,0,w,longWindows.ground,5)
  if(detail)rooms(e,0,w-3.7,0,3.8,longWindows.ground.slice(1,-1).map(c=>c-1.49),9,-.24,3,{a:[[1.38,2.86]]})
  gatewayBelt(e,0,w)
  storey(e,f,0,w,second(longWindows.upper),41,0,w-3.8,{a:[[1.52,2.72]]})
  storey(e,f,0,w,third(longWindows.upper),53,0,w-3.8,{a:[[1.52,2.72]]})
  // The top floor starts one bay in from the south end.
  e.bar(0,start,rowOf[4]-.19,rowOf[4],-.45,.03,warm)
  upstand(e,0,start,roofs.fourth,rowOf[4])
  storey(e,f,start,w,fourth(longWindows.fourth),67,start,w-3.8,{a:[[.77,1.65],[2.47,3.35]]})
  crowning(e,start,w)
  upstand(e,start,w,roofs.main,crown.hi)
  const [g,h]=line(s,film,[southPoint(longFourth,-30.1),southPoint(longFourth,long)],detail)
  storey(g,h,0,g.line.length,fourth([1.6,3.3]),71,0,0)
  crowning(g,0,g.line.length)
  upstand(g,0,g.line.length,roofs.main,crown.hi)
  const [k]=line(s,undefined,[[31.6,24.72],[31.6,24.1],southPoint(27.65,-30.1),southPoint(longFourth,-30.1)],detail)
  k.face(0,k.line.length,roofs.fourth,crown.lo,0,white,ALUMINUM)
  k.bar(0,k.line.length,crown.lo,crown.hi,-.45,.05,cast,EXPOSED)
}

function southFront(s:Section,film:Section|undefined,detail:boolean){
  for(const [path,upper,ground,doors] of [
    [southBlock,[1.5,4.42,7.35],[1.5,4.42],[{at:7.35,w:1.7}]],
    [southCorner,[2.95],[2.95],[]],
  ] as [P[],number[],number[],{at:number,w:number}[]][]){
    const [e,f]=line(s,film,path,detail),w=e.line.length
    brickStorey(e,f,0,w,ground,upper.length,doors)
    const end=upper.length>1?w:1.2
    if(detail)rooms(e,0,end,0,3.4,upper.length>1?[2.96,5.9]:[],6)
    gatewayBelt(e,0,w)
    storey(e,f,0,w,second(upper),73,0,end)
    storey(e,f,0,w,third(upper),79,0,end)
    e.bar(0,w,rowOf[4]-.19,rowOf[4],-.45,.03,warm)
    upstand(e,0,w,roofs.fourth,rowOf[4])
  }
  const [r]=line(s,undefined,[[22.8,30.95],southPoint(southEnd,-18.72)],detail),k=r.line.length
  r.chord(0,k,-.55,belt.lo+.01,0,brick,BOND)
  gatewayBelt(r,.25,k,false)
  r.face(0,k,belt.hi,rowOf[4],0,warm)
  // Glass slot between the two castings, with the south exit at its foot.
  const [e,f]=line(s,film,[southPoint(southEnd,slot.b),southPoint(southEnd-slot.deep,slot.b),southPoint(southEnd-slot.deep,slot.a),southPoint(southEnd,slot.a)],detail)
  const w=e.line.length,d=slot.deep
  for(const [l,r] of [[0,d],[w-d,w]]){
    e.chord(l,r,-.55,4.1,0,brick,BOND)
    e.face(l,r,4.1,rowOf[4],0,warm)
  }
  const [a,b]=[d,w-d]
  for(const [lo,hi] of [[4.95,7.55],[8.55,11.24]]){
    gatewayPane(e,f,a,b,lo,hi,-.03,3,false)
    if(detail)for(const t of [a+.03,b-.03])e.stud(t,.06,lo,hi,-.08,.03,frame,ALUMINUM)
  }
  for(const [lo,hi] of [[3.95,4.95],[7.55,8.55],[11.24,12.2]])e.bar(a,b,lo,hi,-.3,.04,cast,EXPOSED,false)
  gatewayPane(e,f,a,b,2.3,3.95,-.03,4,false)
  gatewayPane(e,f,a,b,.05,2.24,-.03,4,false)
  if(!detail)return
  for(const t of [a+.03,a+1.02,b-.03])e.stud(t,.06,0,3.95,-.07,.03,frame,ALUMINUM)
  for(const y of [.06,2.27,3.92])e.bar(a,b,y-.03,y+.03,-.07,.03,frame,ALUMINUM,false)
  // One leaf with a deep foot rail, its long pull and the bar behind it.
  for(const [t,w] of [[a+.11,.1],[a+.95,.1]])e.stud(t,w,.05,2.24,-.06,.02,frame,ALUMINUM)
  e.bar(a+.06,a+.99,.05,.3,-.06,.02,frame,ALUMINUM,false)
  e.bar(a+.06,a+.99,2.12,2.24,-.06,.02,frame,ALUMINUM,false)
  e.stud(a+.91,.03,.95,1.75,.05,.085,'#d5d6d4',ALUMINUM)
  e.bar(a+.16,a+.9,.99,1.06,-.14,-.09,'#cfd2d0',ALUMINUM)
  for(const lvl of [0,1,2]){
    e.deck(a,b,-3,-.08,floors[lvl]+.02,carpet)
    e.deck(a,b,-3,-.08,soffits[lvl],soffit,EXPOSED,false)
    e.face(a,b,floors[lvl],soffits[lvl],-3,cream)
    e.cheek(a+.01,-3,-.08,floors[lvl],soffits[lvl],1,cream)
    e.cheek(b-.01,-3,-.08,floors[lvl],soffits[lvl],-1,cream)
  }
}

// These elevations have no ground photograph. Their planes come from laser
// returns and their openings repeat the measured bays (see the hand-over).
function hiddenFronts(s:Section,film:Section|undefined,detail:boolean){
  const [e,f]=line(s,film,northFace,detail),w=e.line.length
  // Two-light corner glazing, then the brick bays (photograph 14).
  const g0=2.74,g1=9.75
  e.chord(g1,g1+.9,-.55,belt.lo+.01,0,brick,BOND)
  brickStorey(e,f,g1+.9,w,northWindows.ground,8)
  const posts=[g0,3.85,4.95,5.4,6.6,7.15,8.4,g1]
  for(let i=1;i<posts.length;i++){
    const [l,r]=[posts[i-1],posts[i]]
    for(const [lo,hi] of [[.1,2.42],[2.48,4.08]]){
      if(i===3||i===5)e.chord(l,r,lo,hi,-.05,ribMetal,ALUMINUM)
      else gatewayPane(e,f,l,r,lo,hi,-.05,i+3)
    }
  }
  if(detail){
    for(const t of posts)e.stud(t,.06,.05,4.1,-.1,.03,frame,ALUMINUM)
    for(const y of [.08,2.45,4.06])e.bar(g0,g1,y-.03,y+.03,-.1,.03,frame,ALUMINUM,false)
    rooms(e,g0,w,0,3.9,[g1+.4,13.7,16.7,19.75,22.75,25.8],12)
  }
  gatewayBelt(e,0,w)
  storey(e,f,0,w,second(northWindows.upper),83,3.8,w,{b:[[1.3,2.5]]})
  storey(e,f,0,w,third(northWindows.upper),89,3.8,w,{b:[[1.3,2.5]]})
  storey(e,f,0,w,fourth(northWindows.fourth),97,3.8,w,{b:[[1.16,2.04],[2.67,3.55]]})
  crowning(e,0,w)
  upstand(e,0,w,roofs.main,crown.hi)
  const [n,m]=line(s,film,notchFace,detail),l=n.line.length
  n.face(0,l,roofs.dock-.1,belt.hi,0,warm)
  storey(n,m,0,l,second(notchWindows),101,3.8,l)
  storey(n,m,0,l,third(notchWindows),103,3.8,l)
  storey(n,m,0,l,fourth([1.6,3.11,4.62,6.13,7.64,9.15,10.66,12.17]),107,3.8,l)
  crowning(n,0,l)
  upstand(n,0,l,roofs.main,crown.hi)
  // Stair tower beside the arcade, up to the main roof.
  const [t]=line(s,undefined,[[-19.92,-11.05],[arcade,-11.05],[arcade,-5],[-19.45,-5]],detail),k=t.line.length
  t.face(0,3.25,roofs.dock-.1,crown.lo,0,warm,TIED_PANEL,.77,5)
  t.face(3.25,4.78,roofs.dock-.1,crown.lo,0,warm,TIED_PANEL,.77,5)
  t.face(4.78,k,roofs.fourth,crown.lo,0,warm,TIED_PANEL,.77,2)
  crowning(t,0,k)
  upstand(t,0,k,roofs.main,crown.hi)
  // North side above the lecture hall, then the short west wall.
  const [h,i]=line(s,film,[[arcade,hallNorth],[-38.1,hallNorth],[-38.1,-4.6]],detail)
  const edge=arcade+32.85
  storey(h,i,0,arcade+38.1,second(hallSideWindows),109)
  storey(h,i,0,edge,third(hallSideWindows),113)
  h.face(arcade+38.1,h.line.length,roofs.hall-.1,8.4,0,warm,TIED_PANEL,.77,2)
  h.bar(edge,h.line.length,8.21,8.55,-.45,.03,warm)
  upstand(h,edge,h.line.length,roofs.third,8.55)
  h.bar(0,edge,rowOf[4]-.19,rowOf[4],-.45,.03,warm)
  upstand(h,0,edge,roofs.fourth,rowOf[4])
  const [r]=line(s,undefined,[[-32.85,hallNorth],[-32.85,-4.65],[-32.05,-4.5]],detail)
  r.face(0,r.line.length,roofs.third,rowOf[4],0,warm,TIED_PANEL,.77,2)
  r.bar(0,r.line.length,rowOf[4]-.19,rowOf[4]+.001,-.45,.03,warm)
}

export function gatewayStone(s:Section,film:Section|undefined,detail:boolean){
  plazaFront(s,film,detail)
  longFront(s,film,detail)
  southFront(s,film,detail)
  hiddenFronts(s,film,detail)
}
