// Humanities Gateway in the grid of its north wing, in metres. Wall
// planes, slab edges and roofs were fitted to 3DEP returns. Edges below
// the overhangs come from the two classroom plans, checked by resecting
// four photographs (1-4 pixels). The south wing stands on a second grid,
// turned 82.889 degrees from the first.
export type GatewayPoint=[number,number]
type P=GatewayPoint

export const southTurn=82.8893*Math.PI/180
const cs=Math.cos(southTurn),ss=Math.sin(southTurn)
// (p,q): distance along Ring Mall, and depth measured into the wing.
export const southPoint=(p:number,q:number):P=>[p*cs-q*ss,p*ss+q*cs]

// Tangent arcs: [length, signed radius]. Positive radii bend to the right
// when travelling south, and positive offsets face the courtyard.
export type Sweep={at:P,heading:number,arcs:[number,number][]}
export function sweep(s:Sweep,offset=0,grain=.6):P[]{
  let [u,v]=s.at,h=s.heading
  const out:P[]=[]
  const put=()=>{out.push([u-Math.sin(h)*offset,v+Math.cos(h)*offset])}
  put()
  for(const [length,r] of s.arcs){
    const n=Math.max(1,Math.ceil(length/grain)),[u0,v0,h0]=[u,v,h]
    for(let i=1;i<=n;i++){
      h=h0+length*i/n/r
      u=u0+r*(Math.sin(h)-Math.sin(h0))
      v=v0-r*(Math.cos(h)-Math.cos(h0))
      put()
    }
  }
  return out
}
const deg=Math.PI/180
// Centre lines of the measured parapets on the glass elevation.
export const roofSweep:Sweep={at:[-20.588,-.759],heading:10.34*deg,
  arcs:[[11.617,-16.223],[21.15,12.252],[20.919,-23.309]]}
export const fourthSweep:Sweep={at:[-32.044,-.475],heading:25.98*deg,
  arcs:[[23.5,-21.96],[21.475,11.785],[5.122,-16.569]]}
export const bayFourth:Sweep={at:[14.189,13.174],heading:94.08*deg,arcs:[[4.478,23.684],[18.75,-13.643]]}
// Outer lips of the lower slabs. The western part of the north edge and
// the whole south bay have laser returns; the rest is traced from plan.
export const northSweep:Sweep={at:[-38.035,-.435],heading:18.39*deg,
  arcs:[[17.356,-45.463],[2.6,-20.1],[14.43,-25.263],[6.551,7.308],[6.968,6.184]]}
export const southSecond:Sweep={at:[7.627,-4.112],heading:34.89*deg,arcs:[[18,16.64],[8.81,220],[16.703,-13]]}
export const southThird:Sweep={at:[1.935,-3.178],heading:14.814*deg,
  arcs:[[20.6,16.386],[1.539,8.54],[4.448,42.517],[18.869,-14.297]]}

// The concave sandstone elevation belongs to one circle.
export const plaza={u:41,v:-36.8,r:31.75}
const polar=(r:number,t:number):P=>[plaza.u+r*Math.cos(t),plaza.v+r*Math.sin(t)]
export function plazaArc(r:number,north:number,long:number,grain=.6):P[]{
  // Start on the north wall and stop on the Ring Mall wall.
  const a=Math.PI-Math.asin((north-plaza.v)/r)
  let b=100*deg
  for(let i=0;i<30;i++){
    const [u,v]=polar(r,b),q=v*cs-u*ss
    b-=(q-long)/(r*(Math.sin(b)*ss+Math.cos(b)*cs))
  }
  const n=Math.ceil((a-b)*r/grain)
  return Array.from({length:n+1},(_,i)=>polar(r,a+(b-a)*i/n))
}

// Storeys: tops of the exposed slab bands and the finished roof membranes.
export const grade=.02
export const bandTop=4.9,thirdTop=8.55,fourthTop=12.3,parapet=15.84
export const roofs={hall:4.42,dock:4.4,third:8.05,fourth:11.73,main:15.37}
// Exposed undersides, finished floors and curtain wall clear heights.
export const soffits=[3.88,7.6,11.27,14.9]
export const floors=[grade,4.46,8.1,11.78]
export const glazing=[[4.8,7.55],[8.48,11.22],[12.1,14.87]] as const
export const north=-28.73,long=-34.61,southEnd=34.64
export const west=-45.78,hallNorth=-9.52,notch=-19.92,arcade=-23.17

const back=(s:Sweep,d:number)=>sweep(s,d).reverse()
// The top floor on the long wall starts one bay in from the south end.
export const longFourth=28.35
export const mainRoof:P[]=[
  [notch,north],...plazaArc(plaza.r,north,long),southPoint(longFourth,long),southPoint(longFourth,-30.1),
  southPoint(27.65,-30.1),[31.6,24.1],[31.6,24.55],[29.3,24.6],[26.6,24.39],[24,23.79],[20.95,22.5],
  [22.05,18],[22.85,18.1],...back(roofSweep,-.05),[-19.5,-4],[-19.45,-5],
  [arcade,-5],[arcade,-11.05],[notch,-11.05],
]
export const fourthNorth:P[]=[
  [-32.75,-9.72],[-23.3,-9.72],[-23.3,-4.5],[-19.3,-4.5],[-12,-3.4],
  ...back(fourthSweep,.32).filter(([u])=>u<-12),[-31.8,-4.3],[-32.75,-4.6],
]
export const fourthSouth:P[]=[
  ...sweep(bayFourth,.3),[20.65,33.95],[21.35,31],[22.95,31.05],[22.95,32.15],[32.1,30.95],[32.2,30.05],
  [33.5,29.9],[33.6,30.78],southPoint(34.82,-34.82),southPoint(28.6,-34.82),[33.3,24.2],[21,22.4],[23.1,17],[15.4,12.7],
]
export const hallOutline:P[]=[
  [-46.1,-9.8],[-19.03,-9.8],[-19.03,13.88],[-24.5,13.9],[-28.2,13.65],[-32.3,13.2],[-35.9,12.35],
  [-39.75,11.1],[-38.05,8.2],[-38.1,7.6],[-46.1,7.6],
]
export const dock:P[]=[[-23.4,-28.95],[-19.9,-28.95],[-19.9,-10.9],[-23.4,-10.9]]
// Light wells open to the sky above the first-floor roof.
export const wellNorth:P[]=[[-12.95,-15.68],[-5.05,-15.68],[-4.75,-14.2],[-5.5,-13.85],[-6.9,-13.2],
  [-8.2,-12.15],[-9.3,-11.15],[-10.3,-10.5],[-11.5,-10.05],[-12.95,-9.95]]
export const wellSouth:P[]=[[21.1,5.82],[28.35,4.93],[28.95,10.85],[27.9,10.85],[26.6,10.6],[25.2,10.1],
  [23.9,9.6],[22.6,8.95],[21.35,8.05],[21.05,7.1]]
// A planted court cut out of the lecture hall roof.
// Its soil lies 0.75 m below the floors.
export const courtFloor=-.73
export const hallCourt:P[]=[[-45.3,3.6],[-41.6,3.6],[-41.6,7.1],[-45.3,7.1]]

export const gatewayHumanitiesOutline:P[]=[
  [-46.1,-9.8],[-23.4,-9.8],[-23.4,-28.95],...plazaArc(31.5,-28.95,-34.82),southPoint(34.82,-34.82),
  [33.6,30.78],[33.5,29.95],[32.2,30.1],[32.1,30.95],[22.95,32.15],[22.95,31.05],[21.35,31],[20.65,33.95],
  ...sweep(bayFourth,.3).reverse(),...back(roofSweep,.2).filter(([u])=>u<13.8&&u>-9.4),
  ...back(fourthSweep,.32).filter(([u])=>u<-9.4&&u>-18.9),[-19.03,13.88],[-24.5,13.9],[-28.2,13.65],
  [-32.3,13.2],[-35.9,12.35],[-39.75,11.1],[-38.05,8.2],[-38.1,7.6],[-46.1,7.6],
]

// Stone faces, each followed with the outside on the positive side.
const arcFace=plazaArc(plaza.r,north,long).reverse()
export const plazaFace:P[]=arcFace
export const plazaNorth=arcFace[arcFace.length-1],plazaSouth=arcFace[0]
export const northFace:P[]=[plazaNorth,[notch,north]]
export const notchFace:P[]=[[notch,north],[notch,-11.05]]
export const longFace:P[]=[southPoint(southEnd,long),plazaSouth]
export const slot={a:-29.54,b:-28.02,deep:.95}
export const southBlock:P[]=[southPoint(southEnd,-18.72),southPoint(southEnd,slot.b)]
export const southCorner:P[]=[southPoint(southEnd,slot.a),southPoint(southEnd,long)]

// Glass storeys, each one line with its corners. The third floor leaves
// its ledge behind the balcony and ends at the box. Those points were
// triangulated between photographs.
const between=(path:P[],a:number,b:number)=>path.filter(([u])=>u>a&&u<b)
const recess:P[]=[[-3.41,-6.9],[-2.08,-7.42],[-.91,-7.82],[.1,-8.12],[.98,-8.36],[2.08,-8.62],[3.5,-8.8],[8.9,-8.35]]
export const westReturn=3.603
// The south bay ends in a short flat tip and steps back beside the stone
// block (photograph 13 and the laser returns at 12 m).
const tip=(v:number):P[]=>[[21.2,v],[21.25,30.95],[22.8,30.95]]
const lengthOf=(path:P[])=>path.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-path[i][0],p[1]-path[i][1]),0)
export const secondNorth:P[]=[[-37.35,-4.3],...sweep(northSweep,-.3)]
const bay=(first:P,s:Sweep,off:number,v:number)=>{
  const front:P[]=[first,...sweep(s,off)]
  return {path:[...front,...tip(v)],tip:lengthOf(front)}
}
const second=bay([5.08,-2.86],southSecond,-.3,33.75),thirdBay=bay([6.55,-6.5],southThird,-.15,33.45)
export const secondSouth=second.path,thirdSouth=thirdBay.path
export const bayTips={second:second.tip,third:thirdBay.tip}
const westNotch:P[]=[[-32,-4.35],[-32,-2.95],[-33,-2.95],[-32.95,-1.15]]
export const thirdNorth:P[]=[...westNotch,...between(sweep(fourthSweep,-.3),-40,-7.9),...between(sweep(northSweep,-.3),-7.8,-3.9),...recess]
export const fourthGlass:P[]=[[-19.55,-3.95],...sweep(roofSweep,-.1),[22.05,18.35],[20.95,22.4],[22.2,23.1],[24,23.72],
  [25.3,24.07],[26.6,24.31],[27.95,24.45],[29.3,24.52],[30.45,24.51],[31.45,24.46]]
// Outer lips of the exposed slabs and the glass-side parapet.
const lipReturn=(v:number):P[]=>[[21.4,v],[21.45,31.2],[22.8,31.2]]
export const secondLip:P[]=[[-37.6,-4.45],...sweep(northSweep,.02),...sweep(southSecond,.1),...lipReturn(34.05)]
export const thirdLipNorth:P[]=[[-37.6,-4.45],...sweep(northSweep,.02).filter(([u,v])=>u<4.4&&!(u>2.4&&v>-4.7))]
export const thirdLipSouth:P[]=[[4.3,-4.74],...sweep(southThird,.2),...lipReturn(33.7)]
export const fourthLip:P[]=[[-32.3,-4.5],[-32.3,-3.2],[-33.3,-3.2],[-33.25,-1.05],...between(sweep(fourthSweep,.3),-40,-7.6),...between(sweep(roofSweep,.33),-7.4,13.62),
  ...sweep(bayFourth,.28),...lipReturn(33.7)]
export const roofLip:P[]=[[-19.35,-4.15],...sweep(roofSweep,.22),[21.95,18.05],[20.7,22.6],[24,23.95],[26.6,24.55],[29.3,24.76],[31.6,24.72]]

// Round columns: two storeys high below the third-floor bay, one storey
// below the second floor.
export const tallColumns:P[]=[[9.5,.4],[12.8,4],[14,9.05]]
export const lowColumns:P[]=[[-1.25,-8.45],[2.8,-6.85],[8.1,-4.95],[14.9,14.05],[14.5,20],[9.2,-11],[10.4,-11.5]]

// Ground floor, from the classroom plan.
export const lobbyFace:P[]=[[-19.8,-3],[-18.3,-2.98],[-16.33,-3.08],[-14.58,-3.29],[-12.97,-3.53],[-11.48,-3.84],
  [-10.11,-4.22],[-8.79,-4.68],[-7.5,-5.24],[-6.22,-5.93],[-4.91,-6.75],[-3.51,-7.7],[-2,-8.8],[-.33,-9.88],
  [1.47,-10.83],[3.4,-11.6],[5.55,-12.1]]
export const lobbySide:P[]=[[5.55,-12.1],[5.55,-15.05],[11.35,-18.75]]
export const loungeFace:P[]=[[11.35,-18.75],[10.35,-20.6],[9.45,-22.6],[8.65,-24.7],[8,-26.9],[7.55,-28.73]]
export const coreFace:P[]=[[24.75,-8.95],[23.15,-8.3],[18.45,-10.5],[15.4,-6.8],[13.25,-4.45],[11.1,-1.95]]
export const courtFace:P[]=[[11.1,-1.95],[12,-.75],[12.75,.6],[13.4,1.9],[14.04,3.1],[14.7,4.3],[15.3,5.5],[15.85,6.75],[16.4,8.02]]
export const terraceFace:P[]=[[16.4,8.02],[20.25,8.3],[20.36,10.07],[20.53,11.63],[20.74,13.21],[21.1,16.44],[21.4,18.1],
  [21.62,19.9],[21.87,21.76],[22.06,23.72],[22.08,24.8],[14.05,25.8]]
export const hallFace=-22.6
// Two photographs from opposite ends give the same pier spacing, 3.42 m. The
// ceiling behind the fascia panels hangs 1.2 m below the roof slab.
export const hallPiers=[-.12,3.34,6.72,10.13,13.55]
export const hallCeiling=2.93
export const hallDoors=[1.49,12.47]
export const arcadePiers=[-28.4,-25.2,-22,-18.8,-15.6,-12.4]
// Arc length from the south corner of the plaza to each brick pier.
export const plazaPiers=[12.62,15.72,25.3,28.42,31.54,34.42]

// Slab plates below the sky: second, third and fourth floors.
const head:P[]=[[arcade,hallNorth],[arcade,-11.05],[notch,-11.05],[notch,north],...arcFace.slice().reverse()]
const tail:P[]=[southPoint(southEnd,long),southPoint(southEnd,slot.a),southPoint(southEnd-slot.deep,slot.a),
  southPoint(southEnd-slot.deep,slot.b),southPoint(southEnd,slot.b),southPoint(southEnd,-18.72),[22.8,31.1],[21.35,31.1]]
export const secondPlate:P[]=[[-38.1,hallNorth],...head,...tail,[21.3,33.95],...back(southSecond,-.1),[6.35,-3.6],...back(northSweep,-.15),
  [-37.35,-4.4],[-38.1,-4.75]]
export const thirdPlate:P[]=[[-38.1,hallNorth],...head,...tail,[21.3,33.6],...back(southThird,.05),[4.3,-4.85],
  ...back(northSweep,-.15).filter(([u,v])=>u<4.1&&!(u>2.4&&v>-4.9)),[-37.35,-4.4],[-38.1,-4.75]]
export const fourthPlate:P[]=[[-32.85,hallNorth],...head,...tail,[21.3,33.6],...back(bayFourth,.1),
  ...back(roofSweep,.2).filter(([u])=>u<13.6&&u>-7.4),...back(fourthSweep,.2).filter(([u])=>u<-7.4),
  [-33.15,-1.1],[-33.2,-3.1],[-32.2,-3.1],[-32.2,-4.4],[-32.85,-4.7]]

// Collision outlines at ground level. The arcade, the passage through the
// building, the loggias and the covered terrace remain open.
const disc=([u,v]:P,r:number):P[]=>Array.from({length:8},(_,i)=>[u+r*Math.cos(i*Math.PI/4),v+r*Math.sin(i*Math.PI/4)])
const square=([u,v]:P,a:number,b:number):P[]=>[[u-a,v-b],[u+a,v-b],[u+a,v+b],[u-a,v+b]]
export const plazaStation=(t:number,off=0):P=>{
  const a=Math.atan2(plazaSouth[1]-plaza.v,plazaSouth[0]-plaza.u)+t/plaza.r
  return polar(plaza.r-off,a)
}
export const gatewayHumanitiesGroundWalls:P[][]=[
  [[notch,north],[7.55,north],...loungeFace.slice(0,-1).reverse(),...lobbySide.slice(0,-1).reverse(),...lobbyFace.slice(0,-1).reverse(),[notch,-3]],
  [[west,hallNorth],[hallFace,hallNorth],[hallFace,13.5],[-24.5,13.6],[-28.2,13.35],[-32.3,12.9],[-35.8,12.05],[-39.4,10.85],[-37.8,8.1],[-37.8,7.4],[west,7.4]],
  [...coreFace,...courtFace.slice(1),...terraceFace.slice(1),...sweep(southSecond,-.35).filter(([,v])=>v>26),[21.2,33.7],[21.3,31.1],[22.8,31.1],
    southPoint(southEnd,-18.72),southPoint(southEnd,long),...arcFace.filter((_,i)=>i*.5975<9.1),plazaStation(9.35,-.1)],
  ...tallColumns.map(p=>disc(p,.23)),...lowColumns.map(p=>disc(p,.23)),
  ...hallPiers.map(v=>square([-19.52,v],.42,.31)),...arcadePiers.map(v=>square([arcade+.3,v],.3,.42)),
  ...plazaPiers.map(t=>disc(plazaStation(t,-.4),.5)),
]
