import {ShapeUtils,Vector2} from 'three'
import {forkWalk,mallWalk} from './croulWalk'
import {bikeCourt,rimArc,walkGrade} from './croulMall'
import {Section} from './construction'
import {bearing,random} from './campus'
import {parkedBike} from './fixtures'
import {ALUMINUM,EXPOSED,MULCH,SANDED,shade,type Batch,type XYZ} from './mesh'
import {postLamp,stands} from './plazaGarden'
import type {Luminaire} from './siteField'
import type {Seat} from './streets'
import {croulGrid,metric,outlineAt,plan} from './surveySites'
import {courtyardTable,umbrella} from './terraceFurniture'
import {namePier,onGlass,south,west} from './croulPlan'
import {servicePen,croulYard} from './croulYard'
import {apron,bikePads,eastLevel,eastPad,hallLevel,mallEdge,onRim,padLevel,planter,seatPath,seatWall,slabs,
  southLevel,tables,terrace,terraceLevel,terracePlane,type Ground,type Slab} from './croulSite'

// The round terrace is a cool grey pour, set off from the cream walks by
// a charcoal rim. Its narrow saw cuts are darker than those on the pads.
export const paving='#cbc2b1',grey='#a09e97',band='#53524f',seam='#6f6c65'
const mulch='#6b4e39',joint='#8f8878'
const colours:Record<Ground,string>={walk:paving,terrace:grey,bed:mulch,bank:mulch,yard:grey}

function lay(s:Section,p:Slab){
  const flat=p.kind==='terrace'?(_u:number,v:number)=>terracePlane(v):p.level
  const at=p.path.map(([u,v])=>s.at(u,flat(u,v),v)),c=colours[p.kind]
  const m=p.kind==='bed'||p.kind==='bank'?MULCH:p.kind==='walk'?SANDED:EXPOSED
  if(p.kind==='bank'){
    // The toe follows the lane, so the slope twists along its length.
    const [[a,v],,[b,d]]=p.path,n=Math.ceil((b-a)/.76),q=(u:number,z:number)=>s.at(u,p.level(u,z),z)
    for(let i=0;i<n;i++){
      const l=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n
      s.g.quad(q(l,v),q(l,d),q(r,d),q(r,v),c,m)
    }
  }else for(const [i,j,k] of ShapeUtils.triangulateShape(p.path.map(([u,v])=>new Vector2(u,v)),[]))
    s.g.tri(at[k],at[j],at[i],c,m)
  s.edges(p.path,(t,_i,w)=>{
    const [u,v]=metric(s.grid,t.grid.x,t.grid.z)
    const [q,r]=metric(s.grid,...plan(t.grid,w,0))
    const a=flat(u,v),b=flat(q,r)
    s.g.quad(t.at(w,b-p.skirt,0),t.at(w,b,0),t.at(0,a,0),t.at(0,a-p.skirt,0),shade(c,.83),EXPOSED)
  })
}

// Saw cut or inlay on a sloped surface, a few millimetres above it.
function strip(s:Section,a:[number,number],b:[number,number],w:number,c:string,
    level:(u:number,v:number)=>number,h=.004,m=0){
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=-(b[1]-a[1])/l*w/2,z=(b[0]-a[0])/l*w/2
  const p=(u:number,v:number)=>s.at(u,level(u,v)+h,v)
  s.g.quad(p(a[0]-x,a[1]-z),p(a[0]+x,a[1]+z),p(b[0]+x,b[1]+z),p(b[0]-x,b[1]-z),c,m)
}

function roundTerrace(s:Section){
  const plane=(_u:number,v:number)=>terracePlane(v),{g}=s
  const at=(a:number,r:number,h:number)=>{
    const [u,v]=onRim(a,r)
    return s.at(u,terracePlane(v)+h,v)
  }
  // Perimeter band, laid as separate cast lengths with a fine edge strip.
  const angle=([u,v]:[number,number])=>Math.atan2(v-terrace.v,u-terrace.u)
  for(let i=1;i<rimArc.length;i++){
    const a=angle(rimArc[i-1]),b=angle(rimArc[i])
    for(const [near,far,c] of [[terrace.r-terrace.band,terrace.r-.07,band],[terrace.r-.07,terrace.r,'#817e77']] as const)
      g.quad(at(a,near,.006),at(b,near,.006),at(b,far,.006),at(a,far,.006),i%4?c:shade(c,.94),EXPOSED)
  }
  const inner=terrace.r-terrace.band
  for(let k=-3;k<=3;k++){
    const x=k*3.05+.52,h=Math.sqrt(inner*inner-x*x)
    strip(s,[terrace.u+x,terrace.v-h],[terrace.u+x,terrace.v+h],.014,seam,plane)
    strip(s,[terrace.u-h,terrace.v+x],[terrace.u+h,terrace.v+x],.014,seam,plane)
  }
  // The slope to the doors reaches the raised sill over four metres.
  const p=(d:number,q:number):XYZ=>{
    const [u,v]=onGlass(d,q)
    return s.at(u,terraceLevel(u,v)+.002,v)
  }
  for(let i=1;i<apron.stops.length;i++){
    const a=apron.stops[i-1]+(i===1?.001:0),b=apron.stops[i]-(i===apron.stops.length-1?.001:0)
    g.quad(p(b,0),p(a,0),p(a,apron.d-.001),p(b,apron.d-.001),grey,EXPOSED)
  }
  for(const {u,v,yaw,tint} of tables){
    const e=1.78,m=36,q=(a:number,r:number)=>{
      const x=u+r*Math.cos(a),z=v+r*Math.sin(a)
      return s.at(x,terraceLevel(x,z)+.007,z)
    }
    for(let i=0;i<m;i++){
      const a=i*2*Math.PI/m,b=(i+1)*2*Math.PI/m
      g.tri(q(0,0),q(b,e),q(a,e),tint,EXPOSED)
      g.quad(q(a,e),q(b,e),q(b,e+.08),q(a,e+.08),band)
    }
    const y=terraceLevel(u,v)
    courtyardTable(s,u,y,v,yaw,terraceLevel)
    umbrella(s,u,y,v,1.42,yaw+.19,'#24468f',0,false,2.63)
  }
}

function seating(s:Section,seats:Seat[]){
  const {from,to,near,far,top}=seatWall
  s.g.cap(outlineAt(s.grid,seatPath),[],top,'#bdb5a6',EXPOSED)
  s.edges(seatPath,(t,_i,w)=>{
    t.face(0,w,14.35,top-.09,-.035,'#a39b8d',EXPOSED)
    t.box(w/2,top-.045,-.04,w+.01,.09,.09,'#c2bbad',EXPOSED)
  })
  // Upright ribs articulate the face towards the terrace.
  for(let i=0;i<=17;i++){
    const a=from+(to-from)*(i+.5)/18,[u,v]=onRim(a,near-.005),t=s.turn(u,v,a+Math.PI/2)
    t.box(0,14.76,0,.07,.5,.06,'#b4ac9e',EXPOSED)
  }
  const [cx,cz]=plan(s.grid,terrace.u,terrace.v)
  for(const f of [.27,.73]){
    const [u,v]=onRim(from+(to-from)*f,(near+far)/2),[x,z]=plan(s.grid,u,v)
    seats.push({x,z,y:top-.486,yaw:bearing({x,z},{x:cx,z:cz})})
  }
}

// Agave attenuata: broad soft leaves, folded along a pale midrib.
function agave(s:Section,u:number,v:number,y:number,r:number,rng:()=>number){
  const n=19,turn=rng()*6.283
  for(let i=0;i<n;i++){
    const a=turn+i*2.39996,f=i/(n-1),lift=.18+1.06*f,len=r*(1-.36*f),w=len*(.155+.03*rng())
    const c=Math.cos(a),d=Math.sin(a),tone=shade('#8ea764',.78+.35*f+.09*rng())
    const p=(t:number,k:number,h=0)=>{
      const q=len*t*Math.cos(lift*(1-.52*t)),e=y+.07+len*t*Math.sin(lift*(1-.52*t))
      return s.at(u+c*q-d*k*w,e+h,v+d*q+c*k*w)
    }
    for(const k of [-1,1]){
      const edge=[p(.06,k*.45,.01),p(.52,k,.045),p(.8,k*.68,.03)],rib=[p(.05,0),p(.52,0),p(.8,0)]
      const tip=p(1,0,-.015)
      for(let j=0;j<2;j++){
        const q=[rib[j],rib[j+1],edge[j+1],edge[j]] as const
        s.g.quad(q[0],q[1],q[2],q[3],tone)
        s.g.quad(q[3],q[2],q[1],q[0],shade(tone,.8))
      }
      s.g.tri(rib[2],tip,edge[2],tone)
      s.g.tri(edge[2],tip,rib[2],shade(tone,.8))
    }
  }
}

const agaves=22
function roundPlanter(s:Section){
  const {u,v,r,wall,top,soil}=planter,n=44,{g}=s,rng=random(4171)
  const p=(a:number,d:number,y:number)=>s.at(u+d*Math.cos(a),y,v+d*Math.sin(a))
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,k='#8f8c84',e=.035
    g.quad(p(a,r,14.1),p(a,r,top-e),p(b,r,top-e),p(b,r,14.1),shade(k,.95+.05*(i%2)),EXPOSED)
    g.quad(p(a,r,top-e),p(a,r-e,top),p(b,r-e,top),p(b,r,top-e),k,EXPOSED)
    g.quad(p(a,r-wall,top),p(b,r-wall,top),p(b,r-e,top),p(a,r-e,top),'#a6a299',EXPOSED)
    g.quad(p(b,r-wall,soil-.1),p(b,r-wall,top),p(a,r-wall,top),p(a,r-wall,soil-.1),'#7b776f',EXPOSED)
    g.tri(p(0,0,soil),p(b,r-wall,soil),p(a,r-wall,soil),mulch,MULCH)
  }
  // The rosettes close over the soil and lean a little past the coping.
  for(let i=0;i<agaves;i++){
    const a=i*2.39996,d=.62+.98*Math.sqrt((i+.5)/agaves)
    agave(s,u+d*Math.cos(a),v+d*Math.sin(a),soil,.58+.2*rng(),rng)
  }
}

// One continuous black tube forms two arches and the dip between them.
function serpentine(s:Section,u:number,v:number,angle:number){
  const t=s.turn(u,v,angle),r=.27,h=.66,y=(x:number)=>eastLevel(u+x*Math.cos(angle),v+x*Math.sin(angle))+.02
  const path:[number,number][]=[[-3*r,0],[-3*r,h]]
  for(let i=1;i<=8;i++)path.push([-2*r-r*Math.cos(i*Math.PI/8),h+r*Math.sin(i*Math.PI/8)])
  for(let i=1;i<=8;i++)path.push([-r*Math.cos(i*Math.PI/8),h-.22-r*Math.sin(i*Math.PI/8)])
  for(let i=0;i<=8;i++)path.push([2*r-r*Math.cos(i*Math.PI/8),h+r*Math.sin(i*Math.PI/8)])
  path.push([3*r,0])
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i]
    t.pipe([a,y(0)+b,0],[c,y(0)+d,0],.027,'#24282a',8)
  }
  for(const x of [-3*r,3*r])t.box(x,y(x)+.008,0,.15,.02,.15,'#24282a',ALUMINUM)
}

function racks(s:Section){
  const tone=['#40607a','#8e3b31','#49544f','#c9c4b4','#36424b']
  const park=(u:number,v:number,yaw:number,i:number)=>{
    const [x,y,z]=s.at(u,hallLevel(u,v)!+.01,v)
    parkedBike(s.g,x,y,z,s.grid.angle+yaw,tone[i%tone.length])
  }
  for(const [k,p] of bikePads.entries()){
    const level=padLevel
    for(let v=p.v+1.46;v<mallEdge-.3;v+=1.46)strip(s,[p.a,v],[p.b,v],.012,joint,level)
    strip(s,[p.a,mallEdge],[p.b,mallEdge],.016,joint,level)
    if(!p.racks)continue
    const u=(p.a+p.b)/2,v=(p.v+mallEdge)/2,t=s.turn(u,v,Math.PI/2)
    stands(t,p.racks,.87,x=>level(u,v+x))
    for(const [i,j] of (k?[1,4]:[2,3,6]).entries())
      park(u+.24,v+(j-(p.racks-1)/2)*.87+.2,.09*(i%2?1:-1),i+k)
  }
  // Nine and ten ring shadows are unobstructed in the older aerial.
  for(const [k,{u,v,n}] of bikeCourt.racks.entries()){
    stands(s.turn(u,v),n,bikeCourt.pitch,x=>walkGrade(u+x,v))
    for(const [i,j] of (k?[2,7]:[3,4,7]).entries()){
      park(u+(j-(n-1)/2)*bikeCourt.pitch+.194,v+.232,Math.PI/2+.069*(i%2?1:-1),2*k+i)
    }
  }
  for(let u=eastPad.a+1.5;u<eastPad.b;u+=1.5)
    strip(s,[u,eastPad.v],[u,eastPad.d],.012,joint,(a,b)=>eastLevel(a,b)+.02)
  for(const [i,u] of [29.35,31.55,33.75].entries()){
    serpentine(s,u,-6.72,0)
    park(u-.31,-6.45,Math.PI/2+.07,i+1)
    if(i===1)park(u+.36,-6.5,Math.PI/2-.06,4)
  }
}

const lampSites=[{u:34.1,v:9.7},{u:8.6,v:27.4},{u:26.435,v:47.517}]
const lampLevel=({u,v}:{u:number,v:number})=>v>mallEdge?walkGrade(u,v):u>30?hallLevel(u,v)!:southLevel(u,v)
export const croulLights=():Luminaire[]=>lampSites.map(p=>{
  const [x,z]=plan(croulGrid,p.u,p.v)
  return {x,z,y:lampLevel(p)+3.464,reach:8.05,intensity:.67}
})

export function croulCourt(g:Batch,seats:Seat[]){
  const s=new Section(g,croulGrid)
  for(const p of slabs)lay(s,p)
  roundTerrace(s)
  mallWalk(s)
  forkWalk(s)
  seating(s,seats)
  roundPlanter(s)
  racks(s)
  croulYard(s)
  servicePen(s)
  for(const p of lampSites)postLamp(s.turn(p.u,p.v),lampLevel(p))
  // Concrete maintenance strip against the split-face base.
  for(const [a,b] of [[west-.42,-10],[-10,namePier.a]]){
    const y=(u:number)=>southLevel(u,20.2)+.03
    s.g.quad(s.at(a,y(a),south),s.at(a,y(a),south+.44),s.at(b,y(b),south+.44),s.at(b,y(b),south),paving,SANDED)
    s.g.quad(s.at(b,y(b)-.2,south+.44),s.at(b,y(b),south+.44),s.at(a,y(a),south+.44),s.at(a,y(a)-.2,south+.44),shade(paving,.85))
  }
}
