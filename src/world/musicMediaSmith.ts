import type {Section} from './construction'
import {ALUMINUM,GLASS,LIGHT,MEMBRANE,SMOKED_GLASS,type XYZ} from './mesh'
import {smithName} from './musicMediaName'
import {smithFloor,smithLeft,smithRight,smithFront,smithDoors,doorDepth,doorHalf} from './musicMediaPlan'
import {white,cream,sheet,type Detail} from './musicMediaShared'

const eave=8.747,frame='#282830',cotton='#f0e9d8',sand='#d9c399'
const half=doorHalf,front=-doorDepth
// The red roof drains towards four valleys just inside the white, upturned
// edge. The central ridge falls in both directions at the ends of the hall.
export function hallRoof(u:number,v:number){
  const cut=Math.max(Math.abs(v-34.344),Math.abs(u+13.781)-7.086)
  return Math.max(9.071,9.868-.003138*u-.002498*v-.124241*cut)
}
function roof(s:Section) {
  const ring=(x:number,z:number,u:number,v:number,h:number)=>
    [s.at(x,h,z),s.at(u,h,z),s.at(u,h,v),s.at(x,h,v)]
  const curve=(d:number,y:number)=>ring(-28.339+d,25.101+d,.646-d,43.243-d,y)
  const band=(a:XYZ[],b:XYZ[],tint:string)=>{
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      s.g.quad(a[j],b[j],b[k],a[k],tint)
    }
  }
  const lower=curve(0,eave)
  s.g.quad(lower[0],lower[1],lower[2],lower[3],cream)
  let previous=lower
  for(const [offset,y] of [[0,8.906],[.321,8.951],[.591,9.039],[.852,9.186],[1.17,9.455],
                          [1.362,9.799],[1.434,9.971],[1.698,9.971],[1.698,9.069]]){
    const next=curve(offset,y)
    band(previous,next,y>9.89?'#f2efe8':'#e7e4db')
    previous=next
  }
  const U=[-26.641,-25.114,-23.182,-20.867,-6.695,-4.412,-2.476,-1.052]
  const V=[26.799,28.248,30.378,32.126,34.344,36.562,38.333,40.44,41.545]
  const node=(u:number,v:number)=>s.at(u,hallRoof(u,v),v)
  for(let i=1;i<U.length;i++)for(let j=1;j<V.length;j++){
    const a=U[i-1],b=U[i],z=V[j-1],v=V[j]
    const p=node(a,z),q=node(a,v),r=node(b,v),t=node(b,z)
    const red='#ac7466'
    if((a< -14)!==(z<34.344)){
      s.g.tri(q,r,t,red,MEMBRANE)
      s.g.tri(q,t,p,red,MEMBRANE)
    }else{
      s.g.tri(p,q,r,red,MEMBRANE)
      s.g.tri(p,r,t,red,MEMBRANE)
    }
  }
}
function pendant(t:Section,u:number,y:number,v:number) {
  t.pipe([u,y,v],[u,8.67,v],.009,frame,5)
  let r=.004,h=y-.182
  for(let i=1;i<=6;i++){
    const a=i*Math.PI/6,top=y-.182*Math.cos(a),next=Math.max(.004,.183*Math.sin(a))
    t.post(u,h,v,r,top-h,'#fff4d6',9,next,LIGHT)
    h=top;r=next
  }
}
function canopy(t:Section,d:Detail){
  const face='#273343'
  t.block(-2.541,2.541,1.417,1.788,-.01,1.882,face,ALUMINUM)
  if(!d.near)return
  t.block(-2.664,2.664,1.728,1.826,-.006,1.979,'#2c3c51',ALUMINUM)
  t.block(-2.44,2.44,1.792,1.889,-.006,1.843,'#44505e',ALUMINUM)
  t.block(-2.513,2.513,1.386,1.444,-.012,1.905,'#202c3f',ALUMINUM)
  t.block(-2.123,2.123,1.373,1.399,-.013,1.662,'#afaa99')
  for(const x of [-1.373,0,1.373])t.box(x,1.361,.946,.241,.027,.261,'#e7d6ac',LIGHT)
  for(const x of [-1.751,-.878,0,.878,1.751])t.box(x,1.947,1.769,.023,.125,.028,frame)
  t.box(0,2.005,1.767,4.296,.024,.035,frame)
  smithName(t)
}
function doors(t:Section,d:Detail){
  const p=t.at,Y=smithFloor,H=1.44
  canopy(t,d)
  // Full-height glass sits behind a circular return of the side jambs.
  for(const dir of [-1,1]){
    const side=(y:number,z:number)=>p(dir*half,y,z)
    t.g.quad(side(Y,dir<0?front:0),side(eave,dir<0?front:0),side(eave,dir<0?0:front),side(Y,dir<0?0:front),white)
    let last=6.411,x=half
    for(let j=1;j<=10;j++){
      const a=.673*j/10,b=half-3.664*(1-Math.cos(a)),h=6.411+3.664*Math.sin(a)
      const v=[p(dir*x,last,0),p(dir*b,h,0),p(dir*half,h,0),p(dir*half,last,0)]
      if(dir>0)v.reverse()
      if(j===1)t.g.tri(v[0],v[1],v[2],white)
      else t.g.quad(v[0],v[1],v[2],v[3],white)
      const w=[p(dir*x,last,front),p(dir*b,h,front),p(dir*b,h,0),p(dir*x,last,0)]
      if(dir>0)w.reverse()
      t.g.quad(w[0],w[1],w[2],w[3],cream)
      last=h;x=b
    }
  }
  const film=sheet(t,d)
  if(film){
    t.block(-half,half,Y-.074,Y,-2.381,0,'#7c766a')
    t.block(-half,half,Y,eave,-2.428,-2.38,'#333033')
    for(const x of [-half,half])t.box(x,3.783,-1.588,.046,9.895,1.632,'#6e6251')
    for(const [x,y] of [[-.76,4.395],[.05,5.23],[.782,3.725]])pendant(t,x,y,-1.534)
    film.face(-half,half,Y,eave,front,'#625851',SMOKED_GLASS,4)
  }else t.face(-half,half,Y,eave,front,'#443d42',GLASS,4)
  for(const h of [Y+.058,1.023,H,6.418,8.663])t.box(0,h,front+.018,2*half,.085,.106,frame,ALUMINUM)
  for(const x of [-1.741,-.959,.959,1.741])t.box(x,(Y+eave)/2,front+.022,.067,eave-Y,.136,frame,ALUMINUM)
  t.box(0,(Y+1.023)/2,front+.022,.051,1.023-Y,.106,frame,ALUMINUM)
  if(!d.near)return
  t.block(-.942,.942,Y,Y+.187,front,front+.107,'#67666a',ALUMINUM)
  for(const dir of [-1,1]){
    const x=.479*dir
    t.box(x,.964,front+.107,.754,.069,.041,'#9a9da0')
    t.box(x,-.162,front+.202,.717,.04,.041,'#b0b0a9',ALUMINUM)
    for(const k of [-1,1])t.pipe([x+k*.347,-.162,front+.194],[x+k*.347,-.162,front+.012],.02,'#929491')
    t.pipe([dir*.154,-.165,front+.187],[dir*.154,.49,front+.187],.018,'#cec9b9')
    t.pipe([dir*.154,.49,front+.187],[dir*.154,.49,front+.048],.018,'#b1ad9d')
  }
  t.box(0,1.184,front-.019,.392,.143,.129,'#524a3e')
  t.face(-.151,.151,1.135,1.223,front+.054,'#903833')
  t.box(-2.119,.646,.048,.389,.295,.112,'#a5a69c')
  t.face(-2.269,-1.969,.574,.703,.105,'#963d37')
}

function blade(t:Section,d:Detail) {
  const sill=smithFloor+.904
  t.block(-.302,.302,-2.698,sill,-.337,0,'#c6a156')
  t.block(-.302,.302,1.127,eave,-.337,0,cotton)
  t.face(-.302,.302,sill,1.127,-.287,'#393a3f',GLASS)
  if(!d.near)return
  for(const x of [-.279,.279])t.box(x,(1.127+sill)*.5,-.138,.053,1.127-sill,.297,'#c0b99e')
  t.box(0,sill,-.109,.636,.055,.341,'#a2a196')
  // Frosted glass fins are held off the plaster on four pairs of clips.
  for(const y of [1.21,2.911,4.602,6.285])for(const x of [-.262,.262]){
    t.box(x,y,.146,.039,.117,.316,'#97978f',ALUMINUM)
    t.pipe([x,y,.296],[x,y,.374],.032,'#b7b9ad')
  }
  t.box(0,3.802,.312,.617,5.192,.033,'#cdd2c3',ALUMINUM)
  t.face(-.285,.285,1.218,6.383,.331,'#d4d7c2')
  t.box(0,3.805,.329,.605,.026,.032,'#8e9491',ALUMINUM)
  for(const x of [-.308,.308])t.box(x,3.802,.32,.021,5.214,.049,'#8c9388',ALUMINUM)
}

export function smithHall(s:Section,d:Detail) {
  roof(s)
  const f=s.turn(0,smithFront,Math.PI)
  const [l,r]=smithDoors
  const fins=[7.297,10.572,13.849,17.125,20.4]
  const panel=(a:number,b:number)=>{
    f.block(a,b,-3.458,1.127,-.335,0,sand)
    f.block(a,b,1.127,eave,-.335,0,cotton)
  }
  panel(-smithRight,l-half)
  panel(r+half,-smithLeft)
  for(const c of smithDoors)doors(f.turn(c),d)
  let last=l+half
  for(const x of fins){
    panel(last,x-.302)
    blade(f.turn(x),d)
    last=x+.302
  }
  panel(last,r-half)
  for(const [u,angle] of [[smithLeft,Math.PI/2],[smithRight,-Math.PI/2]]){
    const t=s.turn(u,angle>0?smithFront:42.39,angle)
    t.face(0,42.39-smithFront,-3.64,eave,0,cotton)
  }
  s.face(smithLeft,smithRight,5.625,eave,42.39,white)
  s.face(-2.38,smithRight,1.235,5.625,42.39,white)
  if(!d.near)return
  // Two round vent cowls near the rear drain are clear in both orthos.
  for(const u of [-25.85,-5.79]){
    s.post(u,8.991,40.38,.35,.318,'#aaa89d',14,.375,ALUMINUM)
    s.post(u,9.294,40.38,.448,.111,'#e4e2d8',17,.464,ALUMINUM)
  }
  for(const u of [8.965,12.242,15.524,18.754]){
    const t=f.turn(u)
    t.block(-.337,.337,-.137,.441,0,.378,'#796f66',ALUMINUM)
    t.face(-.28,.28,-.082,.392,.381,'#403d37')
    for(let j=0;j<7;j++)t.box(0,-.055+j*.068,.394,.564,.017,.043,'#55534b')
    t.box(.206,-.673,.051,.037,1.011,.046,'#8f8270')
  }
}
