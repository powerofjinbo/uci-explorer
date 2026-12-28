import type {Section} from './construction'
import {ALUMINUM,type XYZ} from './mesh'
import {officeWindow} from './rockwellDetails'
import {faceW,lobby,rearJoint,towerEnd,towerHeel,towerTop} from './rockwellAuditoriumPlan'

const sheet='#849496',light='#96a5a6',flank='#76878b',shadow='#636e70',joint='#586568'
const course=.844,offset=12.427
const a=12.384,b=16.368,l=-7.354,r=-2.928,lip=28.031
const peak=3.363,crest=19.061,far=-rearJoint(towerEnd)
const gable=(x:number)=>crest-(x<peak?.715*(peak-x):.647*(x-peak))

// Horizontal seams break at the turns, with every other course shifted
// by half a panel. Clip the standing joints against the inclined roof.
function panels(s:Section,x:number,end:number,y:number,h:(x:number)=>number,detail:boolean,tint=sheet){
  const p=s.at
  s.g.quad(p(x,y,0),p(end,y,0),p(end,h(end),0),p(x,h(x),0),tint,ALUMINUM)
  if(!detail)return
  const hi=Math.max(h(x),h(end)),lo=Math.min(h(x),h(end)),pitch=1.671
  for(let j=Math.floor((y-offset)/course);offset+course*j<hi;j++){
    const v=offset+j*course
    if(v>y+.021){
      const limit=v<=lo?end-x:(end-x)*(hi-v)/(hi-lo)
      if(limit>.016){
        const left=h(x)>=h(end)?x:end-limit
        s.face(left,left+limit,v-.006,v+.006,.006,joint)
      }
    }
    for(let u=x+pitch*(.37+(j%2===0?.5:0));u<end-.015;u+=pitch){
      const low=Math.max(y,v),high=Math.min(v+course,h(u)-.01)
      if(high-low>.044)s.face(u-.005,u+.005,low,high,.006,joint)
    }
  }
}

function shaft(s:Section,detail:boolean){
  const p=s.at
  const roof=(x:number,z:number):XYZ=>p(x,lip,z)
  const apex=p((a+b)*.5,towerTop,(l+r)*.5)
  const corners=[roof(a,l),roof(a,r),roof(b,r),roof(b,l)]
  for(let i=0;i<4;i++)s.g.tri(corners[i],corners[(i+1)%4],apex,'#bcbdba',ALUMINUM)
  panels(s.turn(b,0,-Math.PI/2),-r,-l,18.065,()=>lip,detail,light)
  panels(s.turn(a,0,Math.PI/2),l,r,18.159,()=>lip,detail)
  panels(s.turn(0,r),a,b,18.513,()=>lip,detail,flank)
  panels(s.turn(0,l,Math.PI),-b,-a,18.33,()=>lip,detail)
  // Behind the upper block is a lower narrow return to the white
  // gallery. Its back edge lies on the office grid.
  const left=towerHeel,end=16.958
  const y=23.852
  const west=(x:number)=>19.0578+.25131*x-.158
  const inside=-4.132
  s.g.quad(p(left,west(left),rearJoint(left)),p(left,west(left),inside),
    p(a,west(a),inside),p(a,west(a),rearJoint(a)),'#b8bfc1',ALUMINUM)
  panels(s.turn(0,inside),left,a,17.893,west,detail,flank)
  panels(s.turn(left,0,Math.PI/2),rearJoint(left),inside,17.416,()=>west(left),detail,shadow)
  s.g.quad(p(a,y,rearJoint(a)),p(a,y,l),p(end,y,l),p(end,y,rearJoint(end)),light,ALUMINUM)
  panels(s.turn(end,0,-Math.PI/2),-l,-rearJoint(end),15.003,()=>y,detail,flank)
  panels(s.turn(0,l),b,end,17.816,()=>y,detail,flank)
  s.block(13.285,14.825,23.836,25.602,-8.493,-7.361,light,ALUMINUM)
  // Dark head of the angled transition below the upper block.
  s.g.quad(p(a,19.668,r),p(b,19.668,r),p(b-.547,22.385,r+.88),p(a+.568,22.385,r+.88),flank,ALUMINUM)
  s.g.quad(p(b,19.668,r),p(b,19.668,r-1.517),p(b-.547,22.385,r-.85),p(b-.547,22.385,r+.88),sheet,ALUMINUM)
  s.g.quad(p(a+.568,22.385,r+.88),p(b-.547,22.385,r+.88),p(b-.547,22.385,r-.85),p(a+.568,22.385,r-.85),light,ALUMINUM)
}

function lowerWall(s:Section,detail:boolean){
  const t=s.turn(towerEnd,0,-Math.PI/2),p=t.at
  const left=3.708,right=4.613,lo=15.55,hi=17.165
  panels(t,faceW,peak,11.717,gable,detail,flank)
  panels(t,peak,left,11.717,gable,detail)
  panels(t,left,right,11.717,()=>lo,detail)
  panels(t,left,right,hi,gable,detail)
  panels(t,right,far,11.717,gable,detail)
  officeWindow(t,(left+right)*.5,lo,hi-lo,right-left,false,detail)
  t.box((left+right)*.5,(lo+hi)*.5,-.082,right-left,.036,.051,'#b1b9b3',ALUMINUM)
  panels(s.turn(0,-faceW),lobby,towerEnd,11.717,x=>gable(faceW)+.204*(towerEnd-x),detail,flank)
  // Two sloping planes meet the tower below the curtain-wall lintel.
  const q=(u:number,d:number)=>p(u,gable(u)+.046+.204*d,-d)
  for(const [x,z] of [[faceW,peak],[peak,far]]){
    const d=towerEnd-lobby
    s.g.quad(q(x,0),q(z,0),q(z,d),q(x,d),light,ALUMINUM)
    s.g.quad(p(x,gable(x)-.023,.006),p(z,gable(z)-.023,.006),q(z,0),q(x,0),shadow,ALUMINUM)
    if(detail)for(let j=1;j<=5;j++){
      const v=j*.811
      s.g.rod(q(x,v),q(z,v),.016,shadow,4)
    }
  }
  // The visible downstand covers the thickness of the metal roofing
  // where the cut returns around the lobby and the small lower canopy.
  const span=towerEnd-lobby
  const underEave=(d:number)=>p(faceW,gable(faceW)-.023+.204*d,-d)
  s.g.quad(underEave(span),underEave(0),q(faceW,0),q(faceW,span),flank,ALUMINUM)
  // The narrow folded strip closes the cut between the end of the
  // slats and the shaft. Its toe meets the small roof above the window.
  const bridge=(x:number)=>q(faceW,x)
  const join=(x:number)=>p(.938,21.008+.098*(1-x),-x)
  s.g.quad(bridge(1.086),join(1.086),join(4.75),bridge(4.75),flank,ALUMINUM)
  s.g.quad(bridge(1.086),q(3.274,1.086),p(3.274,22.027,-1.086),join(1.086),light,ALUMINUM)
  // The lower folded jamb projects in front of the glass.
  const front=s.turn(16.966,0,-Math.PI/2),low=.281
  const top=(x:number)=>15.126+.665*(x-low)
  panels(front,low,faceW,11.721,top,detail,flank)
  panels(s.turn(0,-low),lobby,16.966,11.721,x=>15.126+(16.966-x)*.179,detail,shadow)
  const corner=(x:number,z:number)=>front.at(x,top(x)+.027+.179*z,-z)
  s.g.quad(corner(low,0),corner(faceW,0),corner(faceW,4.857),corner(low,4.857),sheet,ALUMINUM)
  const lip=(u:number,d:number)=>front.at(u,top(u)-.027+.179*d,-d)
  s.g.quad(lip(low,0),lip(faceW,0),corner(faceW,0),corner(low,0),flank,ALUMINUM)
  s.g.quad(lip(low,4.857),lip(low,0),corner(low,0),corner(low,4.857),flank,ALUMINUM)
  if(detail){
    for(const z of [1.157,2.33,3.532]){
      const x=corner(low,z),v=corner(faceW,z)
      s.g.rod(x,v,.018,shadow,5)
    }
  }
}
export function rockwellConnector(s:Section,detail:boolean){
  shaft(s,detail)
  lowerWall(s,detail)
}
