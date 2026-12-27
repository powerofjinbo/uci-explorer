import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,BOND,GLAZED_TILE,LIGHT} from './mesh'
import {terraceY,westY} from './studentSouthPlan'
import {graphite,cream,seal,ink,pale,capstone} from './studentDetails'

const iron='#263143',steel='#42495a',clay='#925f48'
export const esportCenter=33.924
export const steelFrames=[esportCenter,60.106]
export const westTrellisX=[-3.743,-.386,4.855,8.504],westTrellisZ=[42.927,47.192,50.834]

// Capped masonry bases and cylindrical steel uprights. The lower set
// stands on the patio, beneath the longer canopy at the foot of the stair.
function column(s:Section,x:number,z:number,y:number,top:number,small=false){
  const d=small?.45:.586
  s.box(x,y+.272,z,d,.554,d,clay,BOND)
  s.box(x,y+.55,z,d+.026,.064,d+.026,'#b58870',GLAZED_TILE)
  s.post(x,y+.568,z,d*.464,.085,'#ba9a7e',12,d*.376)
  s.post(x,y+.646,z,d*.324,.088,steel,12,d*.308,ALUMINUM)
  s.post(x,y+.716,z,small?.098:.132,top-y-.581,iron,12,small?.098:.132,ALUMINUM)
  s.box(x,top+.083,z,d*.726,.053,d*.724,graphite,ALUMINUM)
  for(let i=0;i<9;i++){
    const a=x*.73+z*.31+i*.731
    const r=small?.114:.147
    const f=(j:number):[number,number,number]=>[x+r*Math.cos(a+j*.731),
      y+.573+(top-y-.44)*(i+j)/9,z+r*Math.sin(a+j*.731)]
    s.pipe(f(0),f(1),.019-i*.0012,'#655238',5)
  }
  for(const dx of [-1,1])for(const dz of [-1,1]){
    s.post(x+d*.21*dx,y+.652,z+d*.193*dz,.017,.088,seal,5)
  }
}

function fixture(s:Section,x:number,v:number,h:number){
  s.post(x,h-.18,v,.019,.229,steel,6)
  s.post(x,h-.415,v,.102,.261,'#aaa598',10,.095,ALUMINUM)
  s.post(x,h-.429,v,.106,.036,ink,10,.11)
  s.post(x,h-.432,v,.087,.012,'#e0c293',10,.088,LIGHT)
}

function shops(s:Section,text?:Inscriptions){
  for(const [i,c] of steelFrames.entries()){
    const e=s.turn(c,4.433,Math.PI)
    const h=3.136,w=5.706
    for(const x of [-2.184,2.184])for(const v of [-2.804,0]){
      column(e,x,v,terraceY,h,true)
      if(v===0)fixture(e,x+(x<0?.207:-.207),.239,h-.084)
    }
    for(const x of [-2.184,2.184]){
      e.box(x,h,-1.515,.142,.204,4.317,iron,ALUMINUM)
      for(const d of [-.112,.112])e.box(x,h+d,-1.499,.254,.03,4.339,steel,ALUMINUM)
    }
    for(const z of [-3.119,.268]){
      e.box(0,h+.193,z,w,.156,.082,iron,ALUMINUM)
      for(const h1 of [.096,.287])e.box(0,h+h1,z,w,.035,.217,steel,ALUMINUM)
    }
    for(let j=0;j<9;j++)e.box(-2.649+j*.662,h+.337,-1.327,.046,.098,4.452,iron,ALUMINUM)
    for(const x of [-1.056,1.056])e.box(x,h-.278,.099,.055,.595,.06,ink,ALUMINUM)
    e.box(0,h-.759,.077,2.891,.793,.119,iron)
    const gold='#e1ae5a'
    e.box(0,h-.569,.147,2.841,.362,.036,gold,ALUMINUM)
    text?.put(e.at(0,h-.583,.183),e.grid.angle,i?'ASUCI':'UCI ESPORTS',i?1.167:2.334,.291,iron)
    text?.put(e.at(0,h-.963,.156),e.grid.angle,i?'STUDENT GOVERNMENT':'ARENA',i?2.496:1.821,i?.202:.318,cream)
    if(!i){
      e.box(-.677,terraceY+.171,.395,2.215,.365,.493,'#78695a')
      e.box(-.677,terraceY+.424,.395,2.278,.149,.547,'#978678',GLAZED_TILE)
    }
  }
}

function west(s:Section){
  const h=westY+3.518
  for(const [j,v] of westTrellisZ.entries()){
    const last=j===2
    const y=last?h-.541:h
    for(const x of westTrellisX){
      column(s,x,v,westY,y)
      if(!last){
        const d=westTrellisZ[j+1]-v
        s.box(x,y-.018,v+d*.5,.113,.205,d+.578,iron,ALUMINUM)
        s.box(x,y+.076,v+d*.5,.178,.034,d+.636,steel,ALUMINUM)
      }
    }
    s.box(2.329,y+.166,v,13.689,.169,.186,iron,ALUMINUM)
    s.box(2.329,y+.252,v,13.778,.026,.239,steel,ALUMINUM)
  }
  for(let j=0;j<2;j++){
    const y=h+.315-j*.554
    const a=westTrellisZ[j],d=westTrellisZ[j+1]-a
    for(let k=0;k<=23;k++){
      const x=-4.273+k*.571
      s.box(x,y,a+.5*d,.053,.064,d+1.351,steel,ALUMINUM)
      if(k%6===2)fixture(s,x,a+.5*d,y)
    }
    for(const v of [a+.301,a+d-.332])s.box(2.27,y-.062,v,13.655,.075,.103,iron,ALUMINUM)
  }
  // Offset trellis at the first of the ballroom doors.
  for(const x of [9.997,14.912]){
    column(s,x,46.465,westY,h-.326)
    s.box(x,h-.321,45.18,.154,.164,3.46,iron,ALUMINUM)
  }
  for(const z of [43.945,46.506])s.box(12.474,h-.165,z,6.597,.168,.173,iron,ALUMINUM)
  for(let i=0;i<12;i++)s.box(9.308+i*.561,h-.044,45.16,.057,.076,4.227,steel)
}

function display(s:Section,x:number,v:number,angle:number,text?:Inscriptions){
  const a=s.turn(x,v,angle)
  for(const u of [-1,1]){
    a.box(u*.696,1.034,0,.098,3.239,.114,iron,ALUMINUM)
    a.box(u*.696,terraceY+.058,0,.189,.128,.288,graphite)
  }
  a.box(0,1.298,0,1.409,2.096,.12,graphite)
  a.box(0,2.364,.021,1.716,.101,.275,iron)
  a.box(0,2.216,.063,1.386,.197,.051,'#294969')
  a.box(0,.938,.081,1.292,1.246,.05,'#d3c8ac')
  for(let k=0;k<5;k++)a.box(-.104,1.276-k*.139,.117,.855+(k%3)*.103,.024,.009,'#706e6a')
  a.box(0,1.804,.08,1.272,.472,.05,'#365778')
  text?.put(a.at(0,1.916,.139),angle+s.grid.angle,'STUDENT CENTER',1.122,.121,cream)
  text?.put(a.at(0,1.721,.139),angle+s.grid.angle,'UC IRVINE',.826,.093,pale)
  a.box(0,1.583,.121,1.271,.048,.033,capstone)
}

export function studentPergolas(s:Section,text?:Inscriptions){
  shops(s,text)
  west(s)
  display(s,66.978,-3.975,-Math.PI/2,text)
  display(s,27.04,-4.221,Math.PI/2,text)
}
