import type {Section} from './construction'
import {ALUMINUM,EXPOSED,GLAZED_TILE,WET_STONE} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {basin} from './plazaSite'
import {metal,signs} from './plazaPlan'

export const waterline=7.478, floor=7.113, seat=7.631
export const sillTop=8.426,drop=.204
export const middle=23.394,poolAxis=16.813,jetSetback=.187
export const pool:XY[]=[
  [14.849,20.877],[15.508,25.651],[16.698,25.692],[18.35,25.283],
  [18.693,23.38],[18.141,21.344],[17.307,20.892],[15.465,20.803],
]

export const nozzles=[-.44,-.205,0,.216,.418]
export const ledges=5
// The sill of each successive fall is wider and projects farther into
// the water. The short outer facets open like a fan towards the basin.
export function lip(k:number,t:number):XY{
  const z=(1.186+.237*k)*t
  const r=Math.abs(z)
  const inward=.207*r+.376*Math.max(0,r-.716)+.383*Math.max(0,r-1.246)
  return [16.026+.405*k+.149*z-inward,middle+z]
}
const basalt='#a3572c',stone='#c2b09e',rim='#d4c5ae'
function weir(s:Section,k:number){
  const length=lip(k,1)[1]-middle
  const breaks=length>1.25?[.716/length,1.246/length,1]:[.716/length,1]
  const line=[...breaks.map(t=>-t).reverse(),0,...breaks].map(t=>lip(k,t))
  const back=(z:number):XY=>[15.124+.149*(z-middle),z]
  const slab=[back(line[0][1]),...line,back(line.at(-1)![1])]
  const h=sillTop-k*drop
  s.g.cap(outlineAt(s.grid,slab),[],h,basalt,WET_STONE)
  s.edges(slab,(t,i,d)=>{
    if(i===slab.length-1)return
    t.face(0,d,h-drop-.006,h,0,basalt,WET_STONE)
    t.face(0,d,h-.034,h-.018,.004,'#6b351e',WET_STONE)
    t.box(d/2,h-.008,-.008,d,.016,.023,'#c5783c',WET_STONE)
  })
}

function aggregateBlock(s:Section,p:XY[],low:number,high:number,c=stone){
  s.g.cap(outlineAt(s.grid,p),[],high,c,EXPOSED)
  s.edges(p,(t,_i,d)=>{
    t.face(0,d,low,high,0,c,EXPOSED)
    t.face(0,d,high-.031,high-.011,.004,rim,EXPOSED)
  })
}

export function schonfeld(s:Section){
  // The concrete rim and the polygonal blue-grey liner form a single
  // hollow shell. Its bottom is visible through the water at close range.
  const outer=outlineAt(s.grid,basin),inner=outlineAt(s.grid,pool)
  s.g.cap(outer,[inner],seat,rim,EXPOSED)
  s.g.cap(inner,[],floor,'#38595a',GLAZED_TILE)
  s.edges(basin,(t,_i,d)=>{
    t.face(0,d,6.285,seat,0,stone,EXPOSED)
    t.face(0,d,seat-.082,seat-.053,.007,'#a89784',EXPOSED)
    t.box(d/2,seat-.022,-.022,d,.044,.058,rim)
  })
  s.edges(pool,(t,i,d)=>{
    const u=t.turn(d,0,Math.PI)
    u.face(0,d,floor-.04,seat,0,'#928573',EXPOSED)
    u.face(0,d,floor-.02,waterline+.036,.003,'#425958',EXPOSED)
    u.face(0,d,waterline+.022,waterline+.081,.004,'#726754',EXPOSED)
    if(i===2||i===5){
      u.box(d/2,waterline+.027,.016,.383,.144,.078,metal,ALUMINUM)
      u.box(d/2,waterline+.035,.061,.303,.073,.012,'#31332d')
    }
  })
  // The exposed aggregate back wall follows the diagonal of the old
  // stair. Its panels continue down in two levels alongside each fall.
  aggregateBlock(s,[[14.74,20.833],[15.036,23.301],[15.464,25.935],
    [16.481,25.925],[15.809,24.466],[15.512,22.447],[15.587,20.812]],7.43,8.561)
  for(const side of signs){
    const v=(d:number)=>middle-.095+side*d
    const x=(u:number)=>u+side*.281
    aggregateBlock(s,[[x(15.129),v(2.495)],[x(16.18),v(2.531)],
      [x(16.585),v(1.957)],[x(15.767),v(1.232)],[x(15.436),v(1.247)]],7.417,8.194)
    aggregateBlock(s,[[x(16.105),v(2.558)],[x(17.986),v(2.536)],
      [x(17.668),v(2.022)],[x(16.215),v(1.698)]],7.226,8.014)
  }
  for(let k=ledges-1;k>=0;k--)weir(s,k)
  for(const t of nozzles){
    const [x,z]=lip(0,t)
    s.post(x-jetSetback,sillTop-.03,z,.048,.049,'#727975',8,.042,ALUMINUM)
  }
}
