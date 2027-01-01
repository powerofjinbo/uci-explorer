import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,LIGHT,MEMBRANE,SANDED,type Batch} from './mesh'
import {engineeringGrid} from './surveySites'
import {cap,east,elbow,entry,lean,north,ridge,short,sill,tail,west} from './vehiclePlan'
import {workshop} from './vehicleWorkshop'

const shell='#e4e0d7',flashing='#b7b6af',metal='#858483'
const membrane='#96958f',leaf='#858997'

function roofs(s:Section,detail:boolean){
  const {at,g}=s,p=(x:number,z:number)=>at(x,cap(x,z),z)
  const {u,back:b,front:f}=ridge
  // Hip lines terminate against the return between the roofs.
  const n=cap(elbow,8)-cap(elbow,north),south=cap(elbow,10)-cap(elbow,tail)
  const r=north+n/.1536,t=tail-south/.1665
  g.quad(p(west,b),p(west,f),p(u,f),p(u,b),membrane,MEMBRANE)
  g.quad(p(west,north),p(west,b),p(u,b),p(elbow,north),membrane,MEMBRANE)
  g.tri(p(u,b),p(elbow,r),p(elbow,north),membrane,MEMBRANE)
  g.quad(p(west,f),p(west,tail),p(elbow,tail),p(u,f),membrane,MEMBRANE)
  g.tri(p(u,f),p(elbow,tail),p(elbow,t),membrane,MEMBRANE)
  g.quad(p(u,b),p(u,f),p(elbow,t),p(elbow,r),membrane,MEMBRANE)
  const a=(x:number,z:number)=>at(x,lean(z),z)
  g.quad(a(elbow,north),a(elbow,short),a(east,short),a(east,north),'#918e87',MEMBRANE)

  // The left parapet continues along the retaining wall beyond the
  // small roof. Keep both wall stubs outside the lab's floor polygon.
  const h=5.853
  for(const [x,l,w]of [[west,north,tail],[elbow,north,tail],[east,north,12.36]]){
    s.block(x-.083,x+.083,5.292,h,l,w,shell,SANDED)
    s.block(x-.098,x+.098,h,h+.033,l-.071,w+.071,flashing,ALUMINUM)
  }
  for(const [l,w,z,top] of [[west,east,north,h],[west,elbow,tail,h],[elbow,east,short,5.476]]){
    s.block(l,w,5.254,top,z-.074,z+.074,shell,SANDED)
    s.block(l-.07,w+.07,top,top+.031,z-.097,z+.097,flashing,ALUMINUM)
  }
  s.block(east-.083,east+.083,1.14,5.298,short,12.36,shell,SANDED)
  if(!detail)return

  // A small square cap on the lean-to and a round outlet near the
  // downslope corner of the main sheet occur in both city aerials.
  s.block(37.26,38.07,5.49,5.776,5.992,6.706,'#888785',ALUMINUM)
  s.block(37.195,38.135,5.765,5.827,5.937,6.752,'#c4c4ba',ALUMINUM)
  s.post(31.86,5.985,11.89,.279,.168,metal,10)
  s.post(31.86,6.11,11.89,.143,.282,'#6c6b67',10)
  s.post(31.86,6.39,11.89,.212,.071,flashing,10,.108,ALUMINUM)
  for(const z of [4.97,13.12])s.post(33.656,5.8,z,.106,.175,metal,8)
}

function door(s:Section,text?:Inscriptions){
  const {head,half:w}=entry
  for(const k of [-1,1]){
    const edge=k*w,x=edge+k*(w*.5+.02)
    s.box(x,(head+sill)/2,.073,w,head-sill-.022,.055,leaf,ALUMINUM)
    s.box(edge+k*.029,(head+sill)/2,-.075,.059,head-sill,.259,'#74757b',ALUMINUM)
    if(!text)continue
    for(const y of [.214,1.122,1.943])s.box(edge+k*.051,y+sill,.084,.028,.117,.047,metal,ALUMINUM)
    const u=k*(2*w-.082),h=sill+1.014
    s.box(u,h,.117,.049,.262,.032,'#686870',ALUMINUM)
    s.pipe([u,h,.123],[u,h,.19],.022,flashing)
    s.pipe([u,h,.19],[u-k*.135,h,.19],.016,flashing)
    s.box(k*.918,sill+.031,.117,.056,.066,.097,'#636369')
  }
  s.box(0,head+.025,-.071,w*2+.16,.062,.245,'#696a72',ALUMINUM)
  s.box(0,sill+.008,-.05,2*w,.021,.21,flashing,ALUMINUM)
  s.lid(-.913,.913,.077,.827,sill+.01,'#454444',SANDED)
  // Three lines on a single white sign in the 2019 Samueli gallery.
  const y=sill+3.055
  s.box(0,y,.069,3.056,.631,.086,'#f3f4f7')
  if(!text)return
  for(const k of [-1,1])for(const d of [-1,1])
    s.box(k*1.481,y+d*.271,.114,.01,.013,.013,metal)
  const line=(words:string,width:number,height:number,dy:number)=>
    text.put(s.at(0,y+dy,.118),s.grid.angle,words,width,height,'#1c2030')
  line('UCI VEHICLE PERFORMANCE',1.985,.19,.178)
  line('ENGINEERING LAB',1.293,.19,-.006)
  line('SAMUELI SCHOOL OF ENGINEERING',1.948,.145,-.178)
}

function conduits(s:Section){
  const l=entry.x-east+.193,r=entry.x-west+2.61
  for(const [z,h,d] of [[.138,3.709,.086],[.102,3.576,.031],[.094,3.499,.026],
    [.088,3.42,.022],[.089,3.337,.022],[.082,3.26,.02]]){
    const run=(a:number,b:number)=>s.pipe([a,sill+h,z],[b,sill+h,z],d,'#c6c4bd',7)
    if(h>3.39)run(l,r)
    else{run(l,-1.451);run(1.451,r)}
  }
  for(const x of [-9.03,-6.584,-4.66,-2.081,-.062,2.038,4.623,6.6]){
    s.box(x,sill+3.458,.034,.071,.817,.056,'#f1ece0',ALUMINUM)
    for(const y of [3.262,3.727])s.box(x,sill+y,.108,.031,.032,.17,flashing)
  }
  const conduit=(x:number,from:number,to:number)=>s.pipe([x,sill+from,.037],[x,sill+to,.037],.014,'#cbc9c3',5)
  for(const x of [-2.191,-2.436,3.477,5.252]){
    conduit(x,x===5.252?.158:1.413,3.28)
    s.box(x,sill+1.395,.063,.118,.161,.106,x===-2.191?'#587ba1':flashing,ALUMINUM)
  }
  s.pipe([-2.229,sill+2.75,.034],[2.497,sill+2.75,.034],.012,flashing)
  s.box(0,sill+2.546,.069,.101,.114,.097,metal)
  conduit(0,2.545,2.81)
  for(const x of [-2.283,2.347]){
    const y=sill+2.725
    s.box(x,y,.07,.356,.248,.14,'#666568',ALUMINUM)
    s.box(x,y-.037,.171,.331,.154,.149,'#4a4b50',ALUMINUM)
    s.box(x,y-.116,.169,.285,.018,.116,'#e9dfcc',LIGHT)
    s.box(x,y+.029,.151,.368,.038,.243,'#747478',ALUMINUM)
  }
}

// Door and conduit proportions are from the university's exterior
// photograph. Their position along the wall is tied to the loading dock.
export function vehicleLab(g:Batch,text?:Inscriptions){
  const s=new Section(g,engineeringGrid),q=s.turn(entry.x,north,Math.PI)
  const {half:w,x,head}=entry,detail=!!text
  q.face(x-east,-w,1.054,5.31,0,shell,SANDED)
  q.face(w,x-west+2.65,1.054,5.31,0,shell,SANDED)
  q.face(-w,w,head,5.31,0,shell,SANDED)
  s.face(west,elbow,1.32,5.31,tail,shell,SANDED)
  s.face(elbow,east,1.12,5.31,short,shell,SANDED)
  const e=s.turn(0,0,-Math.PI/2)
  e.face(-tail,-short,1.12,5.31,elbow,shell,SANDED)
  e.face(-short,-north,1.12,5.31,east,shell,SANDED)
  s.turn(east,0,Math.PI/2).face(short,12.36,1.14,5.34,0,shell)
  s.turn(west,0,Math.PI/2).face(north,tail,1.14,5.34,0,shell)
  door(q,text)
  if(detail)conduits(q)
  roofs(s,detail)
  workshop(s,detail)
}
