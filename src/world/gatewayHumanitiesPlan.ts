// Humanities Gateway in the grid of its north wing, in metres. Wall
// planes, slab edges and roofs were fitted to 3DEP returns. The south
// wing stands on a second grid, turned 82.889 degrees from the first.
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
export const thirdSweep:Sweep={at:[-38.035,-.435],heading:18.39*deg,
  arcs:[[17.356,-45.463],[16.372,-23.021]]}
export const bayThird:Sweep={at:[14.053,13.298],heading:97.17*deg,arcs:[[4.448,42.517],[18.869,-14.297]]}
export const bayFourth:Sweep={at:[14.189,13.174],heading:94.08*deg,arcs:[[4.478,23.684],[16.981,-13.643]]}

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
export const north=-28.73,long=-34.61,southEnd=34.64

const back=(s:Sweep,d:number)=>sweep(s,d).reverse()
export const mainRoof:P[]=[
  [-20.18,-29.02],...plazaArc(31.5,-29.02,-34.82),southPoint(28.85,-34.82),
  [33.53,24.89],[33.35,23.8],[31.8,24],[31.6,24.72],[29.3,24.76],[26.6,24.55],[24,23.95],[20.35,22.72],
  [21.95,18],[22.85,18.1],...back(roofSweep,.2),[-19.6,-3.9],[-19.3,-4.45],
  [-23.4,-4.45],[-23.4,-11.2],[-20.18,-11.2],
]
export const fourthNorth:P[]=[
  [-32.75,-9.72],[-23.3,-9.72],[-23.3,-4.5],[-19.3,-4.5],[-12,-3.4],
  ...back(fourthSweep,.32).filter(([u])=>u<-12),[-31.8,-4.3],[-32.75,-4.6],
]
export const fourthSouth:P[]=[
  ...sweep(bayFourth,.3),[20.65,33.95],[21.35,31],[22.95,31.05],[22.95,32.15],[32.1,30.95],[32.2,30.05],
  [33.5,29.9],[33.6,30.78],southPoint(34.82,-34.82),southPoint(28.6,-34.82),[33.3,24.2],[21,22.4],[23.1,17],[15.4,12.7],
]
export const thirdNorth:P[]=[
  [-38.3,-9.72],[-32.5,-9.72],[-32.5,-4.6],[-31.8,-4.3],[-33.2,-1],[-28,1],[-22,1.5],
  ...back(thirdSweep,.28).filter(([u])=>u<-22),[-37.35,-4.2],[-38.3,-4.75],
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

export const gatewayHumanitiesOutline:P[]=[
  [-46.1,-9.8],[-23.4,-9.8],[-23.4,-28.95],...plazaArc(31.5,-28.95,-34.82),southPoint(34.82,-34.82),
  [33.6,30.78],[33.5,29.95],[32.2,30.1],[32.1,30.95],[22.95,32.15],[22.95,31.05],[21.35,31],[20.65,33.95],
  ...sweep(bayFourth,.3).reverse(),...back(roofSweep,.2).filter(([u])=>u<13.8&&u>-9.4),
  ...back(fourthSweep,.32).filter(([u])=>u<-9.4&&u>-18.9),[-19.03,13.88],[-24.5,13.9],[-28.2,13.65],
  [-32.3,13.2],[-35.9,12.35],[-39.75,11.1],[-38.05,8.2],[-38.1,7.6],[-46.1,7.6],
]
