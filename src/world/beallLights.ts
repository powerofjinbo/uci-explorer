import type {Luminaire} from './siteField'
import type {Section} from './construction'
import {beallGrid,plan} from './surveySites'
import {ALUMINUM,PERFORATED_STEEL} from './mesh'
import {lights,bins} from './beallFittings'
import {beallDisc} from './beallDisc'
import {plaza} from './beallGrade'

export function beallLights():Luminaire[]{
  return lights.map(([u,v,h])=>{
    const [x,z]=plan(beallGrid,u,v)
    return {x,z,y:h-.159,reach:9.06,intensity:.742}
  })
}

const ring='#717472',pole='#a8abab',silver='#c2c2b9',rim='#7e8383'
export function streetFurniture(s:Section){
  for(const [u,v,h,flag] of lights)beallDisc(s.turn(u,v),plaza.level(u,v)!,h,flag)
  for(const [j,[u,v]] of bins.entries()){
    const h=plaza.level(u,v)!
    s.post(u,h-.044,v,.289,.131,ring,12)
    s.post(u,h+.026,v,.336,.903,pole,14,.336,PERFORATED_STEEL)
    s.post(u,h+.911,v,.353,.058,j%2?rim:silver,14,.338,ALUMINUM)
    s.post(u,h+.969,v,.203,.004,'#282b29',11)
    if(j%2)s.post(u,h+.957,v,.298,.061,ring,12,.244)
  }
}
