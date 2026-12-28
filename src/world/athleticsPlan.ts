import type {XY} from './surveySites'

// Intercollegiate Athletics Building. A plastered office wing, a square
// office block and a long masonry bar meet around a raised court. Wall
// planes are a joint robust fit to individual 3DEP wall returns, with one
// shared direction (standard error .0006 rad, 1 to 4 cm for each plane).
export const athleticsAngle=.4698596

// The upper floor is level with the court, the bridge and three exterior
// landings. Ramp and steps on the east side descend to -4.18 below a
// canopy, which places the lower floor fourteen feet further down.
export const upper=.1,lower=-4.16
// Masonry and plaster carry on below the lowest finished grade.
export const footing=-4.75

export const wing={a:-26.003,b:8.6,v:-4.708,d:6.182,roof:3.39,ridge:3.48,mid:.74,top:4.04}
export const block={a:5.626,b:20.369,v:-17.306,d:-2.515,roof:3.35,ridge:3.58,mid:12.9,top:4.06}
export const bar={a:-.589,b:20.33,v:5.62,d:10.609,roof:4.46,top:5.75}
export const tower={a:20.72,b:24.112,v:5.62,d:10.609,roof:6.72,top:7.34}
export const lodge={a:24.112,b:26.706,v:5.62,d:10.609,roof:3.04,top:3.67}
// The lower storey of the lodge continues under the bridge. Laser returns
// on its north wall lie between u=24 and 26.7 below the deck.
export const cellar={a:24,b:lodge.b,v:3.67,d:lodge.v}
// The parapet on the north side of the wing climbs to meet the east wall.
export const rise={from:-10.5,to:8.6,top:4.94}
export const wingTop=(u:number)=>u<=rise.from?wing.top:
  wing.top+(rise.top-wing.top)*Math.min(1,(u-rise.from)/(rise.to-rise.from))
// Higher roof pan in the south-east corner of the wing.
export const pan={a:3.98,b:8.3,v:-.16,d:bar.v}
export const panY=(u:number,v:number)=>4.164+.0266*u+.006*v
// Low eave over the glazed east side of the wing, next to the court.
export const eave={u:9.95,y:2.97,fall:.044}

// Two standing-seam canopies are inclined along both of their axes.
export const shade={a:9.95,b:23.72,v:3.4,d:bar.v}
export const shadeY=(u:number,v:number)=>2.112+.0624*u+.1576*v
export const porch:XY[]=[[block.b,-14.25],[24.4,-15.05],[25.75,-6.78],[block.b,-5.98]]
export const porchY=(u:number,v:number)=>2.701-.0623*u+.0984*v

// Ten foot window module. The south row was resected from the photograph.
// Dark openings on the north wall show the same step in the 2024 aerial.
export const bay=3.048,pane={w:1.22,h:1.46,low:-3.03,high:.7}
export const southBays=[0,1,2,3,4,5,6,7].map(i=>-24.08+bay*i)
export const northBays=[0,1,2,3,4,5,6,7,8,9].map(i=>-23.56+bay*i)
export const pair={w:2.15,at:[11.58,14.42]}

// Upper court with its walk along the bar, and the bridge to the hillside.
export const court={a:wing.b,b:15.75,v:block.d,d:3.66}
export const walk={a:wing.b,b:lodge.b,v:3.66,d:bar.v,y:upper}
// The south edge of the bridge meets the near corner of the hill flight.
export const span={a:lodge.b,b:35.6,v:3.66,d:5.88,y:upper}
export const courtLevel=(u:number,v:number)=>{
  const y=-.051+.008*u,f=Math.min(1,Math.max(0,(v-2.4)/(court.d-2.4)))
  return y+(upper-y)*f
}
export const undercroft=15.3

// The entrance steps, ramps and hillside walls share a skewed grid. Its
// second axis descends from the bridge towards the road.
export const entryTurn=-.2985,entryOrigin:XY=[32.93,6.1]
export function entryPoint(x:number,z:number):XY{
  const c=Math.cos(entryTurn),s=Math.sin(entryTurn)
  return [entryOrigin[0]+x*c-z*s,entryOrigin[1]+x*s+z*c]
}
export function toEntry(u:number,v:number):XY{
  const c=Math.cos(entryTurn),s=Math.sin(entryTurn),x=u-entryOrigin[0],z=v-entryOrigin[1]
  return [x*c+z*s,z*c-x*s]
}
// Distance down the entry axis at which a line meets the bridge edge.
export const atBridge=(x:number)=>(span.d-entryOrigin[1]-x*Math.sin(entryTurn))/Math.cos(entryTurn)
// Four exterior flights share seven inch risers and eleven inch treads.
export type Flight={a:number,b:number,from:number,n:number,rise:number,tread:number,y:number}
// The hill flight is four feet wide between timber stringers. Its west
// stringer was resected from the photograph, .20 m clear of the cast wall.
export const hillStair:Flight={a:.45,b:1.65,from:.33,n:16,rise:.1748,tread:.272,y:upper}
export const westDeck={a:-27.79,b:wing.a,v:-.58,d:3.32,y:upper}
export const westStair:Flight={a:westDeck.a,b:westDeck.b,from:westDeck.d,n:10,rise:.172,tread:.2794,y:upper}
export const westLanding={a:-28.1,b:-25.65,v:5.835,d:8.1,y:-1.62}
// Four low risers continue west to the public sidewalk. In this frame a and
// b follow the building's second axis.
export const westSteps:Flight={a:5.985,b:7.95,from:0,n:4,rise:.16,tread:.28,y:westLanding.y}
export const northDeck:XY[]=[[1.87,-14.6],[block.a,-14.6],[block.a,-8.75],[4.36,-8.75],[3.63,-8.02],[2.26,-9.39],[1.87,-9]]
export const northDeckY=.08
// A dog-leg turned forty-five degrees descends to the north garden.
export const turnAt:XY=[.87,-6.63],half=.975
export const northUpper:Flight={a:-half,b:half,from:-2.936,n:8,rise:.1775,tread:.276,y:northDeckY}
export const northLanding=northDeckY-8*northUpper.rise
export const northLower:Flight={a:-half,b:half,from:half,n:16,rise:.176,tread:.2794,y:northLanding}
export const runOf=(f:Flight)=>(f.n-1)*f.tread
export const footOf=(f:Flight)=>f.y-f.n*f.rise
// Walking height on a flight, z measured down its slope.
export function flightLevel(f:Flight,z:number){
  if(z<f.from||z>f.from+runOf(f))return
  return f.y-f.rise*Math.min(f.n-1,Math.floor((z-f.from)/f.tread)+1)
}

export const sign={text:'INTERCOLLEGIATE ATHLETICS BUILDING',a:21.66,b:26.07,y:2.15,h:.165}

// Reference outline at the level of the upper floor, clockwise on the plan.
export const athleticsOutline:XY[]=[
  [wing.a,wing.v],[block.a,wing.v],[block.a,block.v],[block.b,block.v],
  [block.b,block.d],[wing.b,block.d],[wing.b,bar.v],[lodge.b,bar.v],
  [lodge.b,bar.d],[bar.a,bar.d],[bar.a,wing.d],[wing.a,wing.d],
]
