// Use the theatre's wall planes as the common frame. The two galleries
// and the neighbouring Arts Plaza have independent measured rotations.
import {axis,beallGrid,contemporaryGrid,trevorTheatreGrid,metric,plan,type XY} from './surveySites'
import {profile,type CourtGrade} from './highBayGrade'
import type {Ground,Finish} from './studentGradeField'
import type {XYZ} from './mesh'

export const grid=trevorTheatreGrid
export const studioGrid=axis(-183.13,-466.14,-.469212)
export const arts=(u:number,v:number)=>metric(grid,...plan(contemporaryGrid,u,v))
export const gardenUV=(u:number,v:number)=>metric(contemporaryGrid,...plan(grid,u,v))
export const beall=(u:number,v:number)=>metric(grid,...plan(beallGrid,u,v))
export const studio=(u:number,v:number)=>metric(grid,...plan(studioGrid,u,v))
export const flat=(y:number)=>()=>y
export const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.min(1,Math.max(0,t))
export const prop=(v:number,a:number,b:number)=>(v-a)/(b-a)
export const cuts=(...xs:number[])=>[...new Set(xs)].sort((a,b)=>a-b)
export const rect=(x:number,z:number,u:number,v:number):XY[]=>[[x,z],[u,z],[u,v],[x,v]]
export const between=([x,z]:XY,[u,v]:XY,t:number):XY=>[x+(u-x)*t,z+(v-z)*t]
export const atU=([x,z]:XY,[u,v]:XY,r:number)=>z+(r-x)*(v-z)/(u-x)
export const atV=([x,z]:XY,[u,v]:XY,r:number)=>x+(r-z)*(u-x)/(v-z)
export const row=(values:XY[])=>{
  const y=profile(values)
  return (_u:number,v:number)=>y(v)
}

// Height samples are in centimetres relative to the campus datum. Evaluate
// along the measured section first, then interpolate to intervening joints.
export function sections(xs:number[],zs:number[],heights:number[][]):Ground{
  const rows=heights.map(h=>profile(xs.map((x,i)=>[x,h[i]/100])))
  return (x,z)=>{
    for(let i=1;i<zs.length;i++)
      if(z<=zs[i])return mix(rows[i-1](x),rows[i](x),prop(z,zs[i-1],zs[i]))
    return rows[rows.length-1](x)
  }
}

export interface Bed {name:string;ring:XY[];grass?:boolean}
export interface Flight {
  start:number;end:number;n:number;bottom:number;top:number;near:number;far:number
}
export const add=(field:CourtGrade,us:number[],vs:number[],height:Ground,finish:Finish='walk')=>
  field.pad(us,vs,height,finish,0)
export const vertex=([x,z]:XY,y:number):XYZ=>[x,y,z]
// Connect two parallel borders, each retaining the actual station and
// height at which it meets the adjoining building or surveyed pavement.
export function ribbon(field:CourtGrade,pairs:[XYZ,XYZ][],finish:Finish='walk'){
  for(let i=1;i<pairs.length;i++){
    const [a,b]=pairs[i-1],[d,c]=pairs[i]
    field.patch(a,b,c,d,finish)
  }
}

export function stepStations({start,end,n}:Flight){
  // start and end are the first and last visible risers. N risers leave
  // N-1 exposed treads between the two flat or gently falling landings.
  return Array.from({length:n},(_,i)=>start+(end-start)*i/(n-1))
}
export function stair(field:CourtGrade,f:Flight){
  const xs=stepStations(f)
  for(let i=1;i<f.n;i++)
    add(field,[xs[i-1],xs[i]],[f.near,f.far],flat(mix(f.bottom,f.top,i/f.n)),'stone')
}

// Retain the studio's piecewise grade even where the narrow passage
// is mostly hidden beneath the two eaves in the orthophotographs.
export const studioSeam:XY[]=[
  [-31.28,-.68],[-30,-.66],[-28,-.61],[-24,-.61],[-20,-.59],[-16,-.57],
  [-12,-.61],[-8,-.62],[-4,-.62],[0,-.59],[4,-.60],[8,-.56],[12,-.57],
  [16,-.56],[20,-.54],[23.64772641,-.531],
]
export const studioX=-26.46
export const studioPoint=(v:number)=>studio(studioX,v)
export const seamStart=studioPoint(studioSeam[0][0])
export const seamEnd=studioPoint(studioSeam[studioSeam.length-1][0])
export const seamX=(z:number)=>atV(seamStart,seamEnd,z)
export const seamHeight=profile(studioSeam.map(([v,y])=>[studioPoint(v)[1],y]))
export const plazaCorner=beall(-37.04,-12.51)
export const plazaWest=beall(-61.45,-.764)
export const plazaSouth=beall(-61.45,20.56)
export const plazaX=(z:number)=>atV(plazaWest,plazaSouth,z)
export const musicStart=beall(-54,20.56)
export const musicEnd=beall(-54,36.745)
export const musicX=(z:number)=>atV(musicStart,musicEnd,z)
export const musicHeight=profile([
  [20.56,-1.206],[21.656,-1.18565],[24,-1.138],[26,-1.111],
  [28,-1.055],[30.025,-.99],[32.355,-.931],[34.51,-.884],[36.745,-.858],
].map(([v,y]):XY=>[beall(-54,v)[1],y]))
export const musicZ=(x:number)=>atU(plazaSouth,musicStart,x)
