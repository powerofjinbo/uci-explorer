import {ALUMINUM,FORMED,SOLAR,type XYZ} from './mesh'
import type {Section} from './construction'
import {
  arrayWest,arrayY,arrays,back,flatY,front,modulePitch,north,seam,solarLines,south,upperWest,
} from './scpsPlan'
import {cast,rail,steel} from './scpsFrame'

// The three planes have different intercepts. Keep both long light slots
// clear and use whole module counts where the two outer arrays step back.
function modules(s:Section,i:number,near:boolean){
  const p=s.at,g=s.g
  const {pitch,groups}=arrays[i]
  let c=arrays[i].v
  for(const [n,left,right] of groups){
    const count=106-left-right
    const a=arrayWest+left*modulePitch,b=a+count*modulePitch
    const d=c+n*pitch,A=arrayY(i,c),B=arrayY(i,d)
    g.quad(p(a,A,c),p(a,B,d),p(b,B,d),p(b,A,c),'#2c405a',SOLAR,count,n)
    g.quad(p(a,A-.063,c),p(b,A-.063,c),p(b,B-.063,d),p(a,B-.063,d),'#273445',near?SOLAR:0,n,count)
    g.quad(p(a,A,c),p(a,A-.063,c),p(a,B-.063,d),p(a,B,d),rail,ALUMINUM)
    g.quad(p(b,A,c),p(b,B,d),p(b,B-.063,d),p(b,A-.063,c),rail,ALUMINUM)
    s.face(a,b,B-.063,B,d,rail,ALUMINUM)
    if(c===arrays[i].v)s.turn(0,0,Math.PI).face(-b,-a,A-.063,A,-c,rail,ALUMINUM)
    if(near)for(let j=1;j<=n;j++){
      const v=c+j*pitch-.185
      s.box((a+b)/2,arrayY(i,v)-.141,v,b-a,.153,.083,steel,ALUMINUM)
    }
    c=d
  }
}

function truss(s:Section,u:number,i:number,a:number,b:number,near:boolean){
  const p=s.at,g=s.g
  const h=(v:number)=>arrayY(i,v)-.216
  const z=(v:number)=>h(v)-.577
  const A=h(a),B=h(b)
  const left=u-.093,right=u+.093
  g.quad(p(left,A-.193,a),p(left,B-.193,b),p(left,B,b),p(left,A,a),steel)
  g.quad(p(right,A,a),p(right,B,b),p(right,B-.193,b),p(right,A-.193,a),steel)
  g.quad(p(left,A-.193,a),p(right,A-.193,a),p(right,B-.193,b),p(left,B-.193,b),steel)
  if(!near)return
  s.pipe([u,z(a),a],[u,z(b),b],.059,steel,4)
  const cells=Math.round((b-a)/1.835)
  const point=(j:number):XYZ=>{
    const v=a+(b-a)*j/(2*cells)
    return [u,j%2?h(v)-.157:z(v),v]
  }
  for(let j=0;j<2*cells;j++)s.pipe(point(j),point(j+1),.029,steel,3)
}

export function scpsSolar(s:Section,near:boolean){
  for(let i=0;i<3;i++)modules(s,i,near)
  for(const u of [...solarLines,54.36]){
    const low=u<upperWest||u>54,a=low?back+.36:north+.36,b=low?front-.36:south-.36
    const lo=u<upperWest?3:4
    for(const [i,v] of [[0,a],[1,seam],[2,8.67],[2,b]]){
      const y=flatY(lo,u,v),h=arrayY(i,v)-.296
      s.box(u,(y+h)/2,v,.228,h-y,.226,steel,ALUMINUM)
      if(near){
        s.block(u-.238,u+.238,y-.069,y+.911,v-.241,v+.241,cast,FORMED)
        s.box(u,y+.946,v,.326,.071,.334,steel,ALUMINUM)
      }
    }
    truss(s,u,0,low?-26.41:-31.59,-12.964,near)
    truss(s,u,1,-10.812,6.089,near)
    truss(s,u,2,8.257,low?25.125:30.294,near)
    for(const [i,c,d] of [[0,-13.22,seam],[1,5.847,8.67]]){
      const y=arrayY(i,c)-.587
      s.box(u,y,(c+d)/2,.179,.216,d-c,steel,ALUMINUM)
      if(near)s.pipe([u,y-.037,c],[u,y-1.34,d],.075,steel,4)
    }
  }
}
