import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDSTONE} from './mesh'
import type {XY} from './surveySites'
import {chalk,cream,fog,grey,plusMinus,towerRoof,white,zinc} from './socialPlan'
import {core,vent} from './socialTowerPlan'

// The flat roofs are red-brown in both aerial surveys.
export const roofRed='#97594b',wellRed='#8a5246'

type Point=[u:number,y:number,v:number]
// Fan of triangles turned towards a given direction, so that mirrored cores
// can share one outline.
function fan(s:Section,points:readonly Point[],[a,b,c]:Point,tint:string){
  const [o,...rest]=points
  for(let i=1;i<rest.length;i++){
    const p=rest[i-1],q=rest[i],[x,y,z]=p.map((k,j)=>k-o[j]),[d,e,f]=q.map((k,j)=>k-o[j])
    const out=(y*f-z*e)*a+(z*d-x*f)*b+(x*e-y*d)*c>0
    s.g.tri(s.at(...o),s.at(...(out?p:q)),s.at(...(out?q:p)),tint,SANDSTONE)
  }
}
function ring(s:Section,outer:readonly XY[],holes:readonly XY[][],y:number,tint:string,mode=0){
  const flat=(path:readonly XY[])=>path.flatMap(([u,v])=>{const p=s.at(u,y,v);return [p[0],p[2]]})
  s.g.cap(flat(outer),holes.map(flat),y,tint,mode)
}

// Three cores are open wells almost three metres deep; the southwest one is
// roofed just below its coping. Every coping falls outwards over half a
// metre, and the corner notches cut up through it almost to the crest.
export function coreCrowns(s:Section){
  const {ru,rv,cutU,cutV,edge,slope:w}=core,crest=core.top
  const notch=edge+(crest-edge)*Math.min(cutU,cutV)/w
  for(const side of plusMinus)for(const dir of plusMinus){
    const t=s.turn(side*core.u,dir*core.v),capped=side<0&&dir>0
    const at=(u:number,y:number,v:number):Point=>[u*side,y,v*dir]
    const x=ru-w,z=rv-w,c=ru-cutU
    const n=rv-cutV,up:Point=[0,1,0]
    fan(t,[at(-x,crest,z),at(-c,notch,n),at(-c,edge,rv),at(c,edge,rv),at(c,notch,n),at(x,crest,z)],up,chalk)
    fan(t,[at(-x,crest,-z),at(-ru,edge,-rv),at(c,edge,-rv),at(c,notch,-n),at(x,crest,-z)],up,chalk)
    fan(t,[at(x,crest,z),at(c,notch,n),at(ru,edge,n),at(ru,edge,-n),at(c,notch,-n),at(x,crest,-z)],up,chalk)
    fan(t,[at(-x,crest,z),at(-c,notch,n),at(-ru,edge,n),at(-ru,edge,-rv),at(-x,crest,-z)],up,chalk)
    // Wall above the coping edge inside each notch.
    for(const [i,j] of [[1,1],[1,-1],[-1,1]]){
      fan(t,[at(i*c,edge,j*rv),at(i*c,edge,j*n),at(i*c,notch,j*n)],[i*side,0,0],chalk)
      fan(t,[at(i*c,edge,j*n),at(i*ru,edge,j*n),at(i*c,notch,j*n)],[0,0,j*dir],chalk)
    }
    const y=crest,a=ru-core.wall,b=rv-core.wall,base=capped?core.cap:towerRoof+.034
    ring(t,[[-x,-z],[x,-z],[x,z],[-x,z]],[[[-a,-b],[a,-b],[a,b],[-a,b]]],y,white,SANDSTONE)
    t.lid(-a,a,-b,b,base,capped?roofRed:wellRed,MEMBRANE)
    for(let j=0;j<4;j++){
      const [w,d]=j%2?[b,a]:[a,b]
      t.turn(0,0,j*Math.PI/2).turn(0,-d).face(-w,w,base,y,0,cream,capped?0:SANDSTONE)
    }
  }
}

// The same round exhaust hood stands on the closed core and in both of the
// eastern wells. It is the highest point of the building on the southwest.
function exhaust(s:Section,u:number,v:number,y:number,top:number,detail:boolean){
  const r=vent.r,h=top-y,n=detail?18:8
  s.post(u,y,v,r*.8,h*.32,fog,n)
  s.post(u,y+h*.32,v,r*.72,h*.3,'#5b5c59',n,r*.72,detail?LOUVER:0)
  // Flared neck: the underside of the cap is seen from the street.
  s.post(u,y+h*.62,v,r*.72,h*.06,'#8d8e89',n,r)
  s.post(u,y+h*.68,v,r,h*.2,zinc,n)
  s.post(u,y+h*.88,v,r,h*.12,'#b4b5ae',n,r*.72)
  if(!detail)return
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9
    s.box(u+r*.8*Math.cos(a),y+h*.5,v+r*.8*Math.sin(a),.035,h*.38,.035,grey)
  }
}

export function towerPlant(s:Section,detail:boolean){
  const well=towerRoof+.034
  exhaust(s,vent.u,vent.v,core.cap,vent.top,detail)
  if(!detail)return
  exhaust(s,28.95,6.12,well,36.61,true)
  exhaust(s,28.95,-7.55,well,36.58,true)
  // White cabinet in the southeast well, low duct beside the northeast hood.
  s.block(31.05,32.1,well,35.98,4.85,5.9,'#dcdad0',ALUMINUM)
  s.box(31.575,36.0,5.375,1.11,.05,1.11,fog)
  s.block(29.7,31.05,well+.28,36.02,-6.72,-6.28,zinc,ALUMINUM)
  for(const u of [29.95,30.8])s.box(u,well+.15,-6.5,.08,.3,.4,grey)
  // Three connected units fill the northwest well.
  s.block(-29.45,-28.35,well,35.93,-8.25,-6.7,'#dcdad0',ALUMINUM)
  s.block(-30.9,-28.35,well+.2,36.34,-6.4,-5.5,'#c9c8bf',ALUMINUM)
  s.block(-32.1,-28.95,well,36.66,-5.45,-4.1,zinc,LOUVER)
  s.box(-30.525,36.68,-4.775,3.21,.05,1.41,'#c0beb4',ALUMINUM)
  for(const u of [-31.4,-30.4])s.post(u,36.7,-4.775,.42,.06,grey,14)
  // Braced pipe frame at the north parapet and two small roof boxes.
  const top=37.9,back=-8.42,front=-6.55
  for(const u of [21.75,23.75]){
    s.pipe([u,towerRoof,back],[u,top,back],.045,'#c9c8bf',7)
    s.pipe([u,top,back],[u,towerRoof,front],.04,'#c9c8bf',7)
    s.pipe([u,36.55,back],[u,36.55,-7.45],.032,'#c9c8bf',6)
  }
  s.pipe([21.75,top,back],[23.75,top,back],.045,'#c9c8bf',7)
  s.pipe([21.75,towerRoof+.09,back],[23.75,top,back],.03,'#c9c8bf',6)
  s.block(22.2,23,towerRoof,36.38,-6.45,-5.9,zinc,ALUMINUM)
  s.block(-.05,.95,towerRoof,35.72,-6.3,-5.55,zinc,ALUMINUM)
  // Small covers in the south roof strip, twelve feet apart.
  for(let k=-5;k<=7;k++)if(Math.abs(3.658*k)<25.5)s.post(3.658*k,towerRoof,7.6,.13,.05,'#4b423d',8,.1)
}
