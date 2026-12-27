import {ShapeUtils,Vector2} from 'three'
import type {Inscriptions} from './craft'
import {Section} from './construction'
import {CONCRETE,GLASS,MEMBRANE,SANDSTONE,type Batch,type Tint} from './mesh'
import {gatewayHumanitiesGrid} from './surveySites'
import {bandTop,dock,fourthNorth,fourthSouth,fourthTop,hallOutline,mainRoof,parapet,roofs,thirdNorth,thirdTop,
  wellNorth,wellSouth,type GatewayPoint} from './gatewayHumanitiesPlan'

type P=GatewayPoint
const stone='#c39a6c',concrete='#a39a8c',membrane='#e9e7e1'

// First massing: measured roof plates over the storeys below them.
function plate(s:Section,path:P[],holes:P[][],lo:number,hi:number,flat:number,wall:Tint,finish:number){
  const g=s.g,p=s.at
  for(const [ring,sign] of [[path,1],...holes.map(h=>[h,-1])] as [P[],number][]){
    const turn=ShapeUtils.area(ring.map(q=>new Vector2(...q)))*sign>0
    for(let i=0;i<ring.length;i++){
      const a=ring[turn?i:(i+1)%ring.length],b=ring[turn?(i+1)%ring.length:i]
      const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.4))
      g.quad(p(a[0],lo,a[1]),p(a[0],hi,a[1]),p(b[0],hi,b[1]),p(b[0],lo,b[1]),wall,finish,n,1)
    }
  }
  const faces=ShapeUtils.triangulateShape(path.map(q=>new Vector2(...q)),holes.map(h=>h.map(q=>new Vector2(...q))))
  const all=[...path,...holes.flat()]
  for(const [a,b,c] of faces){
    const [k,l,m]=[a,b,c].map(i=>p(all[i][0],flat,all[i][1]))
    g.tri(m,l,k,membrane,MEMBRANE)
  }
}

export function gatewayHumanities(g:Batch,_text?:Inscriptions,_film?:Batch){
  const s=new Section(g,gatewayHumanitiesGrid)
  plate(s,hallOutline,[],-.4,bandTop-.17,roofs.hall,stone,SANDSTONE)
  plate(s,dock,[],-.9,bandTop,roofs.dock,concrete,CONCRETE)
  plate(s,thirdNorth,[],3.95,thirdTop-.15,roofs.third,concrete,GLASS)
  plate(s,fourthNorth,[],3.95,fourthTop-.2,roofs.fourth,concrete,GLASS)
  plate(s,fourthSouth,[],3.95,fourthTop-.15,roofs.fourth,concrete,GLASS)
  plate(s,mainRoof,[wellNorth,wellSouth],3.95,parapet,roofs.main,stone,SANDSTONE)
}
