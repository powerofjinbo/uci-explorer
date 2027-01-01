import {steelTube} from './bridgeSteel'
import {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {ALUMINUM,EXPOSED,FORMED,LIGHT,type Batch,type XYZ} from './mesh'
import {flightMesh} from './studentHealthPaving'
import {
  approach,dceBents,dceCenter,dceGrid,dceGuards,dcePostX,dcePostZ,dceRadius,dceSoffit,dceStations,
  eastLip,eastStairs,span,westLip,westStair,
} from './studentHealthBridgePlan'

const steel='#6c5d52',light='#8e7e70',shade='#534c47',rail='#56585a',zinc='#a09d93'
const cast='#c5b9a6',edge='#aca393',joint='#81776c'
type Station=typeof dceStations[number]
function bay(s:Section,a:Station,b:Station,j:number,detail:boolean){
  const {at:p,g}=s
  const point=(q:Station,r:number,rise=0)=>p(q.x,q.h+rise,q.center+r)
  const tube=(x:XYZ,y:XYZ,w:number,h:number,c=steel)=>steelTube(g,x,y,w,h,c,shade)
  const t=-dceSoffit*.554,r=dceRadius
  g.quad(point(a,r,t),point(a,-r,t),point(b,-r,t),point(b,r,t),edge,FORMED)
  tube(point(a,-r,t-.081),point(a,r,t-.081),.132,.224)
  if(detail){
    for(const v of [-.713,.713])tube(point(a,v,t-.041),point(b,v,t-.041),.092,.121,shade)
    tube(point(a,-r,.001),point(a,r,.001),.021,.007,joint)
    const k=j%2?1:-1
    tube(point(a,-k*r*.964,t-.156),point(b,k*r*.964,t-.156),.087,.072)
  }
  for(const k of [-1,1]){
    const v=r*k,guard=(r-.096)*k,h=a.top-a.h-.062,d=b.top-b.h-.062
    const lo=point(a,v,t),base=point(a,v),hi=point(b,v,t),end=point(b,v)
    if(k>0)g.quad(base,lo,hi,end,cast,EXPOSED)
    else g.quad(base,end,hi,lo,cast,EXPOSED)
    tube(point(a,v,t),point(b,v,t),.194,.241)
    tube(point(a,v,h),point(b,v,d),.143,.143,light)
    tube(point(a,v,-.128),point(a,v,h),.121,.137)
    if(j===dceStations.length-2)tube(point(b,v,-.128),point(b,v,d),.121,.137)
    // Diagonals change direction at midspan. The inside handrail
    // follows the paved deck, independent of the arched upper chord.
    const left=j<(dceStations.length-1)/2
    tube(point(a,v,left?h-.05:-.112),point(b,v,left?-.112:d-.05),.089,.104)
    tube(point(a,guard,1.021),point(b,guard,1.021),.067,.068,rail)
    if(!detail)continue
    tube(point(a,guard,.129),point(b,guard,.129),.052,.058,rail)
    // Small recessed downward lamps alternate with the unlit posts.
    if(j%2===0){
      s.box(a.x,a.h+.523,a.center+guard-.044*k,.106,.274,.109,rail,ALUMINUM)
      s.box(a.x,a.h+.496,a.center+guard-.104*k,.075,.164,.014,'#fff2d7',LIGHT)
    }
    const c=guard-.061*k
    g.rod(point(a,c,.901),point(b,c,.901),.033,zinc,6)
    for(let i=1;i<17;i++){
      const u=a.x+i*(b.x-a.x)/17,y=a.h+i*(b.h-a.h)/17
      // Both ends are hidden in rails. Use open sections to keep the
      // hundreds of individual pickets visible at pedestrian distance.
      const z=dceCenter(u)+guard
      g.rod(p(u,y+.127,z),p(u,y+1.011,z),.0158,rail,3)
    }
  }
}

function abutments(s:Section){
  // The single main span crosses both carriageways without intermediate
  // columns. Only the deck ends and the switchback touch the ground.
  for(const [x,h] of [[westLip,14.479],[eastLip,14.628]]){
    const c=dceCenter(x)
    s.block(x-.235,x+.199,9.483,h-.277,c-1.891,c+1.891,cast,FORMED)
    s.box(x,h-.331,c,.754,.247,4.121,edge,EXPOSED)
    for(const sign of [-1,1])s.box(x,h-.254,c+sign*1.648,.45,.149,.509,shade)
  }
  for(const [u,v] of dceBents){
    const y=span.level(u,v)!
    s.box(u,(y+8.831)/2,v,.392,y-9.089,.405,cast,FORMED)
    s.box(u,y-.306,v,.445,.273,u> -1.33&&u<0?2.874:1.749,cast,FORMED)
  }
}

function approachRails(s:Section,detail:boolean){
  for(const {a:[x,z],b:[u,v],low,high} of dceGuards){
    const n=Math.ceil(Math.hypot(u-x,v-z)/(detail?1.672:3.344))
    for(let j=0;j<=n;j++){
      const q=j/n
      s.box(x+(u-x)*q,low+(high-low)*q+.464,z+(v-z)*q,.055,1.172,.055,rail,ALUMINUM)
    }
    for(const h of detail?[.16,.446,.732,1.06]:[1.06])
      s.pipe([x,low+h,z],[u,high+h,v],h===1.06?.041:.018,h===1.06?zinc:rail,5)
    steelTube(s.g,s.at(x,low-.11,z),s.at(u,high-.11,v),.167,.247,edge,shade)
  }
}

function head(s:Section,detail:boolean){
  // Overhead returns form a second, partially open plane at the stair
  // head. The posts leave both the switchback and main span unobstructed.
  for(const x of dcePostX){
    for(const z of dcePostZ)s.box(x,16.109,z,.129,3.444,.129,steel,ALUMINUM)
    s.box(x,17.834,.978,.137,.236,4.034,steel)
  }
  for(const z of dcePostZ)s.box(.136,17.899,z,3.722,.182,.158,light)
  for(let j=0;j<14;j++)s.box(.129,18.029,-.871+.294*j,3.758,.126,.116,light,ALUMINUM)
  if(detail)for(const z of dcePostZ)s.box(.15,17.808,z,1.976,.057,.084,zinc)
}

export function healthBridge(g:Batch,detail:boolean){
  const t=new Section(g,dceGrid)
  const mark=courtPaving(t,approach)
  courtPaving(t,span)
  const down=([u,h,v]:XYZ)=>t.at(u,h-.196,v)
  for(const {a,b,c,finish} of span.faces)
    if(finish!=='step'&&Math.max(a[0],b[0],c[0])<=westLip)g.tri(down(a),down(c),down(b),edge,FORMED)
  for(let i=1;i<dceStations.length;i++)bay(t,dceStations[i-1],dceStations[i],i-1,detail)
  abutments(t)
  approachRails(t,detail)
  head(t,detail)
  for(const f of [westStair,...eastStairs]){
    flightMesh(t,f,detail)
    const s=t.turn(f.x,f.z,f.angle)
    for(const z of [f.half-.147,.147-f.half])
      steelTube(g,s.at(0,f.low-.307,z),s.at(f.run,f.high-.307,z),.144,.298,steel,shade)
    if(f!==westStair){
      // Solid spandrels step up the east bank. Cover both sides of
      // each flight down to grade, also at the two lower landings.
      const w=f.half-.016,h=f.low-.117,k=f.high-.117,r=f.run,y=f.low-2.24
      g.quad(s.at(0,y,w),s.at(r,y,w),s.at(r,k,w),s.at(0,h,w),cast,FORMED)
      g.quad(s.at(0,y,-w),s.at(0,h,-w),s.at(r,k,-w),s.at(r,y,-w),cast,FORMED)
      g.quad(s.at(0,y,-w),s.at(0,y,w),s.at(0,h,w),s.at(0,h,-w),cast,FORMED)
    }
  }
  if(detail){
    for(const v of [8.309,9.786,11.387])mark([-1.082,v],[1.888,v])
    for(const v of [3.045,5.172,7.43])mark([43.873,v],[46.601,v])
  }
}
