import type {Path} from './campus'
import type {CourtGrade} from './highBayGrade'
import type {XY} from './surveySites'
import type {XYZ} from './mesh'

// Michael Drake Drive, in NS I coordinates. The downhill section
// widens at the eastern drop-off. Heights are 3DEP
// road returns at the crown, clear of the parked service vehicles.
const stations=[
  [68.72,28.426,32.939,37.468,11.1718],
  [72.618,28.574,32.888,37.168,11.128],
  [77.718,28.647,32.814,36.917,10.967],
  [80.217,28.674,32.771,36.862,10.862],
  [85.31,28.63,32.728,36.756,10.551],
  [92.928,28.48,32.572,36.508,10.045],
  [98.071,28.37,32.412,36.377,9.764],
  [106.03,28.312,32.09,35.894,9.391],
]
// End the diagonal tapered stroke just inside the last section.
export const drakePaint=stations.map(([u,,v],i):XY=>[i===stations.length-1?u-.114:u,v])
export function drakeRoad(paths:Path[]){
  for(const p of paths){
    if(p.k!=='road'||p.n!=='Michael Drake Drive')continue
    const i=p.p.indexOf(-172.5)
    if(i<2||i%2||p.p[i+1]!==127.78)continue
    const w=p.widths??=Array(p.p.length/2).fill(p.w)
    w[i/2-1]=8.312
    w[i/2]=7.582
  }
}

export function drakeExit(field:CourtGrade,transform:(u:number,v:number)=>XY){
  const at=(u:number,v:number,h:number):XYZ=>{
    const [x,z]=transform(u,v)
    return [x,h,z]
  }
  const lines=stations.map(([u,a,m,b,h],i)=>{
    const fall=i?.047:0
    // Mitre the northern turn so that the rising curb never crosses
    // the contiguous gutter on the drop-off end.
    const edge=(v:number,k:number)=>at(i===0&&v<a?u+a-v:u,v,h-fall+k)
    return [edge(a-.468,.149),edge(a-.271,.144),edge(a-.271,.014),
      edge(a,0),at(u,m,h),edge(b,0),edge(b+.247,.014),edge(b+.247,.144),edge(b+.448,.149)]
  })
  for(let i=1;i<lines.length;i++){
    const l=lines[i-1],r=lines[i]
    for(const j of [0,2,3,4,5,7]){
      const surface=j===3||j===4?'stall':j===2||j===5?'gutter':'curb'
      field.patch(l[j],r[j],r[j+1],l[j+1],surface)
    }
    for(const j of [1,7])field.side(l[j],r[j],.153)
    for(const j of [0,8])field.side(l[j],r[j],.471)
  }
  const last=lines[lines.length-1]
  field.side(last[3],last[5],.403,'stall')
}
