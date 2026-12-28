import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT,RAIL_GLASS,SANDED,type Tint} from './mesh'
import {GatewayLine,GatewayShell} from './gatewayHumanitiesShell'
import {bayTips,floors,fourthGlass,fourthLip,glazing,lowColumns,parapet,plazaStation,roofLip,roofs,secondLip,secondNorth,
  secondSouth,soffits,tallColumns,thirdLipNorth,thirdLipSouth,thirdNorth,thirdSouth,type GatewayPoint} from './gatewayHumanitiesPlan'
import {fourthPanes,opening,panesOf,secondNorthPanes,secondSouthPanes,thirdNorthPanes,thirdSouthPanes,type Panes} from './gatewayHumanitiesRhythm'
import {cream,frame,gatewayPane,rooms,upstand,white} from './gatewayHumanitiesStone'

type P=GatewayPoint
// The slabs facing the lawn are greyer than the precast on the plaza side.
export const slab='#a49a8d',under='#94897c'
const seam='#9fa3a8',post='#a7a49d'

// Rooms stay clear of the sharp returns: there one looks through both faces.
export type Wall={path:P[],panes:Panes[],level:number,rooms:[number,number,number][]}
export const curtainWalls:Wall[]=[
  {path:secondNorth,panes:panesOf(secondNorthPanes),level:1,rooms:[[3.7,44.2,4.4],[44.2,49.6,2.1]]},
  {path:secondSouth,panes:panesOf(secondSouthPanes),level:1,rooms:[[3.15,bayTips.second-3.3,4.4]]},
  {path:thirdNorth,panes:panesOf(thirdNorthPanes),level:2,rooms:[[5.31,48.4,3.8]]},
  {path:thirdSouth,panes:panesOf(thirdSouthPanes),level:2,rooms:[[9.1,bayTips.third-3.3,4.4]]},
  {path:fourthGlass,panes:panesOf(fourthPanes),level:3,rooms:[[3.3,60,4.4],[60,74.4,3]]},
]

// Enamelled panels between two groups of panes. Wide stretches carry the
// thin vertical seams visible between the sheets.
function blank(e:GatewayShell,a:number,b:number,lo:number,hi:number,c:Tint=white){
  if(b-a<.01)return
  const corners=e.line.cuts(a,b,1e3)
  for(let k=1;k<corners.length;k++){
    const [l,r]=[corners[k-1],corners[k]],n=Math.max(1,Math.ceil((r-l)/1.42))
    for(let i=0;i<n;i++){
      const x=l+(r-l)*i/n,y=l+(r-l)*(i+1)/n
      if(e.detail)e.face(x,y,lo,hi,-.012,c,ALUMINUM)
      else e.chord(x,y,lo,hi,-.012,c,ALUMINUM)
      if(e.detail&&i)e.chord(x-.009,x+.009,lo+.03,hi-.03,-.004,seam)
    }
  }
}

export function curtain(e:GatewayShell,film:GatewayShell|undefined,panes:Panes[],lo:number,hi:number,a:number,b:number,seed:number){
  let x=a
  for(const [i,g] of panes.entries()){
    const l=g[0],r=g[g.length-1]
    blank(e,x,l,lo,hi)
    for(let j=1;j<g.length;j++){
      // A pane never spans a corner of the elevation.
      const c=e.line.cuts(g[j-1],g[j],1e3)
      for(let k=1;k<c.length;k++)gatewayPane(e,film,c[k-1],c[k],lo,hi,-.03,seed+i*5+j)
    }
    if(e.detail)for(const [j,t] of g.entries())
      e.stud(t+(j===0?.028:j===g.length-1?-.028:0),.055,lo,hi,-.1,.035,frame,ALUMINUM)
    x=r
  }
  blank(e,x,b,lo,hi)
  if(!e.detail)return
  e.bar(a,b,lo-.012,lo+.05,-.1,.045,frame,ALUMINUM,false)
  e.bar(a,b,hi-.05,hi+.03,-.1,.04,frame,ALUMINUM,false)
}

function storeys(s:Section,film:Section|undefined,detail:boolean){
  for(const [k,w] of curtainWalls.entries()){
    const l=new GatewayLine(w.path),e=new GatewayShell(s,l,detail),f=film&&new GatewayShell(film,l,true)
    const [lo,hi]=glazing[w.level-1]
    curtain(e,f,w.panes,lo,hi,0,l.length,k*31+7)
    // The slab upstand and the soffit return close the rebate.
    e.face(0,l.length,floors[w.level]-.04,lo,-.02,slab,EXPOSED)
    e.face(0,l.length,hi,soffits[w.level]+.02,-.02,under)
    if(!detail)continue
    // Cross walls only meet the elevation behind an enamelled panel.
    const walls:number[]=[]
    let last=0
    for(let i=1;i<w.panes.length;i++){
      const a=w.panes[i-1][w.panes[i-1].length-1],b=w.panes[i][0],m=(a+b)/2
      if(b-a>.55&&m-last>4&&l.length-m>3&&w.rooms.some(([x,y])=>m>x+1&&m<y-1)){walls.push(m);last=m}
    }
    for(const [x,y,depth] of w.rooms)rooms(e,x,y,w.level,depth,walls.filter(t=>t>x&&t<y),k*13+3,-.12)
    for(const t of walls){
      // Columns and the round supply duct below the exposed ceiling.
      const c=e.station(t+.75,-.95)
      c.post(0,floors[w.level],0,.2,soffits[w.level]-floors[w.level],post,12,.2,EXPOSED)
    }
    const x=l.cuts(w.rooms[0][0],w.rooms[0][1],1.6),y=soffits[w.level]-.42
    for(let i=1;i<x.length;i++){
      const [a,b]=[l.point(x[i-1],-2.35),l.point(x[i],-2.35)]
      if(Math.hypot(a[0]-b[0],a[1]-b[1])>.2)s.pipe([a[0],y,a[1]],[b[0],y,b[1]],.19,'#bcc0c1',8)
    }
  }
}

// Exposed concrete edge with a shadow groove at mid-height.
function edge(e:GatewayShell,a:number,b:number,top:number,groove:number,bottom:number,inner:number,c:Tint=slab){
  if(!e.detail){
    e.bar(a,b,bottom,top,inner,0,c,EXPOSED,false)
    return
  }
  e.face(a,b,groove+.02,top,-.09,c,EXPOSED)
  e.face(a,b,groove-.01,groove+.02,-.13,'#554e46')
  e.deck(a,b,-.13,0,groove-.01,c)
  e.deck(a,b,-.13,-.09,groove+.02,under,SANDED,false)
  e.deck(a,b,inner,-.09,top,c,EXPOSED)
  e.face(a,b,bottom,groove-.01,0,c,EXPOSED)
  e.deck(a,b,-.45,0,bottom,under,SANDED,false)
}

function edges(s:Section,detail:boolean){
  const shell=(path:P[])=>new GatewayShell(s,new GatewayLine(path),detail)
  const second=shell(secondLip)
  edge(second,0,second.line.length,4.76,4.36,soffits[0],-.34)
  for(const path of [thirdLipNorth,thirdLipSouth]){
    const e=shell(path)
    edge(e,0,e.line.length,8.45,8.06,soffits[1],-.42)
    if(path===thirdLipNorth)upstand(e,0,e.line.length,roofs.third,8.45,-.42)
  }
  const fourth=shell(fourthLip)
  edge(fourth,0,fourth.line.length,12.08,11.7,soffits[2],-.45)
  const top=shell(roofLip)
  edge(top,0,top.line.length,parapet+.02,15.34,soffits[3]-.02,-.45)
  upstand(top,0,top.line.length,roofs.main,parapet+.02)
  // Inner faces along the two third-floor roofs and the west terrace.
  upstand(fourth,0,17.2,roofs.fourth,12.08)
  upstand(fourth,near(fourth.line,[14.2,13.2]),fourth.line.length,roofs.fourth,12.08)
}

// Glass guard along the balcony that opens beside the third-floor box.
function near(l:GatewayLine,[u,v]:P){
  let best=0,d=Infinity
  for(const [i,p] of l.path.entries()){
    const k=Math.hypot(p[0]-u,p[1]-v)
    if(k<d){d=k;best=l.s[i]}
  }
  return best
}
// The ledge starts where the third-floor glass leaves the slab edge.
export const balcony={from:[-3,-6.6] as P,to:[3.7,-5.45] as P}
function guard(s:Section,film:Section|undefined){
  const l=new GatewayLine(thirdLipNorth),e=new GatewayShell(s,l,true),f=film&&new GatewayShell(film,l,true)
  const a=near(l,balcony.from),b=near(l,balcony.to),n=Math.round((b-a)/1.2),w=(b-a)/n
  for(let i=0;i<n;i++){
    const x=a+w*i
    f?.chord(x+.015,x+w-.015,8.5,9.5,-.3,'#9fb8b4',RAIL_GLASS)
    if(f){
      const p=f.at(x+.015,8.5,-.315),q=f.at(x+w-.015,8.5,-.315),r=f.at(x+w-.015,9.5,-.315),t=f.at(x+.015,9.5,-.315)
      f.s.g.quad(p,t,r,q,'#9fb8b4',RAIL_GLASS)
    }
    const [u,v]=l.point(x,-.36),[u2,v2]=l.point(x+w,-.36)
    s.pipe([u,9.36,v],[u2,9.36,v2],.02,'#cdd0cf',7)
    const m=l.point(x+w/2,-.36)
    s.pipe([m[0],9.36,m[1]],[l.point(x+w/2,-.3)[0],9.3,l.point(x+w/2,-.3)[1]],.012,'#cdd0cf',5)
  }
  e.bar(a,b,8.42,8.53,-.34,-.27,frame,ALUMINUM)
}

// Shallow drum lamp hanging below a ceiling at height y.
export function gatewayDrum(s:Section,u:number,v:number,y:number,r=.29,h=.14){
  s.post(u,y-h+.01,v,r,h,'#d9d4c4',20)
  s.post(u,y-h-.01,v,r-.025,.02,'#fff3d6',20,r-.025,LIGHT)
  // The lit disc faces down.
  const at=(j:number)=>s.at(u+(r-.028)*Math.cos(j*Math.PI/6),y-h-.012,v+(r-.028)*Math.sin(j*Math.PI/6))
  for(let i=0;i<12;i++)s.g.tri(s.at(u,y-h-.012,v),at(i),at(i+1),'#fff3d6',LIGHT)
}

// Drums and round columns under the exposed soffits.
function underside(s:Section,detail:boolean){
  for(const p of tallColumns)s.post(p[0],-.4,p[1],.23,soffits[1]+.4,post,detail?20:8,.23,EXPOSED)
  for(const p of lowColumns)s.post(p[0],-.4,p[1],.23,soffits[0]+.4,post,detail?20:8,.23,EXPOSED)
  if(!detail)return
  // Lamps marked by triangulation, then the same spacing along the bay.
  const low:P[]=[[-.29,-7.6],[2.2,-8.4],[-6.4,-5.4],[-10.6,-3.1],[-14.4,-1.5],[-17.6,-.4],[9.07,-13.68],[4.84,-5.7],[7.22,-5.4],[10.7,-5.9],
    [12.96,-8.6],[10.22,-10.9],[13.8,3.6],[15,9.6],[17.6,10.6],[17.4,14.4],[17.2,18.2],[17.6,22],[16.3,24.6]]
  for(const [u,v] of low)gatewayDrum(s,u,v,soffits[0])
  for(const [u,v] of [[1.1,-7.55],[4.58,-7.25]])gatewayDrum(s,u,v,soffits[2])
}

// Above the passage the plaza front opens through two recessed glass
// storeys, each on a projecting plate, under a thin fourth-floor canopy.
export const bridge={second:-3.1,third:-1.6,bow:.9,canopy:{a:11.6,b:28.6,y:11.58,out:1.95}}
function openBay(s:Section,film:Section|undefined,detail:boolean){
  const {a,b}=opening,arc=(off:number,bow=0)=>Array.from({length:19},(_,i)=>plazaStation(a+(b-a)*i/18,off-bow*Math.sin(Math.PI*i/18)))
  for(const [level,off,panes] of [
    [1,bridge.second,[[.25,1.05],[2.3,2.75],[3.7,5.05,5.75],[6.75,7.35]]],
    [2,bridge.third,[[.2,1.15],[1.85,2.55],[3.42,3.7],[4.75,5.6,6.1],[7.15,8.25]]],
  ] as [number,number,Panes[]][]){
    const l=new GatewayLine(arc(off,level===1?bridge.bow:0)),e=new GatewayShell(s,l,detail),f=film&&new GatewayShell(film,l,true)
    const lo=glazing[level-1][0]-.02,hi=glazing[level-1][1],w=l.length,k=w/(b-a)
    curtain(e,f,panes.map(g=>g.map(x=>x*k)),lo,hi,0,w,level*17)
    e.face(0,w,floors[level]-.04,lo,-.02,slab,EXPOSED)
    e.face(0,w,hi,soffits[level]+.02,-.02,under)
    // Plate edge with small projecting lamps on its front.
    const m=new GatewayLine(arc(level===1?.35:.12)),p=new GatewayShell(s,m,detail)
    const y=soffits[level-1],top=y+(level===1?.46:.5)
    p.face(0,m.length,y,top,0,slab,EXPOSED)
    p.deck(0,m.length,off-1.4,0,top,slab,EXPOSED)
    p.deck(0,m.length,off-1.4,0,y,under,SANDED,false)
    if(!detail)continue
    rooms(e,0,w,level,3.9,[2.05*k*(level===1?1:1.58)],level*7,-.12)
    for(let x=.9;x<m.length;x+=1.5){
      const t=p.station(x)
      t.box(0,top+.03,.09,.13,.1,.2,'#d3d4d2',ALUMINUM)
      t.box(0,top-.03,.13,.09,.014,.09,'#fff1d2',LIGHT)
    }
  }
  const c=bridge.canopy,n=detail?28:10
  const inner=Array.from({length:n+1},(_,i)=>plazaStation(c.a+(c.b-c.a)*i/n,0))
  const outer=inner.map((_,i)=>plazaStation(c.a+(c.b-c.a)*i/n,.12+c.out*Math.sin(Math.PI*i/n)**.62))
  const p=(q:P,y:number)=>s.at(q[0],y,q[1])
  for(let i=0;i<n;i++){
    const [k,l,m,o]=[inner[i],outer[i],outer[i+1],inner[i+1]],y=c.y,t=.11
    s.g.quad(p(k,y),p(l,y),p(m,y),p(o,y),'#8d9091',ALUMINUM)
    s.g.quad(p(o,y-t-.1),p(m,y-t),p(l,y-t),p(k,y-t-.1),'#6f6a62',ALUMINUM)
    s.g.quad(p(m,y-t),p(m,y),p(l,y),p(l,y-t),'#a5a7a6',ALUMINUM)
    if(detail&&i%3===0){
      // Tapered brackets on the underside.
      s.pipe([k[0],y-t-.13,k[1]],[l[0],y-t-.03,l[1]],.035,'#77736c',6)
      s.box(l[0],y-.02,l[1],.12,.09,.12,'#d8d9d6',ALUMINUM)
    }
  }
}

export function gatewayGlass(s:Section,film:Section|undefined,detail:boolean){
  storeys(s,film,detail)
  edges(s,detail)
  underside(s,detail)
  openBay(s,film,detail)
  if(detail)guard(s,film)
  // Room behind the balcony, seen end-on past the box.
  if(detail){
    const [u,v]=thirdSouth[0],t=s.turn(8.9,-8.35,Math.atan2(v+8.35,u-8.9))
    t.face(0,3,floors[2],soffits[2],0,cream)
    s.turn(u,v,Math.atan2(-8.35-v,8.9-u)).face(0,3,floors[2],soffits[2],.05,cream)
    t.box(1.1,floors[2]+1.05,.04,.95,2.1,.06,'#4a4f50',ALUMINUM)
  }
}
