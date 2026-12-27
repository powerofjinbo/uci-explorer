import {flax} from './arrival'
import type {Section} from './construction'
import {CONCRETE,EXPOSED,MULCH,TERRACE_PAVING} from './mesh'
import {bikeBank,bins,parkedBike} from './fixtures'
import {courtyardTable,umbrella} from './terraceFurniture'
import {paving,pavingJoint} from './slopingPaving'
import {careerPath,counselPath,type Row} from './servicesPaths'
import {officeTurn,wing} from './servicesPlan'
import {
  bedLip,bedSoil,bedTop,counselY,courtY,eastBed,eastSoil,porchGrades,westY,
} from './servicesSite'
import {cream,plaster,stone} from './servicesFabric'
import type {XY} from './surveySites'

function westGarden(s:Section,detail:boolean){
  const a=bedLip
  paving(s,bedLip,()=>bedSoil,'#70523c',MULCH,.648)
  for(let i=1;i<a.length;i++){
    const [x,z]=a[i-1],[u,v]=a[i]
    const length=Math.hypot(u-x,v-z)
    const t=s.turn(x,z,Math.atan2(v-z,u-x))
    t.block(-.038,length+.033,-1.426,bedTop-.021,-.09,.09,'#b0a495',EXPOSED)
    t.block(-.044,length+.037,bedTop-.021,bedTop,-.101,.101,'#c0b4a3',CONCRETE)
    if(!detail)continue
    for(let n=1;n<length/1.419;n++)t.box(n*1.419,bedTop+.001,0,.011,.005,.203,'#635949')
  }
  if(!detail)return
  // Broad bronze-green blades spring from the front edge, on either
  // side of the clipped crown. Keep the leaves well below the name.
  const bronze=['#44412a','#47442b','#503829','#734934','#454b30','#61723b']
  for(const [u,v,r,seed] of [[-47.957,10.354,.433,532],[-50.739,11.091,.461,827],
    [-51.079,11.475,.356,34]])flax(s.g,...s.at(u,bedSoil,v),r,seed,bronze)
  const joint=(a:XY,b:XY)=>pavingJoint(s,a,b,westY,.014,'#978777')
  joint([-48.257,1.974],[-48.257,9.892])
  joint([-51.13,-1.129],[-51.13,10.424])
  joint([-54.071,-.732],[-54.071,12.328])
  joint([-58.017,3.189],[-47.128,3.189])
  joint([-57.211,6.257],[-44.817,6.257])
  joint([-56.181,9.187],[-44.812,9.187])
  // Four hoops along the block wing. The bank follows the return wall
  // and leaves a clear line from Ring Road to both pairs of doors.
  const x=-47.958,z=.757,y=westY(x)
  bikeBank(s.g,s.at(x,y,z),s.grid.angle-.603,4,.0146)
  parkedBike(s.g,...s.at(-47.252,westY(-47.252)+.012,.61),s.grid.angle+.826,'#3c5e7f')
  parkedBike(s.g,...s.at(-49.714,westY(-49.714)+.023,.784),s.grid.angle+1.173,'#565452')
}

function careerTerrace(s:Section,detail:boolean){
  if(!detail)return
  for(const x of [-10.936,-8.681,-6.446,-4.228,-1.994,.249,2.494]){
    pavingJoint(s,[x,-3.512],[x,2.744],courtY,.016)
  }
  for(const z of [-2.512,-.791,1.008])pavingJoint(s,[-12.614,z],[z< -1?2.805:4.181,z],courtY,.016)
  for(const [x,z,theta,shade] of [
    [-6.623,-1.314,-.151,1],[-8.804,-2.705,.117,1],[-11.269,-2.023,-.192,0],
    [-1.402,-.737,.321,0],
  ]){
    const y=courtY(x,z)
    courtyardTable(s,x,y,z,theta,courtY)
    if(shade)umbrella(s,x,y,z,1.233,theta,'#c05441',0,false,2.874)
  }
  // Cast seat blocks on the edges of the path to the drive.
  const seat=(x:number,z:number,w:number,angle:number)=>{
    const t=s.turn(x,z,angle)
    const y=courtY(x,z)
    t.box(0,y+.179,0,w-.227,.417,.473,stone,EXPOSED)
    t.box(0,y+.413,0,w,.112,.603,cream,CONCRETE)
  }
  seat(-5.79,-5.632,2.101,1.552)
  seat(-2.579,-5.549,2.106,1.583)
}

function eastLanding(s:Section,detail:boolean){
  const t=s.turn(0,0,officeTurn)
  const y=(u:number,v:number)=>counselY(...wing(u,v))
  paving(s,eastBed,eastSoil,'#654937',MULCH)
  for(let i=0;i<eastBed.length;i++){
    const [x,z]=eastBed[i],[a,b]=eastBed[(i+1)%eastBed.length]
    s.run(x,z,a,b,counselY((x+a)/2,(z+b)/2)+.104,.164,.299,plaster,CONCRETE)
  }
  if(!detail)return
  for(const v of [-20.267,-19.072,-12.894,-11.295])
    pavingJoint(t,[-9.193,v],[-7.376,v],y)
  bins(s.g,t.at(-5.214,y(-5.214,-15.899),-15.899),t.grid.angle-Math.PI/2)
}

type Point=[number,number,number]
function edged(s:Section,a:Point,b:Point,w:number,rise:number,red=false){
  const dx=b[0]-a[0],dz=b[1]-a[1],k=w*.5/Math.hypot(dx,dz)
  const q=([x,z,h]:Point,l:number,y:number)=>s.at(x-l*dz*k,h+y,z+l*dx*k)
  const tone=red?'#a44737':'#b4a996',light=red?'#ca5642':'#c6bca9'
  const p=[q(a,-1,rise),q(a,1,rise),q(b,1,rise),q(b,-1,rise)]
  const base=[q(a,-1,-.203),q(a,1,-.203),q(b,1,-.203),q(b,-1,-.203)]
  s.g.quad(p[0],p[1],p[2],p[3],light,EXPOSED)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    s.g.quad(base[j],p[j],p[i],base[i],tone,EXPOSED)
  }
}

function pathJoints(s:Section,rows:Row[],retaining:boolean){
  for(let i=1;i<rows.length;i++){
    const [a,b]=rows[i]
    edged(s,a,b,.013,.003)
    for(const k of [0,1])edged(s,rows[i-1][k],rows[i][k],retaining?.163:.089,
      retaining?(i===1?.143:.107):.018)
  }
}

function roadside(s:Section){
  pathJoints(s,careerPath,false)
  pathJoints(s,counselPath,true)
  // Trace the painted curb along the inside of the turn in the drive.
  // Each of the two openings is flush across the full width of its ramp.
  const p=(x:number,z:number,h:number):Point=>[...wing(x,z),h]
  const [a,b]=counselPath.at(-1)!,[c,d]=careerPath.at(-1)!
  const paths:Point[][]=[
    [p(.317,-20.622,.943),p(.352,-17.96,.899),a],
    [b,p(1.659,-13.44,.948),c],
    [d,[.419,-9.291,.702],[2.339,-8.413,.664]],
  ]
  for(const path of paths){
    for(let i=1;i<path.length;i++)edged(s,path[i-1],path[i],.176,.129,true)
  }
}

export function servicesCourt(s:Section,detail:boolean){
  for(const {path,level} of porchGrades)
    paving(s,path,level,path===porchGrades[0].path?'#cbb9a5':'#d3c4ad',TERRACE_PAVING)
  westGarden(s,detail)
  careerTerrace(s,detail)
  eastLanding(s,detail)
  if(detail)roadside(s)
}
