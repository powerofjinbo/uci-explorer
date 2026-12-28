import type {Section} from './construction'
import {ALUMINUM,GLASS,SANDED} from './mesh'
import {cream,deep,floors,footing,frame,glass,grout,head,pitch,seam,shadow,tan,unit} from './reinesPlan'

export type Crown={from:number,to:number,y:number,top:number,band?:number}
export type Elevation={
  length:number
  roof:number                                   // top of the highest spandrel
  storeys:{floor:number,at:number[],tall?:boolean}[]
  crowns:Crown[]                                // parapets and flush screens
  ends?:[number,number]                         // returns of the bands
  bottom?:number
  first?:number                                 // lowest spandrel, by floor index
  joints?:number[]
}
const half={opening:.66,frame:.815,sill:.955,top:2.255}
const reveal=-.245,proud=.018

// Square punched light in a cast surround. The reveals are open geometry
// with the pane at their back, so nothing passes through the wall plane.
export function punched(s:Section,x:number,floor:number,detail:boolean,tall=false) {
  const {g,at}=s
  const l=x-half.opening,r=x+half.opening
  const y=floor+(tall?.07:half.sill),t=floor+(tall?head-.012:half.top)
  const back=tall?-.42:reveal
  const edge=half.frame-half.opening
  const L=l-edge,R=r+edge,B=tall?y:y-edge,H=tall?t:t+edge
  s.face(L,l,B,H,proud,deep,SANDED)
  s.face(r,R,B,H,proud,deep,SANDED)
  if(!tall){
    s.face(l,r,B,y,proud,deep,SANDED)
    s.face(l,r,t,H,proud,deep,SANDED)
  }
  s.lid(l,r,back,proud,y,cream,SANDED)
  g.quad(at(l,t,back),at(r,t,back),at(r,t,proud),at(l,t,proud),deep,SANDED)
  g.quad(at(l,y,back),at(l,t,back),at(l,t,proud),at(l,y,proud),cream,SANDED)
  g.quad(at(r,y,proud),at(r,t,proud),at(r,t,back),at(r,y,back),cream,SANDED)
  s.face(l,r,y,t,back,glass,GLASS)
  if(!detail)return
  // The surround stands just proud of the panel on all four sides.
  if(!tall)s.lid(L,R,0,proud,H,cream,SANDED)
  g.quad(at(L,B,0),at(L,B,proud),at(L,H,proud),at(L,H,0),cream,SANDED)
  g.quad(at(R,B,proud),at(R,B,0),at(R,H,0),at(R,H,proud),cream,SANDED)
  for(const u of [l+.024,r-.024])s.box(u,(y+t)/2,back+.03,.048,t-y,.06,frame,ALUMINUM)
  for(const h of [y+.024,t-.024])s.box(x,h,back+.03,2*half.opening,.048,.06,frame,ALUMINUM)
  if(tall)s.box(x,floor+.86,back+.032,2*half.opening,.055,.064,frame,ALUMINUM)
}

export function elevation(s:Section,e:Elevation,detail:boolean) {
  const {length:L}=e,[a,b]=e.ends??[.045,.045]
  const bottom=e.bottom??footing
  // A continuous inner leaf closes every hairline between the panels.
  s.face(.05,L-.05,bottom,e.roof,-.47,shadow)
  let from=bottom
  for(const storey of e.storeys){
    const {floor,at:list,tall}=storey
    const top=floor+head
    if(list.length){
      const y=tall?floor+.07:floor+half.sill-.155,h=tall?top:floor+half.top+.155
      s.face(0,L,from,y,0,tan,SANDED)
      if(h<top)s.face(0,L,h,top,0,tan,SANDED)
      let u=0
      for(const x of [...list].sort((p,q)=>p-q)){
        s.face(u,x-half.frame,y,h,0,tan,SANDED)
        punched(s,x,floor,detail,tall)
        u=x+half.frame
      }
      s.face(u,L,y,h,0,tan,SANDED)
    }else s.face(0,L,from,top,0,tan,SANDED)
    s.block(-a,L+b,top,Math.min(floor+pitch,e.roof),-.22,.045,cream,SANDED)
    from=floor+pitch
  }
  if(detail){
    const joints=e.joints??panelJoints(e.storeys.find(q=>q.at.length)?.at??[],L)
    const lowest=e.storeys[0].floor
    for(const x of joints){
      s.face(x-.011,x+.011,bottom,e.roof,.006,seam)
      for(const f of floors)if(f>=lowest&&f+pitch<=e.roof+.05)
        s.face(x-.009,x+.009,f+head,f+pitch,.051,grout)
    }
  }
  for(const c of e.crowns)crown(s,c,L,a,b,detail)
}
// Vertical panel joints fall half way between the windows.
export function panelJoints(at:number[],L:number) {
  if(!at.length)return Array.from({length:Math.max(0,Math.ceil(L/unit)-1)},(_,i)=>(i+1)*L/Math.ceil(L/unit))
  const list=[...at].sort((p,q)=>p-q)
  const out=list.slice(1).map((x,i)=>(x+list[i])/2)
  const lead=list[0]-unit/2,tail=list[list.length-1]+unit/2
  if(lead>.4)out.unshift(lead)
  if(tail<L-.4)out.push(tail)
  return out
}
function crown(s:Section,c:Crown,L:number,a:number,b:number,detail:boolean) {
  const u=c.from<=0?-a:c.from,w=c.to>=L?L+b:c.to
  if(c.band===undefined){
    // The upper spandrel runs on into a low parapet.
    s.block(u,w,c.y,c.top,-.36,.045,cream,SANDED)
    s.block(u-.012,w+.012,c.top-.05,c.top+.012,-.39,.07,cream,SANDED)
    if(detail)s.face(u,w,c.top-.36,c.top-.335,.051,grout)
    return
  }
  s.block(Math.max(0,c.from),Math.min(L,c.to),c.y,c.band,-.36,0,tan,SANDED)
  s.block(u,w,c.band,c.top,-.38,.045,cream,SANDED)
  s.block(u-.012,w+.012,c.top-.05,c.top+.012,-.41,.07,cream,SANDED)
  if(!detail)return
  const n=Math.max(1,Math.round((c.to-c.from)/unit))
  for(let i=1;i<n;i++){
    const x=c.from+(c.to-c.from)*i/n
    s.face(x-.011,x+.011,c.y,c.band,.006,seam)
    if(c.top-c.band>.8)s.face(x-.009,x+.009,c.band,c.top-.06,.051,grout)
  }
  if(c.top-c.band>.8)s.face(u,w,c.top-.36,c.top-.335,.051,grout)
}
