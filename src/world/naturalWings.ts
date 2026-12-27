import type {Section} from './construction'
import {ALUMINUM,FORMED,LOUVER,PLINTH_BLOCK,ROOF} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {annexU,annexV,arc,bearing,coping,court,drumWest,east,footing,ground,joint,labBays,labCap,labEast,labRoof,
  levels,linkCorner,linkFace,lobbyWalls,labWalls,north,northEast,notchU,notchV,officeCap,officeRoof,officeWest,
  onDrum,polar,serviceBay,serviceDepth,south,southEast,southFace,storefront,terrace,west} from './naturalPlan'
import {bronze,concrete,elevation,ledge,parapet,run,sash,slate,upper,type Bay,type Elevation,type Punch} from './naturalFacade'

export const membrane='#a8908f',pads='#9b5651'
// The western stub of the upper storey stands on the laboratory roof.
export const upperWest=3.92,stubWest=-2.62,stubNorth=1.08,upperNorth=-15.1,shoulder=20.5
export const arcTop=onDrum(storefront,.14295,-7.47)
export const storeStart=bearing(arcTop,northEast(arcTop))
export const storeEnd=bearing(shoulder,-4.847-Math.sqrt(storefront**2-(shoulder-19.378)**2))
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
  const bays=(f:(u:number)=>number)=>labBays.map(u=>bay(f,u-.96,u+.96,[1,1]))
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
      t.face(0,d,top,i===3?lintel:levels[i+1]-.12,0,concrete,FORMED,-1,-1)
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
  run(s,[officeWest,annexV],[annexU,annexV],(t,d)=>elevation(t,d,{top:coping,bays:[]},detail))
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
  wall([officeWest,annexV],[annexU,annexV],coping)
  wall([annexU,annexV],[annexU,southFace(annexU)],coping)
  s.g.cap(outlineAt(s.grid,upperWalls),[],officeRoof,membrane,ROOF)
}
export function wings(s:Section,detail:boolean) {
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
