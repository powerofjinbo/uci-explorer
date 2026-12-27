import type {Section} from './construction'
import {ALUMINUM,EXPOSED,LOUVER,POLISHED,SANDED} from './mesh'
import {bookstoreSurface,serviceLaneY} from './studentLaneGrade'

// The run of delineators bends into the centre of the lane, leaving
// a pedestrian channel on the library side. The painted stop bar is
// well before the gate arm. Positions use the orthophoto and the few
// returns off their tops. Paint, fittings and housings are illustrative.
export const dividers=[
  [69.9,-43.72],[71.376,-43.341],[72.739,-42.566],[73.413,-41.094],
  [74.431,-39.964],[75.136,-38.564],[75.821,-37.105],[76.253,-35.803],
  [76.413,-34.356],[76.521,-32.89],[76.636,-31.427],
] as const
const grey='#444c4e',pale='#dbd5c6',steel='#a29783',yellow='#d6a745'
const ink='#313e4c',red='#a94532'
export function serviceGate(t:Section,detail:boolean){
  for(const [x,z] of dividers){
    const y=bookstoreSurface(x,z)!
    t.post(x,y-.027,z,.157,.087,grey,9,.145)
    t.post(x,y+.049,z,.064,1.031,steel,9,.06,ALUMINUM)
    t.post(x,y+.881,z,.066,.135,pale,9,.064)
    t.post(x,y+1.059,z,.063,.039,grey,9,.048)
    if(!detail)continue
    t.post(x,y+.049,z,.099,.105,ink,9,.073)
    t.post(x,y+.836,z,.067,.05,yellow,9)
    for(const k of [-1,1])t.post(x+.096*k,y+.051,z,.017,.029,'#757574',5)
  }
  const x=81.513,z=-31.942
  const h=serviceLaneY(81.06,z)
  t.box(x,h+.178,z,.951,.332,1.135,'#a3957f',EXPOSED)
  t.box(x,h+.854,z,.548,1.116,.641,'#c3bbad',ALUMINUM)
  t.box(x,h+1.443,z,.584,.098,.682,grey,ALUMINUM)
  t.box(x,h+1.219,z-.318,.421,.203,.103,ink)
  const top=-.278
  t.box(79.07,top,z-.238,4.639,.098,.067,pale,ALUMINUM)
  for(let j=0;j<8;j++)t.box(76.982+j*.574,top,z-.238,.284,.103,.073,red)
  if(!detail)return
  t.box(x,h+.771,z+.318,.418,.46,.047,grey,LOUVER)
  t.box(x-.29,top,z-.243,.241,.173,.148,ink)
  t.post(81.073,h-.021,-34.228,.113,1.117,yellow,10,.105)
  t.post(81.073,h+1.085,-34.228,.116,.065,grey,10,.095)
  const p=t.turn(81.837,-35.632,.316)
  p.post(0,h+.068,0,.067,2.287,grey,8)
  p.box(0,h+2.12,0,.73,.94,.059,pale)
  p.box(0,h+2.13,-.036,.682,.888,.026,'#345278',POLISHED)
  p.box(0,h+2.39,-.054,.571,.071,.023,pale)
  for(let j=0;j<4;j++)p.box(0,h+2.134-j*.084,-.054,j%2?.378:.512,.032,.017,pale,SANDED)
}
