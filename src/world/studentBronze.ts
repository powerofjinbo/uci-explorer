import {Vector3} from 'three'
import type {Section} from './construction'
import {AGED_BRONZE,ALUMINUM,type XYZ} from './mesh'

// An original volumetric sculpture for the suspended giant anteater.
// Stations follow each anatomical centreline, with separate radii in
// the lateral and sagittal directions. The paws turn back at the wrist.
type Knot=[x:number,y:number,z:number,height:number,width:number]
function catmull(p:number[][],u:number,k:number){
  const i=Math.max(0,Math.min(p.length-2,Math.floor(u))),t=u-i
  const a=p[Math.max(0,i-1)][k],b=p[i][k],c=p[i+1][k],d=p[Math.min(i+2,p.length-1)][k]
  return b+t*.5*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
}

export function cast(s:Section,knots:Knot[],colour:string,sides:number,steps:number,fluting=0){
  const rings=(knots.length-1)*steps
  const xyz=(p:Vector3):XYZ=>[p.x,p.y,p.z]
  function layer(i:number){
    const t=i/steps
    const [x,y,z,r,d]=[0,1,2,3,4].map(k=>catmull(knots,t,k))
    const dx=catmull(knots,t+.001,0)-catmull(knots,t-.001,0)
    const dy=catmull(knots,t+.001,1)-catmull(knots,t-.001,1)
    const L=Math.max(1e-7,Math.hypot(dx,dy))
    return Array.from({length:sides},(_,j)=>{
      const a=j*Math.PI*2/sides
      const ridge=1+fluting*(.621*Math.sin(a*7+t*.923)+.379*Math.sin(3*a-2*t))
      const q=Math.max(.002,r)*Math.cos(a)*ridge
      return new Vector3(...s.at(x-dy/L*q,y+dx/L*q,z+Math.max(.002,d)*Math.sin(a)*ridge))
    })
  }
  const path=Array.from({length:rings+1},(_,i)=>layer(i))
  const normals=path.map((row,i)=>row.map((_,j)=>{
    const lateral=row[(j+1)%sides].clone().sub(row[(j+sides-1)%sides])
    const tangent=path[Math.min(rings,i+1)][j].clone().sub(path[Math.max(i-1,0)][j])
    return xyz(lateral.cross(tangent).normalize())
  }))
  for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){
    const e=(j+1)%sides
    s.g.smoothPanel([xyz(path[i][j]),xyz(path[i][e]),xyz(path[i+1][e]),xyz(path[i+1][j])],
      [normals[i][j],normals[i][e],normals[i+1][e],normals[i+1][j]],
      colour,AGED_BRONZE,i/rings,2*j/sides,1/rings,2/sides)
  }
  for(const i of [0,rings]){
    const c=xyz(new Vector3(...s.at(...knots[i===0?0:knots.length-1].slice(0,3) as XYZ)))
    for(let j=0;j<sides;j++){
      const k=(j+1)%sides
      s.g.tri(c,xyz(path[i][i?j:k]),xyz(path[i][i?k:j]),colour,AGED_BRONZE)
    }
  }
}

const hide='#685145',dark='#483a32',nose='#322e2b',polish='#947252'
export function bronzeAnteater(t:Section,detail:boolean){
  const s=t.turn(2.084,0,-Math.PI/2)
  const n=detail?3:1,d=detail?16:8
  // Concealed cleats link the casting to the three inner hangers.
  for(const [u,y] of [[-1.179,4.241],[0,4.382],[1.179,4.268]]){
    s.box(u,y,-.574,.139,.161,.162,'#292727',ALUMINUM)
    s.box(u,y,-.318,.062,.059,.599,'#403b37',ALUMINUM)
  }
  cast(s,[[-1.114,4.251,0,.027,.035],[-.968,4.312,0,.226,.183],
    [-.704,4.385,0,.38,.277],[-.281,4.388,0,.41,.293],[.117,4.372,0,.388,.292],
    [.402,4.364,0,.372,.288],[.635,4.372,0,.301,.249],[.803,4.333,0,.263,.221],
    [1.009,4.316,0,.201,.164],[1.247,4.263,0,.123,.117],[1.474,4.172,0,.089,.086],
    [1.729,4.033,0,.054,.061],[1.816,3.941,0,.047,.059]],hide,d,n,.044)
  cast(s,[[-1.759,3.651,-.036,.027,.034],[-1.706,3.791,-.036,.123,.104],
    [-1.533,4.008,-.026,.219,.164],[-1.371,4.156,-.019,.296,.221],
    [-1.113,4.254,0,.294,.231],[-.867,4.336,0,.254,.181],[-.617,4.397,0,.083,.084]],
    dark,detail?20:8,n,.13)
  for(const sign of [-1,1]){
    const a=sign===1?0:.446,b=sign===1?0:.322
    const q=.148*sign
    cast(s,[[-.653,4.468,q,.154,.098],[-.715+a/3,4.195,q,.279,.18],
      [-.753+2*a/3,4.039,q,.218,.17],[-.883+a,3.842,q,.166,.127],
      [-.822+a,3.681,q,.123,.113],[-.699+a,3.621,q,.085,.096],[-.607+a,3.627,q,.026,.041]],
      hide,d-2,n,.069)
    cast(s,[[.155+b,4.472,q,.099,.112],[.211+b,4.272,q,.267,.182],
      [.282+b,4.003,q,.245,.176],[.237+b,3.853+b*.29,q,.163,.153],
      [.207+b,3.724+b*.475,q,.133,.106],[.311+b,3.644+b*.492,q,.098,.103],[.454+b,3.628+b*.491,q,.054,.066]],
      dark,d-2,n,.057)
    if(!detail)continue
    for(let j=0;j<3;j++){
      const z=q+(j-1)*.043
      s.pipe([.404+b,3.64+b*.49,z],[.489+b,3.619+b*.49,z],.022,polish,6,.015)
      s.pipe([.489+b,3.619+b*.49,z],[.5+b,3.57+b*.49,z],.015,polish,6,.003)
    }
    // The dark shoulder band curves back to a fine point on the flank.
    cast(s,[[-.614,4.621,.235*sign,.009,.017],[-.323,4.503,.277*sign,.04,.042],
      [.038,4.362,.291*sign,.063,.03],[.376,4.229,.293*sign,.112,.045],
      [.568,4.213,.239*sign,.083,.041],[.889,4.219,.178*sign,.015,.018]],dark,8,2,.09)
    s.pipe([.682,4.339,.169*sign],[.595,4.467,.237*sign],.052,hide,9,.087)
    s.pipe([.602,4.461,.233*sign],[.606,4.481,.249*sign],.066,nose,8,.02)
    s.pipe([.986,4.334,.164*sign],[.992,4.353,.193*sign],.032,nose,9,.014)
    // Cast ridges follow the tail in overlapping tufts.
    for(let j=0;j<23;j++){
      const f=j/22
      const x=-.762-.629*f,h=4.541-.248*f,z=sign*(.11+.12*Math.sin(f*3.14))
      s.pipe([x,h,z],[x-.251,h-.151,z+.011*sign],.028,j%4===1?hide:dark,5,.023)
      s.pipe([x-.251,h-.151,z+.011*sign],[x-.357,h-.321-.143*f,z-.064*sign],.022,dark,5,.003)
    }
  }
  if(detail)s.pipe([1.773,3.983,0],[1.836,3.932,0],.054,nose,9,.038)
}
