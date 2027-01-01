// Crawford Hall, its arched link and the Santora training hall share one
// podium and one casting module of 4.6 feet. +u follows the pool, +v runs
// from the pool towards the training hall. The origin is the centre of the
// gymnasium. Heights are campus metres (NAVD88 minus 24 m).
import type { XY } from './surveySites'

export const bay=1.40208
// Structural grid lines. The cast panels project beyond these planes.
export const gymU=21*bay,gymV=12.5*bay
export const hallAt=47.5,hallV=5.5*bay
export const crown=1.126,sag=.16
export const eaveAt=.13
// Aggregate infill of the gymnasium, about 20 cm behind the stems.
export const gymWall=.44

export const lower=-2.72,deck=1.30,guardTop=2.40
// The fascia drip hangs just below the soffit of the cantilevered slab.
export const fasciaLow=.94,slabUnder=.97
export const gymPanel={low:5.472,high:9.22,slotLow:5.955,slotHigh:8.748,stub:9.95}
export const hallPanel={low:5.34,high:6.10,stub:6.60}
// Planes fitted to 6,300 gymnasium and 3,800 training hall returns.
export type HipRoof={ridge:number,half:number,eave:number}
export const gymRoof:HipRoof={ridge:12.955,half:12.70,eave:9.824}
export const hallRoof:HipRoof={ridge:7.802,half:21.80,eave:6.469}
export const linkU=5.70,linkRoof=5.22,linkTop=5.46
export const linkStart=gymV+gymWall,linkEnd=hallAt-hallV+.2
// A circular segment, on the centre line of the courtyard.
export const arch={v:28.66,radius:4.53,crown:3.90,half:4.098}

export const guardU=gymU+2.855,guardN=-gymV-2.92,guardS=hallAt+hallV+2.92
export const stair={v:28.66,half:2.80,wall:.34}
// Lines through the returns on each flight. The landings drain outwards.
export const eastStair={start:33.54,tread:.342,count:6,low:.38,top:1.25}
export const westStair={start:33.60,tread:.367,count:9,low:-.10,top:1.29}
export const bulge={left:-5.85,right:-.05,v:guardS+1.15}
// Looking in from the west, these are distances along +v. The walk
// falls another 30 cm between u = -36 and the threshold behind the pier.
export const passage={left:7.5*bay+.4,wall:7.5*bay+4.05,right:12.5*bay-.42,floor:-2.738,depth:11}
export const southGate={left:23.6,right:25.7}

export const buff='#d3bf9b',buffShade='#bda985',aggregate='#8b7b69',bronze='#4b4037'
export const ivory='#ebe8de',umber='#8a6c5a',render='#d6d0c1',red='#97493f'

const rect=(u:number,v:number,x:number,z:number):XY[]=>[[u,v],[x,v],[x,z],[u,z]]
// The corners of the overhanging storey are cut at forty five degrees.
function clipped(u:number,v:number,at:number):XY[]{
  const a=u+crown,b=v+crown
  return [[-u,at-b],[u,at-b],[a,at-v],[a,at+v],[u,at+b],[-u,at+b],[-a,at+v],[-a,at-v]]
}
export const crawfordHallOutline=clipped(gymU,gymV,0)
export const crawfordSantoraOutline=clipped(gymU,hallV,hallAt)
export const crawfordLinkOutline=rect(-linkU,gymV+crown,linkU,hallAt-hallV-crown)

const x=gymU+gymWall,z=gymV+gymWall
// Stop the collision outline at the door at the back of the passage.
// On the storey above, the wall is continuous across this lower recess.
export const crawfordHallWalls:XY[][]=[[
  [-x,-z],[x,-z],[x,z],[-x,z],[-x,passage.right],[passage.depth-gymU,passage.right],
  [passage.depth-gymU,passage.wall],[-x,passage.wall],
]]
export const crawfordSantoraWalls:XY[][]=[rect(-gymU+.2,hallAt-hallV+.2,gymU-.2,hallAt+hallV-.2)]
// The arch remains a through passage between the two flights.
export const crawfordLinkWalls:XY[][]=[
  rect(-linkU,linkStart,linkU,arch.v-arch.half),
  rect(-linkU,arch.v+arch.half,linkU,linkEnd),
]
