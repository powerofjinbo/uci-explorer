import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT} from './mesh'
import {putty,sill,soffit,turn,whiteSteel} from './plazaPlan'
import {railing} from './plazaRails'
import {outlineAt,type XY} from './surveySites'

// This link runs under the end of B and connects to the third-storey
// landing of Ecology II. Its western fascia splays out across the lane.
export function ecologyLink(s:Section,detail:boolean){
  const west=(v:number)=>9.372+.0937*(v+20.864)
  const north=-27.246,south=-12.614,high=16.061
  const path:XY[]=[
    [west(north),north],[11.785,north],[11.785,-20.801],
    [12.814,-20.801],[12.814,south],[11.445,south],[11.445,-9.374],
    [8.478,-9.374],[8.478,-13.938],[west(-13.938),-13.938],
  ]
  s.g.cap(outlineAt(s.grid,path),[],high,'#b8ac96',EXPOSED)
  const {at,g}=s
  const y=high-.714
  for(const [a,b,left,right] of [
    [north,-20.801,11.785,11.785],[-20.801,south,12.814,12.814]
  ]){
    g.quad(at(west(a),y,a),at(left,y,a),at(right,y,b),at(west(b),y,b),soffit)
  }
  s.box(9.963,y+.129,-11.659,2.959,.241,4.581,soffit)
  s.edges(path,(t,i,d)=>{
    t.face(0,d,y,high,0,putty)
    if(i!==9&&i!==3&&i!==8&&i!==6&&i!==0)return
    t.box(d/2,high-.046,.013,d,.089,.089,whiteSteel,ALUMINUM)
    t.box(d/2,y+.056,.018,d,.112,.087,sill,ALUMINUM)
    railing(t,0,d,high,high,-.064,detail)
    if(detail)for(let k=1.46;k<d-.326;k+=1.524)
      t.face(k-.007,k+.007,y+.061,high-.078,.006,'#8c8781')
  })
  if(!detail)return
  for(let i=0;i<9;i++){
    const z=-26.413+i*1.573,u=west(z),x=z<-20.801?11.751:12.798
    const t=s.turn((u+x)*.5,z,turn)
    t.box(0,y-.019,0,.067,.042,x-u-.101,sill,ALUMINUM)
    if(i%3!==0)continue
    t.box(.391,y-.061,0,.183,.142,1.24,whiteSteel,ALUMINUM)
    t.box(.391,y-.13,0,.134,.036,1.101,'#fff3ce',LIGHT)
  }
}
