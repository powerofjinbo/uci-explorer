import type {Section} from './construction'
import {ALUMINUM,COATED_GLASS,LOUVER,SANDED} from './mesh'
import {type XY} from './surveySites'
import {crossFalls} from './culturalFalls'
import {
  branchZ,crossWall,eastWall,entranceFace,highNose,highZ,hingeRoof,hingeX,lowRoof,
  portalEnd,portalFar,portalNear,rearZ,screenTop,studioNose,studioZ,tallRoof,yardX,yardZ,
} from './culturalPlan'
import {cap,clay,fascia,film,lead,nickel,red,sand,slate,teak} from './culturalMaterials'
import {culturalPlant} from './culturalPlant'
import {membrane} from './roofSurface'

// Thin sheet metal coping folds down over both edges of each screen.
function screen(s:Section,x:number,z:number,u:number,v:number,lo:number,top:number,
                w:number,color:string,metal=cap){
  const l=Math.hypot(u-x,v-z),t=s.turn(x,z,Math.atan2(v-z,u-x))
  t.block(0,l,lo,top-.052,-w/2,w/2,color,SANDED)
  t.block(-.028,l+.028,top-.052,top,-w/2-.031,w/2+.031,metal,ALUMINUM)
}

function roofLight(p:Section,detail:boolean){
  const a=8.543,b=13.292
  p.block(a,b,6.081,6.464,1.208,2.636,slate,ALUMINUM)
  // Four individual lids over the skew link. A raised centre ridge
  // keeps the two reflections distinct at grazing angles.
  for(let k=0;k<4;k++){
    const l=a+(b-a)*k/4,r=l+(b-a)/4
    for(const d of [-1,1]){
      const s=p.turn((l+r)/2,1.922,d===1?0:Math.PI)
      const x=(r-l)/2,z=.683,y=6.718,h=6.46
      s.g.quad(s.at(-x,y,0),s.at(-x,h,z),s.at(x,h,z),s.at(x,y,0),'#829399',COATED_GLASS)
      if(detail)for(const u of [-x,x])s.pipe([u,y,0],[u,h,z],.032,nickel)
    }
    for(const u of [l,r]){
      const aa=p.at(u,6.458,1.233),bb=p.at(u,6.458,2.611),cc=p.at(u,6.718,1.922)
      if(u===l)p.g.tri(aa,bb,cc,nickel,ALUMINUM)
      else p.g.tri(bb,aa,cc,nickel,ALUMINUM)
    }
  }
  p.pipe([a,6.718,1.922],[b,6.718,1.922],.027,nickel)
}

function middle(s:Section,p:Section,detail:boolean){
  const lobby:XY[]=[
    [entranceFace,portalNear],[portalEnd,portalNear],
    [portalEnd,portalFar],[entranceFace,portalFar],
  ]
  membrane(p,crossFalls.lobby,lobby,film)
  membrane(s,crossFalls.hinge,hingeRoof,film)
  membrane(s,crossFalls.middle,lowRoof,film)
  for(const x of [6.045,13.391])
    screen(p,x,portalNear,x,portalFar,6.187,7.694,.194,clay)
  screen(p,entranceFace,portalNear,entranceFace,portalFar,5.94,6.632,.147,sand)
  screen(p,18.428,portalNear,18.428,portalFar,5.601,6.379,.164,clay)
  p.block(18.465,portalEnd,5.816,5.82,portalNear,portalFar,teak,ALUMINUM)
  // Median points on the two short transverse blades are just below
  // 6.9 m. They project above the low office roof and the hinge.
  for(const [x,u,z,w,h] of [[studioNose,hingeX+.143,studioZ,.333,6.809],
      [hingeX-.124,eastWall+.906,branchZ,.321,6.791]]){
    screen(s,x,z,u,z,5.618,h+.084,w,clay)
    if(detail)for(let a=x+2.691;a<u-.3;a+=2.691){
      s.box(a,h-.347,z,.011,.694,w+.007,teak)
    }
  }
  s.post(eastWall+.907,5.621,branchZ,.161,1.17,clay,16,.161,SANDED)
  s.post(eastWall+.907,6.791,branchZ,.179,.084,cap,16,.179,ALUMINUM)
  const plant:XY[]=[[19.822,-14.143],[29.168,-14.143],[29.168,-2.384],[21.751,-2.384]]
  for(let i=1;i<plant.length;i++)
    screen(s,...plant[i],...plant[(i+1)%plant.length],5.283,6.827,.191,clay)
  roofLight(p,detail)
}

function rear(s:Section,detail:boolean){
  membrane(s,crossFalls.rear,tallRoof,red)
  // Projecting bearing blades continue beyond the glazing at each end.
  for(const [x,v,z] of [[19.097,35.991,highZ],[highNose,36.242,crossWall],[20.443,36.036,rearZ-.248]]){
    const t=z<1?9.834:10.347
    screen(s,x,z,v,z,z<1?9.18:8.782,t,z>14?.472:.288,clay)
  }
  s.box(18.423,6.79,highZ,1.508,.087,.306,cap,ALUMINUM)
  s.post(17.685,6.746,highZ,.156,.088,cap,16,.156,ALUMINUM)
  // Close the gap where the falling roof runs past the level window
  // heads of the upper storey. The flashing follows the measured fall.
  if(detail)for(const stations of [
    [[19.085,highZ,9.675],[20.021,crossWall,9.51],[20.961,11.582,9.31],[22.012,rearZ,9.087]],
    [[eastWall,highZ,9.727],[eastWall,crossWall,9.483],[eastWall,11.582,9.271],[eastWall,rearZ,9.08]],
  ]){
    for(let j=1;j<stations.length;j++){
      const [x,z,y]=stations[j-1],[u,v,h]=stations[j]
      const t=s.turn(x,z,Math.atan2(v-z,u-x)),l=Math.hypot(v-z,u-x),d=x<22?1:-1
      const a=t.at(0,y+.043,.019*d),b=t.at(l,h+.043,.019*d)
      const A=t.at(0,8.961,.019*d),B=t.at(l,8.961,.019*d)
      const c=t.at(0,y+.043,-.168*d),e=t.at(l,h+.043,-.168*d)
      if(d===1){
        s.g.quad(A,B,b,a,cap,ALUMINUM)
        s.g.quad(a,b,e,c,cap,ALUMINUM)
      }else{
        s.g.quad(B,A,a,b,cap,ALUMINUM)
        s.g.quad(b,a,c,e,cap,ALUMINUM)
      }
    }
  }
  const left=24.621,right=yardX-.026
  for(const x of [left,right])
    screen(s,x,crossWall,x,yardZ,8.99,screenTop,.173,fascia)
  for(const z of [crossWall,yardZ+.015])
    screen(s,left,z,right,z,8.992,screenTop,.185,fascia)
  s.block(eastWall-.095,yardX,8.645,9.068,crossWall,yardZ,clay,SANDED)
  if(!detail)return
  for(const [z,dir] of [[crossWall+.097,1],[yardZ-.082,-1]]){
    const t=s.turn(dir>0?left:right,z,dir>0?0:Math.PI)
    t.face(0,right-left,9.516,10.776,.006,teak,LOUVER,right-left,1.26)
    for(let i=0;i<=8;i++)
      t.box((right-left)*i/8,10.157,.015,.055,1.43,.058,lead,ALUMINUM)
  }
  for(const z of [7.75,9.751,11.752,13.753])
    s.box(35.543,8.539,z,1.297,.259,.162,clay,SANDED)
}

export function culturalRoof(s:Section,p:Section,detail:boolean){
  middle(s,p,detail)
  rear(s,detail)
  culturalPlant(s,p,detail)
}
