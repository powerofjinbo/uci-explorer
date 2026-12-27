import { Section } from './construction'
import { ALUMINUM, ASPHALT, CONCRETE, EXPOSED, FORMED, LOUVER, MOWN, MULCH, type Batch } from './mesh'
import { slope } from './plazaRails'
import { plan, steinhausGrid } from './surveySites'
import { dock, nosings, rails, returnWall, road, short, steinhausLevel, surfaces, type Node } from './steinhausSite'

const concrete='#b5aa98',trim='#d6cbb7',charcoal='#404441',teal='#4c8277',steel='#989993'
const finishes={
  walk:[CONCRETE,'#c8bcac'],dock:[CONCRETE,'#a8a191'],asphalt:[ASPHALT,'#6d706c'],
  lawn:[MOWN,'#7b884d'],bed:[MULCH,'#856a4b'],step:[EXPOSED,'#c5b8a5'],
} as const

function paving(s:Section){
  const {g,at}=s
  const xyz=([u,v,y]:Node)=>at(u,y,v)
  const exposed=new Map<string,[Node,Node]>()
  const key=(p:Node)=>p.map(x=>x.toFixed(4)).join(',')
  for(const {a,b,c,finish} of surfaces){
    const [m,color]=finishes[finish]
    const stair=finish==='step'&&a[0]<0
    g.tri(xyz(a),xyz(c),xyz(b),stair?'#a7a39d':color,m)
    if(m===CONCRETE)g.mapUV(a[0],a[1],c[0],c[1],b[0],b[1])
    // Keep only exposed boundaries, including the vertical risers.
    for(const [p,q] of [[a,b],[b,c],[c,a]]){
      if(!exposed.delete(key(q)+'/'+key(p)))exposed.set(key(p)+'/'+key(q),[p,q])
    }
  }
  for(const [p,q] of exposed.values()){
    const h=Math.min(p[2],q[2])-1.887
    g.quad(at(p[0],h,p[1]),xyz(p),xyz(q),at(q[0],h,q[1]),concrete,EXPOSED)
  }
  for(const [a,b] of nosings){
    s.run(a[0],a[1],b[0],b[1],a[2]-.006,.046,.02,'#857c6d')
  }
}

// Galvanised rails at the raised plaza and teal tubing down the dogleg.
// Determine post lengths from the two end planes, including the mitres.
function handrail(s:Section,a:Node,b:Node,high=false,end=true){
  const [u,v,y]=a,[x,z,h]=b
  const d=Math.hypot(x-u,z-v),count=Math.ceil(d/1.393)
  const kerb=u<0
  const color=kerb?teal:steel
  const t=s.turn(u,v,Math.atan2(z-v,x-u))
  const cap=high?1.089:.921
  if(kerb)retaining(s,[u,v,y+.077],[x,z,h+.077],[y-.249,h-.249],.143)
  if(high){
    slope(t,0,d,y+cap,h+cap,0,.089,.066,color)
    for(let k=1;k<=7;k++){
      const r=.133*k
      t.pipe([0,y+r,0],[d,h+r,0],.007,'#8a8a82',5)
    }
  }else{
    for(const r of [.488,cap])t.pipe([0,y+r,0],[d,h+r,0],r>.6?.027:.02,color,7)
  }
  for(let i=0;i<count+Number(end);i++){
    const foot=y+(h-y)*i/count,p=d*i/count
    if(high)t.box(p,foot+.438,0,.05,1.197,.053,color,ALUMINUM)
    else t.post(p,foot-.203,0,.027,cap+.2,color,7)
    const tread=high||i===0||i===count?foot:steinhausLevel(...plan(t.grid,p,0),foot)??foot
    t.post(p,kerb?foot+.053:tread-.013,0,kerb?.046:.069,.042,color,8)
  }
}

// A retaining wall with a sloping cap. Other edges just have the skirt
// of the step or paving slab above the local terrain cut.
function retaining(s:Section,a:Node,b:Node,base:number|[number,number],width=.166){
  const [u,v,y]=a,[x,z,h]=b
  const d=Math.hypot(x-u,z-v),t=s.turn(u,v,Math.atan2(z-v,x-u)),p=t.at,g=s.g
  const w=width/2
  const [left,right]=typeof base==='number'?[base,base]:base
  g.quad(p(0,left,-w),p(0,y,-w),p(d,h,-w),p(d,right,-w),concrete,FORMED)
  g.quad(p(d,right,w),p(d,h,w),p(0,y,w),p(0,left,w),concrete,FORMED)
  g.quad(p(0,left,w),p(0,y,w),p(0,y,-w),p(0,left,-w),concrete,FORMED)
  g.quad(p(d,right,-w),p(d,h,-w),p(d,h,w),p(d,right,w),concrete,FORMED)
  g.quad(p(0,y,-w),p(0,y,w),p(d,h,w),p(d,h,-w),trim,EXPOSED)
}
function south(s:Section){
  const {a,b,north,south,east,top,inset}=short
  s.block(returnWall.u,a,4.581,9.195,returnWall.v,north-.004,'#b5a794',FORMED)
  s.block(a,east,4.896,top-.052,south-.151,south-.004,'#b8ac9b',FORMED)
  s.block(a,east,top-.064,top,south-.176,south-.002,trim,EXPOSED)
  handrail(s,[a,south-.093,top],[east,south-.093,top],true)
  retaining(s,[30.201,-8.066,5.889],[30.201,-3.615,7.812],5.511)
  retaining(s,[30.201,-3.615,7.812],[30.201,north-.087,7.812],5.51)
  retaining(s,[30.201,north-.087,7.812],[east,north-.087,7.613],5.344)
  for(const z of [north+inset,south-inset]){
    s.pipe([b,short.low+.92,z],[b+.346,short.low+.92,z],.026,steel)
    s.post(b+.346,short.low-.027,z,.027,.947,steel)
  }
}
function loading(s:Section){
  const {west,front,east,far,y}=dock
  retaining(s,[14.247,far,1.868],[17.713,far,3.896],1.363,.109)
  retaining(s,[17.713,far,3.896],[19.156,far,3.896],1.363,.109)
  retaining(s,[19.156,far,3.896],[east,far,5.924],1.363,.109)
  retaining(s,[east,far,5.89],[east,-21.77,5.857],1.731,.253)
  retaining(s,[east,-21.77,5.857],[east,-13.716,5.884],1.731,.253)
  handrail(s,[east,far,5.89],[east,-21.77,5.857],true,false)
  handrail(s,[east,-21.77,5.857],[east,-13.716,5.884],true)
  s.block(west,18.314,.622,y-.024,front-.041,front+.226,'#938573',FORMED)
  s.block(west,18.31,y-.035,y+.011,front-.052,front+.117,'#dfb958')
  for(const u of [4.429,7.761,10.511,13.854,16.599,18.024]){
    s.box(u,y-.483,front-.151,.313,.821,.229,'#33312d')
    for(const x of [u-.108,u+.108])s.box(x,y-.494,front-.274,.02,.726,.03,charcoal,ALUMINUM)
  }
  for(const u of [-3.8,-1.48,2.53,8.92,15.186]){
    s.post(u,y-.018,front+.448,.102,.941,'#c9a341')
    s.post(u,y+.743,front+.448,.106,.079,'#f8e6b2')
  }
  // Striping follows the measured two-axis fall of the service road.
  for(const u of [-3.889,-2.732,-1.575,-.418]){
    const point=(u:number,v:number)=>s.at(u,road(u,v)+.012,v)
    const v=front-2.348,d=front-.234
    s.g.quad(point(u,v),point(u+.848,d),point(u+.948,d),point(u+.1,v),'#ceb879')
  }
  // A small service enclosure occupies the western shoulder of the dock.
  s.block(-8.598,-4.337,y,5.025,-24.897,-21.878,'#868371',FORMED)
  s.block(-8.661,-4.282,4.993,5.122,-24.976,-21.777,'#988f78',EXPOSED)
  s.turn(-6.46,-24.904,Math.PI).face(-1.746,1.746,2.46,4.754,.012,'#5e645e',LOUVER,4,26)
}
export function steinhausCourt(g:Batch){
  const s=new Section(g,steinhausGrid)
  paving(s)
  // Joined flights share a single post at each landing.
  for(const {a,b} of rails){
    const end=!rails.some(r=>Math.abs(r.a[0]-b[0])+Math.abs(r.a[1]-b[1])<.0001)
    handrail(s,a,b,false,end)
  }
  south(s)
  loading(s)
}
