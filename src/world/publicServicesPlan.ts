import type {XY} from './surveySites'

// UCI #7 has two street grids. Use the same origin for both, at the
// original Public Services centroid. The diagonal runs SW to NE.
export const policeID=123485747
export const axisAngle=-.015529,turn=-Math.PI/4
export const foyer=2.142,roof=9.879,high=11.264
export const intoPS=(u:number,v:number):XY=>[(u+v)*Math.SQRT1_2,(v-u)*Math.SQRT1_2]
export const intoPD=(x:number,z:number):XY=>[(x-z)*Math.SQRT1_2,(x+z)*Math.SQRT1_2]
export const near=-18.698,far=22.276,face=16.762,back=22.933,joint=5.83
export const walk=10.764
export const links=[[-14.397,-12.333],[16.508,18.583]] as const
const n=-10.461,w=-9.942,e=20.637,s=17.543
export const courtX=3.644,courtZ=3.141
const start=e*Math.SQRT2-walk,finish=walk-s*Math.SQRT2
export const hall:XY[]=[
  [w,n],[e,n],intoPS(start,walk),intoPS(walk-courtZ*Math.SQRT2,walk),
  [courtX,courtZ],intoPS(courtX*Math.SQRT2-walk,walk),intoPS(finish,walk),[w,s],
]
export const block:XY[]=[[near,face],[far,face],[far,back],[near,back]]
export const outer=26.815,last=25.061
export const elbow:XY[]=[[back-last*Math.SQRT2,back],[outer*Math.SQRT2-back,back],intoPD(outer,last)]
export const canopy:XY[]=[intoPD(8.333,7.754),intoPD(face*Math.SQRT2-7.754,7.754),intoPD(8.333,face*Math.SQRT2-8.333)]
export const diagonal:XY[]=[block[0],block[1],block[2],elbow[1],elbow[2],elbow[0],block[3]]
export const hallWalls:XY[][]=[hall]
export const policeWalls:XY[][]=[diagonal,canopy]
export const ridge=(u:number,v:number)=>11.09975+.01884*u-.00954*v
export const hip=(u:number,v:number)=>{
  const [x,z]=intoPS(u,v)
  return 10.43704-.01609*x-.00867*z
}
