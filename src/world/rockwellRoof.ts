import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDED} from './mesh'
import {recU as u,recV as v,parapet} from './rockwellPlan'
import {seam,zinc} from './rockwellDetails'

const coping='#d6cabb',duct='#afafb0',plenum='#bbbbb6'
export function recRoofY(x:number,z:number){
  return 25.483+.00156*x+.01115*z-.000175*x*z+.01144*Math.abs(z)
}

function membrane(s:Section){
  const p=(x:number,z:number)=>s.at(x,recRoofY(x,z),z)
  const h=parapet-.071,wall='#d4c8b9'
  for(const [a,b] of [[-v,0],[0,v]])
    s.g.quad(p(-u,a),p(-u,b),p(u,b),p(u,a),'#e0ddd4',MEMBRANE,2*u,v)
  for(const sign of [-1,1]){
    for(const [x,z,half,angle] of [[0,sign*v,u,sign<0?Math.PI:0],[sign*u,0,v,-sign*Math.PI/2]]){
      const end=s.turn(x,z,angle)
      end.block(-half-.023,half+.023,h,parapet,-.312,.022,coping,ALUMINUM)
      end.turn(0,-.291,Math.PI).face(-half,half,25.322,h,0,wall,SANDED)
    }
  }
}

// The two pale raised rectangular roofs are offset from each other.
// Smaller runs have constant top levels, with sloping transition pieces.
function plinth(s:Section,a:number,b:number,v:number,z:number,h:number,detail:boolean){
  const w=b-a,d=z-v,x=(a+b)/2,q=(v+z)/2
  s.block(a+.141,b-.141,25.371,25.944,v+.118,z-.118,seam,ALUMINUM)
  s.block(a,b,25.935,h-.055,v,z,plenum,ALUMINUM)
  s.block(a-.028,b+.028,h-.058,h,v-.026,z+.026,'#d7d4c4',ALUMINUM)
  if(!detail)return
  const count=Math.ceil(w/1.535)
  for(let j=1;j<count;j++)s.box(a+w*j/count,h+.008,q,.034,.025,d-.048,'#aaa99b',ALUMINUM)
  for(const t of [s.turn(x,z),s.turn(x,v,Math.PI)]){
    t.face(-w*.5+.171,w*.5-.171,26.173,h-.206,.006,'#777e7b',LOUVER)
    for(let i=1;i<count;i++)t.box(w*(i/count-.5),(h+26.039)/2,.033,.051,h-26.069,.064,'#c1bfb5',ALUMINUM)
  }
}

export function recRoof(s:Section,detail:boolean){
  membrane(s)
  plinth(s,-6.062,-.267,-3.887,-.931,27.395,detail)
  plinth(s,4.096,11.481,-.044,2.789,28.047,detail)
  // Along the long courtyard edge the high returns span v=3.75 to 5.16.
  // The two elbows share their face stations with the straight runs.
  const runs:[number,number,number,number,number][]=[
    [-11.116,-6.062,-2.965,-1.768,27.144],[-11.116,-9.732,-1.768,.831,27.102],
    [-9.732,1.476,-.173,.831,27.121],[-.267,1.266,-3.694,-.301,26.638],
    [1.892,2.527,-3.961,-.235,27.137],[-.91,1.412,-.402,-.173,26.978],
    [11.481,13.193,.082,5.186,27.069],[-.531,11.481,3.747,5.186,27.069],
    [-2.074,-.531,.982,5.186,27.112],[-.531,2.233,.982,2.609,27.109],
    [-3.879,8.347,-5.24,-4.135,26.243],[2.498,4.847,-4.135,-3.736,26.967],
  ]
  for(const [a,b,c,d,h] of runs){
    const wide=b-a>d-c
    const deep=h>26.81?.954:.537
    s.block(a,b,h-deep,h,c,d,duct,ALUMINUM)
    if(!detail)continue
    const n=Math.ceil(Math.max(b-a,d-c)/1.472)
    for(let i=1;i<n;i++){
      const x=wide?a+(b-a)*i/n:(a+b)/2,z=wide?(c+d)/2:c+(d-c)*i/n
      s.box(x,h+.012,z,wide?.036:b-a+.034,.029,wide?d-c+.034:.036,'#d2d1c7',ALUMINUM)
      if(i%2===1)s.box(x,(25.45+h-deep)/2,z,.086,h-deep-25.414,.095,seam,ALUMINUM)
    }
  }
  for(const [x,z,y,w,d] of [[10.969,-3.534,27.482,2.324,2.506],[9.779,-1.638,27.086,2.083,1.286],
    [7.447,-2.989,27.488,1.159,2.125],[12.728,-2.306,27.102,1.191,1.139],
    [-6.457,3.387,26.606,.653,1.734],[6.387,-1.274,26.178,2.243,1.021]]){
    s.block(x-w/2,x+w/2,25.43,y,z-d/2,z+d/2,'#acada7',ALUMINUM)
    if(detail)s.lid(x-w/2+.046,x+w/2-.046,z-d/2+.046,z+d/2-.046,y+.007,'#c2c1b8',ALUMINUM)
  }
  const p=s.at
  s.g.quad(p(2.233,27.102,.631),p(2.233,27.102,2.32),p(4.096,27.94,2.32),
    p(4.096,27.94,.631),duct,ALUMINUM)
  for(const z of [.631,2.32]){
    const [a,b]=z>2?[2.233,4.096]:[4.096,2.233]
    const h=(x:number)=>x<3?27.102:27.94
    s.g.quad(p(a,h(a)-.935,z),p(b,h(b)-.935,z),p(b,h(b),z),p(a,h(a),z),zinc,ALUMINUM)
  }
  if(detail){
    for(const x of [-14.96,14.98]){
      for(const z of [-4.779,-2.334,.101,2.548,4.79]){
        s.post(x,recRoofY(x,z)-.008,z,.069,1.616,'#959791',7,.069,ALUMINUM)
        s.pipe([x,26.865,z],[x>0?u-.124:-u+.124,26.865,z],.041,duct)
      }
    }
    for(const x of [1.002,2.115])s.post(x,26.284,-5.18,.039,1.053,'#aa644a',6)
    s.pipe([1.002,27.334,-5.18],[2.115,27.334,-5.18],.038,'#aa644a')
  }
}
