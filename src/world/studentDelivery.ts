import * as T from 'three'
import {type XYZ,Batch,ALUMINUM,POLISHED,LOUVER} from './mesh'
import {Section} from './construction'
import {axis,plan,studentMainGrid} from './surveySites'
import {yardY} from './studentDockGrade'

// Representative parked fleet. The occupied stalls vary, but these
// two groups of vehicles recur on several flights. Paint and equipment
// are illustrative. Both types have their long axis along local +z.
type Pose=[x:number,z:number,turn:number]
const vans:Pose[]=[[10.261,-30.769,-.011],[12.818,-30.832,Math.PI+.024],
  [15.407,-30.864,-.021],[20.384,-30.775,.056],[22.762,-30.766,Math.PI-.029]]
const carts:Pose[]=[[4.467,-14.967,3.067],[10.244,-15.527,3.153],[13.538,-15.148,.067],
  [16.061,-15.175,3.111],[21.527,-14.933,3.055],[28.596,-14.939,-.088]]
const white='#d8d8cf',cream='#dcdaca',tire='#242527',rubber='#2b2d31'
const glass='#29343d',navy='#294975',grey='#86898a',red='#a62d21',tape='#dc9d33'
export function fleetLayout(cart:boolean){
  const fleet=cart?carts:vans
  const track=cart?.502:.813,axle=cart?.825:1.479
  return fleet.map(([x,z,turn])=>{
    const c=Math.cos(turn),s=Math.sin(turn)
    const [a,b]=plan(studentMainGrid,x,z)
    const ground=(u:number,v:number)=>yardY(x+c*u-s*v,z+s*u+c*v)
    const h=[ground(-track,-axle),ground(track,-axle),ground(-track,axle),ground(track,axle)]
    const pitch=(h[2]+h[3]-h[0]-h[1])/(4*axle)
    const roll=(h[1]+h[3]-h[0]-h[2])/(4*track)
    const angle=studentMainGrid.angle+turn
    const dx=new T.Vector3(Math.cos(angle),roll,Math.sin(angle)).normalize()
    const dz=new T.Vector3(-Math.sin(angle),pitch,Math.cos(angle)).normalize()
    const dy=new T.Vector3().crossVectors(dz,dx).normalize()
    dz.crossVectors(dx,dy)
    const y=(h[0]+h[1]+h[2]+h[3])/4-.012
    const matrix=new T.Matrix4().makeBasis(dx,dy,dz).setPosition(a,y,b)
    return {matrix,angle,a,b,x,z,turn,track,axle}
  })
}
let parked: [ReturnType<typeof fleetLayout>,ReturnType<typeof fleetLayout>]|undefined
function prototypes(){
  return parked??=[fleetLayout(false),fleetLayout(true)]
}

function wheels(t:Section,cart:boolean){
  const {track,axle}=prototypes()[cart?1:0][0]
  const radius=cart?.235:.331,width=cart?.187:.213
  for(const side of [-1,1])for(const z of [-axle,axle]){
    const x=track*side,mid=x+side*width*.5,r=radius
    const point=(u:number,a:number,d:number):XYZ=>[u,r+d*Math.cos(a),z+d*Math.sin(a)*side]
    const inner=x-side*width*.5
    t.pipe([mid,r,z],[inner,r,z],r,tire,16)
    t.pipe([-.159,r,z],[x,r,z],cart?.037:.061,rubber,6)
    for(let j=0;j<16;j++){
      const p=j*Math.PI/8,q=p+Math.PI/8
      const a=point(mid,p,r),b=point(mid,q,r),c=point(mid+.024*side,p,r*.576),d=point(mid+.024*side,q,r*.576)
      t.g.quad(a,b,d,c,tire)
      t.g.tri(c,d,[mid+side*.024,r,z],grey)
      if(j%2)continue
      const u=mid+side*.027
      t.g.tri(point(u,p,r*.265),point(u,p-.136,r*.478),point(u,p+.128,r*.478),rubber)
    }
  }
}

type Ring=[y:number,halfWidth:number,rear:number,nose:number,corner:number]
function shell(t:Section,rings:Ring[],paint:string[]){
  const ring=([y,w,a,b,r]:Ring):XYZ[]=>[
    [-w+r,y,a],[w-r,y,a],[w,y,a+r],[w,y,b-r],
    [w-r,y,b],[-w+r,y,b],[-w,y,b-r],[-w,y,a+r],
  ]
  let low=ring(rings[0])
  for(let i=1;i<rings.length;i++){
    const high=ring(rings[i])
    for(let j=0;j<8;j++){
      const k=(j+1)%8
      t.g.quad(low[j],high[j],high[k],low[k],paint[i-1],ALUMINUM)
    }
    low=high
  }
  for(let j=2;j<8;j++)t.g.tri(low[0],low[j],low[j-1],paint.at(-1)!)
}

function van(s:Section){
  wheels(s,false)
  s.box(0,.493,0,1.528,.411,4.531,tire)
  shell(s,[[.381,.855,-2.365,2.359,.129],[.749,.928,-2.421,2.41,.121],
    [1.108,.932,-2.436,2.318,.151],[1.175,.924,-2.427,1.663,.146],
    [1.975,.848,-2.398,.924,.115],[2.124,.805,-2.338,.779,.125],
    [2.19,.686,-2.198,.666,.096]],['#acaea9',white,cream,white,cream,white])
  for(let i=-3;i<=3;i++)s.box(i*.183,2.195,-.721,.047,.017,2.873,'#bbc1bd')
  for(const d of [-1,1]){
    s.box(d*.225,1.435,-2.446,.031,.181,.031,rubber)
    s.box(d*.669,.881,-2.436,.158,.597,.054,red,POLISHED)
    s.box(d*.669,1.071,-2.472,.155,.109,.031,tape)
    s.box(d*.624,.927,2.367,.319,.185,.091,'#c4bea8',POLISHED)
    s.box(d*.729,.916,2.421,.077,.141,.027,tape)
    s.box(d*.959,1.257,1.35,.36,.071,.073,tire)
    s.box(d*1.064,1.391,1.328,.172,.287,.131,rubber)
    s.box(d*.93,1.211,.511,.043,.047,.259,graphite)
    s.box(d*.934,.957,.46,.032,.162,1.088,navy)
    s.box(d*.94,.757,.46,.029,.044,1.088,tape)
    const flank:XYZ[]=[[.932,1.347,.168],[.867,1.918,.168],[.867,1.918,.867],[.938,1.347,1.487]]
    const [a,b,c,e]=flank.map(([x,y,z]):XYZ=>[d*x,y,z])
    if(d>0)s.g.quad(a,b,c,e,glass,POLISHED)
    else s.g.quad(e,c,b,a,glass,POLISHED)
    for(const v of [-.026,-2.218])
      s.pipe([d*.929,.664,v],[d*.854,1.961,v],.009,grey,5)
    s.pipe([d*.857,1.923,.286],[d*.938,1.341,.289],.018,rubber,5)
    s.box(d*.452,1.586,-2.445,.644,.483,.042,glass,POLISHED)
  }
  s.g.quad([.804,1.204,1.692],[.714,1.951,.999],[-.714,1.951,.999],[-.804,1.204,1.692],glass,POLISHED)
  for(const u of [-.553,.175])s.pipe([u,1.222,1.694],[u+.426,1.337,1.581],.017,tire)
  s.box(0,.403,2.361,1.718,.216,.208,rubber)
  s.box(0,.847,2.427,.915,.288,.092,graphite,LOUVER)
  s.box(0,.729,2.484,.348,.154,.041,cream)
  s.box(0,.389,-2.351,1.771,.197,.258,rubber)
  s.box(0,1.235,-2.435,.018,1.641,.042,grey)
  s.box(0,.791,-2.464,.368,.18,.042,cream)
  s.box(0,2.016,-2.39,.338,.058,.083,red)
}

const graphite='#4c5256'
function cart(s:Section){
  wheels(s,true)
  s.box(0,.343,0,1.011,.214,2.259,rubber)
  s.box(0,.421,.021,1.108,.078,.809,'#717474')
  s.box(0,.598,-.31,1.11,.372,.462,navy)
  s.box(0,.606,-.912,1.21,.126,.834,grey)
  for(const d of [-1,1]){
    s.box(d*.582,.804,-.922,.064,.308,.839,'#9b9e99')
    s.box(d*.595,.848,-.913,.083,.037,.859,navy)
    s.box(d*.433,.755,1.289,.131,.111,.041,cream,POLISHED)
    s.box(d*.483,.527,-1.329,.107,.086,.061,red)
    s.pipe([d*.511,.816,-.482],[d*.511,1.81,-.482],.029,graphite)
    s.pipe([d*.511,.839,.879],[d*.511,1.81,.49],.028,graphite)
    s.pipe([d*.53,.915,-.416],[d*.53,.915,-.06],.026,graphite)
  }
  s.box(0,.804,-1.29,1.106,.302,.074,'#979a98')
  s.box(0,.824,-.302,1.015,.133,.402,cream)
  s.box(0,1.004,-.481,.998,.413,.112,cream)
  shell(s,[[.54,.555,.603,1.248,.167],[.732,.576,.574,1.294,.142],
    [.932,.542,.578,1.133,.119],[.974,.507,.626,.993,.119]],[navy,white,cream])
  s.box(0,.425,1.204,1.119,.134,.173,graphite)
  s.box(0,1.79,-.046,1.217,.041,1.401,grey)
  s.box(0,1.833,-.045,1.253,.054,1.456,cream)
  s.g.quad([.493,.922,.854],[.492,1.333,.701],[-.492,1.333,.701],[-.493,.922,.854],glass,POLISHED)
  s.pipe([.18,.471,.511],[.18,1.065,.288],.028,graphite)
  for(let j=0;j<10;j++){
    const p=(i:number):XYZ=>[.18+.159*Math.sin(i*.628),1.064+.047*Math.cos(i*.628),.313+.136*Math.cos(i*.628)]
    s.pipe(p(j),p(j+1),.014,rubber,5)
  }
}

export function serviceFleet(group:T.Group,material:T.Material){
  const [deliveries,utilities]=prototypes()
  for(const small of [true,false]){
    const layout=small?utilities:deliveries
    const g=new Batch(),s=new Section(g,axis(0,0,0))
    if(small)cart(s)
    else van(s)
    const mesh=new T.InstancedMesh(g.geo(),material,layout.length)
    mesh.name=small?'Service carts':'Delivery vans'
    mesh.castShadow=mesh.receiveShadow=true
    for(const [j,item] of layout.entries())mesh.setMatrixAt(j,item.matrix)
    group.add(mesh)
  }
}

export function serviceContact(blob:(x:number,z:number,w:number,d:number,angle:number,k:number)=>void){
  const [deliveries,utilities]=prototypes()
  for(const small of [true,false]){
    for(const {angle,a,b,track,axle} of small?utilities:deliveries){
      blob(a,b,track*2.446,axle*2.393,angle,.512)
      blob(a,b,track*1.803,axle*1.966,angle,.714)
      for(const d of [-1,1])for(const k of [-1,1]){
        const x=a+d*track*Math.cos(angle)-k*axle*Math.sin(angle)
        const z=b+d*track*Math.sin(angle)+k*axle*Math.cos(angle)
        blob(x,z,track*.619,axle*.51,angle,.89)
      }
    }
  }
}
