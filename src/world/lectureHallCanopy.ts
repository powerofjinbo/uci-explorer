import {AGGREGATE,ALUMINUM,MULCH,SANDED} from './mesh'
import type {Section} from './construction'
import {hallGrade} from './engineeringSite'
import {back,beam,canopy,front,innerPiers,jog,ledge,low,lowCope,lowSoffit,mallBed,panels,panelWidth,
  pierWidth,piers,planter,plinth,plinthWidth,recess,west,type Pair,type Point} from './lectureHallPlan'
import {innerOutline,lowOutline} from './lectureHallRoof'
import {ceiling,pale,stucco,underside} from './lectureHallWalls'

const steel='#6b5a48',wire='#8a7a66',concrete='#d3cec2',pink='#c9a08c'
const depth=.4

// Outer face, underside and inner face of a shallow edge beam.
function rim(s:Section,a:Point,b:Point,y:number,beamed:boolean,ends:Pair=[0,0]){
  const n=Math.hypot(b[0]-a[0],b[1]-a[1]),e=s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]))
  e.face(0,n,y,lowCope,0,stucco,SANDED)
  if(!beamed)return
  underside(e,[[-ends[0],-depth],[n+ends[1],-depth],[n,0],[0,0]],y,stucco)
  e.turn(n,-depth,Math.PI).face(-ends[1],n+ends[0],y,lowSoffit,0,stucco,SANDED)
}

export function canopies(s:Section,detail:boolean){
  // The room stands below the last two edges; the rest are open beneath.
  // Each outline is anticlockwise, so a face runs from its far end back.
  const o=lowOutline(),q=innerOutline()
  rim(s,o[1],o[0],beam,true)
  rim(s,o[2],o[1],beam,true)
  rim(s,o[3],o[2],beam,true,[depth,0])
  rim(s,o[4],o[3],beam,true,[0,depth])
  rim(s,[low.west,recess.v],o[4],beam,true)
  rim(s,o[5],[low.west,recess.v],lowSoffit,false)
  rim(s,o[6],o[5],lowSoffit,false)
  rim(s,q[1],q[0],beam,true,[depth,0])
  rim(s,q[2],q[1],beam,true,[0,depth])
  const {west:a,east:b,front:c,innerU:u,innerV:v}=canopy
  underside(s,[[low.west,recess.v],[west,recess.v],[west,low.front],[low.west,low.front]],lowSoffit,ceiling)
  underside(s,[[a,low.front],[west,low.front],[west,c],[a,c]],lowSoffit,ceiling)
  underside(s,[[west,recess.v],[u,recess.v],[u,c],[west,c]],lowSoffit,ceiling)
  underside(s,[[u,v],[recess.u,v],[recess.u,front],[b,front],[b,c],[u,c]],lowSoffit,ceiling)
  for(const [x,z]of piers)pier(s,x,z,pierWidth,pierWidth,beam,detail)
  for(const [l,r,z,o]of innerPiers)pier(s,(l+r)/2,(z+o)/2,r-l,o-z,beam,detail)
  service(s,detail)
}
function pier(s:Section,x:number,z:number,w:number,d:number,top:number,detail:boolean){
  const foot=hallGrade(x,z)-.35,p=plinthWidth-pierWidth
  s.box(x,(foot+top+.05)/2,z,w,top+.05-foot,d,stucco,SANDED)
  if(detail)s.box(x,(foot+plinth)/2,z,w+p,plinth-foot,d+p,pale,SANDED)
}

// A thin slab crosses the rear recess at street level. The lower doors
// open beneath it, with a paved floor following the falling service court.
export const court:[Point,number][]=[[[jog.east,jog.rear],7.26],[[jog.east,back.v],7.37],[[back.a,back.v],7.81],
  [[back.u,back.b],7.84],[[back.u,jog.rear],7.51]]
function service(s:Section,detail:boolean){
  const p=court.map(([[u,v],y])=>s.at(u,y,v))
  for(let i=1;i<p.length-1;i++)s.g.tri(p[0],p[i+1],p[i],'#b1aca2',AGGREGATE)
  const {top,depth:t,outerU,innerU,outerV,innerV,west:w,south}=ledge
  s.block(w,outerU,top-t,top,outerV,innerV,stucco,SANDED)
  s.block(innerU,outerU,top-t,top,innerV,south,stucco,SANDED)
  if(!detail)return
  s.block(w-.02,outerU+.02,top-.004,top+.03,outerV-.02,outerV+.22,pale,SANDED)
  s.block(outerU-.22,outerU+.02,top-.004,top+.03,outerV+.22,south+.02,pale,SANDED)
}

// Welded mesh for climbers. Tubes run beneath the vines and return to the
// wall, canopy or eave at every upright, never through the clear walk.
export function trellis(s:Section){
  const tube=.032,q=Math.PI/2
  for(const p of panels){
    const e=p.side==='mall'?s.turn(p.u,p.v,0):s.turn(p.u,p.v,q)
    const y=foot(p.u,p.v),w=panelWidth,h=p.top-y
    for(const x of [-w/2,w/2])e.box(x,y+h/2,0,.045,h,.045,steel,ALUMINUM)
    for(let i=1;i<6;i++)e.pipe([-w/2+i*w/6,y+.12,0],[-w/2+i*w/6,p.top,0],.0055,wire,3)
    const rows=Math.round((h-.12)/.152)
    for(let i=0;i<=rows;i++)e.pipe([-w/2,y+.12+(h-.12)*i/rows,0],[w/2,y+.12+(h-.12)*i/rows,0],.0055,wire,3)
  }
  const runs:[Point,Point][]=[
    [[canopy.east+.12,57.15],[29.19,57.15]],[[1.6,59.95],[canopy.east+.12,59.95]],[[1.6,53.55],[1.6,59.95]],
    [[-12.35,53.55],[1.6,53.55]],[[-12.35,low.rear+.2],[-12.35,53.55]],
    [[-15.3,60.25],[-11.5,60.25]],[[-12.35,53.55],[-12.35,60.25]]]
  for(const [a,b]of runs)for(const y of [13.72,13]){
    s.pipe([a[0],y,a[1]],[b[0],y,b[1]],tube,steel,6)
    // A welded sleeve closes each end and joins the runs at the corners.
    for(const [u,v]of [a,b])s.box(u,y,v,.075,.075,.075,steel,ALUMINUM)
  }
  const tie=(a:Point,b:Point,y:number)=>s.pipe([a[0],y,a[1]],[b[0],y,b[1]],.022,steel,5)
  for(const y of [13.72,13]){
    const at=y<beam?beam+.1:y
    for(const p of panels){
      if(p.v===57.15)tie([p.u,front],[p.u,p.v],y)
      else if(p.v===59.95)tie([p.u,canopy.front],[p.u,p.v],at)
      else if(p.u===1.6)tie([canopy.west,p.v],[p.u,p.v],at)
      else if(p.v===53.55)tie([p.u,low.front],[p.u,p.v],at)
    }
    for(const v of [39.6,42.7,45.8,48.9])tie([low.west,v],[-12.35,v],y)
    tie([-11.2,low.front],[-11.2,53.55],at)
  }
}
const foot=(u:number,v:number)=>v===57.15&&u>13?10.84:hallGrade(u,v)-.02

export function planting(s:Section){
  const {u:[a,b],v:[c,d],rim:y,soil}=planter,t=.18,g=hallGrade(a,d)-.3
  // Four mitred cast sides leave the planted middle open.
  for(const [l,r,n,o]of [[a,b,d-t,d],[a,b,c,c+t],[a,a+t,c+t,d-t],[b-t,b,c+t,d-t]]){
    s.block(l,r,g,y-.075,n,o,concrete,AGGREGATE)
    s.block(l,r,y-.075,y,n,o,pink,AGGREGATE)
  }
  const m:Point=[(a+b)/2,(c+d)/2],e:Point[]=[[a+t,c+t],[a+t,d-t],[b-t,d-t],[b-t,c+t]]
  for(let i=0;i<4;i++){
    const p=e[i],q=e[(i+1)%4]
    s.g.tri(s.at(p[0],y-.05,p[1]),s.at(q[0],y-.05,q[1]),s.at(m[0],soil+.06,m[1]),'#4b3825',MULCH)
  }
  // Beside the hall the planting is at grade behind a low concrete line.
  const [[l,n],[r,o]]=mallBed.line,top=mallBed.curb
  s.run(l,n,r,o,top-.35,.16,.7,concrete,AGGREGATE)
  s.run(l,front+.13,l,n,top-.35,.16,.7,concrete,AGGREGATE)
  const x=s.at
  s.g.quad(x(l,mallBed.soil,front+.05),x(l,mallBed.soil,n),x(r,mallBed.soil,o),x(r,mallBed.soil,front+.05),'#4f3d29',MULCH)
}
