import type {Section} from './construction'
import {ALUMINUM,COATED_GLASS,GLASS,LIGHT,LOUVER,PERFORATED_STEEL,SANDED,shade,type Tint,type XYZ} from './mesh'
import {bands,cell,fascia,finDepth,kindOn,storeys,towerUnder,type Cell,type Column,type Side,type Span} from './middleTowerPlan'

export const precast='#cdb595',frameDark='#3b3c41',panelDark='#4c4d53',finDark='#2c2d32',soffitDark='#35363b'
export const paleRoof='#dcdbd5',roomWall='#d6cfc2',filmTint='#9db4b8',farGlass='#5f8294'
// Opening lights are painted by floor, from lime at the terrace to teal.
export const casementTints=['#d0d23c','#a9c03f','#5db3a0','#4aa6c0','#2f7390']

// A metal member without the faces its neighbours bury: posts leave out
// both ends, rails their ends and, against a backing, the rear.
export function towerBar(s:Section,l:number,r:number,y:number,top:number,d:number,front:number,c:Tint,run:'post'|'rail'|'trim',m=ALUMINUM){
  const p=s.at,g=s.g,ring=[[l,d],[r,d],[r,front],[l,front]]
  for(let i=run==='trim'?1:0;i<4;i++){
    if(run!=='post'&&i%2)continue
    const [u,v]=ring[i],[w,q]=ring[(i+1)%4]
    g.quad(p(u,y,v),p(u,top,v),p(w,top,q),p(w,y,q),c,m,-1,-1,.8)
  }
  if(run==='post')return
  g.quad(p(l,top,d),p(l,top,front),p(r,top,front),p(r,top,d),c,m,-1,-1)
  g.quad(p(l,y,d),p(r,y,d),p(r,y,front),p(l,y,front),shade(c,.66),0,-1,-1)
}
// One plane of a wing. q stays in the wing's own coordinate and d is
// measured outwards from the finished face.
export class TowerFace{
  readonly s:Section
  readonly film?:TowerFace
  readonly sign:number
  constructor(readonly base:Section,film:Section|undefined,readonly side:Side,readonly plane:number){
    const q=Math.PI/2
    this.s=side==='w'?base.turn(plane,0,q):side==='n'?base.turn(0,plane,2*q):
      side==='e'?base.turn(plane,0,-q):base.turn(0,plane)
    this.sign=side==='w'||side==='s'?1:-1
    if(film)this.film=new TowerFace(film,undefined,side,plane)
  }
  span(a:number,b:number):Span{return this.sign>0?[a,b]:[-b,-a]}
  at(q:number,y:number,d:number):XYZ{return this.s.at(this.sign*q,y,d)}
  face(a:number,b:number,y:number,top:number,c:Tint,m=0,d=0,n=1,rows=1){
    if(b-a<.004||top-y<.004)return
    // Even shading, so neighbouring cut pieces of one wall match.
    const [l,r]=this.span(a,b),p=this.s.at
    this.s.g.quad(p(r,y,d),p(r,top,d),p(l,top,d),p(l,y,d),c,m,n,rows)
  }
  back(a:number,b:number,y:number,top:number,c:Tint,m=0,d=0){
    if(b-a<.004||top-y<.004)return
    const [l,r]=this.span(a,b),p=this.s.at
    this.s.g.quad(p(l,y,d),p(l,top,d),p(r,top,d),p(r,y,d),c,m)
  }
  block(a:number,b:number,y:number,top:number,d:number,front:number,c:Tint,m=ALUMINUM){
    this.s.block(...this.span(a,b),y,top,d,front,c,m)
  }
  bar(a:number,b:number,y:number,top:number,d:number,front:number,c:Tint,run:'post'|'rail'|'trim',m=ALUMINUM){
    towerBar(this.s,...this.span(a,b),y,top,d,front,c,run,m)
  }
  lid(a:number,b:number,d:number,front:number,y:number,c:Tint,m=0){this.s.lid(...this.span(a,b),d,front,y,c,m)}
  under(a:number,b:number,d:number,front:number,y:number,c:Tint,m=0){
    const [l,r]=this.span(a,b),p=this.s.at
    this.s.g.quad(p(l,y,d),p(r,y,d),p(r,y,front),p(l,y,front),c,m)
  }
  // A triangle wound to face the point `d` metres in front of the wall.
  tri(a:XYZ,b:XYZ,c:XYZ,tint:Tint,m=0){
    const p=[a,b,c].map(([q,y,d])=>this.s.at(this.sign*q,y,d))
    if(this.sign>0)this.s.g.tri(p[0],p[1],p[2],tint,m)
    else this.s.g.tri(p[0],p[2],p[1],tint,m)
  }
}

export type Gap={a:number,b:number,y:number,top:number}
// A wall sheet with rectangular openings left out.
export function towerPierce(e:TowerFace,a:number,b:number,y:number,top:number,gaps:Gap[],c:Tint=precast,m=SANDED,d=0){
  const cuts=[...new Set([a,b,...gaps.flatMap(h=>[h.a,h.b])])].filter(q=>q>=a&&q<=b).sort((p,q)=>p-q)
  for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],r=cuts[i]
    let q=y
    for(const h of gaps.filter(h=>h.a<=l+.001&&h.b>=r-.001).sort((p,q)=>p.y-q.y)){
      e.face(l,r,q,Math.min(top,h.y),c,m,d)
      q=Math.max(q,h.top)
    }
    e.face(l,r,q,top,c,m,d)
  }
}
export function towerReveal(e:TowerFace,h:Gap,depth:number,c:Tint=precast,m=SANDED,sill=true){
  const [l,r]=e.span(h.a,h.b),{y,top}=h,p=e.s.at,g=e.s.g
  g.quad(p(l,y,-depth),p(l,top,-depth),p(l,top,0),p(l,y,0),c,m)
  g.quad(p(r,y,0),p(r,top,0),p(r,top,-depth),p(r,y,-depth),c,m)
  e.under(h.a,h.b,-depth,0,top,shade(c,.8),m)
  if(sill)e.lid(h.a,h.b,-depth,0,y,c,m)
}

// A lapped fold in the precast. The sheet leans out by `d` along a level
// lip and runs back into the wall at both ends and at the top. Its normals
// turn slowly, so only the lip draws a line on the wall.
export function crease(e:TowerFace,a:number,b:number,y:number,h=1,d=.055,peak=(a+b)/2){
  const l:XYZ=[a,y,0],r:XYZ=[b,y,0],p:XYZ=[peak,y,d]
  const o=e.at(peak,y,0),out=e.at(peak,y,1),flat:XYZ=[out[0]-o[0],0,out[2]-o[2]]
  const k=d/h,len=Math.hypot(1,k),lean:XYZ=[flat[0]/len,k/len,flat[2]/len]
  const half=(from:number,to:number)=>{
    // Corners run right, right, left, left as seen from outside.
    const [u,v]=(from<to)===(e.sign>0)?[to,from]:[from,to],deep=(q:number)=>q===peak?d:0
    e.s.g.smoothPanel([e.at(u,y,deep(u)),e.at(u,y+h,0),e.at(v,y+h,0),e.at(v,y,deep(v))],
      [deep(u)?lean:flat,flat,flat,deep(v)?lean:flat],precast,SANDED,0,0,1,1)
  }
  if(peak-a>.02)half(a,peak)
  if(b-peak>.02)half(peak,b)
  e.tri(l,r,p,shade(precast,.6),SANDED)
}

// A room behind near glazing. A side wall starts at the given depth, so
// a glazed return in front of it stays clear.
export type RoomSides={low?:number|false,high?:number|false}
export function towerRoom(e:TowerFace,a:number,b:number,y:number,top:number,front:number,depth:number,
  {low=front,high=front}:RoomSides={},wall:Tint=roomWall,lamp=true){
  const far=front-depth,g=e.s.g
  e.face(a,b,y,top,wall,0,far)
  const side=(q:number,turn:number,near:number)=>{
    const m=e.at(q,y,far),n=e.at(q,top,far),d=e.at(q,top,near),f=e.at(q,y,near)
    if(turn===e.sign)g.quad(m,n,d,f,wall)
    else g.quad(f,d,n,m,wall)
  }
  if(low!==false)side(a,1,low)
  if(high!==false)side(b,-1,high)
  e.lid(a,b,far,front,y,'#8f8472',SANDED)
  e.under(a,b,far,front,top,'#ece8df')
  if(!lamp)return
  const q=(a+b)/2,z=front-Math.min(1.5,depth/2)
  e.block(q-.22,q+.22,top-.05,top-.012,z-.22,z+.22,'#fff0d2',LIGHT)
}

// Repeatable, irregular choices for blinds and open lights.
export function chance(key:string,i:number,j:number){
  let h=2166136261
  for(const c of key+'/'+i+'/'+j)h=Math.imul(h^c.charCodeAt(0),16777619)
  h=Math.imul(h^h>>>13,1540483477)
  return ((h^h>>>15)>>>0)/4294967296
}

export const pane=-.1
const deep=-.15
export type Curtain={
  name:string,a:number,b:number,columns:Column[]
  // Window kinds for one floor, when they do not follow the pair rule.
  kinds?:(floor:number)=>Cell[]
  // Photographed open lights as [floor,column]. Others follow a sparse rule.
  open?:[number,number][]
  // Skip the lowest or highest frame where another member closes it.
  roofBand?:boolean,ajar?:number,ends?:boolean
}
export const floorTop=(floor:number)=>floor<storeys-1?bands[floor]+cell.top:fascia
export const glassFoot=(floor:number)=>bands[floor]+cell.glass

function swing(e:TowerFace,c:Column,floor:number,y:number,top:number,angle:number){
  // The hinge side stands clear of a blade beside it.
  const gap=.07,hinge=e.sign*(c.b-gap),dir=-e.sign,w=c.b-c.a-gap-.045
  const turn=Math.atan2(Math.sin(angle),dir*Math.cos(angle)),tint=casementTints[floor],f=.055
  const t=e.s.turn(hinge,-.02,turn)
  if(e.film){
    for(const q of [0,w-f])t.block(q,q+f,y,top,-.026,.026,tint,ALUMINUM)
    for(const h of [y,top-f])towerBar(t,f,w-f,h,h+f,-.026,.026,tint,'rail')
    const g=e.film.s.turn(hinge,-.02,turn),p=g.at
    g.face(f,w-f,y+f,top-f,.006,filmTint,COATED_GLASS)
    g.g.quad(p(f,y+f,-.006),p(f,top-f,-.006),p(w-f,top-f,-.006),p(w-f,y+f,-.006),filmTint,COATED_GLASS)
    return
  }
  t.block(0,w,y,top,-.012,.012,tint,ALUMINUM)
  for(const d of [-.034,.034]){
    const p=t.at,q=[p(f,y+f,d),p(f,top-f,d),p(w-f,top-f,d),p(w-f,y+f,d)] as const
    if(d<0)t.g.quad(q[0],q[1],q[2],q[3],farGlass,GLASS)
    else t.g.quad(q[3],q[2],q[1],q[0],farGlass,GLASS)
  }
}
function casement(e:TowerFace,c:Column,floor:number,y:number,top:number){
  const w=.06,tint=casementTints[floor],l=c.a+.045,r=c.b-.045
  if(e.film){
    for(const q of [l,r-w])e.bar(q,q+w,y,top,deep+.04,-.045,tint,'post')
    for(const h of [y,top-w])e.bar(l+w,r-w,h,h+w,deep+.04,-.045,tint,'rail')
    return
  }
  for(const q of [l,r-w])e.face(q,q+w,y,top,tint,ALUMINUM,-.05)
  for(const h of [y,top-w])e.face(l+w,r-w,h,h+w,tint,ALUMINUM,-.05)
}

// Five floors of framed glazing between one pair of end frames.
export function curtain(e:TowerFace,o:Curtain){
  const {name,a,b,columns,ajar=.13}=o,near=!!e.film
  const first=columns[0].a,last=columns.at(-1)!.b
  const foot=glassFoot(0),crown=fascia
  // Vertical members run past the floors behind the spandrel bands.
  if(first-a>.01)e.bar(a,first,foot,crown,deep,-.006,frameDark,'post')
  if(b-last>.01)e.bar(last,b,foot,crown,deep,-.006,frameDark,'post')
  for(let i=1;i<columns.length;i++){
    const l=columns[i-1].b,r=columns[i].a
    const w=Math.max(.04,(r-l)/2),q=(l+r)/2
    if(near)e.bar(q-w,q+w,foot,crown,deep,-.016,frameDark,'post')
    else e.face(q-w,q+w,foot,crown,frameDark,ALUMINUM,-.016)
  }
  for(let floor=0;floor<storeys;floor++){
    const c=bands[floor],y=glassFoot(floor),top=floorTop(floor),head=c+cell.head,sill=c+cell.rail
    e.block(a,b,floor?bands[floor]-storeyDrop:towerUnder,y,deep-.01,0,frameDark)
    if(near){
      // A narrow outer lip divides each spandrel into two shallow planes.
      e.bar(a+.01,b-.01,y-.075,y-.03,0,.03,frameDark,'trim')
      e.bar(first,last,head-.035,head+.035,deep,-.022,frameDark,'rail')
    }else e.face(first,last,head-.035,head+.035,frameDark,ALUMINUM,-.022)
    const kinds=o.kinds?.(floor)??columns.map(k=>kindOn(k.kind,floor))
    // From afar one sheet runs behind the mullions and the forward panels.
    if(!near)e.face(first,last,y,top,farGlass,GLASS,pane,columns.length)
    for(const [i,k] of columns.entries()){
      const kind=kinds[i],{a:l,b:r}=k
      if(kind==='p'){
        e.face(l,r,y,head,panelDark,ALUMINUM,-.045)
        if(near){
          e.back(l,r,y,head,'#c9c4b9',0,-.13)
          e.film!.face(l,r,head,top,filmTint,COATED_GLASS,pane)
        }
        continue
      }
      const opening=kind==='o'||kind==='v',open=opening&&(o.open?.some(([f,q])=>f===floor&&q===i)??chance(name,floor,i)<ajar)
      if(kind!=='f'){
        if(near)e.bar(l,r,sill-.035,sill+.035,deep,-.028,frameDark,'rail')
        else e.face(l,r,sill-.035,sill+.035,frameDark,ALUMINUM,-.028)
      }
      if(kind==='v'){
        e.face(l,r,head,top,'#54555a',LOUVER,-.05,1,1)
        if(near)e.back(l,r,head,top,'#4b4c50',0,-.12)
      }
      if(opening){
        if(open)swing(e,k,floor,sill+.05,head-.05,1.22+.34*chance(name,floor,i+31))
        else casement(e,k,floor,sill+.04,head-.04)
      }
      if(!near){
        if(open)e.face(l,r,sill,head,'#23282b',0,pane+.03)
        continue
      }
      const film=e.film!
      if(kind==='f')film.face(l,r,y,head,filmTint,COATED_GLASS,pane)
      else{
        film.face(l,r,y,sill,filmTint,COATED_GLASS,pane)
        if(!open)film.face(l,r,sill,head,filmTint,COATED_GLASS,pane)
      }
      if(kind!=='v')film.face(l,r,head,top,filmTint,COATED_GLASS,pane)
      // Roller blinds, drawn to different heights.
      const drop=chance(name,floor,i+7)
      if(!open&&drop<.42){
        const low=head-.3-(head-y-.45)*(drop/.42)
        e.face(l+.05,r-.05,low,head,'#cfcabd',0,-.19)
        e.back(l+.05,r-.05,low,head,'#cfcabd',0,-.194)
      }
    }
  }
  if(o.roofBand!==false)e.block(a,b,crown,36.5,deep-.01,0,frameDark)
}
const storeyDrop=.17

// Perforated blades and awnings are folded plate with a slim edge.
export function fin(e:TowerFace,q:number,floor:number){
  const y=glassFoot(floor)+.01,top=bands[floor]+cell.head
  if(!e.film)return e.block(q-.025,q+.025,y,top,.002,finDepth,finDark,PERFORATED_STEEL)
  // The sheet stays inside its frame.
  e.block(q-.022,q+.022,y+.01,top-.01,.012,finDepth-.012,finDark,PERFORATED_STEEL)
  for(const d of [.002,finDepth-.03])e.block(q-.034,q+.034,y-.004,top+.004,d,d+.03,finDark)
  for(const h of [y-.004,top-.026])e.block(q-.032,q+.032,h,h+.03,.034,finDepth-.03,finDark)
}
export function awning(e:TowerFace,[a,b]:Span,floor:number,depth:number){
  const y=bands[floor]+cell.head+.04
  if(!e.film)return e.block(a,b,y,y+.035,.002,depth,finDark,PERFORATED_STEEL)
  e.block(a+.01,b-.01,y,y+.03,.012,depth-.01,finDark,PERFORATED_STEEL)
  e.block(a-.01,b+.01,y-.03,y+.045,depth-.02,depth+.012,finDark)
  for(const q of [a,b-.03])e.block(q,q+.03,y-.028,y+.043,.002,depth-.02,finDark)
}
