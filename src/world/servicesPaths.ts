import type {XY} from './surveySites'
import {officeR,officeSouth,upperGrade,wing} from './servicesPlan'

export const courtY=(_x:number,z:number)=>upperGrade+.0066*(z-2.316)
export const counselY=(x:number,z:number)=>upperGrade+.014*(.866025404*x-.5*z-officeR)

// Each row crosses the approach, from the concrete outside the doors to
// the edge of the drive. Elevations are independently measured on each
// side. Keep the diagonal in both the drawn paving and the height query.
type Station=[x:number,z:number,h:number]
export type Row=[left:Station,right:Station]
export type Field={path:XY[],level:(x:number,z:number)=>number}
const atCourt=(x:number,z:number):Station=>[x,z,courtY(x,z)]
const atWing=(u:number,v:number,h?:number):Station=>{
  const [x,z]=wing(u,v)
  return [x,z,h??counselY(x,z)]
}

export const careerPath:Row[]=[
  [atCourt(-5.227,-4.536),atCourt(-3.079,-4.413)],
  [[-5.078,-6.672,.317],[-2.958,-6.606,.331]],
  [[-4.966,-7.385,.374],[-2.844,-7.284,.389]],
  [[-4.571,-8.547,.541],[-2.393,-8.206,.481]],
  [[-4.216,-9.905,.757],[-1.974,-9.379,.622]],
  [[-3.794,-11.371,.829],[-1.672,-10.324,.704]],
]
export const counselPath:Row[]=[
  [atWing(-5.182,-17.241),atWing(-5.182,-14.592)],
  [atWing(-4.274,-17.042,.519),atWing(-4.203,-14.793,.537)],
  [atWing(-2.765,-16.961,.658),atWing(-2.724,-14.858,.724)],
  [atWing(-1.342,-16.925,.795),atWing(-1.262,-14.849,.862)],
  [atWing(.548,-16.972,.886),atWing(.982,-14.824,.934)],
]
export const stationPoint=([x,z]:Station):XY=>[x,z]

function grade(a:Station,b:Station,c:Station):Field{
  const x=b[0]-a[0],z=b[1]-a[1],u=c[0]-a[0],v=c[1]-a[1]
  const h=b[2]-a[2],k=c[2]-a[2],det=x*v-z*u
  const dx=(h*v-k*z)/det,dz=(k*x-h*u)/det
  return {
    path:[a,b,c].map(stationPoint),
    level:(x:number,z:number)=>a[2]+(x-a[0])*dx+(z-a[1])*dz,
  }
}
function arm(rows:Row[]){
  const pieces:Field[]=[]
  for(let i=1;i<rows.length;i++){
    const [a,b]=rows[i-1],[c,d]=rows[i]
    pieces.push(grade(a,b,d),grade(a,d,c))
  }
  return pieces
}
const outline=(rows:Row[])=>[
  ...rows.map(r=>stationPoint(r[0])),...rows.map(r=>stationPoint(r[1])).reverse(),
]
export const careerArm=outline(careerPath),counselArm=outline(counselPath)
// A third, short walk passes between the two porches. The return
// under the office is slightly higher than the far side of the
// curved seat. Follow both door datums along the shared boundaries.
const corner=atWing(officeR,officeSouth)
const returnA=atWing(-7.356,officeSouth),returnB=atWing(-5.844,-11.718)
const seatA=atCourt(-11.45,-4.025),seatB=atCourt(-9.753,-3.787)
const outsideA:Station=[-9.432,-6.401,.362],outsideB=atCourt(-9.224,-4.664)
export const cornerWalk=[
  grade(corner,returnA,seatA),grade(returnA,returnB,outsideA),
  grade(returnA,outsideA,outsideB),grade(returnA,outsideB,seatA),
  grade(outsideB,seatB,seatA),
]
export const approachFields=[...arm(careerPath),...arm(counselPath),...cornerWalk]
