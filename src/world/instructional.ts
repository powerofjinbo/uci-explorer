import type {Inscriptions} from './craft'
import {MEMBRANE,ROOF,BUFF_BLOCK,type Batch} from './mesh'
import {instructionalGrid,outlineAt} from './surveySites'
import {deck,eastLoggiaPlan,hallCoping,hallPlan,highRoof,loggiaRoof,northCoping,northPlan,
  screenPlan,screenTop,westLoggiaPlan,type P} from './instructionalPlan'

const buff='#c9a27c',clay='#c08a5e',brown='#6d5450'

export function instructional(g:Batch,_text?:Inscriptions,_film?:Batch){
  const mass=(ring:P[],lo:number,hi:number,c=buff)=>
    g.shell(outlineAt(instructionalGrid,ring),[],lo,hi,c,brown,BUFF_BLOCK)
  mass(highRoof,-6,deck)
  mass(westLoggiaPlan,-6,loggiaRoof)
  mass(eastLoggiaPlan,-6,loggiaRoof)
  mass(hallPlan,-6.5,hallCoping,clay)
  mass(screenPlan,deck,screenTop,'#b48d74')
  g.cap(outlineAt(instructionalGrid,highRoof),[],deck+.01,brown,ROOF)
}

export function instructionalNorth(g:Batch){
  g.shell(outlineAt(instructionalGrid,northPlan),[],-6.5,northCoping,clay,brown,MEMBRANE)
}
