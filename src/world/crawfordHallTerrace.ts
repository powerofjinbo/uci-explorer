import type { Section } from './construction'
import { ALUMINUM, CONCRETE, SANDED, WALL } from './mesh'
import { band } from './crawfordHallBand'
import { soffit, sweep } from './crawfordHallCast'
import { channelLetters } from './studentLetters'
import { bay, bulge, deck, eastStair, fasciaLow, guardN, guardS, guardTop, guardU, gymU, gymV, hallAt, hallV, ivory,
  slabUnder, southGate, stair, westStair } from './crawfordHallPlan'
import type { XY } from './surveySites'

const inner=stair.v-stair.half-stair.wall,outer=stair.v+stair.half+stair.wall
// Four open runs leave the two flights and the south path clear.
export const guards:XY[][]=[
  [[guardU,inner],[guardU,guardN],[-guardU,guardN],[-guardU,inner]],
  [[-guardU,outer],[-guardU,guardS],[bulge.left,guardS],[bulge.left,bulge.v],[bulge.right,bulge.v],
    [bulge.right,guardS],[southGate.left,guardS]],
  [[southGate.right,guardS],[guardU,guardS],[guardU,outer]],
]
const cap:[number,number][]=[[.2,2.29],[.2,guardTop],[-.2,guardTop],[-.2,2.29]]
// The outer face leans out to a drip, then returns under the slab edge.
const wall:[number,number][]=[[.10,fasciaLow],[.26,1.16],[.06,2.0],[-.12,2.0],[-.12,fasciaLow]]

function guard(s:Section,detail:boolean){
  for(const path of guards){
    band(s,path,cap,ivory)
    band(s,path,wall,ivory)
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i],l=Math.hypot(c-a,d-b)
      const t=s.turn((a+c)/2,(b+d)/2,Math.atan2(d-b,c-a))
      // Tapered brackets stand on the module, in line with the slots.
      const along=Math.abs(c-a)>Math.abs(d-b)
      const at=along?(a+c)/2:(b+d)/2,way=along?Math.sign(c-a):Math.sign(d-b)
      // On the east side they measure eight centimetres north of the slots.
      const phase=along?bay/2:a>0?-.083:0
      const first=Math.ceil((at-l/2+.1-phase)/bay),last=Math.floor((at+l/2-.1-phase)/bay)
      for(let k=first;k<=last;k++){
        const u=way*(k*bay+phase-at)
        if(detail)sweep(t,[[1.64,u-.06,u+.06,-.1,.165],[1.98,u-.1,u+.1,-.1,.158],[2.295,u-.135,u+.135,-.1,.195]],ivory,false),
          t.g.quad(t.at(u-.1,1.98,-.1),t.at(u-.135,2.295,-.1),t.at(u+.135,2.295,-.1),t.at(u+.1,1.98,-.1),ivory)
        else t.box(u,2.14,.03,.21,.3,.2,ivory)
      }
    }
    // Close the exposed ends of each run.
    for(const [p,q] of [[path[0],path[1]],[path[path.length-1],path[path.length-2]]]){
      const x=Math.sign(q[0]-p[0])*.06,z=Math.sign(q[1]-p[1])*.06
      s.box(p[0]+x,(fasciaLow+guardTop)/2,p[1]+z,x?.14:.44,guardTop-fasciaLow+.008,z?.14:.44,ivory,SANDED)
    }
  }
}

function slab(s:Section){
  const edge=guardU-.1,court=gymU-.84,north=gymV,south=hallAt-hallV
  const plate=(a:number,b:number,v:number,w:number)=>{
    s.lid(a,b,v,w,deck,'#b9a898',CONCRETE)
    soffit(s,a,b,v,w,slabUnder,'#6d5c4f')
  }
  plate(-edge,edge,guardN+.1,-north)
  plate(-edge,edge,hallAt+hallV-.25,guardS-.1)
  plate(bulge.left+.1,bulge.right-.1,guardS-.1,bulge.v-.1)
  for(const k of [-1,1]){
    const run=(a:number,v:number,w:number)=>plate(k<0?-edge:a,k<0?-a:edge,v,w)
    run(gymU,-north,north)
    run(court,north,south+.25)
    run(gymU-.25,south+.25,hallAt+hallV-.25)
  }
  // The south path meets the open edge of the slab here.
  s.block(southGate.left,southGate.right,slabUnder-.03,deck-.004,guardS-.12,guardS+.1,'#b9b1a3',CONCRETE)
  // Synthetic turf on the west side was added before the 2026 survey.
  s.lid(-31.72,-29.95,-18.9,-6.3,deck+.012,'#5d8a5c',WALL)
}

function flight(s:Section,sign:number,f:typeof eastStair){
  // In this frame +v descends away from the courtyard.
  const t=s.turn(0,stair.v,-sign*Math.PI/2),{half,wall:w}=stair
  const rise=(f.top-f.low)/f.count,end=f.start+f.tread*(f.count-1),base=f.low-.5
  const p=t.at,edge=guardU-.1
  t.block(-half,half,base,f.top-.05,edge,f.start,'#b9b1a3',CONCRETE)
  t.g.quad(p(-half,deck,edge),p(-half,f.top,f.start),p(half,f.top,f.start),p(half,deck,edge),'#b9b1a3',CONCRETE)
  t.face(-half,half,f.top-.05,f.top,f.start,'#b9b1a3',CONCRETE)
  for(let i=1;i<f.count;i++){
    const v=f.start+f.tread*(i-1),y=f.top-rise*i
    t.block(-half,half,base,y,v,v+f.tread,i%2?'#aaa79f':'#a5a29a',CONCRETE)
    t.face(-half,half,y-.035,y-.004,v+f.tread+.002,'#5b6064')
  }
  // Solid cheek walls run level to the first riser, then fall past the last.
  const last=end+.55,start=guardU-.14
  const y0=guardTop,y1=f.low+1.2,knee=f.start+.05
  for(const k of [-1,1]){
    const a=k<0?-half-w:half,b=k<0?-half:half+w
    for(const [v,n,h,g] of [[start,knee,y0,y0],[knee,last,y0,y1]] as const){
      t.g.quad(p(b,base,n),p(b,base,v),p(b,h,v),p(b,g,n),ivory,SANDED)
      t.g.quad(p(a,base,v),p(a,base,n),p(a,g,n),p(a,h,v),ivory,SANDED)
      t.g.quad(p(a,h,v),p(a,g,n),p(b,g,n),p(b,h,v),ivory,SANDED)
    }
    t.face(a,b,base,y1,last,ivory,SANDED)
    t.turn(0,start,Math.PI).face(-b,-a,base,y0,0,ivory,SANDED)
  }
}

export function crawfordHallTerrace(s:Section,detail:boolean){
  slab(s)
  guard(s,detail)
  flight(s,1,eastStair)
  flight(s,-1,westStair)
  // The digital timer is fixed to the parapet, facing the water.
  const north=s.turn(0,0,Math.PI)
  north.box(4.1,1.6,-guardN+.31,1.66,.52,.17,'#33302c',ALUMINUM)
  north.face(3.36,4.84,1.42,1.78,-guardN+.4,'#1d1512')
  if(!detail)return
  const east=s.turn(0,14.14,-Math.PI/2)
  channelLetters(east,'CRAWFORD HALL',2.1,1.545,.19,guardU+.168,'#44474a','#34373a','#34373a',.028)
}
