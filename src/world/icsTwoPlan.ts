// Information and Computer Science II, two separate wings 50 degrees apart.
// Every plan coordinate below is in metres from the survey origin of 304,
// in the grid of the wing it belongs to. Wall planes, curbs, screens and
// stairs were fitted to 3DEP returns; the window grid to the south wall of
// the west wing in an old photograph, then checked against sill returns.
export type P=[number,number]

export const icsTwoOrigin:P=[93.37,216.92]
export const icsTwoAngle=-.66118
export const icsTwoSpread=50*Math.PI/180

// Eight-inch courses, registered with the bed joints drawn by the finish.
export const course=(k:number)=>.2032*(k-.036)
export const pitch=3.2512

export const lowFloor=7.22,highFloor=11.05
export const soffit=course(51)
export const sill=course(60),head=course(68)
export const sillLow=course(41),headLow=course(49)
export const parapet=course(75),coping=15.29
export const screen=16.49,screenTop=16.565
// Two smooth dark courses run right around both storeys.
export const bands:P[]=[[course(54),course(55)],[course(73),course(74)]]

export const glassWidth=1.626,glassBack=.28,wallDepth=.305
export const curbWidth=.36
export const arcadeDepth=2.44

// Positions along a wing run from the inner end towards the far end. The
// second wing is the mirror image of the first about the court axis.
export type Wing={
  id:'east'|'west',turn:number,sign:1|-1
  end:number,screen:number,far:number
  north:number,south:number,deep:number
  first:number,bays:number,doors:number[]
  gate:P,roof:[number,number],terrace:[number,number]
}
export const eastWing:Wing={
  id:'east',turn:0,sign:1,end:-5.06,screen:-.011,far:46.156,
  north:-.02,south:10.546,deep:11.936,
  first:1.72,bays:14,doors:[1,5,8,12],gate:[3.95,6.72],
  // Roof height at the north face and rise per metre towards the south.
  roof:[14.791,.0182],terrace:[14.883,.0128],
}
export const westWing:Wing={
  id:'west',turn:icsTwoSpread,sign:-1,end:-12.258,screen:-17.45,far:-38.338,
  north:8.064,south:18.63,deep:20.02,
  first:-19.07,bays:6,doors:[0,4],gate:[12.12,14.89],
  roof:[14.774,.0181],terrace:[14.829,.0176],
}
export const wings=[eastWing,westWing]
export const middle=(w:Wing)=>(w.north+w.south)/2
export const bay=(w:Wing,i:number)=>w.first+w.sign*pitch*i
export const roofAt=(w:Wing,b:number)=>w.roof[0]+w.roof[1]*(b-w.north)
export const terraceAt=(w:Wing,b:number)=>w.terrace[0]+w.terrace[1]*(b-w.north)
// Arcade piers stand half way between the windows above.
export const pierWidth=.61,pierDepth=.406
export function piers(w:Wing){
  const run=Array.from({length:w.bays+1},(_,i)=>w.first+w.sign*pitch*(i-.5))
  return [w.end+w.sign*pierWidth/2,...run,w.far-w.sign*pierWidth/2]
}

export const rotate=([x,z]:P,t:number):P=>[x*Math.cos(t)-z*Math.sin(t),x*Math.sin(t)+z*Math.cos(t)]
// Coordinates of the east wing serve as the common grid of the building.
export const common=(w:Wing,p:P)=>rotate(p,w.turn)

// Octagonal frame, centred on the bisector of the wings.
export const ring={x:-13.76,z:6.737,turn:icsTwoSpread/2,apothem:4.75,top:15.25,lower:14.05,cap:11.85}
export const ringPoint=(p:number,d:number):P=>{
  const [x,z]=rotate([p,d],ring.turn)
  return [ring.x+x,ring.z+z]
}
export const corner=(i:number,apothem=ring.apothem):P=>{
  const r=apothem/Math.cos(Math.PI/8),t=Math.PI*(i*.25+.125)
  return [r*Math.cos(t),r*Math.sin(t)]
}
// Small roofs join the octagon to either end wall. Their outer edge
// continues the line of the neighbouring side of the frame.
export const link={near:1.02,away:3.68,roof:15.05,top:15.27}
export function linkEdge(w:Wing,b:number,apothem=ring.apothem){
  const [x,z]=rotate([ring.x,ring.z],-w.turn)
  const n=(w.sign>0?-20:200)*Math.PI/180
  return x+(apothem-Math.sin(n)*(b-z))/Math.cos(n)
}
export function linkPlan(w:Wing,apothem=ring.apothem):P[]{
  const a=middle(w)+link.near,b=middle(w)+link.away
  return [[linkEdge(w,a,apothem),a],[w.end,a],[w.end,b],[linkEdge(w,b,apothem),b]]
}

// Levels between the wings. d runs south along the bisector from the
// centre of the octagon.
export const courtLevel=(d:number)=>10.955-.022*d
export const courtEdge=-4.05
export const stair={half:1.2,wall:.17,
  lower:[-9.65,-6.75] as P,landing:8.95,upper:[-4.75,-1.75] as P,counts:[11,13]}
// The upper court reaches each end door as a walk parallel to its wing.
export const courtMeets=(w:Wing)=>middle(w)-1.08
export const toRing=(w:Wing,p:P):P=>{
  const [x,z]=common(w,p)
  return rotate([x-ring.x,z-ring.z],-ring.turn)
}
// Half width of the straight middle part of the north edge.
export const courtCorner=(()=>{
  const [p,d]=toRing(eastWing,[eastWing.end,courtMeets(eastWing)]),t=icsTwoSpread/2
  return p-(courtEdge-d)/Math.tan(t)
})()

// Stair on the far end wall of the west wing, in the west grid. Ground
// returns continue below the landing and deck, so both are open slabs.
export const endStair={
  left:-42.05,right:-40.45,foot:10.9,top:15.62,landing:10.35,steps:20,
  deck:[-40.3,11.7,15.0] as [number,number,number],south:17.6,
  short:15.75,wall:[-42.55,-42.25] as P,wallTop:11.5,wallFrom:10.1,
  north:8.1,curbTop:7.87,
}
// Light well on the south side of the east wing. Returns come both from
// the grating and from the floor 3.7 m below it. One end is only 1 m deep.
export const areaway={a:19.7,b:26.3,slot:11.25,edge:12.4,floor:7.05,top:10.78,
  ledge:[20.05,21.02,12.05,9.8] as [number,number,number,number]}
// Straight extension of the west end wall, holding back the court.
export const flank={a:-12.55,from:20.02,to:26.1,top:11.2}
export const vault={a:20.55,b:25.2,north:4.2,south:6.25,rise:.72}

// One ring for the map. The real gap between the wings is a hole, closed
// overhead only by the thin octagonal frame.
const outer=ring.apothem+.2,inner=ring.apothem-.2
const vertex=(i:number,apothem:number)=>ringPoint(...corner(i,apothem))
const outside=(w:Wing,p:P[])=>p.map(q=>common(w,q))
const inside=(w:Wing)=>w.screen+w.sign*curbWidth/2
const eastLink=linkPlan(eastWing,outer),westLink=outside(westWing,linkPlan(westWing,outer))
export const icsTwoOutline:P[]=[
  [eastWing.end,eastWing.north],[eastWing.far,eastWing.north],
  [eastWing.far,eastWing.south],[inside(eastWing),eastWing.south],
  [inside(eastWing),eastWing.deep],[eastWing.end,eastWing.deep],
  eastLink[2],eastLink[3],
  ...[7,0,1,2,3,4].map(i=>vertex(i,outer)),
  westLink[3],westLink[2],
  ...outside(westWing,[
    [westWing.end,westWing.deep],[inside(westWing),westWing.deep],
    [inside(westWing),westWing.south],[westWing.far,westWing.south],
    [westWing.far,westWing.north],[westWing.end,westWing.north],
  ]),
  westLink[1],westLink[0],vertex(5,outer),vertex(6,outer),eastLink[0],eastLink[1],
]
export const icsTwoCourt:P[]=Array.from({length:8},(_,i)=>vertex(7-i,inner))

// Collision follows the wall on the ground. Both arcades, the open court
// and the passage between the wings stay clear.
export function wingWalls(w:Wing):P[][]{
  const back=w.north+arcadeDepth,half=pitch/2-pierWidth/2
  const face:P[]=[]
  for(const i of w.doors)for(const [a,b] of [[-half,back],[-half,w.north+.2],[half,w.north+.2],[half,back]])
    face.push([bay(w,i)+w.sign*a,b])
  const plan:P[]=[[w.end,back],...face,[w.far,back],[w.far,w.south],[inside(w),w.south],
    [inside(w),w.deep],[w.end,w.deep]]
  const posts=piers(w).map(a=>{
    const l=a-pierWidth/2,r=a+pierWidth/2,n=w.north
    return [[l,n],[r,n],[r,n+pierDepth],[l,n+pierDepth]] as P[]
  })
  return [plan,linkPlan(w),...posts].map(p=>outside(w,p))
}
export const plinthHalf=.335
export const icsTwoWalls:P[][]=[
  ...wings.flatMap(wingWalls),
  ...Array.from({length:8},(_,i)=>{
    const [p,d]=corner(i),h=plinthHalf
    return [[p-h,d-h],[p+h,d-h],[p+h,d+h],[p-h,d+h]].map(([x,z])=>ringPoint(x,z))
  }),
  // Side walls of the central stair, then the rail along the drop.
  ...[-1,1].flatMap(k=>{
    const {half,wall,lower,upper}=stair,x=k*half,y=k*(half+wall)
    const e=k*courtCorner,t=.1,w=k>0?eastWing:westWing
    const [p,d]=toRing(w,[w.end,courtMeets(w)])
    return [
      [[x,lower[0]],[y,lower[0]],[y,upper[1]],[x,upper[1]]],
      [[y,courtEdge],[e,courtEdge],[p,d],[p,d+t],[e,courtEdge+t],[y,courtEdge+t]],
    ].map(q=>q.map(([x,z])=>ringPoint(x,z)))
  }),
  outside(westWing,[[endStair.wall[0],endStair.north],[endStair.wall[1],endStair.north],
    [endStair.wall[1],endStair.south],[endStair.wall[0],endStair.south]]),
  outside(westWing,[[flank.a-.15,flank.from],[flank.a+.15,flank.from],[flank.a+.15,flank.to],[flank.a-.15,flank.to]]),
]
export const icsTwoLabel:P=[20.5,5.263]
