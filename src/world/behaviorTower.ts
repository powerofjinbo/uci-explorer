import {Section} from './construction'
import {ALUMINUM,BOND,GLASS,SANDED,DICHROIC,type Batch} from './mesh'
import {slab,court,towerT,white,gold,rail,ivory,zinc,navy,honey,shadow,clay,southSlope} from './behaviorPlan'
import {guard,platform,walk} from './behaviorStair'

// The outer corner is a landing, not the centre of the tower. Stairs
// run across the long side of the triangular cap. A second axis takes
// the suspended landing back to the building's recessed stair door.
const p=8.263,q=10.412
const low=-1.964,edge=-.299,w=edge-low
const inner=low-1.773,stem=-8.241,middle=5.401
const palette=['#6cafa1','#95c481','#b6ce72','#b44f89','#42869a','#668aab','#b99191']

function fins(s:Section,x:number,v:number,first:number,detail:boolean,dir:number,film?:Batch){
  const t=s.turn(x,v,dir*Math.PI/2)
  const z=29.945,base=7.476
  const face=film?new Section(film,t.grid):undefined
  for(let j=0;j<4;j++){
    const y=j===0||j===3?base+.54:base
    t.box((j-1.5)*.447,(z+y)/2,0,.061,z-y,.112,white,ALUMINUM)
  }
  for(let j=0;j<3;j++){
    const u=(j-1)*.447
    for(let k=0;k<4;k++){
      const h=8.723+k*5.409+(j%2===0?.31:1.582)+.408*Math.sin(first)
      const l=j===0?3.081:3.843
      const dye=palette[(first+3*j+2*k)%palette.length]
      if(face){
        face.face(u-.197,u+.197,h,h+l,.018,dye,DICHROIC)
        face.turn(0,0,Math.PI).face(-u-.197,-u+.197,h,h+l,.002,dye,DICHROIC)
      }else if(!detail)t.box(u,h+l*.5,.009,.391,l,.039,dye,ALUMINUM)
      if(detail){
        for(const y of [h+.046,h+l-.053])t.box(u,y,.007,.41,.067,.094,zinc,ALUMINUM)
        t.face(u-.195,u-.184,h+.049,h+l-.049,.021,'#9da7a1',ALUMINUM)
      }
    }
  }
  if(detail)for(const y of slab){
    t.box(0,y+.032,-.142,1.422,.061,.065,rail)
    for(const u of [-.612,.611])t.box(u,y+.024,-.245,.046,.046,.524,zinc,ALUMINUM)
  }
}

function landing(s:Section,y:number,detail:boolean){
  platform(s,p,q,stem,edge,y,detail)
  platform(s,p,q,-10.362,stem,y,detail)
  const turn=s.turn(0,0,Math.PI*.5)
  guard(turn,stem,edge,y,y,-q+.057,detail)
  guard(turn,stem,inner,y,y,-p-.048,detail)
  guard(s,p,q,y,y,edge-.063,detail)
  if(detail){
    s.box((p+q)/2,y-.145,-1.487,q-p+.058,.246,2.319,gold,SANDED)
    s.box((p+q)*.5,y-.154,edge,q-p+.115,.279,.092,honey,SANDED)
  }
}

function mainFlight(s:Section,y:number,next:number,detail:boolean){
  const start=y===court
  const mid=start?7.931:y+1.725
  const offset=start?-.452:0
  const b=middle+offset
  // The mid landing is 1.73 m above the outside gallery in the three
  // repeated flights. It is lower than a half-storey switchback.
  platform(s,2.459,b,inner,edge,mid,detail)
  guard(s,2.514,b,mid,mid,edge-.063,detail)
  guard(s,2.483,b,mid,mid,inner+.079,detail)
  guard(s.turn(2.517,0,Math.PI/2),inner,edge,mid,mid,0,detail)
  walk(s,b,p,mid,y,(low+edge)/2,w,start?12:10,detail)
  const a=start?4.036:4.223
  walk(s,a,p,mid,next,inner+w*.5,w,start?16:14,detail)
}

export function gatewayStair(s:Section,detail:boolean,film?:Batch){
  const t=s.turn(-5.72,21.81,towerT)
  const levels=[court,...slab]
  for(const [x,z,start] of [[2.894,-1.998,5.136],[9.173,-5.729,court-.468],[8.427,-1.937,5.202]]){
    const [co,si]=[Math.cos(towerT),Math.sin(towerT)]
    const h=southSlope(-5.72+co*x-si*z,21.81+si*x+co*z)-.229
    t.block(x-.333,x+.333,start,h,z-.353,z+.353,gold,SANDED)
    for(const g of levels)t.box(x,g+.264,z,.694,.028,.735,clay)
  }
  for(let i=0;i<levels.length;i++){
    const y=levels[i]
    landing(t,y,detail)
    if(i+1<levels.length)mainFlight(t,y,levels[i+1],detail)
    if(!i)continue
    const door=s.turn(-3.203,8.939)
    door.face(-.966,1.012,y,y+2.582,.018,shadow)
    door.face(-.861,.928,y+.13,y+2.425,.027,navy,GLASS,2)
    if(detail)for(const x of [-.924,.063,.977])door.box(x,y+1.272,.091,.091,2.516,.152,ivory,ALUMINUM)
  }
  // The free-standing rails and strips hang from the canopy without
  // converting the open stair into a solid glass prism.
  fins(t,6.578,-.104,1,detail,0,film)
  fins(t,9.106,-.073,6,detail,0,film)
  fins(t,10.643,-2.108,3,detail,-1,film)
  fins(t,10.654,-5.927,4,detail,-1,film)
  s.box(-5.057,22.081,11.873,.539,16.611,4.542,clay,BOND)
}
