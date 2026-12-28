import type {Section} from './construction'
import type {Luminaire} from './siteField'
import {beallDisc} from './beallDisc'
import {musicMediaGrid as grid,plan} from './surveySites'
import {court} from './musicMediaSite'

const lamps=[
  [-50.052,21.163,1],[-37.42,21.132,0],[-27.585,21.046,1],
  [-50.648,28.612,0],[-50.617,35.704,1],[32.263,24.447,0],
].map(([u,v,flag])=>{
  const y=court.level(u,v)!
  return {u,v,y,h:y+5.45,flag}
})

export function musicMediaLights():Luminaire[]{
  return lamps.map(({u,v,h})=>{
    const [x,z]=plan(grid,u,v)
    return {x,z,y:h-.159,reach:9.06,intensity:.742}
  })
}

export function artsDiscs(s:Section){
  for(const {u,v,y,h,flag} of lamps)beallDisc(s.turn(u,v,u< -49?-Math.PI/2:0),y,h,flag)
}
