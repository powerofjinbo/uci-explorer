import {Section} from './construction'
import {ALUMINUM,EXPOSED,MULCH,SANDED,type Batch,type XYZ} from './mesh'
import {cap,paving,stripe} from './trevorCourtPaving'
import {studySlope} from './libraryPlan'
import {branchY,flank,gatewayGrid,gatewayPaving,lip,ramp,rampY,stairSide,upperStep} from './gatewayRampPlan'

const {west,east,head,toe,y0,y1}=ramp
const wall='#b4aa9a',trim='#d5ccbb',steel='#615851'
const height=(u:number,v:number)=>gatewayPaving.level(u,v)!

// A continuous round return. Its section stays perpendicular to the
// tangent, keeping the inside of the bend closed in a close-up.
function bentTube(s:Section,x:number,y:number,z:number,d:number){
  const {c,s:sn}=s.grid
  const arc=(i:number,j:number)=>{
    const a=i*Math.PI/10,p=j*Math.PI/4
    const nx=Math.cos(p),ny=Math.sin(p)*Math.cos(a),nz=d*Math.sin(p)*Math.sin(a)
    const normal:XYZ=[c*nx-sn*nz,ny,sn*nx+c*nz]
    return {normal,point:s.at(x+.024*nx,y+.07*Math.cos(a)+.024*ny,z+d*.07*Math.sin(a)+.024*nz)}
  }
  for(let i=0;i<10;i++)for(let j=0;j<8;j++){
    const ring=[arc(i,j),arc(i,j+1),arc(i+1,j+1),arc(i+1,j)]
    if(d<0)ring.reverse()
    s.g.smoothPanel(ring.map(q=>q.point),ring.map(q=>q.normal),steel,ALUMINUM,i*.022,j*.018,.022,.018)
  }
}

// Low cast-concrete edge, tube with elbows, face fixings and base plates.
// On the uphill side the rail is bracketed to the raised bank.
function rail(s:Section,x:number,d:number){
  const run=x+.138*d
  const at=(z:number,h:number,r=run):XYZ=>[r,rampY(z)+h,z]
  const rod=(a:XYZ,b:XYZ,r=.024)=>s.pipe(a,b,r,steel,8)
  cap(s,at(toe,.132,x),at(head,.132,x),.186,.386,wall,EXPOSED)
  cap(s,at(toe,.148,x),at(head,.148,x),.198,.043,trim)
  rod(at(toe,.894),at(head,.894))
  for(const [v,t] of [[toe,-1],[head,1]]){
    const p=v+t*.215
    rod(at(v,.894),at(p,.894))
    // The rail curls back to the upright without a square cut end.
    bentTube(s,run,rampY(v)+.824,p,t)
    rod(at(p,.754),at(v+t*.068,.754))
    const end=v+t*.068
    rod(at(end,.022),at(end,.894),.022)
    s.post(run,rampY(v)-.027,end,.058,.049,steel,12,.058,ALUMINUM)
    s.post(run,rampY(v)+.018,end,.037,.024,'#917f6b',10,.028,ALUMINUM)
  }
  for(let j=0;j<=14;j++){
    const z=toe+.067+(head-toe-.134)*j/14
    const b=x+d*.039
    s.box(b,rampY(z)+.158,z,.083,.026,.129,'#85786d',ALUMINUM)
    for(const off of [-.044,.044])s.post(b,rampY(z)+.169,z+off,.009,.008,steel,6,.009,ALUMINUM)
    rod(at(z,.144,b),at(z,.774,b),.019)
    rod(at(z,.774,b),at(z,.807))
    rod(at(z,.807),at(z,.884),.015)
  }
}

// Thin, separate cap pieces span the joints between concrete sections.
function coping(s:Section,points:XYZ[],h=.158,width=.197){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    const at=([x,y,z]:XYZ,dy:number):XYZ=>[x,y+dy,z]
    cap(s,at(a,h-.028),at(b,h-.028),width,.4,wall,EXPOSED)
    cap(s,at(a,h),at(b,h),width+.02,.044,trim,SANDED)
  }
}

function elbow(s:Section){
  const {end,v0,v1,low}=studySlope
  const run=[end,229.4,231.06,west-.037]
  coping(s,run.map(x=>[x,branchY(x,v0),v0-.087]),1.043,.169)
  const z=v0+.093
  for(let i=1;i<run.length;i++){
    const x=run[i-1],u=run[i]
    s.pipe([x,branchY(x,v0)+.887,z],[u,branchY(u,v0)+.887,z],.024,steel,8)
  }
  for(const u of [end+.146,229.8,230.85,west-.265])
    s.box(u,branchY(u,v0)+.872,z-.063,.034,.032,.127,steel,ALUMINUM)
  // Return on the side of the older study hall approach.
  const path=[v0,v1,-22.1,-20.02,-18.61]
  coping(s,path.map(v=>[west-.136,branchY(west,v),v]),.307)
  for(let i=1;i<path.length;i++){
    const x=west-.265,a=path[i-1],b=path[i]
    s.pipe([x,branchY(west,a)+.887,a],[x,branchY(west,b)+.887,b],.024,steel,8)
    s.pipe([x,branchY(west,b)+.208,b],[x,branchY(west,b)+.886,b],.021,steel,7)
  }
  s.pipe([west-.265,branchY(west,v0)+.208,v0],[west-.265,branchY(west,v0)+.887,v0],.021,steel,7)
  s.pipe([west-.265,branchY(west,v0)+.887,v0],[west-.265,branchY(west,v0)+.887,z],.024,steel,8)
  s.box(end-.011,low-.359,v0-.071,.082,.745,.202,wall,SANDED)
}

// Both retaining walls meet the gallery. The individual runs turn
// down into the low service walk, with a continuous precast coping.
function garden(s:Section){
  const u0=studySlope.start
  const {v1}=studySlope
  const a=[u0,216,219.4,222.27,224.37,226.26,227.5]
  const back=[...a,studySlope.end,231.06,west-.071]
  coping(s,back.map(x=>[x,height(x,-30.08),-30.071]),.109,.16)
  for(let i=1;i<back.length;i++){
    const x=back[i-1],u=back[i]
    const y=height(x,-30.08),h=height(u,-30.08)
    cap(s,[x,y,-30.052],[u,h,-30.052],.178,2.921,'#b9ad9b',SANDED)
    if(i===1)continue
    s.box(x,3.168,-30.146,.013,2.506,.009,'#968672')
  }
  coping(s,a.map(u=>[u,height(u,-17.725),-17.786]),.074,.133)
  coping(s,[v1,-22.1,-20.02,head,-17.732].map(v=>[227.42,height(227.416,v),v]),.083,.131)
  for(const v of [-42.49,-40.98])stripe(s,gatewayPaving,[210.725,v],[227.51,v],.016,'#918877')
  for(const x of [214,217.5,220.6,224.12])stripe(s,gatewayPaving,[x,-44.17],[x,-30.179],.015)
  for(const v of [-38.08,-35.597,-32.87])stripe(s,gatewayPaving,[210.725,v],[224.405,v],.016)
  for(const x of [225.18,227.48,229.6,232.31,234.655,237,240,lip,245.18,248.56,251.23])
    stripe(s,gatewayPaving,[x,-44.17],[x,toe-.02])
  const gutter=[toe+.084,-37.7,-35.2,-31.52,-30.18]
  coping(s,gutter.map(v=>[224.489,height(224.49,v),v]),.084,.162)
  coping(s,[224.43,225.18,227.54].map(x=>[x,height(x,toe+.035),toe+.11]),.098,.144)
}

export function gatewayRamp(g:Batch){
  const s=new Section(g,gatewayGrid)
  paving(s,gatewayPaving,(_x,_z,finish)=>{
    if(finish==='earth')return ['#806344',MULCH]
    if(finish==='road')return ['#bfb2a0',EXPOSED]
    if(finish==='stone')return ['#b8ad9b',EXPOSED]
    return ['#c9bfb1',SANDED]
  })
  for(const [u,d] of [[west,1],[east,-1]])rail(s,u,d)
  elbow(s)
  garden(s)
  for(let i=0;i<=14;i++){
    const z=toe+(head-toe)*i/14
    stripe(s,gatewayPaving,[west+.105,z],[east-.105,z],i===0||i===14?.033:.012,'#8e8578')
  }
  for(const v of [-42.49,-40.98])
    stripe(s,gatewayPaving,[227.51,v],[253.399,v],.016,'#918877')
  for(const x of [229.46,231.01,232.14,233.7])
    stripe(s,gatewayPaving,[x,head+.01],[x,upperStep-.18])
  for(const v of [-25.655,-23.338,-22.093,-20.02,-18.66])
    stripe(s,gatewayPaving,[studySlope.end+.01,v],[west-.252,v])
  const entry:XYZ[]=[227.5,229.1,233.31,east].map(u=>[u,height(u,upperStep+.01),upperStep+.035])
  coping(s,entry)
  const slope:XYZ[]=flank.filter(z=>z<=upperStep).map(z=>[east+.109,height(east+.105,z),z])
  coping(s,slope,.116,.163)
  const rim=[227.5,229.1,233.31,east,237.085,240,lip].map((x):XYZ=>[x,height(x,stairSide),stairSide-.07])
  coping(s,rim,.13)
  // Leave the low crossing open at the toe. The old continuous wall
  // cut across this link to the transverse path.
  coping(s,flank.map(v=>[lip-.062,height(lip-.01,v),v]),.126,.184)
  coping(s,[227.54,230.87,west-.115].map(x=>[x,height(x,toe+.03),toe+.11]),.098,.144)
  coping(s,[east+.135,237.085,240,lip].map(x=>[x,height(x,toe+.03),toe+.11]),.098,.144)
  cap(s,[west+.02,y0+.012,toe],[east-.02,y0+.012,toe],.039,.016,'#827c71',ALUMINUM)
  cap(s,[west+.02,y1+.012,head],[east-.02,y1+.012,head],.039,.016,'#827c71',ALUMINUM)
}
