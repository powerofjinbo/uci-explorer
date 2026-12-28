import {ALUMINUM,SANDED} from './mesh'
import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {
  backFin,entryFloor as y,entryNorth,entrySouth,finWidth,frontFin,
  finNose as start,portalEnd,
} from './culturalPlan'
import {blue,cap,clay,glazing,paint,rail,sand,tar,teak} from './culturalMaterials'

const r=finWidth/2,low=2.625,high=5.533,top=7.603
const pi=Math.PI

// Thin round-ended shear walls rise above the canopy. The opening
// through each side carries the blue marker and its round wall anchors.
function piercedEnd(p:Section,z:number,detail:boolean){
  const t=p.turn(0,z)
  const a=.764,b=3.659,m=(a+b)/2
  t.block(start,b,.75,low,-r,r,sand,SANDED)
  t.block(start,a,low,4.936,-r,r,sand,SANDED)
  t.block(start,a,4.936,high,-r,r,clay,SANDED)
  t.block(start,b,high,top,-r,r,clay,SANDED)
  t.block(b,3.961,.751,4.936,-r,r,sand,SANDED)
  t.block(b,3.961,4.936,top,-r,r,clay,SANDED)
  t.post(start,.75,0,r,4.186,sand,20,r,SANDED)
  t.post(start,4.936,0,r,top-4.936,clay,20,r,SANDED)
  t.post(start,top,0,r+.017,.095,cap,20,r+.017,ALUMINUM)
  t.box(m,3.658,0,.327,2.079,.244,blue,ALUMINUM)
  t.pipe([a,3.119,0],[b,3.119,0],.015,rail)
  if(!detail)return
  for(const x of [a,m-.166,m+.166,b]){
    t.pipe([x-.035,3.119,0],[x+.035,3.119,0],.139,tar,14)
    t.pipe([x-.047,3.119,0],[x+.047,3.119,0],.031,rail,10)
    for(const d of [-1,1]){
      const pt=(j:number)=>t.at(x+d*.035,3.119+.139*Math.cos(j*Math.PI/7),d*.139*Math.sin(j*Math.PI/7))
      for(let j=0;j<14;j++)t.g.tri(t.at(x+d*.035,3.119,0),pt(j),pt(j+1),blue,ALUMINUM)
    }
  }
  for(const x of [m-.147,m+.147])t.box(x,3.657,0,.027,2.077,.259,rail,ALUMINUM)
  t.box(m,4.701,0,.331,.018,.246,'#516785',ALUMINUM)
  t.box(m,low+.015,0,.424,.034,.27,rail,ALUMINUM)
  for(const d of [-1,1]){
    const v=d*(r+.002)
    for(const h of [3.119,4.936,5.683,6.198]){
      t.box((a+start)/2,h,v,a-start,.012,.006,paint)
      t.box((b+3.961)/2,h,v,3.961-b,.012,.006,paint)
      if(h>high)t.box(m,h,v,b-a,.012,.006,paint)
    }
    t.box(start+.036,5.205,v,.012,top-2.82,.006,teak)
    for(const x of [1.84,3.612]){
      t.box(x,(high+top)/2,v,.012,top-high,.006,paint)
    }
  }
}

function cheek(p:Section,z:number,exposed:boolean,detail:boolean){
  const t=p.turn(exposed?portalEnd:3.961,z+(exposed?-r:r),exposed?pi:0)
  const width=portalEnd-3.961
  const wall=(a:number,b:number,l:number,h:number)=>t.block(a,b,l,h,-finWidth,0,sand,SANDED)
  wall(0,width,.372,y+.026)
  wall(0,width,5.151,top)
  if(exposed){
    let edge=0
    for(const [lo,hi,count] of [[2.699,5.137,3],[5.627,8.643,3],[10.009,11.765,2],[12.064,13.826,2]]){
      wall(edge,lo,y+.026,5.151)
      wall(lo,hi,y+.026,2.835)
      t.ribbon(lo,hi,2.827,5.156,-.199,count,glazing,tar,.068,4.53)
      t.box((lo+hi)/2,2.837,-.103,hi-lo+.105,.076,.465,paint,ALUMINUM)
      if(detail){
        const room=t.turn(0,-.252,Math.PI)
        room.face(-hi,-lo,2.829,5.158,0,'#8a968c')
        room.face(-hi,-lo,3.038,5.129,.024,'#c0b8a7')
        room.box(-(lo+hi)/2,3.036,.026,hi-lo,.03,.043,rail)
        t.box((lo+hi)/2,5.139,-.089,hi-lo+.083,.078,.281,teak,ALUMINUM)
        for(const u of [lo,hi])t.box(u,3.994,-.094,.054,2.328,.197,rail,ALUMINUM)
      }
      edge=hi
    }
    wall(edge,width,y+.026,5.151)
  }else wall(0,width,y+.026,5.151)
  if(!detail)return
  for(const h of [5.683,6.197])t.box(width/2,h,.003,width,.013,.009,paint)
  for(let j=1;j<=7;j++)t.box(j*width/8,6.397,.003,.011,2.442,.008,paint)
}

export function culturalFins(p:Section,text?:Inscriptions){
  for(const z of [frontFin,backFin]){
    piercedEnd(p,z,!!text)
    cheek(p,z,z===frontFin,!!text)
    p.block(start,portalEnd+.021,top,top+.095,z-r-.036,z+r+.036,cap,ALUMINUM)
  }
  if(!text)return
  const t=p.turn(0,entryNorth,pi)
  // The same wall carries the long title and three dark vertical inlays.
  text.put(t.at(-4.994,7.081,.023),t.grid.angle,'CROSS-CULTURAL CENTER',9.144,.403,'#4c382c')
  for(const x of [-2.148,-4.789,-7.406]){
    t.box(x,6.052,.019,.102,.566,.035,blue,ALUMINUM)
    t.box(x,6.052,.035,.038,.553,.016,rail,ALUMINUM)
  }
  for(const x of [4.688,7.431,10.184,12.927]){
    p.box(x,4.594,entrySouth+.007,.108,.113,.016,blue,ALUMINUM)
  }
}
