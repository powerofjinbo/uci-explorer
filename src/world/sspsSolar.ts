import type {Section} from './construction'
import {ALUMINUM,FORMED,SOLAR} from './mesh'
import {back,e,floorY,front,north,posts,w,type Wing} from './sspsPlan'

// The two longitudinal light slots and the narrower breaks at the bend
// expose the top ramps. Each inclined plane is fitted independently. The
// short rows at the corners end on whole modules and clear the lift roof.
type Panel=[from:number,to:number,west:number,east:number]
type ArrayPlane=[intercept:number,slope:number,panels:Panel[]]
export const planes:ArrayPlane[][]=[
  [
    [24.882,.0855,[[-27.49,-25.81,-65.54,-7.07],[-25.81,-24.13,-66.57,-7.07],
      [-24.13,-22.45,-67.6,-7.07],[-22.45,-12.18,-70.8,-7.07]]],
    [26.433,.0866,[[-8.59,-1.84,-70.8,-8.11],[-1.84,8.47,-70.8,-7.1]]],
    [28.032,.0876,[[9.16,27.64,-70.8,-3.99],[27.64,29.32,-67.59,-3.99],
      [29.32,31,-66.52,-18.95],[29.32,31,-11.48,-3.99]]],
  ],[
    [24.903,.085,[[-27.45,-25.77,9.85,67.26],[-25.77,-24.09,9.85,68.31],
      [-24.09,-22.41,9.85,69.36],[-22.41,-12.14,9.85,73.51]]],
    [26.446,.0868,[[-8.69,8.29,9.85,73.51]]],
    [28.039,.087,[[9.49,24.61,9.85,73.51],[24.61,26.29,9.85,69.35],[26.29,29.83,9.85,66.24]]],
  ],[
    [24.896,.0828,[[-27.99,-26.31,-.11,3.14],[-26.31,-21.27,-4.1,6.32],[-21.27,-12.87,-4.1,7.36]]],
    [26.397,.0875,[[-9.11,7.69,-6.08,8.55]]],
    [27.961,.0859,[[8.89,30.73,-3.91,9.67]]],
  ],
]
const frame='#abaeae',steel='#858989'
function modules(s:Section,[intercept,rise,panels]:ArrayPlane,near:boolean){
  const p=s.at,g=s.g
  for(const [a,b,l,r] of panels){
    const y=intercept-rise*a,h=intercept-rise*b
    const n=Math.round((r-l)/1.045),m=Math.round((b-a)/1.68)
    g.quad(p(l,y,a),p(l,h,b),p(r,h,b),p(r,y,a),'#2c405a',SOLAR,n,m)
    g.quad(p(l,y-.071,a),p(r,y-.071,a),p(r,h-.071,b),p(l,h-.071,b),'#364153',near?SOLAR:0,m,n)
    g.quad(p(l,y,a),p(l,y-.071,a),p(l,h-.071,b),p(l,h,b),frame,ALUMINUM)
    g.quad(p(r,y,a),p(r,h,b),p(r,h-.071,b),p(r,y-.071,a),frame,ALUMINUM)
    s.face(l,r,h-.071,h,b,frame,ALUMINUM)
    if(a===panels[0][0])s.turn(0,0,Math.PI).face(-r,-l,y-.071,y,-a,frame,ALUMINUM)
    if(near)for(let j=1;j<=m;j++){
      const v=a+(b-a)*j/m-.269
      s.box((l+r)*.5,intercept-rise*v-.144,v,r-l,.15,.072,steel,ALUMINUM)
    }
  }
}

// Four columns at each bearing line carry the inclined rafters. Only the
// two end elevations have returns in the broad slot at about 23.15 m.
function carrier(s:Section,u:number,k:number,near:boolean,q?:Wing){
  const p=s.at,g=s.g,rows=planes[k]
  const y=(i:number,v:number)=>rows[i][0]-rows[i][1]*v-.227
  const a=q?north+.42:-19.83,b=q?q.south-.44:23.75
  for(const [i,v] of [[0,a],[1,back],[2,front],[2,b]]){
    const h=q?floorY(q,6,u,v):21.1,t=y(i,v)
    s.box(u,(h+t)*.5,v,.205,t-h,.209,steel,ALUMINUM)
    if(near)s.block(u-.224,u+.224,h-.087,h+.63,v-.227,v+.227,'#dedbd0',FORMED)
  }
  for(let i=0;i<3;i++){
    const sections=rows[i][2].filter(([, ,x,z])=>x<u&&z>u)
    const v=sections[0][0]+.223,z=sections[sections.length-1][1]-.218
    const top=y(i,v),end=y(i,z),l=u-.097,r=u+.097
    g.quad(p(l,top-.301,v),p(l,end-.301,z),p(l,end,z),p(l,top,v),steel)
    g.quad(p(r,top,v),p(r,end,z),p(r,end-.301,z),p(r,top-.301,v),steel)
    g.quad(p(l,top-.301,v),p(r,top-.301,v),p(r,end-.301,z),p(l,end-.301,z),frame)
    if(near){
      const mid=i===0?a:i===1?back:front
      if(z>mid+4.2)s.pipe([u,y(i,mid)-1.85,mid],[u,y(i,mid+3.98)-.283,mid+3.98],.078,steel,4)
      if(i===2)s.pipe([u,y(i,b)-1.81,b],[u,y(i,b-3.37)-.282,b-3.37],.078,steel,4)
    }
  }
  s.box(u,24.828,-10.37,.203,.215,5.72,frame,ALUMINUM)
  if(near){
    s.box(u,25.11,-13.16,.222,.633,.224,steel,ALUMINUM)
    s.pipe([u,24.823,-12.81],[u,y(1,back)-.34,back],.07,steel,4)
    s.box(u,24.89,9.59,.168,.207,3.65,frame,ALUMINUM)
  }
}

export function sspsSolar(s:Section,near:boolean){
  for(const [j,q] of [w,e,undefined].entries()){
    const n=q?s.turn(0,0,q.turn):s
    for(const row of planes[j])modules(n,row,near)
    if(q)n.block(q.end+(j?-.596:.015),q.end+(j?-.015:.596),21.18,23.158,-12.66,-7.51,steel,ALUMINUM)
    for(const u of q?posts[j].slice(j===0?0:1,j===0?-1:undefined):[-3.51,6.08])carrier(n,u,j,near,q)
  }
}
