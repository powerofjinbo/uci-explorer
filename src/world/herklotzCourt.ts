import {Section} from './construction'
import {MOWN,type Batch} from './mesh'
import {bonneyGrid} from './surveySites'
import {courtPaving} from './highBayPaving'
import {entrance} from './herklotzSite'

export function herklotzCourt(g:Batch){
  const s=new Section(g,bonneyGrid)
  const seam=courtPaving(s,entrance)
  for(const {a,b,c,finish} of entrance.faces){
    if(finish==='step')g.tri(s.at(...a),s.at(...b),s.at(...c),'#8c9c59',MOWN)
  }
  // A transverse pour joint at the lobby and a continuous line out to
  // the north walk of the Science Library. Stop before each turf edge.
  for(const v of [18.38,20.45])seam([5.16,v],[10.92,v])
  for(const v of [22.29,24.47,26.473])seam([8.413,v],[10.53,v])
  for(const u of [8.396,10.547,12.906])seam([u,28.006],[u,30.19])
  for(const v of [31.244,33.812,35.84,37.19])seam([12.924,v],[14.648,v])
}
