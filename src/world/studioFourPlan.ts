import type {XY} from './surveySites'

// 725, Studio Four. +u runs along the ridge to the entrance gable and +v
// to the terrace beside the Contemporary Arts Center. The grid follows the
// intersection of two planes fitted to 5,300 first returns (24 mm rms),
// a quarter of a degree off the mapped outline and 1.17 m to its south.
export type Gable={ridge:number;fall:number;west:number;east:number;eave:number}
export const studioFourMain:Gable={ridge:9.659,fall:.4403,west:-17.96,east:21.85,eave:7.38}
// A lower and narrower volume continues on the same axis to the west.
export const studioFourLow:Gable={ridge:7.207,fall:.4513,west:-20.53,east:-15.5,eave:4.95}
export const studioFourRoof=(r:Gable,v:number)=>r.ridge-r.fall*Math.abs(v)
// Clay, boards and rafters together measure .36 m down to the plaster.
export const studioFourSoffit=(r:Gable,v:number)=>studioFourRoof(r,v)-.36

// Wall faces above the plinth. Below its band every wall leans outwards;
// the slopes come from oblique returns under the eaves.
export const plinth=1.08,band=[1,1.17] as const,string=[5.08,5.22] as const
export const batter=.155,westBatter=.115,gableBatter=.255
export const lean=(y:number,k=batter)=>k*Math.max(0,plinth-y)
export const half=4.97,lowHalf=3.75
export const westWall=-15.56,lowWall=-19.47
// Wider piers wrap both corners of the entrance gable.
export const pierHalf=5.26,pierFace=19.47,panelFace=19.37,pierBack=17.15
export const pierInner=(y:number)=>y<string[1]?3.05-.02*(y-band[1]):2.86-.067*(y-string[1])
export const foot=-4.2

// A blind arch frames an octagonal window over the double doors.
export const arch={half:1.67,spring:4.85,rise:1.2,back:18.93}
export const archAt=(t:number):XY=>[arch.half*Math.cos(t),arch.spring+arch.rise*Math.sin(t)]
export const door={half:1.27,head:2.6,face:18.86,sill:.02}
export const oculus={y:4.1,flat:.785}
export const beam={low:7.16,high:7.42,reach:4.94}

export const studioFourOutline:XY[]=[
  [studioFourMain.west,studioFourMain.eave],[studioFourMain.west,studioFourLow.eave],
  [studioFourLow.west,studioFourLow.eave],[studioFourLow.west,-studioFourLow.eave],
  [studioFourMain.west,-studioFourLow.eave],[studioFourMain.west,-studioFourMain.eave],
  [studioFourMain.east,-studioFourMain.eave],[studioFourMain.east,studioFourMain.eave],
]
// Wall lines at the level of the terrace. The door recess remains open.
const side=half+lean(0),corner=pierHalf+lean(0,gableBatter),front=pierFace+lean(0,gableBatter)
const recess=arch.half-.12
export const studioFourWalls:XY[][]=[[
  [westWall-lean(0,westBatter),-side],[pierBack,-side],[pierBack,-corner],[front,-corner],
  [front,-recess],[arch.back,-recess],[arch.back,recess],[front,recess],
  [front,corner],[pierBack,corner],[pierBack,side],[westWall-lean(0,westBatter),side],
],[
  [lowWall-lean(0,westBatter),-lowHalf-lean(0,westBatter)],[westWall,-lowHalf-lean(0,westBatter)],
  [westWall,lowHalf+lean(0,westBatter)],[lowWall-lean(0,westBatter),lowHalf+lean(0,westBatter)],
]]

// Four risers rise from the plaza to the doors. Three broader ones turn
// round the south-east corner on a common centre.
export const stair={south:1.33,north:-1.63,edge:22.3,tread:.3,rise:.145,count:4}
export const curve={u:19.88,v:5.4,start:3.8,end:17.05,radii:[2.42,2.76,3.1],rise:.157}
export const cheek=.25
// The walk to the north falls at about 1 in 22 beside the gable.
export const ramp={top:-2.2,end:-9,fall:.046,inner:19.45}
export const rampY=(v:number)=>ramp.fall*Math.min(0,v-ramp.top)

// The terrace is a deck nearly four metres above the courtyard. A narrow
// walk leaves the area beside the south-west wall open to the lower floor.
export const terrace={edge:8.52,bay:9.76,bayStart:-7.9,bayEnd:6.2,west:-15.62,wellEnd:-8.7,wellSide:6.6,thickness:.32}
// The middle bays drain back towards the hall; the narrow walk has a
// raised outer edge and the eastern part is level with the doors.
export function terraceY(u:number,v:number){
  if(u>=terrace.bayEnd)return 0
  const {edge,bay}=terrace
  const out=Math.max(0,Math.min(edge,v)-7.3)
  if(u<terrace.wellEnd)return -.085+.09*out/(edge-7.3)
  const lip=Math.max(0,Math.min(v,bay)-edge)
  return .055*(out+lip*(9.7-edge)/(bay-edge))
}
export const fins=[-7.6,-2.1,3.3,8.8],finStart:number=7.83,finTop=1
export const lowerFloor=-3.72

// Finished walking level in local coordinates, for the surrounding site.
export function studioFourLevel(u:number,v:number):number|undefined {
  const [r0,r1,r2]=curve.radii
  if(v>=curve.start&&v<=curve.v&&u>=pierFace&&u<=curve.u+r2){
    const d=u-curve.u
    return d<=r0?0:d<=r1?-curve.rise:-2*curve.rise
  }
  if(v>curve.v&&u>=curve.end&&(u<=curve.u?v-curve.v:Math.hypot(u-curve.u,v-curve.v))<=r2){
    const d=u<=curve.u?v-curve.v:Math.hypot(u-curve.u,v-curve.v)
    return d<=r0?0:d<=r1?-curve.rise:-2*curve.rise
  }
  if(u>=pierFace&&u<=stair.edge&&v>=ramp.end&&v<=curve.v)return rampY(v)
  if(v>=stair.north&&v<=stair.south&&u>stair.edge&&u<=stair.edge+(stair.count-1)*stair.tread)
    return -stair.rise*Math.ceil((u-stair.edge)/stair.tread)
  if(u>=arch.back&&u<pierFace&&Math.abs(v)<=recess)return 0
  if(u<curve.end&&u>=terrace.west){
    const outer=u>=terrace.bayStart&&u<=terrace.bayEnd?terrace.bay:terrace.edge
    const inner=u<terrace.wellEnd?terrace.wellSide:half
    if(v>=inner&&v<=outer)return terraceY(u,v)
  }
  return undefined
}
