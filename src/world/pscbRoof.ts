import type {Section} from './construction'
import {ALUMINUM,LIGHT,LOUVER,MEMBRANE,SANDED,STANDING_SEAM} from './mesh'
import {fan} from './roofFan'
import {cream,crown,east,eave,edge,ends,front,lintel,mid,rear,sand,trim,upstand,well,west} from './pscbPlan'

const left=-7.752,right=1.551,inner=-6.96
const rose='#9f5149',steel='#b7b6ab',edgeMetal='#bdc0b7'
export const foldY=(u:number,v:number)=>26.275093-.495292*u-.000347*v

// The high cream curb surrounds a deep, open mechanical well. A separate
// pitched roof meets its outer wall below the coping, leaving a strip of
// unbroken concrete visible from Ring Road.
function mansard(s:Section,detail:boolean){
  const {at,g}=s
  const low=7.523,start=west+.247,end=east-.247
  const hi=upstand,point=(u:number,v:number,h=0)=>at(u,foldY(u,v)+h,v)
  g.quad(point(hi,start),point(hi,end),point(low,end),point(low,start),rose,STANDING_SEAM)
  const count=92,step=(end-start)/count
  g.mapUV(0,1,count*.465,1,count*.465,6.742,0,6.742)
  if(detail){
    for(let j=1;j<count;j++){
      const v=start+j*step
      const a=point(hi,v-.016,-.005),b=point(hi,v,.033),c=point(hi,v+.016,-.005)
      const d=point(low,v-.016,-.005),e=point(low,v,.033),f=point(low,v+.016,-.005)
      g.quad(a,b,e,d,'#85443e',ALUMINUM)
      g.quad(b,c,f,e,'#bc6961',ALUMINUM)
    }
  }
  s.block(low-.008,front-.097,22.40,eave-.052,start,end,'#71433b',ALUMINUM)
  for(const sign of ends){
    const v=edge(sign),z=v-sign*.247
    const a=sign===1?front:hi,b=sign===1?hi:front
    const cap=(u:number)=>25.114-.443*(u-upstand)
    g.quad(at(a,eave,v),at(a,cap(a),v),at(b,cap(b),v),at(b,eave,v),sand,SANDED)
    g.quad(at(a,cap(a),v),at(a,cap(a),z),at(b,cap(b),z),at(b,cap(b),v),trim,ALUMINUM)
    g.quad(at(b,22.46,z),at(b,cap(b),z),at(a,cap(a),z),at(a,22.46,z),trim,SANDED)
  }
}

function screen(s:Section,detail:boolean){
  const cap=25.096
  s.block(inner,right,22.339,well,west+.8,east-.8,'#ac6d58',MEMBRANE)
  function panel(a:number,b:number,v:number,z:number){
    s.block(a,b,eave-.004,cap,v,z,sand,SANDED)
    s.block(a,b,cap,crown-.055,v,z,cream,SANDED)
    s.block(a-.014,b+.014,crown-.055,crown,v-.013,z+.013,edgeMetal,ALUMINUM)
  }
  panel(left,inner,west,east)
  panel(right,upstand,west,east)
  panel(inner,right,west,west+.8)
  panel(inner,right,east-.8,east)
  if(!detail)return
  for(const u of [inner,right]){
    const d=u===inner?1:-1
    s.box(u+.073*d,well+.116,mid,.148,.245,east-west-1.604,'#845042',ALUMINUM)
  }
  for(const sign of ends){
    const v=edge(sign)-.8*sign
    s.box((inner+right)/2,well+.117,v-.073*sign,right-inner-.275,.245,.148,'#845042',ALUMINUM)
    const t=s.turn(0,edge(sign),sign===1?0:Math.PI)
    for(let k=1;k<=4;k++){
      const u=sign*(front-k*2.876)
      t.face(u-.009,u+.009,eave,k===1?23.972:cap,.006,'#997f66')
    }
  }
}

// Independent footprints and rotations of the four package units. The
// outside pair have elbow ducts returning into the tall inner screen.
export const plant=[
  {x:-1.786,z:-8.175,w:2.81,d:2.32,y:24.699,angle:0},
  {x:-1.397,z:-4.267,w:2.733,d:2.244,y:24.49,angle:-Math.PI/2},
  {x:-1.94,z:6.586,w:2.764,d:2.201,y:24.494,angle:Math.PI/2},
  {x:-1.79,z:10.465,w:2.831,d:2.316,y:24.695,angle:0},
]
function equipment(s:Section,detail:boolean){
  for(const {x,z,w,d,y,angle} of plant){
    const t=s.turn(x,z,angle)
    t.box(0,well+.13,0,w+.133,.285,d+.122,'#766e62',ALUMINUM)
    t.block(-w/2,w/2,well+.261,y-.061,-d/2,d/2,steel,LOUVER)
    t.box(0,y-.036,0,w+.03,.072,d+.034,'#dad9ce',ALUMINUM)
    if(!angle){
      const sign=Math.sign(z)
      s.run(-.62,z,.635,z,23.65,1.72,.832,steel,ALUMINUM)
      s.run(.22,z,.22,z-sign*.91,23.60,1.257,.864,steel,ALUMINUM)
      s.run(.22,z-sign*.84,right,z-sign*.84,23.54,1.761,.91,steel,ALUMINUM)
    }
    if(!detail)continue
    t.box(.405,y+.024,0,.047,.061,d+.045,'#919187',ALUMINUM)
    for(const sign of ends){
      fan(t,-w*.271,sign*.434,y+.038,.329,true)
      t.box(.55,(well+y)/2,sign*(d/2+.014),1.487,y-well-.371,.046,'#c6c7bb',ALUMINUM)
    }
  }
}

export function pscbRoof(s:Section,detail:boolean){
  s.block(rear,front,lintel+.157,22.42,west,east,cream,SANDED)
  for(const sign of ends){
    const z=edge(sign)-.142*sign
    s.box((front+rear)/2,(lintel+eave)/2,z,front-rear,eave-lintel,.284,cream,SANDED)
  }
  s.block(front-.282,front,lintel,eave,west+.284,east-.284,cream,SANDED)
  s.block(rear,rear+.327,lintel,eave,west+.284,east-.284,cream,SANDED)
  s.block(rear,upstand,22.415,eave,west+.284,east-.284,sand,SANDED)
  screen(s,detail)
  mansard(s,detail)
  equipment(s,detail)
  if(!detail)return
  for(let i=-5;i<=5;i++){
    const v=mid+i*2.876
    s.block(3.193,front-.282,lintel-.055,lintel+.157,v-.136,v+.136,trim,SANDED)
    if(i===5)continue
    for(const y of [lintel+.157,17.94]){
      const z=v+1.438
      s.box(6.42,y-.011,z,.128,.026,.128,'#665949',ALUMINUM)
      s.box(6.42,y-.027,z,.086,.014,.086,'#ffe5bf',LIGHT)
    }
  }
}
