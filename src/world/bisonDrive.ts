import {profile,type CourtGrade} from './highBayGrade'
import type {Finish} from './studentGradeField'
import type {XY} from './surveySites'

// Centre of Biological Court in the modular building frame. The crosswalk
// at 515 is on the broad crowned section. The pinch point east of the
// junction has an uphill walk on only the north side.
export const centre=profile([[-24.8,21.464],[-18,22.384],[-12,23.078],[-6,23.493],[0,23.729],
  [4.926,23.762],[9.23,23.679],[14,23.407],[18.61,23.012],[24.25,22.26],[28.6,21.483],
  [32.4,20.725],[41,18.934],[48,17.418],[55,16.08],[62,15.173],[69,14.512],
  [76,14.265],[83,14.298],[90,14.604],[100,15.308],[112,16.353],[121,17.284]])
export const crown=profile([[-24.8,8.262],[-12,8.584],[0,8.891],[6,9.014],[18.61,9.273],
  [28.6,9.522],[41,9.828],[48,10],[55,10.14],[62,10.279],[69,10.443],[76,10.614],
  [83,10.799],[90,10.94],[100,11.067],[112,11.109],[121,11.126]])
const half=profile([[-24.8,3.415],[24.25,3.419],[32.4,3.515],[41,3.486],[48,3.112],[55,2.984]])
const fall=profile([[-24.8,.035],[24.25,.041],[41,.066],[69,.064],[100,.087],[121,.047]])
const ramp=profile([[-24.8,.141],[4.126,.135],[5.306,.003],[8.437,.003],[9.728,.134],
  [24.25,.135],[28.6,.073],[32.4,.018],[41,.016],[45.844,.014],[48,.127]])
export const inside=(u:number)=>centre(u)-half(u)-2.285+Math.max(0,.789-.0784*(u+24.8))
const outside=(u:number)=>centre(u)+half(u)+2.235
export const lip=(u:number)=>crown(u)-fall(u)+ramp(u)
export const walkHeight=(u:number)=>lip(u)+.036
export const frontage=[-24.8,-23.235,-21.404,-18,-16.863,-14.962,-12,-6,-2.769,0,3.646,4.126,5.306,
  8.437,9.728,14,18.61,22.31,23.892,24.25]
// Reuse the eastern edge of the service drive at the foot of the
// NS II bank. Heights here are the lip of the concrete gutter.
const southRows=[
  [29.561,37.753,10.002],[34.2,37.817,10.341],[41.5,37.939,10.683],
  [49.5,38.054,10.962],[57,38.212,11.296],[61.8,38.32,11.441],
]
const southHalf=3.431
export const serviceEdge=[
  [45.844,outside(45.844),walkHeight(45.844)],
  ...southRows.map(([v,u,y])=>[u+southHalf,v,y-.028]),
]
const nodes=[...frontage,28.6,32.4,41,45.844,48,55,62,69,76,83,90,100,112,121]

// Keep the rendered strips and the floor queries on the same surveyed
// break lines, including the two intentional interruptions in the kerb.
export function courtDrive(f:CourtGrade){
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i]
    for(const side of [-1,1]){
      const edge=(u:number)=>centre(u)+side*half(u)
      const back=(u:number)=>side>0?outside(u):inside(u)
      const low=(u:number)=>crown(u)-fall(u)
      const strip=(l:(u:number)=>number,r:(u:number)=>number,y:(u:number)=>number,
        h:(u:number)=>number,finish:Finish)=>{
        f.patch([a,y(a),l(a)],[b,y(b),l(b)],[b,h(b),r(b)],[a,h(a),r(a)],finish)
      }
      strip(centre,edge,crown,low,'stall')
      const gap=a>=28.6&&b<=45.844
      if(side===1&&b>28.6&&!gap){
        f.side([a,low(a),edge(a)],[b,low(b),edge(b)],.429)
        continue
      }
      const gutter=(u:number)=>edge(u)+side*.38
      strip(edge,gutter,low,u=>low(u)-.011,'gutter')
      f.side([a,lip(a),gutter(a)],[b,lip(b),gutter(b)],.242)
      strip(gutter,back,lip,walkHeight,gap?'road':'walk')
      f.side([a,walkHeight(a),back(a)],[b,walkHeight(b),back(b)],.341)
      if(i===1||b===121){
        const x=i===1?a:b
        f.side([x,crown(x),centre(x)],[x,low(x),edge(x)],.384,'stall')
        f.side([x,low(x),edge(x)],[x,walkHeight(x),back(x)],.36)
      }
    }
  }

  // Link each approach to the same apex of the crossing. Distinct
  // profiles follow the steeper descent into the loading court at 517.
  for(const sign of [-1,1]){
    const north=sign<0
    const rim=north?inside:outside
    const pts=(z:number,u:number,y:number):[number,number,number]=>[u,y,z]
    const rows=north?[
      [10.542,36.493,9.721],[6,36.066,9.791],[0,35.391,9.717],[-5,34.732,9.452],
      [-12,33.959,8.94],[-20,33.251,8.167],[-28,33.102,7.482],[-33.57,33.358,7.106],
    ]:southRows
    const xs=[28.6,32.4,41,45.844]
    let last=xs.map(u=>pts(rim(u),u,walkHeight(u)))
    for(const [z,u,y] of rows){
      const q=north?3.065:southHalf
      const current=[pts(z,u-q,y-.028),pts(z,u-q+.269,y-.049),
        pts(z,u+q-.276,y-.049),pts(z,u+q,y-.028)]
      for(let j=1;j<4;j++){
        f.patch(last[j-1],last[j],current[j],current[j-1],j===2||(!north&&j===3)?'stall':'gutter')
      }
      for(const i of [0,3])f.side(last[i],current[i],.34)
      last=current
    }
    f.side(last[0],last[3],.31,'stall')
  }
}

export const stopMarks:[XY,number][]=[
  [[20.927,24.125],1.435],[[35.059,9.418],3.023],[[39.309,29.747],-.013],
]
