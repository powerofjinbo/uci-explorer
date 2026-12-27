import type {Section} from './construction'
import {ALUMINUM,LIGHT,LOUVER,MEMBRANE,SANDED,STANDING_SEAM} from './mesh'
import {fan} from './roofFan'
import {columns,cream,crown,deckSoffit,east,eave,edge,ends,front,lintel,mid,rear,
  roofSoffit,sand,trim,upstand,well,west} from './pscbPlan'

const left=-7.749,right=1.515,inner=-6.96,thickness=.608
const rose='#9f5149',steel='#b7b6ab',edgeMetal='#bdc0b7'
export const foldY=(u:number,v:number)=>26.275093-.495292*u-.000347*v
const cap=(u:number)=>25.114-.443*(u-upstand)

// The standing seams run down the pitch on a one-foot module. Both
// aerials resolve this rhythm. The folded flashing of each end wall
// follows a shallower line, finishing just above the valley at the eave.
function pitchedRoof(s:Section,detail:boolean){
  const {at,g}=s
  const low=front-.282,start=west+.247,end=east-.247
  const hi=upstand,point=(u:number,v:number,h=0)=>at(u,foldY(u,v)+h,v)
  g.quad(point(hi,start),point(hi,end),point(low,end),point(low,start),rose,STANDING_SEAM)
  const count=95,step=(end-start)/count
  g.mapUV(0,1,count*.465,1,count*.465,6.742,0,6.742)
  if(detail){
    for(let j=1;j<count;j++){
      const v=start+j*step
      const a=point(hi,v-.014,-.005),b=point(hi,v,.032),c=point(hi,v+.014,-.005)
      const d=point(low,v-.014,-.005),e=point(low,v,.032),f=point(low,v+.014,-.005)
      g.quad(a,b,e,d,'#85443e',ALUMINUM)
      g.quad(b,c,f,e,'#bc6961',ALUMINUM)
    }
    s.block(low-.106,low,22.49,eave-.072,start,end,'#71433b',ALUMINUM)
  }
  for(const sign of ends){
    const v=edge(sign),z=v-sign*.247
    const a=sign===1?front:hi,b=sign===1?hi:front
    g.quad(at(a,eave,v),at(a,cap(a),v),at(b,cap(b),v),at(b,eave,v),sand,SANDED)
    g.quad(at(a,cap(a),v),at(a,cap(a),z),at(b,cap(b),z),at(b,cap(b),v),trim,ALUMINUM)
    g.quad(at(b,eave,z),at(b,cap(b),z),at(a,cap(a),z),at(a,eave,z),trim,SANDED)
    const z0=sign<0?v:z,z1=sign<0?z:v
    g.quad(at(front,eave,z0),at(front,cap(front),z0),at(front,cap(front),z1),at(front,eave,z1),trim,ALUMINUM)
  }
}

// This screen is hollow to the roof deck, over three metres below the
// top course. The short ends are thinner than the two long walls.
function screen(s:Section,detail:boolean){
  const y=25.096,lo=west+thickness,hi=east-thickness
  s.block(inner,right,eave,well,lo,hi,'#ac6d58',MEMBRANE)
  function panel(a:number,b:number,v:number,z:number){
    s.block(a,b,eave,y,v,z,sand,SANDED)
    s.block(a,b,y,crown-.055,v,z,cream,SANDED)
  }
  panel(left,inner,west,east)
  panel(right,upstand,west,east)
  panel(inner,right,west,lo)
  panel(inner,right,hi,east)
  for(const [a,b] of [[left,inner],[right,upstand]])
    s.block(a-.032,b+.032,crown-.055,crown,west-.022,east+.022,edgeMetal,ALUMINUM)
  for(const [a,b] of [[west,lo],[hi,east]])
    s.block(inner+.032,right-.032,crown-.055,crown,a-.022,b+.022,edgeMetal,ALUMINUM)
  if(!detail)return
  for(const u of [inner,right]){
    const d=u===inner?1:-1
    s.box(u+.073*d,well+.081,mid,.148,.177,hi-lo,'#845042',ALUMINUM)
    const f=s.turn(u===inner?left:upstand,0,d*Math.PI/2)
    for(const z of columns.slice(1,-1)){
      const x=d*z
      f.face(x-.007,x+.007,u===inner?eave:y,crown-.055,.004,u===inner?'#9d886e':'#cbbca6')
    }
  }
  for(const sign of ends){
    const v=edge(sign)-thickness*sign
    s.box((inner+right)/2,well+.081,v-.073*sign,right-inner-.296,.177,.148,'#845042',ALUMINUM)
    const t=s.turn(0,edge(sign),sign===1?0:Math.PI)
    for(let k=1;k<=4;k++){
      const u=front-k*2.876,x=sign*u
      t.face(x-.009,x+.009,eave,u>upstand?cap(u):y,.006,'#997f66')
      if(u<upstand)t.face(x-.009,x+.009,y,crown-.055,.005,'#cbbca6')
      t.face(x-.008,x+.008,lintel,eave,.004,'#cbbca6')
    }
  }
}

export const plant=[
  {x:-1.756,z:-8.164,w:2.801,d:2.372,y:24.71,angle:0},
  {x:-1.327,z:-4.321,w:2.808,d:2.322,y:24.487,angle:-Math.PI/2},
  {x:-1.982,z:6.527,w:2.846,d:2.335,y:24.486,angle:Math.PI/2},
  {x:-1.733,z:10.474,w:2.776,d:2.321,y:24.705,angle:0},
]

// The ducts drop from the end cabinets and turn toward the tall screen.
// The low return is tucked under the supply at each change in direction.
function elbow(s:Section,z:number){
  const {at,g}=s
  const other=z<0?z+1.166:z-.999
  s.run(-.55,other,.63,other,well+.329,1.264,.572,steel,ALUMINUM)
  s.run(.613,other,right,other,well+.309,1.622,.561,steel,ALUMINUM)
  const cuts=z<0?[[-.45,z,24.542],[.12,z,24.182],[.766,z+.972,23.965],[right,z+1.174,23.963]]:
    [[-.45,z,24.551],[.087,z,24.219],[.861,z-.171,24.003],[right,z-.257,23.961]]
  const r=.913
  for(let j=1;j<cuts.length;j++){
    const [a,b,y]=cuts[j-1],[u,v,h]=cuts[j]
    g.quad(at(a,y,b-r),at(a,y,b+r),at(u,h,v+r),at(u,h,v-r),'#cdcac1',ALUMINUM)
    for(const d of ends){
      const za=b+d*r,zu=v+d*r
      const i=d<0?a:u,k=d<0?u:a,n=d<0?za:zu,m=d<0?zu:za
      g.quad(at(i,(d<0?y:h)-.648,n),at(i,d<0?y:h,n),
        at(k,d<0?h:y,m),at(k,(d<0?h:y)-.648,m),steel,ALUMINUM)
    }
    g.quad(at(u,h-.648,v-r),at(u,h-.648,v+r),at(a,y-.648,b+r),at(a,y-.648,b-r),steel,ALUMINUM)
    s.box(u,h+.011,v,.032,.033,2*r+.042,'#a19e93',ALUMINUM)
  }
}
function equipment(s:Section,detail:boolean){
  for(const {x,z,w,d,y,angle} of plant){
    const t=s.turn(x,z,angle)
    t.box(0,well+.13,0,w+.133,.285,d+.122,'#766e62',ALUMINUM)
    t.block(-w/2,w/2,well+.261,y-.072,-d/2,d/2,steel,LOUVER)
    t.box(0,y-.036,0,w+.03,.072,d+.034,'#dad9ce',ALUMINUM)
    if(!angle)elbow(s,z)
    if(!detail)continue
    t.box(.399,y+.024,0,.044,.058,d+.051,'#919187',ALUMINUM)
    for(const sign of ends){
      fan(t,-w*.271,sign*.434,y+.038,.329,true)
      t.box(.55,(well+y)/2,sign*(d/2+.014),1.487,y-well-.371,.046,'#c6c7bb',ALUMINUM)
      t.box(.93,y-.289,sign*(d/2+.049),.096,.227,.034,'#74756e',ALUMINUM)
    }
  }
  if(!detail)return
  for(const z of [-10.724,12.906]){
    s.box(-2.451,well+.143,z,.539,.297,.498,steel,LOUVER)
    s.box(-2.451,well+.311,z,.633,.047,.583,'#d7d4c7',ALUMINUM)
  }
  // Dark rectangular protection pads mark the service route between
  // cabinets. Keep them just above the membrane in the same solid batch.
  for(let i=-7;i<=7;i++){
    const v=mid+i*1.383
    s.lid(-4.72,-3.826,v-.596,v+.596,well+.009,'#915a49',MEMBRANE)
    if(i>=-4&&i<=3)s.lid(.187,1.081,v-.596,v+.596,well+.009,'#915a49',MEMBRANE)
  }
}

export function pscbRoof(s:Section,detail:boolean){
  const a=rear+.327,b=front-.282
  s.block(a,b,roofSoffit,22.42,west+.284,east-.284,cream,SANDED)
  for(const sign of ends){
    const z=edge(sign)-.142*sign
    s.box((front+rear)/2,(lintel+eave)/2,z,front-rear,eave-lintel,.284,cream,SANDED)
  }
  s.block(b,front,lintel,eave,west+.284,east-.284,cream,SANDED)
  s.block(rear,a,lintel,eave,west+.284,east-.284,cream,SANDED)
  s.block(a,upstand,22.42,eave,west+.284,east-.284,sand,SANDED)
  screen(s,detail)
  pitchedRoof(s,detail)
  equipment(s,detail)
  if(!detail)return
  for(const [i,v] of columns.entries()){
    s.block(3.26,b,lintel-.055,roofSoffit,v-.136,v+.136,trim,SANDED)
    if(i===columns.length-1)continue
    for(const y of [roofSoffit,deckSoffit]){
      const z=v+1.438
      // A recessed round light is visible on the underside of each bay.
      const rim=(a:number,r:number)=>s.at(6.42+r*Math.cos(a),y-.008,z+r*Math.sin(a))
      const centre=s.at(6.42,y-.008,z)
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,b=a+Math.PI/4
        s.g.quad(rim(a,.069),rim(b,.069),rim(b,.039),rim(a,.039),'#625444',ALUMINUM)
        s.g.tri(centre,rim(a,.039),rim(b,.039),'#ffe5bf',LIGHT)
      }
    }
  }
}
