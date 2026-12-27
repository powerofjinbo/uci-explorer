import type {Section} from './construction'
import {ALUMINUM,EXPOSED,type XYZ} from './mesh'
import {chalk,seam,zinc} from './rockwellDetails'
import {rest,treadRise,firstRest,outerRest,turnRest,stepMid,stepOut} from './rockwellStairPlan'
import {recU} from './rockwellPlan'

const steel='#8f9899',grey='#727f81',nosing='#887d70'

// Folded sheet at the stringer. The visible face has vertical seams,
// the return is darker and the upper flange catches the sky.
function folded(s:Section,x:number,end:number,z:number,thick:number,
                lo:number,hi:number,top:number,tip:number,detail:boolean){
  const a=z-thick/2,b=z+thick/2,p=s.at,g=s.g
  g.quad(p(x,lo,b),p(end,hi,b),p(end,tip,b),p(x,top,b),zinc,ALUMINUM)
  g.quad(p(end,hi,a),p(x,lo,a),p(x,top,a),p(end,tip,a),steel,ALUMINUM)
  g.quad(p(x,top,b),p(end,tip,b),p(end,tip,a),p(x,top,a),'#bbc0bb',ALUMINUM)
  g.quad(p(x,lo,a),p(end,hi,a),p(end,hi,b),p(x,lo,b),grey,ALUMINUM)
  g.quad(p(x,lo,b),p(x,top,b),p(x,top,a),p(x,lo,a),zinc,ALUMINUM)
  g.quad(p(end,hi,a),p(end,tip,a),p(end,tip,b),p(end,hi,b),zinc,ALUMINUM)
  if(!detail)return
  const count=Math.ceil((end-x)/1.27)
  for(let i=1;i<count;i++){
    const k=i/count,h=lo+(hi-lo)*k,t=top+(tip-top)*k
    s.box(x+(end-x)*k,(t+h)/2,z,.013,t-h-.025,thick+.009,seam,ALUMINUM)
  }
}

function flight(s:Section,i:number,detail:boolean){
  const [x,z,angle,length,width,lo,hi,n]=treadRise[i]
  const t=s.turn(x,z,angle),w=width/2,d=length/n,r=(hi-lo)/n
  for(let j=0;j<n;j++){
    const y=lo+r*(j+1),u=j*d
    t.block(u,u+d,y-r-.229,y,-w,w,'#b5aa98',EXPOSED)
    if(detail)t.box(u+.031,y+.003,0,.048,.009,width-.063,nosing)
  }
  for(const k of [-1,1]){
    const start=i<2?15.425:i===2?lo+1.492:lo+1.231
    const tip=i===0?15.425:i===1?hi+1.492:hi+1.231
    const low=i<2?12.136:i===2&&k===1?16.79:lo-.384
    const base=i<2?12.136:i===2&&k===1?16.79:hi-.384
    const underside=i===4&&k<0
    folded(t,0,length,k*(w+.073),.165,underside?18.489:low,underside?19.108:base,start,tip,detail)
    if(detail){
      const face=k*(w-.097)
      t.pipe([0,lo+1.007,face],[length,hi+1.007,face],.026,chalk,7)
      for(let j=0;j<=n;j+=4){
        const v=j/n
        t.pipe([length*v,lo+.986+(hi-lo)*v,face],[length*v,lo+.868+(hi-lo)*v,k*w],.018,steel,5)
      }
    }
  }
}

export function recStair(s:Section,detail:boolean){
  for(const [u,x,v,z,y] of rest)s.block(u,x,y-.291,y,v,z,'#b9ad9b',EXPOSED)
  for(let i=0;i<treadRise.length;i++)flight(s,i,detail)
  for(const k of [-1,1]){
    const z=8.113+k*.954
    folded(s,9.171,10.103,z,.165,12.146,12.146,15.425,15.425,detail)
    if(detail)s.pipe([9.171,firstRest+1.007,z-.171*k],[10.103,firstRest+1.007,z-.171*k],.026,chalk)
  }
  folded(s,6.611,7.037,9.067,.165,12.136,12.136,15.425,15.425,detail)
  folded(s,15.281,16.626,9.067,.165,12.136,12.136,stepMid+1.492,stepMid+1.492,detail)
  folded(s,16.626,19.42,9.067,.165,12.136,12.136,16.79,16.79,detail)
  folded(s,recU,16.646,5.758,.156,19.108,19.108,stepOut-.385,stepOut-.385,detail)
  // Vertical returns around the passage beneath the upper switchback.
  folded(s.turn(19.421,0,Math.PI/2),4.147,8.993,0,.143,12.136,12.136,16.795,16.795,detail)
  if(detail){
    for(const x of [7.198,8.152,9.487,10.394,11.541,12.663,13.98,15.02,16.847,18.052]){
      const y=13.945+.318*((x+1)%1)
      s.face(x-.571,x+.414,y,y+.014,9.154,seam,ALUMINUM)
    }
  }
  folded(s,15.281,recU,7.159,.165,stepMid-.862,stepMid-.599,stepMid+1.492,stepMid+1.336,detail)
  folded(s,recU,18.913,3.793,.153,stepMid-.361,stepMid-.361,stepMid+1.142,stepMid+1.142,detail)
  for(const [y,u,v,end] of [[turnRest,19.704,3.864,21.724],[outerRest,19.704,9.067,21.724],
    [stepOut,recU,3.864,16.646],[stepOut,recU,5.758,16.646]]){
    const bottom=y===outerRest?16.79:y-.384
    folded(s,u,end,v,.156,bottom,bottom,y+1.231,y+1.231,detail)
  }
  const side=s.turn(0,0,Math.PI/2)
  for(const [y,v,z,u] of [[turnRest,3.939,5.683,21.709],[outerRest,7.232,8.994,21.709],
    [stepMid,3.866,7.232,18.985]]){
    folded(side,v,z,-u,.164,y-.38,y-.38,y+1.231,y+1.231,detail)
  }
  // Slender steel legs at the turn leave the ground passage open.
  for(const [u,v,y] of [[15.58,8.206,stepMid],[17.614,4.056,stepMid],
    [21.343,4.176,turnRest],[21.343,8.702,outerRest]]){
    s.box(u,(12.199+y)/2,v,.174,y-12.199,.174,grey,ALUMINUM)
    if(detail)s.box(u,y-.332,v,.368,.133,.381,seam,ALUMINUM)
  }
  if(detail){
    const brace=(a:XYZ,b:XYZ)=>s.pipe(a,b,.072,steel,6)
    brace([21.343,14.263,8.702],[18.924,17.854,8.702])
    brace([21.343,14.263,4.176],[18.782,16.476,4.176])
  }
}
