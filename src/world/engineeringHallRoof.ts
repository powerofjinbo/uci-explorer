import {type Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE} from './mesh'
import {duct,roofUnit} from './roofWorks'
import {faces,roofY,northFall,eastFall,plants,stairHead,westEnd,westStep,westInner,north,courtNorth,
  courtEast,south,notchU,notchV,street,endWall,portalSide,slotU,slotV,tower} from './engineeringHallPlan'

const membrane='#d5d0c5',path='#aaa396',cap='#4b4541',rim='#b69a83',metal='#c9ad8e'
export const parapetTop=35.17

function sheet(s:Section,u:number,end:number,v:number,front:number,grid=0){
  const n=grid?Math.max(1,Math.round((end-u)/grid)):1,m=grid?Math.max(1,Math.round((front-v)/grid)):1
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const a=u+(end-u)*i/n,b=u+(end-u)*(i+1)/n,c=v+(front-v)*j/m,d=v+(front-v)*(j+1)/m
    const p=(x:number,z:number)=>s.at(x,roofY(x,z),z)
    s.g.quad(p(a,c),p(a,d),p(b,d),p(b,c),membrane,MEMBRANE,b-a,d-c)
  }
}
const strip=(s:Section,u:number,end:number,v:number,front:number,fall:(x:number)=>number,along:boolean)=>{
  const h=(x:number,z:number)=>s.at(x,fall(along?z:x)+.012,z)
  s.g.quad(h(u,v),h(u,front),h(end,front),h(end,v),path,MEMBRANE,end-u,front-v)
}

export function hallRoof(s:Section,near:boolean){
  // North bar, its shallow court fall and the crossing with the east bar.
  sheet(s,westEnd,courtEast,north,westStep)
  sheet(s,westInner,courtEast,westStep,-4)
  sheet(s,westInner,courtEast,-4,courtNorth)
  sheet(s,courtEast,slotU,north,-4,near?1.7:0)
  sheet(s,slotU,tower.west,slotV,-4,near?1.7:0)
  sheet(s,tower.west,portalSide,tower.south,-4,near?1.7:0)
  sheet(s,portalSide,street,endWall,-4)
  sheet(s,courtEast,6.6,-4,south)
  sheet(s,6.6,notchU,-4,south)
  sheet(s,notchU,street,-4,notchV)
  for(const f of faces){
    if(f.name==='portal')continue
    const a=s.turn(...f.at),w=f.length
    a.box(w/2,parapetTop-.055,-.075,w+.44,.11,.59,cap,ALUMINUM)
    if(!near){a.box(w/2,34.36,-.19,w,1.4,.36,rim);continue}
    a.box(w/2,parapetTop-.15,.115,w+.23,.09,.03,'#352f2c')
    a.box(w/2,34.27,-.4,w-.72,1.05,.035,'#c4beb1',MEMBRANE)
  }
  for(const p of plants){
    const w=p.u1-p.u0,mid=(p.u0+p.u1)/2,floor=p.v0<0?33.6:33.57
    s.block(p.u0+.27,p.u1-.27,floor,p.y-.2,p.v0+.27,p.v1-.27,'#857868',LOUVER)
    s.block(p.u0,p.u1,p.y-.2,p.y-(near?.07:0),p.v0,p.v1,metal,ALUMINUM)
    // A continuous lower shelf appears at the same level on both buildings.
    s.block(p.u0+.45,p.u1-.18,34.99,35.12,p.v1-.31,p.shelf,'#b8a48c',ALUMINUM)
    if(!near)continue
    const n=Math.round(w/.61)
    for(let j=0;j<=n;j++)s.box(p.u0+.03+j*(w-.06)/n,p.y-.045,(p.v0+p.v1)/2,.05,.09,p.v1-p.v0,'#d9c4a8',ALUMINUM)
    for(let j=0;j<=6;j++){
      const u=p.u0+.33+j*(w-.66)/6
      for(const v of [p.v0+.25,p.v1-.25])s.box(u,(floor+p.y-.2)/2,v,.1,p.y-.2-floor,.1,'#a08a6c')
      s.box(u,(floor+34.99)/2,p.shelf-.12,.07,34.99-floor,.07,'#8d7e6b')
    }
    s.box(mid,p.y-.13,p.v1+.02,w,.14,.05,'#ab9172')
  }
  const h=stairHead
  s.block(h.u0+.1,h.u1-.1,33.5,38.62,h.v0+.1,h.v1-.1,'#ae9f88',LOUVER)
  const p=s.at,t=(u:number)=>38.223-.0214*u
  s.g.quad(p(h.u0,t(h.u0),h.v0),p(h.u0,t(h.u0),h.v1),p(h.u1,t(h.u1),h.v1),p(h.u1,t(h.u1),h.v0),'#ddd7ca')
  s.block(h.u0,h.u1,38.56,38.765,h.v0,h.v1,'#dbd4c7')
  // Three air handlers and two separate supply trunks match both aerials.
  for(const v of [-15,-12.5,-9.9]){
    const y=northFall(v)
    if(near){
      roofUnit(s,-33.7,v,y,2.65,1.62,35.57-y,0,'#b1b2a9')
      s.post(-31.96,y,v,.5,2.05,'#8c8e87',12,.62)
      s.post(-31.96,y+2.05,v,.62,1.14,'#a5a79f',12,.42)
      s.post(-31.96,36.79,v,.71,.12,'#c0c1b8',12)
      s.post(-31.96,37.94,v,.35,.02,'#40433f',12)
    }else{
      s.box(-33.7,(35.57+y)/2,v,2.65,35.57-y,1.62,'#b1b2a9')
      s.box(-31.96,(37.94+y)/2,v,.86,37.94-y,.86,'#9a9c94')
    }
  }
  for(const v of [-11.9,-9.45]){
    if(near)duct(s,-31.2,v,-22.5,v,34.72,1.35,.96)
    else s.box(-26.85,35.2,v,8.7,.96,1.35,'#b5b5ad')
  }
  if(!near)return
  for(const [u,v,y] of [[10.6,-5.8,34.71],[5.6,-13.4,34.82]]){
    const foot=roofY(u,v)
    s.box(u,foot+.07,v,.82,.16,.82,'#77756d')
    s.post(u,foot,v,.29,y-foot-.12,'#a0a098',10)
    s.post(u,y-.17,v,.42,.17,'#c4c2b8',12,.31)
  }
  roofUnit(s,14.3,7.55,33.75,3.5,1.55,1.05,2)
  // Low access curb at the south-east roof corner. Its lid is inferred.
  s.curb(22.6,24.7,24.35,25.75,roofY(24,25),roofY(24,25)+.36,'#9b9a92')
  s.lid(22.65,24.65,24.4,25.7,roofY(24,25)+.3,'#cbc7bc',ALUMINUM)
  // Maintenance walks registered from the 2024 and 2026 aerials.
  const lanes:[number,number,number,number,boolean][]=[
    [-35.55,-34.85,-16.5,-4,true],[-35.55,-34.85,-4,-.7,true],[-35.55,-29.2,-17.15,-16.45,true],
    [-4.4,2.8,-17.25,-16.55,true],[-4.35,-3.65,-16.55,-4,true],[-4.35,-3.65,-4,-.7,true],[-35.5,2.8,-.7,-.02,true],
    [4.8,5.5,.1,14.4,false],[5.5,24,14.4,15.05,false],
  ]
  for(const [u,r,v,f,along] of lanes)strip(s,u,r,v,f,along?northFall:eastFall,along)
}
