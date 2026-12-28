import type {Section} from './construction'
import {ALUMINUM,FORMED,GLASS,GRANITE,LOUVER,PLINTH_BLOCK,ROOF} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {annexU,annexV,arc,bearing,coping,court,drumWest,east,footing,ground,hub,joint,labBays,labCap,labEast,labRoof,
  levels,linkCorner,linkFace,lobbyWalls,labWalls,north,northEast,notchU,notchV,officeCap,officeRoof,officeWest,plinth,
  onDrum,polar,serviceBay,serviceDepth,south,southEast,southFace,storefront,terrace,west} from './naturalPlan'
import {bronze,concrete,elevation,granite,ledge,pane,parapet,pierced,run,sash,slate,steel,upper,type Bay,type Elevation,type Punch} from './naturalFacade'

export const membrane='#a8908f',pads='#9b5651'
// The western stub of the upper storey stands on the laboratory roof.
export const upperWest=3.92,stubWest=-2.62,stubNorth=1.08,upperNorth=-15.1,shoulder=20.5
export const arcTop=onDrum(storefront,.14295,-7.47)
export const storeStart=bearing(arcTop,northEast(arcTop))
export const storeEnd=bearing(shoulder,hub[1]-Math.sqrt(storefront**2-(shoulder-hub[0])**2))
export const upperWalls:XY[]=[
  [upperWest,upperNorth],[shoulder,upperNorth],...arc(storefront,storeEnd,storeStart,16),
  [notchU,northEast(notchU)],[notchU,notchV],[east,notchV],southEast,
  [annexU,southFace(annexU)],[annexU,annexV],[officeWest,annexV],[officeWest,court],
  [stubWest,court],[stubWest,stubNorth],[upperWest,stubNorth],
]
const three=[1.17,.56,1.17]
// Bays listed in plan coordinates are converted to distance along a wall.
// The walk can run in either direction, so order every interval again.
const span=(f:(x:number)=>number,a:number,b:number):[number,number]=>{
  const p=f(a),q=f(b)
  return p<q?[p,q]:[q,p]
}
const bay=(f:(x:number)=>number,a:number,b:number,lights:number[],from?:number,to?:number):Bay=>{
  const [p,q]=span(f,a,b)
  return {a:p,b:q,lights,from,to}
}
const neRate=Math.hypot(1,.14295),seRate=Math.hypot(1,.29205),linkRate=Math.hypot(1,.14921)
const cornerNE=1/Math.tan((Math.PI/2+Math.atan(.14295))/2),cornerSE=1/Math.tan((Math.PI/2+Math.atan(.29205))/2)

function laboratory(s:Section,detail:boolean) {
  const bays=(f:(u:number)=>number)=>labBays.map(u=>({...bay(f,u-.96,u+.96,[1]),lab:true}))
  const joints=(f:(u:number)=>number)=>labBays.slice(1).filter((_,i)=>i%2===1).map(u=>f(u-1.6765))
  const long=(f:(u:number)=>number):Elevation=>({bays:bays(f),joints:joints(f),top:labCap})
  run(s,[west,south],[labEast,south],(t,d)=>{
    elevation(t,d,{...long(u=>u-west),levels:[1,2,3]},detail)
    parapet(t,d,labRoof,labCap,concrete,FORMED)
  })
  run(s,[labEast,north],[west,north],(t,d)=>{
    elevation(t,d,long(u=>labEast-u),detail)
    parapet(t,d,labRoof,labCap,concrete,FORMED)
  })
  // The short elevations returned continuous plain wall in the scan.
  const plain=(a:XY,b:XY,joints:number[],top=labCap)=>run(s,a,b,(t,d)=>{
    elevation(t,d,{bays:[],joints,top},detail)
    if(top===labCap)parapet(t,d,labRoof,labCap,concrete,FORMED)
  })
  // Between two of these piers the scan found no wall at any storey and
  // paving continued behind the wall line. The depth is an estimate.
  const [n,f]=serviceBay,back=west+serviceDepth,lintel=29.35
  plain([west,north],[west,n],[4.6])
  plain([west,f],[west,south],[5,10])
  plain([west,n],[back,n],[],lintel);plain([back,f],[west,f],[],lintel)
  run(s,[back,n],[back,f],(t,d)=>{
    t.face(0,d,footing,ground+.35,0,concrete,FORMED,-1,-1)
    for(let i=0;i<4;i++){
      const y=i?levels[i]-.12:ground+.35,top=i===3?lintel:levels[i+1]-.42
      t.face(0,d,y,top,-.05,'#85847d',LOUVER,6,5)
      if(i<3)t.face(0,d,top,levels[i+1]-.12,0,concrete,FORMED,-1,-1)
    }
  })
  run(s,[west,n],[west,f],(t,d)=>{
    const p=t.at,e=-serviceDepth
    t.face(0,d,lintel,labCap,0,concrete,FORMED,-1,-1)
    t.g.quad(p(d,lintel,e),p(d,lintel,0),p(0,lintel,0),p(0,lintel,e),concrete)
    parapet(t,d,labRoof,labCap,concrete,FORMED)
  })
  plain([labEast,south],[labEast,court],[3.34])
  plain([labEast,linkFace(labEast)],[labEast,north],[])
  s.g.cap(outlineAt(s.grid,labWalls),[],labRoof,membrane,ROOF)
}
// The enclosed end of each south-west stair landing faces the office.
// The threshold follows the slab. The single-leaf width is inferred.
function egress(s:Section,detail:boolean) {
  const t=s.turn(officeWest,annexV),p=t.at,d=annexU-officeWest
  const a=2.552,b=a+1.287,c=(a+b)/2,recess=-.191
  for(const [i,y] of levels.entries()){
    const h=y+2.326,k=i===0?-.085:0
    if(i===0){
      pierced(t,d,footing,plinth,[[a,b,y,h]],granite,GRANITE,k)
      t.face(0,d,plinth,levels[i+1],0,concrete,FORMED,-1,-1)
      t.g.quad(p(d,plinth,k),p(d,plinth,0),p(0,plinth,0),p(0,plinth,k),concrete)
    }else if(i===4){
      pierced(t,d,y,officeCap,[[a,b,y,h]],slate,PLINTH_BLOCK)
      parapet(t,d,officeRoof,officeCap-.02,slate,PLINTH_BLOCK,'#716762')
    }else pierced(t,d,y,levels[i+1],[[a,b,y,h]],concrete,FORMED)
    t.g.quad(p(a,y,recess),p(a,h,recess),p(a,h,k),p(a,y,k),concrete)
    t.g.quad(p(b,y,k),p(b,h,k),p(b,h,recess),p(b,y,recess),concrete)
    t.g.quad(p(b,h,recess),p(b,h,k),p(a,h,k),p(a,h,recess),concrete)
    t.face(a,b,y,h,recess,bronze,ALUMINUM)
    t.lid(a,b,recess,.025,y+.009,steel,ALUMINUM)
    if(!detail)continue
    t.block(a+.079,b-.079,y+.023,h-.106,recess,recess+.042,'#646761',ALUMINUM)
    t.face(a+.079,b-.079,y+.023,y+.267,recess+.053,steel,ALUMINUM)
    t.face(a+.178,a+.48,y+.91,h-.29,recess+.053,pane,GLASS)
    t.box(b-.18,y+1.078,recess+.104,.052,.371,.074,steel,ALUMINUM)
    t.box(c,h-.081,recess+.05,b-a,.084,.127,bronze,ALUMINUM)
  }
}

function office(s:Section,detail:boolean) {
  const coped=(t:Section,d:number)=>parapet(t,d,terrace,coping,concrete,FORMED)
  const se=southEast[1]
  run(s,southEast,[east,northEast(east)],(t,d)=>{
    const f=(v:number)=>se-v
    elevation(t,d,{top:coping,
      bays:[bay(f,4.82,northEast(east),[1.12,.58,1.25,1.44,1.3],undefined,cornerNE),
        ...[8.78,14.66,20.55].map(v=>bay(f,v-1.9,v+1.9,three)),bay(f,24.6,se,[1.3,.58,1.2],cornerSE)],
      grooves:[span(f,5,6.7),span(f,10.86,12.58),span(f,16.74,18.47),span(f,22.63,24.42)],
      joints:[2.87,8.78,14.66,20.55,26.4].map(f)},detail)
    coped(t,d)
  })
  run(s,[east,northEast(east)],joint,(t,d)=>{
    const f=(u:number)=>(east-u)*neRate
    elevation(t,d,{top:coping,
      bays:[bay(f,39.56,east,[1],cornerNE),bay(f,33.15,37.31,[1.2,.7,1.2])],
      grooves:[span(f,37.46,39.37),span(f,28.72,32.95)],joints:[f(35.2)]},detail)
    coped(t,d)
  })
  run(s,[annexU,southFace(annexU)],southEast,(t,d)=>{
    const f=(u:number)=>(u-annexU)*seRate
    elevation(t,d,{top:coping,
      bays:[bay(f,26.1,29.8,three),bay(f,31.95,35.65,three),bay(f,38.05,east,[1.2,.58,1.6],undefined,cornerSE)],
      grooves:[span(f,24.2,25.9),span(f,29.98,31.77),span(f,35.83,37.87)],joints:[27.95,33.8,39.6].map(f)},detail)
    coped(t,d)
  })
  run(s,[officeWest,court],[officeWest,annexV],(t,d)=>{
    const f=(v:number)=>v-court
    elevation(t,d,{top:coping,bays:[9,14.95,20.9].map(v=>bay(f,v-1.9,v+1.9,three)),
      grooves:[span(f,11.08,12.87),span(f,17.03,18.82)],joints:[9,14.95,20.9].map(f)},detail)
    coped(t,d)
  })
  // Three storeys bridge the glazed courtyard side of the lobby.
  run(s,[labEast,court],[officeWest,court],(t,d)=>{
    const f=(u:number)=>u-labEast
    elevation(t,d,{top:coping,levels:[1,2,3],lobby:[1.05,14.05],
      bays:[bay(f,10.25,13.95,three),bay(f,15.05,18.75,three)],joints:[2.9,5.8].concat(f(12.1),f(16.9))},detail)
    coped(t,d)
    const a=1.05,b=14.05,e=-.62,p=t.at
    sash(t,a,b,ground+.04,14.95,e,[1.2,1.2,1.2,1,1,1.2,1.2,1.2,1.2,1.2],detail,bronze)
    if(detail)t.box((a+b)/2,14.02,e+.02,b-a,.075,.12,bronze,ALUMINUM)
    t.g.quad(p(a,ground-.4,e),p(a,14.95,e),p(a,14.95,0),p(a,ground-.4,0),concrete)
    t.g.quad(p(b,ground-.4,0),p(b,14.95,0),p(b,14.95,e),p(b,ground-.4,e),concrete)
    t.g.quad(p(b,14.95,e),p(b,14.95,0),p(a,14.95,0),p(a,14.95,e),concrete)
    t.face(a,b,ground-.4,ground+.05,e,'#77726a')
  })
  run(s,linkCorner,[labEast,linkFace(labEast)],(t,d)=>{
    const f=(u:number)=>(linkCorner[0]-u)*linkRate
    elevation(t,d,{top:coping,bays:[bay(f,13.3,17.1,three),bay(f,6.8,10.6,three)],
      grooves:[span(f,10.8,13.1)],joints:[f(15.2),f(8.7)]},detail)
    coped(t,d)
  })
  run(s,drumWest,linkCorner,(t,d)=>{
    elevation(t,d,{top:coping,bays:[],joints:[]},detail)
    coped(t,d)
  })
  egress(s,detail)
  run(s,[annexU,annexV],[annexU,southFace(annexU)],(t,d)=>elevation(t,d,{top:coping,bays:[]},detail))
  s.g.cap(outlineAt(s.grid,lobbyWalls),[],terrace,'#a9a297',ROOF)
}
// Paired sashes with the narrow lights on the outside of each group.
const pair=(f:(x:number)=>number,c:number):Punch[]=>{
  const [a,b]=span(f,c-2,c-.37),[p,q]=span(f,c+.37,c+2)
  return a<p?[{a,b,lights:[.3,.7]},{a:p,b:q,lights:[.7,.3]}]
    :[{a:p,b:q,lights:[.3,.7]},{a,b,lights:[.7,.3]}]
}
function crown(s:Section,detail:boolean) {
  const wall=(a:XY,b:XY,y:number,list:Punch[]=[])=>run(s,a,b,(t,d)=>{
    upper(t,d,y,officeCap,list.map(p=>({...p,b:Math.min(p.b,d)})),detail)
    parapet(t,d,officeRoof,officeCap-.02,slate,PLINTH_BLOCK,'#716762')
  })
  const se=southEast[1],E=(v:number)=>se-v,N=(u:number)=>(notchU-u)*neRate
  const S=(u:number)=>(u-annexU)*seRate,W=(v:number)=>v-court,K=(u:number)=>u-stubWest
  wall(southEast,[east,notchV],coping,[...[8.7,14.6,20.5].flatMap(v=>pair(E,v)),
    {a:0,b:1.83,lights:[.7,.3],from:true},{a:E(4.83),b:E(notchV),lights:[.3,.7],to:true}])
  wall([east,notchV],[notchU,notchV],terrace,[{a:0,b:2.9,lights:[1.52,.92,.46],from:true}])
  wall([notchU,notchV],[notchU,northEast(notchU)],terrace,
    [{a:2.94,b:notchV-northEast(notchU),lights:[.24,1.21,.66],to:true}])
  wall([notchU,northEast(notchU)],[arcTop,northEast(arcTop)],coping,
    [{a:0,b:N(35.7),lights:[.66,1.23],from:true},{a:N(34.93),b:N(33.14),lights:[1.2,.6]}])
  wall([annexU,southFace(annexU)],southEast,coping,[...pair(S,28),...pair(S,33.8),
    {a:S(39.9),b:S(east),lights:[.3,.7],to:true}])
  wall([officeWest,court],[officeWest,annexV],coping,[9,14.95,20.9].flatMap(v=>pair(W,v)))
  wall([stubWest,court],[officeWest,court],labRoof,[12.1,16.9].flatMap(u=>pair(K,u)))
  wall([stubWest,stubNorth],[stubWest,court],labRoof)
  wall([upperWest,stubNorth],[stubWest,stubNorth],labRoof)
  wall([upperWest,upperNorth],[upperWest,stubNorth],labRoof)
  wall([shoulder,upperNorth],[upperWest,upperNorth],terrace,[4.4,8.7,13].flatMap(x=>pair(u=>u,x)))
  wall(polar(storefront,storeEnd),[shoulder,upperNorth],terrace)
  wall([annexU,annexV],[annexU,southFace(annexU)],coping)
  s.g.cap(outlineAt(s.grid,upperWalls),[],officeRoof,membrane,ROOF)
}
// At the four re-entrant corners, the 85 mm stone setback leaves two
// open edges. A mitre joins the stone panels below the concrete soffit.
function stoneMitres(s:Section) {
  const join=(a:XY,b:XY,c:XY)=>{
    const inset=(p:XY,q:XY):XY=>{
      const x=q[0]-p[0],z=q[1]-p[1],l=.085/Math.hypot(x,z)
      return [b[0]+l*z,b[1]-l*x]
    }
    const one=inset(a,b),two=inset(b,c),cap=([x,z]:XY)=>s.at(x,plinth,z)
    run(s,one,two,(t,d)=>t.face(0,d,footing,plinth,0,granite,GRANITE))
    s.g.tri(cap(b),cap(one),cap(two),concrete)
  }
  join([labEast,south],[labEast,court],[officeWest,court])
  join([labEast,court],[officeWest,court],[officeWest,annexV])
  join([officeWest,annexV],[annexU,annexV],[annexU,southFace(annexU)])
  join(linkCorner,[labEast,linkFace(labEast)],[labEast,north])
}
export function wings(s:Section,detail:boolean) {
  stoneMitres(s)
  laboratory(s,detail)
  office(s,detail)
  crown(s,detail)
  if(detail)planter(s)
}
// A low concrete trough follows the open corner of the notch terrace.
function planter(s:Section) {
  s.block(notchU+.9,east-.34,terrace,terrace+.46,northEast(east)+.36,northEast(east)+1.05,concrete)
  s.lid(notchU+1,east-.42,northEast(east)+.44,northEast(east)+.97,terrace+.475,'#514335')
  s.block(notchU+.9,east-.34,terrace+.46,terrace+.5,northEast(east)+.36,northEast(east)+.44,ledge)
}
