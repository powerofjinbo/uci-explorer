import {ALUMINUM,LIGHT,SANDED} from './mesh'
import type {Luminaire} from './siteField'
import type {Section} from './construction'
import {contemporaryGrid,plan,type Axis} from './surveySites'
import {grid} from './trevorCourtPlan'
import {gardenGrade,theatreField} from './trevorCourtSite'
import {forecourtLamps} from './trevorCourtEntry'
import {gardenLamps} from './trevorCourtLawn'
import {productionGrid} from './trevorCourtStudio'
import {armHead} from './trevorCourtStudioDetails'

const stemU=16.42,stemV=30.85
const base=()=>theatreField.level(stemU,stemV)!
const top=2.78

// A0 and A1 show a vertical frosted rectangle with a dark cap, a
// different fixture from both the open disc and the double spot.
export function porticoLamp(s:Section){
  const a=s.turn(stemU,stemV),y=base(),dark='#625d57',post='#baa78d'
  a.post(0,y-.17,0,.283,.212,'#c6b69c',10,.243,SANDED)
  a.post(0,y+.04,0,.141,.105,post,8,.121,ALUMINUM)
  a.post(0,y+.143,0,.088,top-y-.919,post,9,.071,ALUMINUM)
  a.box(0,top-.387,0,.206,.768,.206,'#fff0d2',LIGHT)
  for(const u of [-.108,.108])for(const v of [-.108,.108])
    a.box(u,top-.402,v,.023,.802,.023,dark,ALUMINUM)
  for(const h of [top,top-.797])a.box(0,h,0,.252,.045,.252,dark,ALUMINUM)
}

export function trevorCourtLights():Luminaire[]{
  const lights:Luminaire[]=[]
  function add(frame:Axis,u:number,v:number,y:number,reach:number,intensity:number){
    const [x,z]=plan(frame,u,v)
    lights.push({x,z,y,reach,intensity})
  }
  for(const [u,v] of forecourtLamps)add(contemporaryGrid,u,v,gardenGrade.level(u,v)!+4.731,8.71,.727)
  for(const [u,v] of gardenLamps)add(contemporaryGrid,u,v,gardenGrade.level(u,v)!+4.036,9.17,.821)
  add(grid,stemU,stemV,top-.397,6.54,.534)
  add(productionGrid,armHead[0],armHead[2],armHead[1]-.108,16.53,1.02)
  return lights
}
