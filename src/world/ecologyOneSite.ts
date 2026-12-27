import {includes} from './plazaSite'
import {rect} from './plazaPlan'
import {ecologyOneGrid,metric,type XY} from './surveySites'
import {floor,west} from './ecologyOnePlan'

export const nearOne=(x:number,z:number)=>x>290&&x<384&&z> -50&&z<16
export type SitePad={path:XY[],y:number,du:number,dv:number,bed:boolean}
const pad=(path:XY[],y:number,du=0,dv=0,bed=false):SitePad=>({path,y,du,dv,bed})
export const rackY=(u:number,v:number)=>8.50917-.005091*u+.021056*v
export const rackPaving=pad([
  [-40.829,52.744],[-38.942,52.686],[-36.862,48.921],[-25.762,48.921],
  [-23.082,50.236],[-22.252,55.02],[-22.136,61.132],[-25.514,61.738],
  [-26.949,64.637],[-42.018,60.898]
],8.50917,-.005091,.021056)
// Each root collar and its grate share the slope of the paving around it.
export const treeWells=[
  {u:-20.226,v:35.851,r:.847,x:-20.31,z:36.38},
  {u:-19.463,v:32.524,r:.739,x:-19.19,z:31.6},
  {u:-15.402,v:64.403,r:.834,x:-15.45,z:64.44},
  {u:-26.995,v:54.467,r:.911,x:-28.69,z:52.03},
  {u:-22.998,v:49.395,r:.694,x:-23.2,z:50.11},
  {u:-37.107,v:50.843,r:.693,x:-38.79,z:50.02},
]
export const terraceBeds=[
  {x:-25.649,z:34.861,a:-26.491,b:-24.797,v:31.613,c:37.883,d:39.528,
    e:-17.19,back:40.866,step:-18.817,top:9.104,soil:8.94},
  {x:-27.311,z:36.539,a:-28.12,b:-26.493,v:31.613,c:39.531,d:41.154,
    e:-18.822,back:42.521,step:-20.442,top:9.514,soil:9.389}
]
export const bedOutlines:XY[][]=terraceBeds.map(({a,b,v,c,d,e,back,step})=>
  [[a,v],[b,v],[b,c],[e,c],[e,back],[step,back],[step,d],[a,d]])
export const hedge=rect(-15.366,38.324,-14.116,60.133)
export const forecourt=pad(rect(-24.791,31.628,-17.178,37.891),9.04964,.007971,-.009202)
export const swale=pad([
  [-20.446,44.097],[-17.192,41.02],[-17.192,60.852],[-20.446,62.095]
],3.197,-.2887,.009,true)
export const onePaving=[
  pad(rect(-17.192,32.053,west+.25,62.254),8.596),
  pad(rect(west+.25,32.053,-7.226,34.979),8.596),
  pad(rect(-17.192,28.277,-7.226,32.053),8.617),
  pad(rect(-7.226,28.277,6.109,35.981),floor),
  pad(rect(6.109,28.277,27.605,29.018),floor),
  pad(rect(-16.643,62.254,-11.156,67.752),8.584),
  pad(rect(-11.156,62.254,-1.8,70.451),8.608),
  pad(rect(-1.799,63.252,4.514,66.468),8.623),
  pad(rect(-1.799,66.468,.622,70.952),8.609),
  pad(rect(27.108,32.842,36.994,37.096),8.618),
  pad(rect(27.462,27.116,30.628,32.842),8.628),
  pad(rect(-6.67,35.981,20.317,61.482),floor),
  pad(rect(20.317,45.657,26.379,48.164),floor),
  pad(rect(-5.341,61.482,-1.998,62.254),floor),
  forecourt,swale,rackPaving,
]
// A switchback ramp, an uphill walk and two staircases share a
// small strip of the campus below the south service drive.
export const switchback={
  lo:8.631,mid:9.636,hi:10.583,x:3.639,end:18.031,r:19.715,
  z:66.468,divider:68.103,b:69.726,w:.163,
}
export const decks=[
  {u:.622,r:2.361,a:66.967,b:70.829,lo:8.623,hi:10.583,n:13},
  {u:24.764,r:26.764,a:66.306,b:69.542,lo:10.069,hi:11.736,n:11},
]
export const southRun=(x:number,returning:boolean)=>{
  const {x:u,end,lo,mid,hi}=switchback
  const w=Math.max(0,Math.min(1,(end-x)/(end-u)))
  return mid+w*((returning?hi:lo)-mid)
}
export const roadSlab=(x:number)=>10.583+.05376*Math.max(0,x-4.182)
export function rearLevel(x:number,z:number){
  const {z:v,divider,b,r}=switchback
  if(z<63.165||z>71.849||x<.619||x>26.771)return
  for(const f of decks){
    if(x<f.u||x>=f.r)continue
    if(f.u>10&&z>=63.214&&z<f.a)return f.lo
    if(f.u>10&&z>=f.b)return f.hi
    if(z<v)continue
    if(z<=f.b)return f.lo+Math.max(0,1+Math.floor((z-f.a)/(f.b-f.a)*(f.n-1)))*(f.hi-f.lo)/f.n
    return f.hi
  }
  if(x>=2.361&&x<=r&&z>=v&&z<b)return southRun(x,z>=divider)
  if(x>=2.361&&x<=r&&z>=b)return roadSlab(x)
}
export const oneBed=(u:number,v:number)=>{
  for(let i=0;i<bedOutlines.length;i++){
    if(includes(bedOutlines[i],u,v))return terraceBeds[i].soil
  }
  if(includes(hedge,u,v))return 8.672
}
export function oneHeight(u:number,v:number){
  if(u< -42.081||u>37||v<27.1||v>71.86)return
  const south=rearLevel(u,v)
  if(south!==undefined)return south
  const bed=oneBed(u,v)
  if(bed!==undefined)return bed
  for(const p of onePaving)if(includes(p.path,u,v))return p.y+p.du*u+p.dv*v
}

export function oneGround(x:number,z:number){
  if(nearOne(x,z))return oneHeight(...metric(ecologyOneGrid,x,z))
}
