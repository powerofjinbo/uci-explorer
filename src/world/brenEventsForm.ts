import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {GatewayLine,GatewayShell} from './gatewayHumanitiesShell'
import {ALUMINUM,GLASS,MEMBRANE,SANDED,shade,type Tint,type XYZ} from './mesh'
import type {XY} from './surveySites'

// Colours are averaged from the sunlit parts of the photographs.
export const ivory='#ead8b1',ochre='#d8b266',rose='#dcc6a4',coping='#efdfb6',strip='#a9aaa7'
export const metal='#33435b',glass='#1f2a33',film='#8ea4ac',red='#a2524a',deckRed='#964842',white='#eef0f2'
export const concrete='#b3aea2',plaster='#d9ceb8'

// Section surfaces are given in (u,y,v). The outward direction decides the
// winding, so the callers never have to think about it.
export function sheet(s:Section,q:[XYZ,XYZ,XYZ,XYZ],out:XYZ,c:Tint,m=SANDED,n=1,rows=1){
  const [a,b,d]=q,e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]]
  // Local axes (u,y,v) are right handed like the scene's (x,y,z).
  const dot=(e[1]*f[2]-e[2]*f[1])*out[0]+(e[2]*f[0]-e[0]*f[2])*out[1]+(e[0]*f[1]-e[1]*f[0])*out[2]
  const [i,j,k,l]=(dot>=0?q:[q[3],q[2],q[1],q[0]]).map(p=>s.at(...p))
  s.g.quad(i,j,k,l,c,m,n,rows)
}
function fill(path:XY[],holes:XY[][],put:(a:XY,b:XY,c:XY)=>void){
  const vec=(p:XY[])=>p.map(([x,y])=>new Vector2(x,y))
  const outer=ShapeUtils.area(vec(path))>0?path:path.slice().reverse()
  const cuts=holes.map(h=>ShapeUtils.area(vec(h))<0?h:h.slice().reverse()),all=[...outer,...cuts.flat()]
  for(const [a,b,c] of ShapeUtils.triangulateShape(vec(outer),cuts.map(vec)))put(all[a],all[b],all[c])
}
// A floor, roof or soffit whose height may vary across the plan.
export function plate(s:Section,path:XY[],y:number|((u:number,v:number)=>number),c:Tint,m=MEMBRANE,up=true,holes:XY[][]=[]){
  const h=typeof y==='number'?()=>y:y
  fill(path,holes,(a,b,d)=>{
    const [i,j,k]=[a,b,d].map(([u,v])=>s.at(u,h(u,v),v))
    if(up)s.g.tri(k,j,i,c,m)
    else s.g.tri(i,j,k,c,m)
  })
}
// An upright sheet of any outline in the plane u=const, given as (v,y).
export function gable(s:Section,u:number,path:XY[],side:-1|1,c:Tint,m=SANDED){
  fill(path,[],(a,b,d)=>{
    const [i,j,k]=[a,b,d].map(([v,y])=>s.at(u,y,v))
    if(side<0)s.g.tri(i,j,k,c,m)
    else s.g.tri(k,j,i,c,m)
  })
}
// Part of a simple plan polygon between two values of v.
export function between(path:XY[],lo:number,hi:number):XY[]{
  const half=(p:XY[],at:number,sign:number)=>{
    const out:XY[]=[]
    for(const [i,a] of p.entries()){
      const b=p[(i+1)%p.length],da=(a[1]-at)*sign,db=(b[1]-at)*sign
      if(da>=0)out.push(a)
      if((da>0&&db<0)||(da<0&&db>0))out.push([a[0]+(b[0]-a[0])*da/(da-db),at])
    }
    return out
  }
  return half(half(path,lo,1),hi,-1)
}
// Painted walls keep every point of the rounded corners and share their
// normals, so the wide curves carry one continuous shade.
export const brenEventsGrain=(detail:boolean)=>detail?.1:.45
class RoundedShell extends GatewayShell {
  override face(a:number,b:number,lo:number,hi:number,off:number,c:Tint,m=SANDED,tile=0,rows=1){
    if(tile)return super.face(a,b,lo,hi,off,c,m,tile,rows)
    if(b-a<.002||hi-lo<.002)return
    const {line,s}=this,x=line.cuts(a,b,brenEventsGrain(this.detail)),{c:p,s:q}=s.grid
    const normal=(t:number):XYZ=>{const [u,v]=line.normal(t);return [p*u-q*v,0,q*u+p*v]}
    for(let i=1;i<x.length;i++){
      const [l,r]=[x[i-1],x[i]],n=normal(l+1e-5),k=normal(r-1e-5)
      s.g.smoothPanel([this.at(r,lo,off),this.at(r,hi,off),this.at(l,hi,off),this.at(l,lo,off)],[k,k,n,n],c,m,0,0,1,1)
    }
  }
  override deck(a:number,b:number,back:number,front:number,y:number,c:Tint,m=SANDED,up=true){
    if(b-a<.002||front-back<.002)return
    const x=this.line.cuts(a,b,brenEventsGrain(this.detail))
    for(let i=1;i<x.length;i++){
      const [l,r]=[x[i-1],x[i]],q=[this.at(l,y,back),this.at(l,y,front),this.at(r,y,front),this.at(r,y,back)]
      if(!up)q.reverse()
      this.s.g.quad(q[0],q[1],q[2],q[3],c,m,r-l,front-back)
    }
  }
}
export const shell=(s:Section,path:XY[],detail:boolean):GatewayShell=>new RoundedShell(s,new GatewayLine(path),detail)

export type Opening={a:number,b:number,lo:number,hi:number}
// Painted stucco. The base, the metal strip and the wall above follow the
// same datum on every elevation. Openings are left out of the sheet.
export function stucco(e:GatewayShell,a:number,b:number,lo:number,hi:number,band:number,upper:Tint=ivory,holes:Opening[]=[],second?:number){
  const cuts=[...new Set([a,b,...holes.flatMap(h=>[h.a,h.b])].filter(t=>t>=a&&t<=b))].sort((x,y)=>x-y)
  const paint=(l:number,r:number,y:number,h:number)=>{
    if(y<band)e.face(l,r,y,Math.min(h,band),0,ochre)
    if(h>band)e.face(l,r,Math.max(y,band),h,0,upper)
  }
  for(let i=1;i<cuts.length;i++){
    const [l,r]=[cuts[i-1],cuts[i]],mid=(l+r)/2
    const here=holes.filter(h=>h.a<mid&&h.b>mid).sort((x,y)=>x.lo-y.lo)
    let y=lo
    for(const h of here){
      if(h.lo>y+.001)paint(l,r,y,h.lo)
      y=Math.max(y,h.hi)
    }
    if(hi>y+.001)paint(l,r,y,hi)
    if(!e.detail)continue
    for(const at of second===undefined?[band]:[band,second])
      if(at>lo&&at<hi&&!here.some(h=>h.lo<at+.03&&h.hi>at-.03))e.bar(l,r,at-.032,at+.032,-.01,.014,strip,ALUMINUM,false)
  }
}
export function joints(e:GatewayShell,at:number[],lo:number,hi:number,c:Tint='#8d8164'){
  if(e.detail)for(const t of at)e.chord(t-.009,t+.009,lo,hi,.004,c)
}
// The same strip as a wall face, seen from inside the building.
export function rear(e:GatewayShell,a:number,b:number,lo:number,hi:number,off:number,c:Tint,m=SANDED){
  const x=e.line.cuts(a,b,brenEventsGrain(e.detail))
  for(let i=1;i<x.length;i++)e.s.g.quad(e.at(x[i-1],lo,off),e.at(x[i-1],hi,off),e.at(x[i],hi,off),e.at(x[i],lo,off),c,m)
}
// Parapet: inner face, cap and the thin metal lip along its outer edge.
export function parapet(e:GatewayShell,a:number,b:number,roof:number,top:number,w=.3){
  const lip=e.detail?.035:0
  e.deck(a,b,-w,lip,top,coping)
  e.face(a,b,top-.1,top,lip,coping)
  rear(e,a,b,roof,top,-w,shade(coping,.93))
  if(e.detail)e.deck(a,b,0,.035,top-.1,shade(coping,.7),SANDED,false)
}

// Window or storefront in a reveal: mullions at the given stations, then
// transoms, clear panes in front of a shallow room or one opaque sheet.
export function glazed(e:GatewayShell,f:GatewayShell|undefined,stops:number[],rails:number[],deep:number,options:{reveal?:Tint,sill?:Tint,room?:number,floor?:number,ends?:[boolean,boolean]}={}){
  const a=stops[0],b=stops[stops.length-1],lo=rails[0],hi=rails[rails.length-1],{reveal=ivory,sill=ochre,room=0,floor=lo,ends=[true,true]}=options
  if(deep>0){
    if(ends[0])e.cheek(a,-deep,0,lo,hi,1,reveal)
    if(ends[1])e.cheek(b,-deep,0,lo,hi,-1,reveal)
    e.deck(a,b,-deep,0,hi,shade(reveal,.8),SANDED,false)
    e.deck(a,b,-deep,0,lo,sill)
  }
  if(!f){
    e.face(a,b,lo,hi,-deep,glass,GLASS,2.1)
    return
  }
  for(let i=1;i<stops.length;i++){
    const c=e.line.cuts(stops[i-1],stops[i],brenEventsGrain(true))
    for(let k=1;k<c.length;k++)for(let j=1;j<rails.length;j++)f.chord(c[k-1],c[k],rails[j-1],rails[j],-deep,film,GLASS)
  }
  for(const [i,t] of stops.entries())e.stud(t+(i===0?.03:i===stops.length-1?-.03:0),.06,lo,hi,-deep-.07,-deep+.04,metal,ALUMINUM)
  for(const [j,y] of rails.entries()){
    const at=y+(j===0?.03:j===rails.length-1?-.03:0)
    e.bar(a,b,at-.03,at+.03,-deep-.06,-deep+.035,metal,ALUMINUM,false)
    rear(e,a,b,at-.03,at+.03,-deep-.06,metal,ALUMINUM)
  }
  if(room)interior(e,a,b,floor,hi+.12,deep,deep+room)
}
// Plain room behind clear glass: floor, ceiling, back and end walls.
export function interior(e:GatewayShell,a:number,b:number,lo:number,hi:number,front:number,back:number){
  e.deck(a,b,-back,-front,lo,'#55534f')
  e.deck(a,b,-back,-front,hi,'#d9d6cc',SANDED,false)
  e.face(a,b,lo,hi,-back,plaster)
  e.cheek(a+.02,-back,-front,lo,hi,1,plaster)
  e.cheek(b-.02,-back,-front,lo,hi,-1,plaster)
}
