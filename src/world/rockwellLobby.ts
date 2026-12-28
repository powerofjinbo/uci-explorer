import type {Section} from './construction'
import {ALUMINUM,BOND,DISPLAY_GLASS,SMOKED_GLASS,type XYZ} from './mesh'
import {channelLetters} from './studentLetters'
import {stencil} from './rockwellDetails'
import {audBack,audFloor,barrel,bigBay,brickWidth,doorModule,doorPlane,faceW,lobby,stageFloor} from './rockwellAuditoriumPlan'

const clay='#ae6848',matte='#995236',soot='#403d39',frame='#a1a395'
const coping='#784438',sill=9.447,low=14.733,high=17.711
const left=-bigBay-doorModule*2,right=-bigBay

// The side walls taper in plan and rise with the vault. Fold the
// running bond around each recessed opening and continue its lip.
function brickSide(s:Section,k:number,detail:boolean){
  const line=(u:number)=>k*brickWidth(u)
  const point=(u:number,h:number,d=0)=>s.at(u,h,line(u)+d*k)
  const top=(x:number)=>barrel(x,line(x))-.147
  function panel(l:number,r:number,y:number){
    const [x,z]=k>0?[l,r]:[r,l]
    s.g.quad(point(x,y),point(z,y),point(z,top(z)),point(x,top(x)),clay,BOND)
    s.g.quad(point(x,top(x)-.057,.051),point(z,top(z)-.057,.051),
      point(z,top(z)+.258,.051),point(x,top(x)+.258,.051),coping,ALUMINUM)
  }
  if(k<0){
    panel(audBack,lobby,sill)
    return
  }
  const a=-8.665,b=-7.662,x=9.305,z=10.684
  panel(audBack,a,sill)
  panel(a,b,stageFloor+2.121)
  panel(b,x,sill)
  panel(x,z,16.286)
  panel(z,lobby,sill)
  const t=Math.atan(.0312)
  const on=(u:number)=>s.turn(u,line(u),t)
  const f=on((a+b)/2),d=on((x+z)/2)
  f.face(-.507,.507,sill,stageFloor,.003,matte,BOND)
  f.lid(-.505,.505,-.064,.004,stageFloor,frame,ALUMINUM)
  f.face(-.505,.505,stageFloor,stageFloor+2.121,-.062,soot,ALUMINUM)
  for(const sign of [-1,1])f.box(sign*.49,stageFloor+1.035,-.027,.036,2.124,.124,'#504740',ALUMINUM)
  f.box(0,stageFloor+2.106,-.029,1.022,.047,.105,'#4b413b',ALUMINUM)
  d.face(-.697,.697,sill,12.458,.003,clay,BOND)
  d.lid(-.692,.692,-.421,.004,12.458,matte,BOND)
  d.face(-.692,.692,12.457,16.304,-.417,'#51483d',ALUMINUM)
  for(const sign of [-1,1])d.box(sign*.617,14.371,-.221,.153,3.829,.445,matte,BOND)
  d.box(0,16.257,-.223,1.372,.113,.454,matte,BOND)
  if(!detail)return
  f.box(-.366,stageFloor+.962,-.018,.124,.047,.099,'#b6ae9d',ALUMINUM)
  f.face(-.118,.118,stageFloor+1.297,stageFloor+1.508,-.053,'#c5c4bb')
  const name=on(-8.137)
  channelLetters(name,'MCDONNELL DOUGLAS',3.532,15.078,.179,.012,...stencil,.034,0,false,12)
  channelLetters(name,'ENGINEERING AUDITORIUM',3.864,14.792,.184,.012,...stencil,.034,0,false,12)
  d.face(-.5,.5,12.51,14.79,-.388,'#67645b',ALUMINUM)
  d.box(0,14.837,-.368,1.056,.076,.027,soot)
}

export function auditoriumBrick(s:Section,detail:boolean){
  for(const k of [-1,1])brickSide(s,k,detail)
  const t=s.turn(audBack,0,Math.PI/2)
  const n=detail?32:16,w=brickWidth(audBack)
  for(let j=0;j<n;j++){
    const a=w*(2*j/n-1),b=w*(2*(j+1)/n-1)
    const h=(u:number)=>barrel(audBack,u)-.142
    t.g.quad(t.at(a,sill,0),t.at(b,sill,0),t.at(b,h(b),0),t.at(a,h(a),0),clay,BOND)
  }
}

function pair(t:Section,mid:number,detail:boolean){
  const step=doorModule/2,d=doorPlane-lobby
  for(const k of [-1,1]){
    const x=mid+k*step*.5
    t.face(x-step/2,x+step/2,audFloor,low,d,'#505b5e',DISPLAY_GLASS)
    const m=(low+audFloor)/2
    for(const j of [-1,1])t.box(x+j*(step/2-.024),m,d+.029,.047,low-audFloor,.063,frame,ALUMINUM)
    t.box(x,low-.042,d+.027,step,.083,.069,frame,ALUMINUM)
    t.box(x,audFloor+.098,d+.028,step,.196,.078,frame,ALUMINUM)
    if(!detail)continue
    t.box(x,audFloor+.993,d+.045,step-.056,.09,.079,'#aeb1a7',ALUMINUM)
    const a=mid+.094*k
    t.pipe([a,audFloor+.827,d+.124],[a,audFloor+1.351,d+.124],.019,'#d3d2c8',7)
    for(const v of [.871,1.303])t.pipe([a,audFloor+v,d+.113],[a,audFloor+v,d+.047],.019,frame)
  }
}

// Look along the hall axis towards the two pairs of doors. A sloping
// wall on the right covers part of the final glass panel.
export function auditoriumGlass(s:Section,detail:boolean){
  const t=s.turn(lobby,0,-Math.PI/2)
  const width=brickWidth(lobby),edge=-width+.382,d=doorPlane-lobby
  const q=(x:number)=>barrel(lobby,-x)-.818
  const p=(x:number,h:number,z=0):XYZ=>t.at(x,h,z)
  t.face(-width,edge,sill,q(edge),0,clay,BOND)
  t.face(edge,faceW,sill,audFloor,0,matte,BOND)
  t.lid(edge,faceW,d-.014,.003,audFloor,frame,ALUMINUM)
  const lines=[edge,left,left+doorModule,right,right+doorModule,faceW]
  for(let i=1;i<lines.length;i++){
    const a=lines[i-1],b=lines[i]
    if(a>=left&&b<=right)pair(t,(a+b)/2,detail)
    else t.face(a,b,audFloor,low,-.062,'#435157',DISPLAY_GLASS,1,2)
    t.face(a,b,low,high,-.068,'#594f40',SMOKED_GLASS)
    t.g.quad(p(a,high,-.068),p(b,high,-.068),p(b,q(b),-.068),p(a,q(a),-.068),'#343b41',SMOKED_GLASS)
    t.g.quad(p(a,q(a)-.009,.024),p(b,q(b)-.009,.024),p(b,q(b)+.069,.024),p(a,q(a)+.069,.024),frame,ALUMINUM)
  }
  for(const x of lines)t.box(x,(audFloor+q(x))/2,-.04,.071,q(x)-audFloor,.199,frame,ALUMINUM)
  for(const y of [low,high])t.box((edge+faceW)/2,y,-.013,faceW-edge,.075,.143,frame,ALUMINUM)
  if(detail){
    for(const k of [left,right])t.box(k,(low+audFloor)/2,d/2,.084,low-audFloor,.192,'#a3a396',ALUMINUM)
    for(const x of [edge+.606,right+.301])t.box(x,13.603,.062,.147,.231,.066,soot,ALUMINUM)
  }
}
