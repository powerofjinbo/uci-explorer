import type {XY} from './surveySites'

// Intercollegiate Athletics Building. A plastered office wing, a square
// office block and a long masonry bar meet around a raised court. Wall
// planes are a joint robust fit to individual 3DEP wall returns, with one
// shared direction (standard error .0006 rad, 1 to 4 cm for each plane).
export const athleticsAngle=.4698596

// Finished floors. The upper one is level with the court, the bridge, and
// both exterior decks. The lower is set by window heads 3.73 m further down.
export const upper=.1,lower=-3.63

export const wing={a:-26.003,b:8.6,v:-4.708,d:6.182,roof:3.43,top:4.04}
export const block={a:5.626,b:20.369,v:-17.306,d:-2.515,roof:3.47,top:4.06}
export const bar={a:-.589,b:20.33,v:5.62,d:10.609,roof:4.46,top:5.75}
export const tower={a:20.72,b:24.112,v:5.62,d:10.609,roof:6.72,top:7.34}
export const lodge={a:24.112,b:26.706,v:5.62,d:10.609,roof:3.04,top:3.67}
// The parapet on the north side of the wing climbs to meet the east wall.
export const rise={from:-10.5,to:8.6,top:4.94}
export const wingTop=(u:number)=>u<=rise.from?wing.top:
  wing.top+(rise.top-wing.top)*Math.min(1,(u-rise.from)/(rise.to-rise.from))
// Higher roof pan in the south-east corner of the wing.
export const pan={a:3.98,b:8.25,v:-.16,d:5.62,low:4.27,high:4.39}

// All exterior stairs share seven inch risers and eleven inch treads.
export const riser=.1778,tread=.2794

// Reference outline at the level of the upper floor, clockwise on the plan.
export const athleticsOutline:XY[]=[
  [wing.a,wing.v],[block.a,wing.v],[block.a,block.v],[block.b,block.v],
  [block.b,block.d],[wing.b,block.d],[wing.b,bar.v],[lodge.b,bar.v],
  [lodge.b,bar.d],[bar.a,bar.d],[bar.a,wing.d],[wing.a,wing.d],
]
