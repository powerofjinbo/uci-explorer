import {Section} from './construction'
import {ALUMINUM,EXPOSED,PERFORATED_STEEL,TERRACE_PAVING} from './mesh'
import {outlineAt,studentMainGrid} from './surveySites'
import {northBank,westReturn,westEnd} from './studentSite'
import {terraceY as y} from './studentSouthPlan'
import {ink,graphite} from './studentDetails'

// The upper courtyard has square, four-sided seating distinct from
// the rows of picnic benches under the fabric at East Food Court.
// Positions use the 2026 orthophoto, not the earlier planter foliage.
const diagonal=Math.PI/4
export const westTables=[
  [-79.014,12.23,diagonal],[-77.362,10.841,diagonal],[-75.52,8.84,diagonal],
  [-76.53,13.98,diagonal],[-74.531,11.952,diagonal,true],
  [-69.737,13.157,diagonal,true],[-68.131,14.839,diagonal,true],
  [-73.49,19.218,0],[-70.827,19.229,0],[-66.201,19.216,0],
  [-61.624,19.226,0],[-57.77,19.253,0],[-52.482,19.234,0],[-46.309,20.402,diagonal],
] as const

function patioTable(e:Section,accessible=false){
  const colour=accessible?'#e2ad35':'#233b5e'
  const b=y+.016
  e.box(0,b+.735,0,.95,.047,.95,colour,PERFORATED_STEEL)
  for(const x of [-.281,.281]){
    e.box(x,b+.679,0,.041,.089,.888,graphite,ALUMINUM)
    for(const side of [-1,1]){
      const z=.283*side,d=.746*side
      e.pipe([x,b+.69,z],[x,b+.069,z],.028,ink)
      e.pipe([x,b+.075,z],[x,b+.023,z+.042*side],.029,ink)
      e.pipe([x,b+.024,z+.042*side],[x,b+.024,d-.041*side],.028,ink)
      e.pipe([x,b+.024,d-.041*side],[x,b+.073,d],.028,ink)
      e.pipe([x,b+.073,d],[x,b+.423,d],.028,ink)
      if(accessible&&x>0)continue
      const q=Math.sign(x)*.746
      e.pipe([x,b+.064,z],[q,b+.038,z],.029,ink)
      e.pipe([q,b+.038,z],[q,b+.421,z],.028,ink)
    }
  }
  for(let i=0;i<4;i++){
    const t=e.turn(0,0,i*Math.PI*.5)
    t.box(0,b+.731,.473,.96,.052,.023,colour,ALUMINUM)
    if(accessible&&i===3)continue
    t.box(0,b+.425,.747,.869,.052,.293,colour,PERFORATED_STEEL)
    t.box(0,b+.417,.891,.877,.061,.022,colour,ALUMINUM)
    t.box(0,b+.391,.747,.823,.046,.029,ink,ALUMINUM)
  }
}

export function westDining(s:Section){
  const x=-17.899,v=30.586
  const end=northBank-x
  const a=outlineAt(s.grid,[[westEnd,v],[x,v],[x,end],
    [northBank-westReturn,westReturn],[westEnd,westReturn]])
  s.g.cap(a,[],y+.011,'#c1b9a8',TERRACE_PAVING)
  s.lid(x-.093,x+.011,v,end,y+.016,'#ac9881',EXPOSED)
  const b=new Section(s.g,studentMainGrid)
  for(const [u,z,theta,ada] of westTables)patioTable(b.turn(u,z,theta),ada)
  // Two waste stations stay against the wide end piers of the railing.
  for(const x of [-75.091,-49.567]){
    const t=b.turn(x,19.566)
    for(const [j,p] of [-.297,.297].entries()){
      t.box(p,y+.435,0,.549,.879,.524,graphite,PERFORATED_STEEL)
      t.box(p,y+.849,0,.575,.102,.558,j?'#263b5a':ink,ALUMINUM)
      t.box(p,y+.904,0,.389,.013,.258,'#1a1e20')
    }
  }
}
