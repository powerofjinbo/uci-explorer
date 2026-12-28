import {Section} from './construction'
import {steelTube} from './bridgeSteel'
import {ALUMINUM,ARTS_PAVING,EXPOSED,FORMED,type Batch,type XYZ} from './mesh'
import {beallGrid} from './surveySites'
import {artsArch,artsAxis,artsEnd,artsGrade,artsProfile,artsRadius,humanitiesEnd} from './artsBridgeSite'
import {artsGates} from './artsBridgeGates'
import {artsBridgeApron} from './artsBridgeApron'

const jade='#477978',rail='#386366',chord='#517e80',edge='#588b87',base='#305257'
const seam='#766c62',rod='#7b9792',bolt='#98aca5',clay='#8b5d54',stone='#cfbfac'
type Point=(v:number,r:number,h:number)=>XYZ
const leg=1.802
const first=63.353,last=111.032
const panels=Array.from({length:23},(_,i)=>first+(last-first)*i/22)
const ends=[artsEnd,...panels,humanitiesEnd]
const stations=[...new Set([...ends,...artsProfile.map(q=>q[0]).filter(v=>v<humanitiesEnd)])]
  .sort((a,b)=>a-b)
function tube(g:Batch,a:XYZ,b:XYZ,w:number,h:number,c:string){
  steelTube(g,a,b,w,h,c,base)
}

function deck(g:Batch,p:Point){
  // The running bond stops short of the handrail. Pale edge courses
  // and the two end bands meet the bands across the adjoining courts.
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i]
    for(const [l,r] of [[-artsRadius,-1.374],[-1.374,1.374],[1.374,artsRadius]]){
      const field=l<0&&r>0
      g.quad(p(a,l,0),p(b,l,0),p(b,r,0),p(a,r,0),field?clay:stone,field?ARTS_PAVING:EXPOSED)
    }
    for(const sign of [-1,1]){
      const u=sign*artsRadius
      const A=p(a,u,0),B=p(b,u,0),C=p(b,u,-.178),D=p(a,u,-.178)
      if(sign>0)g.quad(A,B,C,D,stone,EXPOSED)
      else g.quad(D,C,B,A,stone,EXPOSED)
      tube(g,p(a,sign*leg,-.114),p(b,sign*leg,-.114),.241,.305,rail)
      tube(g,p(a,sign*.719,-.226),p(b,sign*.719,-.226),.132,.141,base)
    }
    g.quad(p(a,-artsRadius,-.178),p(a,artsRadius,-.178),
      p(b,artsRadius,-.178),p(b,-artsRadius,-.178),'#ada095',FORMED)
  }
  for(let i=1;i<ends.length;i++){
    const a=ends[i-1],b=ends[i],x=i%2?1.704:-1.704
    tube(g,p(a,-leg,-.264),p(a,leg,-.264),.16,.227,jade)
    tube(g,p(a,x,-.282),p(b,-x,-.282),.105,.112,rail)
    if(i%6===0)tube(g,p(a,-1.35,.001),p(a,1.35,.001),.019,.004,seam)
  }
  for(const v of [artsEnd+.1,humanitiesEnd-.1]){
    tube(g,p(v,-1.729,.001),p(v,1.729,.001),.186,.005,stone)
    tube(g,p(v,-1.735,.005),p(v,1.735,.005),.02,.006,seam)
  }
}

function truss(s:Section,p:Point,side:number){
  const x=side*leg,g=s.g
  // The line fitted to the arch falls near the upper flange. The
  // bottom chord is continuous below the brick pavement.
  const at=(v:number)=>p(v,x,artsArch(v)-artsGrade(v)-.055)
  for(const [i,v] of panels.entries()){
    const h=artsArch(v)-artsGrade(v)-.055
    if(h>.08){
      s.box(artsAxis(v)+x,artsGrade(v)+(h-.107)/2,v,.131,h+.107,.143,rail,ALUMINUM)
      for(const f of [-1,1]){
        const r=x+side*.081
        const top=f>0?h-.121:.023
        if(top>.046||f<0)g.rod(p(v,r,top),p(v,r+side*.046,top),.019,bolt,6)
      }
    }
    if(i===0)continue
    const a=panels[i-1]
    tube(g,at(a),at(v),.216,.193,chord)
    // The diagonals descend inwards to the two centre panels.
    if(i!==1&&i!==22){
      const b=i<=11?a:v,k=i<=11?v:a
      tube(g,at(b),p(k,x,-.079),.128,.14,jade)
    }
    if(i%2===0){
      const r=x+side*.102
      s.box(artsAxis(v)+r,artsArch(v)-.056,v,.022,.158,.224,edge,ALUMINUM)
    }
  }
}

function guard(s:Section,p:Point,side:number){
  const g=s.g,k=side*1.609
  for(const [j,v] of ends.entries()){
    const u=artsAxis(v)+k,y=artsGrade(v)
    s.box(u,y+.562,v,.082,1.156,.089,rail,ALUMINUM)
    s.box(u,y+.072,v,.151,.141,.168,jade,ALUMINUM)
    s.box(u,y+1.152,v,.103,.045,.113,edge,ALUMINUM)
    g.rod(p(v,k,.845),p(v,k-side*.137,.907),.022,rail,5)
    if(!j)continue
    const a=ends[j-1]
    for(const h of [.141,1.014,1.132])tube(g,p(a,k,h),p(v,k,h),.066,h>1.1?.068:.044,jade)
    // The square open mesh is separate from the larger steel truss,
    // with a clear gap under the toe rail and a round inboard grip.
    g.rod(p(a,k-side*.134,.914),p(v,k-side*.134,.914),.033,rod,8)
    for(let n=1;n<=5;n++){
      const h=.141+.873*n/6
      g.rod(p(a,k,h),p(v,k,h),.0095,rail,4)
    }
    const wires=Math.round((v-a)/.144)
    for(let n=1;n<wires;n++){
      const z=a+(v-a)*n/wires
      g.rod(p(z,k,.139),p(z,k,1.011),.0095,rail,4)
    }
  }
  for(const z of [artsEnd,humanitiesEnd]){
    g.rod(p(z,k-side*.134,.914),p(z,k,.914),.033,rod,8)
    tube(g,p(z,k,.837),p(z,side*2.126,.837),.051,.057,shadeGreen)
    tube(g,p(z,k,1.132),p(z,side*2.062,1.132),.079,.066,edge)
  }
}
const shadeGreen='#3b5f61'

export function artsBridge(g:Batch){
  const s=new Section(g,beallGrid)
  const p:Point=(v,x,h)=>s.at(artsAxis(v)+x,artsGrade(v)+h,v)
  deck(g,p)
  for(const side of [-1,1]){
    truss(s,p,side)
    guard(s,p,side)
  }
  artsGates(s)
  artsBridgeApron(s)
}
