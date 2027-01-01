import {Section} from './construction'
import {ALUMINUM,CONCRETE,EXPOSED,LIGHT,SANDED,type Batch} from './mesh'
import type {Inscriptions} from './craft'
import type {XY} from './surveySites'
import {gradedPaving} from './studentBookPaving'
import {naturalPlanterWall,labPaving} from './naturalOneCourt'
import {dropGrid,dropExit,dropField as f,planters,beacons,bollards,soil,rim} from './naturalDropSite'
import {drakePaint} from './naturalDrive'
import {roadStencil} from './studentStreet'

const lamp='#a4a599',post='#818174',yellow='#e7bf42'

function lightColumn(s:Section,x:number,z:number){
  const y=f.level(x,z)!
  // Free-standing lights framing the entrance. Their four narrow
  // windows face the walk and the wings, above a rose stone pedestal.
  const t=s.turn(x,z,-Math.PI/2)
  t.block(-.271,.271,y-.066,y+.291,-.271,.271,'#615e55',SANDED)
  t.block(-.223,.223,y+.291,y+1.077,-.223,.223,'#ae8980',EXPOSED)
  t.block(-.239,.239,y+1.077,y+3.514,-.239,.239,lamp,ALUMINUM)
  t.block(-.254,.254,y+3.516,y+3.616,-.254,.254,'#c1bfb2',ALUMINUM)
  for(let i=0;i<4;i++){
    const side=t.turn(0,0,i*Math.PI/2)
    side.face(-.133,.133,y+1.159,y+3.301,.248,'#51594d')
    side.face(-.095,.095,y+1.21,y+3.243,.253,'#dce8ac',LIGHT)
    for(const h of [.078,.2])side.face(-.255,.255,y+h,y+h+.024,.274,'#a9a591')
  }
}

function frontage(s:Section,text?:Inscriptions){
  for(const [x,z] of beacons)lightColumn(s,x,z)
  for(const [x,z] of bollards){
    const y=f.level(x,z)!
    s.post(x,y-.019,z,.112,.047,post,8,.097,ALUMINUM)
    s.post(x,y+.028,z,.081,.864,'#d3d4ce',8,.081,ALUMINUM)
    s.post(x,y+.892,z,.082,.046,yellow,8,.082,ALUMINUM)
    s.post(x,y+.938,z,.081,.059,'#e0dfd6',8,.041,ALUMINUM)
  }
  // Small recessed lights on the stone seat walls, facing the entrance
  // walk. They sit in the second course, under the overhanging cap.
  for(const v of [-1.939,4.438])for(const u of [25.759,29.943]){
    const y=soil(u,v),t=s.turn(u,v,v<0?0:Math.PI)
    t.face(-.078,.078,y-.261,y-.069,.008,'#69675e')
    t.face(-.052,.052,y-.245,y-.091,.012,'#eee7bf',LIGHT)
  }
  // Red lettering on the face toward the drop-off. Only the back
  // of the octagonal road sign is visible from this side of the turn.
  const y=f.level(30.272,5.237)!
  const t=s.turn(30.272,5.237,-Math.PI/2+.17)
  t.post(0,y-.12,0,.032,2.418,post,6)
  t.box(0,y+2.103,.059,.332,.494,.042,'#f0eadb',ALUMINUM)
  for(const d of [-1,1]){
    t.box(.152*d,y+2.103,.084,.009,.464,.006,'#923f36')
    t.box(0,y+2.103+.232*d,.084,.306,.009,.006,'#923f36')
  }
  for(const [i,label] of ['NO','PARKING','ANY','TIME'].entries())
    text?.put(t.at(0,y+2.244-i*.093,.089),t.grid.angle,label,[.096,.263,.136,.159][i],.059,'#9a4034')
  const x=30.974,z=-3.926,h=f.level(x,z)!,face=s.turn(x,z,-Math.PI/2+.55)
  face.post(0,h-.12,0,.036,2.754,post,7)
  const p=(j:number,d:number)=>{
    const a=(j+.5)*Math.PI/4
    return face.at(.367*Math.cos(a),h+2.419+.367*Math.sin(a),d)
  }
  for(let i=0;i<8;i++){
    const g=s.g
    g.tri(face.at(0,h+2.419,.069),p(i,.069),p(i+1,.069),'#b0aca1',ALUMINUM)
    g.tri(face.at(0,h+2.419,.043),p(i+1,.043),p(i,.043),'#aaa99e',ALUMINUM)
    g.quad(p(i,.069),p(i,.043),p(i+1,.043),p(i+1,.069),'#919486')
  }
}

function paving(s:Section){
  const at=([x,z]:XY,h=.009)=>{
    const y=f.level(x,z)
    if(y===undefined)throw RangeError('Off the Natural Sciences drive '+x+','+z)
    return s.at(x,y+h,z)
  }
  // The broad pale inlays bend around the drop-off, not the glass
  // drum. The narrow saw joints continue across the straighter panels.
  function curve(a:number,b:number,d:number,w:number,tint:string,lift=.01,m=CONCRETE){
    const n=Math.ceil((b-a)*d/.914)
    const p=(i:number,k:number)=>at(rim(a+(b-a)*i/n,d+w*k/2),lift)
    for(let i=1;i<=n;i++)s.g.quad(p(i-1,-1),p(i-1,1),p(i,1),p(i,-1),tint,m)
  }
  const band='#d1c4b1',line='#7e7165'
  curve(-.09,.229,16.783,.821,band)
  curve(-.186,.201,20.43,.404,band)
  curve(.903,1.409,16.783,.801,band)
  // Outer lip of the continuous narrow drain in the entrance photograph.
  curve(-.298,1.486,12.834,.211,'#a39d8d')
  curve(-.26,.378,12.834,.099,'#4b4942',.022,ALUMINUM)
  const stripe=(a:XY,b:XY,w=.017,c=line,h=.011)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz),n=Math.ceil(d/1.368)
    const p=(i:number,j:number)=>at([a[0]+dx*i/n+j*dz*w/(2*d),a[1]+dz*i/n-j*dx*w/(2*d)],h)
    for(let i=1;i<=n;i++)s.g.quad(p(i-1,1),p(i-1,-1),p(i,-1),p(i,1),c)
  }
  for(let i=0;i<=33;i++){
    const a=-.239+i*.0182
    stripe(rim(a,12.771),rim(a,12.893),.028,'#b4afa2',.026)
  }
  for(const angle of [.919,1.283])stripe(rim(angle,13.078),rim(angle,18.976),.318,band,.014)
  for(const x of [13.73,16.248,18.78,21.312])
    stripe([x,-2.094],[x,7.017])
  for(const z of [-.992,1.501,3.976])stripe([13.145,z],[30.888,z])
  stripe([14.09,4.558],[22.789,4.558],.37,band,.015)
  stripe([23.765,4.142],[30.928,4.142],.287,band,.015)
  // Double painted line on the through lane and the STOP bar at its end.
  const white='#e0dbc9'
  for(const v of [-.171,.171])stripe(dropExit(52.71,37.623+v),dropExit(67.499,37.623+v),.081,white,.017)
  stripe(dropExit(67.648,28.431),dropExit(67.648,37.425),.32,white,.018)
  let start=dropExit(69.853,32.939)
  for(const station of drakePaint.slice(1)){
    const end=dropExit(...station)
    stripe(start,end,.129,yellow,.023)
    start=end
  }
  stripe(dropExit(69.853,28.88),dropExit(69.853,32.939),.119,yellow,.023)
  function stop(frame:(u:number,v:number)=>XY){
    for(const [i,ch] of [...'STOP'].entries())for(const row of roadStencil[ch]){
      const p=(u:number,v:number)=>frame((5*i+u-9.3)*.109,(v-3)*.345)
      for(let k=2;k<row.length;k+=2)
        stripe(p(row[k-2],row[k-1]),p(row[k],row[k+1]),.097,white,.022)
    }
    stripe(frame(-1.616,-1.925),frame(1.616,-1.925),.24,white,.022)
  }
  const theta=2.134,c=Math.cos(theta),d=Math.sin(theta)
  stop((u,v)=>[29.116+u*c-v*d,-8.11+u*d+v*c])
  stop((u,v)=>dropExit(71.907+v,30.897-u))
}

export function naturalDropCourt(g:Batch,text?:Inscriptions){
  const s=new Section(g,dropGrid)
  gradedPaving(s,f,{...labPaving,red:['#977a6b',EXPOSED]})
  for(const shape of planters)naturalPlanterWall(s,shape,soil,.997)
  paving(s)
  frontage(s,text)
}
