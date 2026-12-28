import type {Section} from './construction'
import {ALUMINUM,COATED_GLASS,GLASS,LIGHT,POLISHED,SANDED,WOOD} from './mesh'
import {box,coping,four,frontCaps,loft,narrow,balcony,rows,sideCaps,soffit,three,two,exitStair} from './contemporaryPlan'
import {black,blind,border,cream,Elevation,ink,pale,plaster,sight,silver,under,white,type Hole} from './contemporaryWall'

// Three kinds of column repeat across the curtain wall. `high` columns
// open beside the third floor, `low` columns beside the second floor.
export type Column={a:number,b:number,kind:'high'|'low'|'wide',blind?:boolean,open?:number}
const [y0,y1,y2,y3,y4,y5,y6,y7,y8]=rows
// Opening angles from the frontal view: wide on the third floor and on the
// long side, a little less on the second floor of the front.
const wideOpen=1.08,ajar=.72

export function frontColumns():Column[]{
  const list:Column[]=[
    {a:box.v,b:box.v+narrow,kind:'low',open:.3},{a:box.v+narrow,b:frontCaps[0],kind:'wide'},
  ]
  frontCaps.forEach((c,i)=>{
    const last=i===frontCaps.length-1,m=c+2.4
    list.push({a:c,b:c+narrow,kind:'high',open:wideOpen})
    list.push({a:c+narrow,b:last?box.end:m,kind:'wide',blind:true})
    if(last)return
    list.push({a:m,b:m+narrow,kind:'low',open:ajar})
    list.push({a:m+narrow,b:c+4.8,kind:'wide'})
  })
  return list
}
// Seen from outside, both fronts read narrow, wide, narrow, wide after each
// cap. On the long side that order runs towards -u.
export function sideColumns():Column[]{
  const list:Column[]=[{a:box.u,b:sideCaps[0]-narrow,kind:'wide'},{a:sideCaps[0]-narrow,b:sideCaps[0],kind:'high'}]
  for(let i=1;i<=sideCaps.length;i++){
    const c=sideCaps[0]+3.8*i,start=c-3.8,end=Math.min(c,box.back)
    list.push({a:start,b:start+1.14,kind:'wide'})
    list.push({a:start+1.14,b:c-1.9,kind:'low',open:i>2&&i<6?wideOpen:undefined})
    list.push({a:c-1.9,b:c-narrow,kind:'wide',blind:i%3===1})
    list.push({a:c-narrow,b:end,kind:'high'})
  }
  return list
}

// Side-hung sashes slide a little into the opening as they swing out.
function sash(e:Elevation,h:Hole,open:number|undefined,detail:boolean){
  if(!open||!detail){
    e.face(h.a,h.b,h.y,h.top,ink,POLISHED)
    if(detail){
      border(e,h,.015,silver,.045,.07)
      e.back(h.a,h.b,h.y,h.top,'#5b6062',-.05)
    }
    return
  }
  const [l,r]=e.span(h.a+.03,h.b-.03),w=r-l
  const t=e.s.turn(l+.17*open/wideOpen,.05,open)
  t.block(.04,w-.04,h.y+.07,h.top-.07,-.012,.012,ink,POLISHED)
  for(const x of [.02,w-.02])t.box(x,(h.y+h.top)/2,0,.045,h.top-h.y-.05,.05,black,ALUMINUM)
  for(const y of [h.y+.045,h.top-.045])t.box(w/2,y,0,w-.04,.045,.05,black,ALUMINUM)
}

function column(e:Elevation,film:Elevation|undefined,c:Column){
  const {a,b,kind}=c,detail=!!film
  const panel=(y:number,top:number,dark=false)=>{
    e.face(a,b,y,top,dark?ink:pale,POLISHED)
    // Rooms see an opaque lining behind every solid panel.
    if(detail)e.back(a,b,y,top,dark?'#5b6062':'#d3ddd9',-.05)
  }
  if(kind==='high'){
    panel(y0,y5,true)
    sash(e,{a,b,y:y5,top:y6},c.open,detail)
    panel(y6,y8)
    return
  }
  if(kind==='low'){
    panel(y0,y2)
    sash(e,{a,b,y:y2,top:y3},c.open,detail)
    panel(y3,y8,true)
    return
  }
  panel(y0,y2);panel(y3,y4);panel(y6,y8)
  for(const [y,top,hidden] of [[y2,y3,false],[y4,y6,!!c.blind]] as [number,number,boolean][]){
    if(!film){
      e.face(a,b,y,top,hidden?'#b4c6c8':sight,hidden?POLISHED:GLASS)
      continue
    }
    film.face(a,b,y,top,'#8fa9b2',COATED_GLASS,-.01)
    if(hidden)e.block(a+.03,b-.03,y+.03,top-.03,-.15,-.138,blind,SANDED)
  }
}

function grid(e:Elevation,columns:Column[],caps:number[],detail:boolean){
  const lo=columns[0].a,hi=columns.at(-1)!.b
  for(const c of caps)e.block(c-.05,c+.05,y0-.02,y8,-.03,.25,silver,ALUMINUM)
  if(!detail){
    for(const y of [y2,y3,y4,y6])e.block(lo,hi,y-.035,y+.035,-.02,.05,silver,ALUMINUM)
    return
  }
  columns.forEach((c,i)=>{
    const next=columns[i+1]
    if(next&&!caps.some(q=>Math.abs(q-c.b)<.01)){
      // Pale panes run past a narrow column where it has no sash.
      const bottom=next.kind==='low'?y2:y0,top=c.kind==='high'?y6:y8
      e.block(c.b-.03,c.b+.03,bottom,top,-.05,.055,silver,ALUMINUM)
    }
    const {a,b,kind}=c
    const rails=kind==='wide'?[y2,y3,y4,y6]:kind==='high'?[y5,y6]:[y2,y3]
    for(const y of rails)e.block(a,b,y-.026,y+.026,-.045,.05,silver,ALUMINUM)
    // Open joints between panes that belong to the same tall panel.
    const joints=kind==='wide'?[y1,y7]:kind==='high'?[y2,y3,y4,y7]:[y1,y4,y6]
    for(const y of joints)e.face(a+.02,b-.02,y-.012,y+.012,'#4b5556',0,.004)
  })
  e.block(lo,hi,y0-.05,y0+.03,-.05,.06,silver,ALUMINUM)
}

// Two floors of rooms follow the corner behind the clear panes.
const roomBack=-18.2,roomSide=-15.6
export const ceilings=[7.3,11.3]
function rooms(s:Section){
  const u0=box.u+.12,v0=box.v+.12,u1=box.back-.12,v1=box.end-.1
  const back=new Elevation(s,'entry',roomBack),long=new Elevation(s,'walk',roomSide)
  const end=new Elevation(s,'entry',u1),near=new Elevation(s,'walk',v1)
  for(const [k,y] of [two,three].entries()){
    const top=ceilings[k]
    s.lid(u0,roomBack,v0,v1,y,'#8e8a82',SANDED)
    s.lid(roomBack,u1,v0,roomSide,y,'#8e8a82',SANDED)
    under(s,u0,roomBack,v0,v1,top,'#e6e3da')
    under(s,roomBack,u1,v0,roomSide,top,'#e6e3da')
    back.face(roomSide,box.end,y,top,white)
    long.face(roomBack,u1,y,top,white)
    end.face(v0,roomSide,y,top,white)
    near.face(balcony.u,roomBack,y,top,white)
    s.block(balcony.u-.04,balcony.u+.02,y,top,v1-.02,box.end-.004,silver,ALUMINUM)
    back.face(roomSide,v1,y,y+.92,'#a8714a',WOOD,.012)
    for(const v of [frontCaps[1],frontCaps[2]])s.block(u0+.1,roomBack,y,top,v-.06,v+.06,white)
    for(const i of [1,3,5])s.block(sideCaps[i]-.06,sideCaps[i]+.06,y,top,v0+.1,roomSide,white)
    for(const c of frontCaps)for(const d of [-1.6,.8])for(const u of [-22.4,-20.1])
      s.box(u,top-.012,c+d,1.2,.02,.6,'#f7f1df',LIGHT)
    for(const c of sideCaps)for(const v of [-18.9,-17])s.box(c+1.9,top-.012,v,.6,.02,1.2,'#f7f1df',LIGHT)
  }
}

// A single metal coping turns both corners. The terrace behind it is
// a metre lower, in the shade of the upper roof.
function crown(s:Section){
  const {u,v,inner,low,top}=coping,[a,b]=inner
  s.block(u,a,low,top,v,box.end+.4,silver,ALUMINUM)
  s.block(a,exitStair.u,low,top,v,b,silver,ALUMINUM)
  s.block(a,balcony.u,low,top,box.end-.3,box.end+.4,silver,ALUMINUM)
  s.lid(a,loft.u,b,box.end,four,'#9d998f',SANDED)
  s.lid(loft.u,exitStair.u,b,loft.v,four,'#9d998f',SANDED)
  new Elevation(s,'south',a).face(b,box.end,four,low,plaster,SANDED)
  new Elevation(s,'garden',b).face(a,box.back,four,low,plaster,SANDED)
  new Elevation(s,'walk',box.end-.3).face(a,balcony.u,four,low,plaster,SANDED)
}

// The top floor stands back behind the terrace. Only the heads of its
// windows show above the coping from the plaza.
function topFloor(s:Section,detail:boolean){
  const run=(e:Elevation,a:number,b:number)=>{
    const n=Math.round((b-a)/2.86),w=(b-a)/n,lo=four+.09,hi=soffit-.1
    e.face(a,b,four-.02,soffit,cream,SANDED)
    for(let i=0;i<n;i++)for(const d of [.1,1.5]){
      const h={a:a+i*w+d,b:a+i*w+d+1.25,y:lo,top:hi}
      e.face(h.a,h.b,h.y,h.top,'#7c939b',GLASS,.02)
      if(!detail)continue
      border(e,h,.05,silver,.05,.07)
      e.block(h.a,h.b,lo+2.55,lo+2.6,.02,.085,silver,ALUMINUM)
    }
  }
  run(new Elevation(s,'entry',loft.u),loft.v,box.end)
  run(new Elevation(s,'walk',loft.v),loft.u,exitStair.u)
  new Elevation(s,'garden',box.end).face(loft.u,balcony.back,four,soffit,cream,SANDED)
  new Elevation(s,'south',exitStair.u).face(loft.v,exitStair.back,four,soffit,cream,SANDED)
  for(const v of [-14.1,-1.25])s.box(-20.6,(four+soffit)/2,v,.78,soffit-four,.78,cream,SANDED)
}

export function contemporaryGlass(s:Section,film?:Section){
  const detail=!!film
  const parts:[side:'entry'|'walk'|'garden',plane:number,columns:Column[],caps:number[]][]=[
    ['entry',box.u,frontColumns(),frontCaps],
    ['walk',box.v,sideColumns(),sideCaps],
    ['garden',box.end,[{a:box.u,b:box.u+.65,kind:'low',open:ajar},{a:box.u+.65,b:balcony.u,kind:'wide'}],[]],
  ]
  for(const [side,plane,columns,caps] of parts){
    const e=new Elevation(s,side,plane)
    for(const c of columns)column(e,film&&new Elevation(film,side,plane),c)
    grid(e,columns,caps,detail)
  }
  for(const [u,v] of [[box.u,box.v],[box.u,box.end],[box.back-.05,box.v]])
    s.box(u,(y0+y8)/2,v,.17,y8-y0,.17,silver,ALUMINUM)
  crown(s)
  topFloor(s,detail)
  if(detail)rooms(s)
}
