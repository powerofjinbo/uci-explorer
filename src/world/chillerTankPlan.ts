import type {XY} from './surveySites'

// Thermal Energy Storage Tank (900). Plan positions are metres from the axis
// of the cylinder, azimuths run from +u towards +v, heights are absolute.
// The circle is a robust fit to 1897 returns on the cladding: 4 mm standard
// error at the centre, and the radius stays within 15 mm from 0 to 27 m.
export const ring=2*Math.PI
export const rad=(degrees:number)=>degrees*Math.PI/180

export const tankShell={r:13.583,foot:-2.0,top:27.38}
// 140 sheets of 24 inches close the measured circumference to a millimetre.
export const panels=140,panelTurn=ring/panels
export const joint={half:.01,depth:.018}
// Forty foot sheets, lapped by half a length in alternate columns.
export const seams=[[21.45,9.29],[15.37,3.21]] as const
export const seamHalf=.007

// Tank wall behind the open foot of the cladding, a weathered kerb and a narrow
// margin that falls 16 cm before the soil. South of the tank the grade lies
// 10 cm higher and covers it. `grade` is the mean level round the foot.
export const kerb={inner:13.36,high:-2.33,r:13.83,low:-2.86,shoulder:-3.59,apron:14.3,level:-3.75,buried:-4.85,grade:-3.69}
export const eave={r:13.79,fascia:13.745,soffit:27.36,drip:27.482,y:27.52}

// Two slopes fit the median height of every half-metre annulus within 1 cm.
const bend=9.2
export const crown=28.345
export const roofAt=(r:number)=>r<bend?crown-.0653*r:crown-.0653*bend-.049*(r-bend)
export const roofSlope=(r:number)=>r<bend?.0653:.049

// Straight standing seams cross the whole roof. `across` is measured square
// to them, `along` with them; both are zero at the axis.
export const rib={turn:rad(34),pitch:.632,phase:.41}
const ribC=Math.cos(rib.turn),ribS=Math.sin(rib.turn)
export const ribPlan=(across:number,along:number):XY=>[across*ribC+along*ribS,along*ribC-across*ribS]
export const ribLine=(i:number)=>rib.phase+rib.pitch*i
// Yellowish walkway coating inside four seams of the access bay.
export const coating={from:ribLine(-4),to:ribLine(7),along:6.9}

// The guardrail stands inside the edge and is open towards the ladder.
export const guard={r:9.75,from:rad(62),to:rad(395.4),bays:25,height:1.13,mid:.57,edge:13.4}
export const roofDomes=[{u:.06,v:.02,r:.5,skirt:.7,h:.4},{u:-2.99,v:-4.47,r:.47,skirt:.6,h:.38}]
export const roofPosts:XY[]=[[6.05,12.5,6],[9.15,1.9,10]].flatMap(([r,start,n])=>
  Array.from({length:n},(_,i):XY=>{
    const a=rad(start+360*i/n)
    return [r*Math.cos(a),r*Math.sin(a)]
  }))
export const hatch={az:rad(56.8),r:12.78,w:1.35,d:1.1,top:28.05}
export const grate={az:rad(46.6),half:.97,inner:11.3,outer:13.62,y:27.75}

// Three ladder flights. Each landing carries the head of one flight and the
// foot of the next, so the landings step round the wall by 3.5 degrees.
export const gradeAtLadder=-3.6
export const landings=[
  {az:rad(53.6),y:6.9,half:.7,out:14.55},
  {az:rad(50),y:16.88,half:.7,out:14.55},
  {az:rad(46.6),y:27.9,half:.72,out:14.72},
]
export const flights=[
  {az:rad(55.3),from:gradeAtLadder,to:6.9},
  {az:rad(51.8),from:6.9,to:16.88},
  {az:rad(48.3),from:16.88,to:27.9},
]
export const ladderGate={az:rad(55.6),half:.79,r:14.46,top:-1.62}

// Insulated supply and return mains. Heights follow the crowns of the pipes.
export const mainRadius=.46
export type Main=[u:number,v:number,crown:number][]
export const mains:Main[]=[
  [[11.05,7.35,-1.46],[12.3,7.93,-1.46],[13.2,8.5,-1.46],[13.88,8.98,-1.45],[14.28,9.55,-1.42],[14.4,10.3,-1.36],
    [14.42,11.5,-1.24],[14.5,13,-1.1],[14.56,15,-.92],[14.65,17,-.71],[14.78,19.5,-.46],[14.92,21.3,-.26],[15.05,22.8,-.09]],
  [[12.05,5.62,-1.48],[13.2,6.2,-1.48],[14.1,6.58,-1.48],[14.88,6.92,-1.48],[15.43,7.42,-1.47],[15.7,8.1,-1.46],[15.82,9,-1.43],
    [15.86,10.3,-1.36],[15.93,12,-1.2],[16.02,14,-1.02],[16.14,16.5,-.77],[16.3,18.5,-.56],[16.44,20.5,-.36],[16.51,22.8,-.13]],
]
// Bays of cladding left out where a main passes through the wall, in columns
// counted from the joint beside the lettering.
export const ports=[{az:rad(36.6),columns:5},{az:rad(22.8),columns:4}]
export const portTop=-1.02

export const shelter={u:10.95,v:10.27,turn:rad(41.2),w:2.12,d:1.94,y:-1.35,floor:-3.55}

// 31 by 29 feet, centred by the pinhole fit to the photograph. Its bearing
// comes from the blue paint visible below the eave in the 2024 aerial, +-4 degrees.
export const markFace={az:rad(270),y:20.55,w:29*.3048,h:31*.3048}
export const firstJoint=markFace.az+.088/tankShell.r
export const columnAt=(k:number)=>firstJoint+panelTurn*k

export const circle=(r:number,n:number,start=0):XY[]=>Array.from({length:n},(_,i):XY=>{
  const a=start+ring*i/n
  return [r*Math.cos(a),r*Math.sin(a)]
})
export const chillerTankOutline=circle(eave.r,72)

// Collision strips follow the mains up to the plant yard and stand 1 m wide.
function strip(path:Main):XY[] {
  const side=(s:number)=>path.map(([u,v],i):XY=>{
    const [a,b]=path[Math.max(0,i-1)],[c,d]=path[Math.min(path.length-1,i+1)]
    const l=Math.hypot(c-a,d-b)
    return [u-s*mainRadius*(d-b)/l,v+s*mainRadius*(c-a)/l]
  })
  return [...side(-1),...side(1).reverse()]
}
export const chillerTankWalls:XY[][]=[circle(kerb.r,56),...mains.map(strip)]
