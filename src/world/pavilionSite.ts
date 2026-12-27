import type {Tree} from './campus'
import {axis,metric,plan,pavilionGrid,type Axis,type XY} from './surveySites'

// All three stairs have different bearings. Abscissas increase uphill.
export type OutsideStair={
  frame:Axis
  left:number; right:number
  run:[number,number,number,number]
  levels:[number,number,number]
  count:[number,number]
  rails:number[]
}
export const broad:OutsideStair={
  frame:axis(-35,4.31,-.3927),left:-3.649,right:8.824,
  run:[-1.642,-.124,1.092,2.591],levels:[.184,1.014,1.814],count:[5,5],
  rails:[-3.479,2.568,8.664],
}
export const narrow:OutsideStair={
  frame:axis(-25,16,.168-Math.PI*.5),left:-1.763,right:3.647,
  run:[-2.627,-1.069,.628,1.861],levels:[.381,1.166,1.789],count:[5,4],
  rails:[-1.624,.346,2.319],
}
export const lower:OutsideStair={
  frame:axis(7.66,34.58,-.58333),left:-2.922,right:4.515,
  run:[-2.45,-.602,.891,2.446],levels:[.257,1.185,1.937],count:[6,5],
  rails:[-2.226,.962,4.378],
}
export const entranceStairs=[broad,narrow,lower]
export const path=axis(30,16.4,-.683)
export const nearAlp=(x:number,z:number)=>x> -237&&x< -105&&z> -198&&z< -53
const sat=(f:number)=>Math.max(0,Math.min(1,f))
const blend=(a:number,b:number,k:number)=>a+(b-a)*sat(k)
export function riser(t:OutsideStair,x:number){
  const [a,b,c,d]=t.run,[y,h,k]=t.levels
  const incline=(v:number,w:number,start:number,end:number,n:number)=>
    blend(v,w,Math.ceil(n*sat((x-start)/(end-start)))/n)
  return x<=b?incline(y,h,a,b,t.count[0]):incline(h,k,c,d,t.count[1])
}
const corner=(t:OutsideStair,high:boolean,right:boolean)=>
  plan(t.frame,t.run[high?3:0],right?t.right:t.left)
const P=(x:number,z:number)=>plan(path,x,z)
export type Plaza={ring:XY[]; grade:(u:number,v:number)=>number}
// Scalloped seat walls follow the edge of the steep planting bed. The
// golden band crosses the plaza at a shallower angle than the east stair.
export const bank:XY[]=[
  [-20.661,4.083],[-18.215,3.612],[-16.931,3.512],[-14.515,3.924],[-12.886,4.488],
  [-11.413,4.814],[-10.825,4.817],[-10.347,4.672],[-9.828,4.312],[-9.402,3.714],
  [-9.011,3.173],[-8.524,2.924],[-7.741,2.812],[-6.548,2.946],[-2.443,3.954],
  [-1.373,4.152],[-.347,4.203],[.33,4.078],[1.115,3.827],[1.915,3.263],[2.682,2.84],
  [3.815,2.664],[4.91,2.798],[6.012,3.218],[7.181,3.621],[7.889,3.714],
  [8.756,3.683],[9.65,3.438],[10.572,2.931],[12.135,2.586],[15.75,2.643],
  [17.773,2.932],[19.758,3.051],[22.328,3.01],[24.917,2.711],[27.664,2.743],
].map(([x,z])=>P(x,z))
export function eastGrade(u:number,v:number){
  const [x,z]=metric(path,u,v)
  const y=Math.min(1.938,1.654+Math.abs(x)*.0119+.006*Math.max(0,z))
  const f=blend(y,1.934,(-x-20.389)*.23)
  const street=blend(f,1.896,(-z-2.6)*.067)
  return blend(street,1.894,(5.614-v)*.159)
}
export const courtyard:Plaza={
  ring:[corner(lower,true,false),[6.137,25.314],[7.793,-1.273],[44.748,-1.273],
    [46.415,-2.877],P(27.664,-2.971),...bank.slice().reverse(),corner(lower,true,true)],
  grade:eastGrade,
}
// The access ramp turns around a long narrow planted wedge. Heights
// are sampled on the deck, isolated from the bank between the two runs.
const A:XY=[-40.637,-1.134], B:XY=[-38.602,-1.134]
const C:XY=[-42.117,-13.897], D:XY=[-40.147,-14.074], E:XY=[-38.303,-14.841]
const F:XY=[-34.757,-1.062], G:XY=[-32.855,-1.852]
const J:XY=[-42.298,-15.774],K:XY=[-39.085,-16.902]
export const rampLow:Plaza={
  ring:[A,C,D,B],
  grade:(u,v)=>blend(.127,.889,(v-A[1])/(-12.763-.09*(u-C[0]))),
}
export const rampTurn:Plaza={ring:[C,J,K,E,D],grade:()=>.889}
export const rampHigh:Plaza={
  ring:[D,E,G,F],
  grade:(u,v)=>blend(.889,1.846,((v-D[1])+.416*(u-D[0]))/15.231),
}
export const parking:Plaza={
  ring:[[-47.476,-11.469],[-43.276,-11.469],[-42.099,-6.766],[-45.822,-6.45],[-47.476,-6.451]],
  grade:(_u,v)=>.051+.0097*(v+6.45),
}
export const entry:Plaza={
  ring:[corner(broad,true,false),F,G,[-11.523,-4.722],[-12.424,15.416],
    corner(narrow,true,true),corner(narrow,true,false),[-27.055,12.204],[-27.256,11.758],
    [-27.672,11.482],[-28.421,11.37],corner(broad,true,true)],
  grade(u,v){
    const [x]=metric(broad.frame,u,v)
    const y=blend(1.895,1.811,Math.max(.085*v,1-(x-2.62)*.156))
    return blend(blend(y,1.789,(v-10.045)*.288),1.846,(-v-.145)*1.277)
  },
}
export const apron:Plaza={
  ring:[corner(broad,false,true),[-39.362,15.916],[-43.262,9.19],[-45.846,1.603],
    [-45.822,-6.45],[-42.099,-6.766],[-41.618,-2.719],A,B,corner(broad,false,false)],
  grade:(u,v)=>blend(.184,.084,(-metric(broad.frame,u,v)[0]-1.647)*.138),
}
export const backPath:Plaza={
  ring:[corner(narrow,false,false),corner(narrow,false,true),[-17.21,18.563],[-3.562,26.088],
    [3.177,28.486],corner(lower,false,false),corner(lower,false,true),[6.195,41.387],
    [1.645,42.796],[-4.042,43.26],[-11.386,42.864],[-15.926,41.622],
    [-16.978,40.739],[-17.82,37.142],[-17.936,35.776],[-18.593,34.584],
    [-20.447,33.549],[-21.952,33.306],[-23.349,32.01],[-23.79,30.697],
    [-22.846,28.169],[-22.494,26.832],[-22.567,25.382],[-23.336,24.08],
    [-24.157,23.346],[-25.295,22.819],[-27.904,22.088]],
  grade:(u,v)=>blend(.381,.24,(v-19.48)/14.082)+.017*sat((u-2)*.54),
}
export const courts=[courtyard,entry,apron,backPath,rampLow,rampTurn,rampHigh,parking]
export function contains(ring:XY[],u:number,v:number){
  let inside=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [x,z]=ring[i],[a,b]=ring[j]
    if((z>v)!==(b>v)&&u<(a-x)*(v-z)/(b-z)+x)inside=!inside
  }
  return inside
}
export function apDeck(u:number,v:number){
  for(const t of entranceStairs){
    const [x,z]=metric(t.frame,u,v)
    if(x>=t.run[0]&&x<=t.run[3]&&z>=t.left&&z<=t.right)return riser(t,x)
  }
  for(const {ring,grade} of courts)if(contains(ring,u,v))return grade(u,v)
}
export function apGround(x:number,z:number,raw:number){
  const [u,v]=metric(pavilionGrid,x,z)
  if(v< -19||v>46||u< -49||u>57)return raw
  for(const t of entranceStairs){
    const [x,z]=metric(t.frame,u,v)
    if(x>t.run[0]-1.616&&x<t.run[3]+1.617&&z>t.left-1.31&&z<t.right+1.312)
      return Math.min(raw,riser(t,x-1.803)-.157)
  }
  for(const {ring,grade} of courts){
    if(contains(ring,u,v)||contains(ring,u+.879,v)||contains(ring,u-.878,v)||
      contains(ring,u,v+.891)||contains(ring,u,v-.89))return Math.min(raw,grade(u,v)-.174)
  }
  return raw
}

// WCA stems and 3DEP crowns. Several large apparent crowns on the
// registered grid were returns from a neighbouring roof or the sunshade.
// The lower trees in the same plots were obscured by them.
type Correction=[number,number,number,number,number,number,number,number,number]
const stems:Correction[]=[
  [-38.01,.89,-37.236,.065,4.23,3.89,3.424,22,11],
  [-31.25,18.24,-29.388,17.198,4.472,5.094,4.414,22,12],
  [-27.05,26.60,-24.612,26.826,4.031,4.12,3.873,22,12],
  [23.88,-30.33,-19.799,36.273,4.062,4.461,4.169,22,13],
  [37.48,-22.42,39.117,-23.196,4.176,3.69,3.161,14,12],
  [43.74,-10.35,44.872,14.477,3.214,2.544,2.282,3,9],
  [16.46,10.68,29.607,25.361,3.095,3.157,2.956,3,9],
  [30.26,10.94,28.879,11.041,7.112,7.188,6.143,0,26],
  [35.46,22.54,33.994,21.54,4.972,4.674,4.147,0,12],
]
export function pavilionTrees(trees:Tree[]){
  for(const t of trees){
    if(!nearAlp(t[0],t[1]))continue
    const [u,v]=metric(pavilionGrid,t[0],t[1])
    const change=stems.find(([a,b])=>Math.hypot(u-a,v-b)<.112)
    if(!change)continue
    const [,,x,z,h,w,d,habit,dbh]=change
    const kind=habit===14?'pine':habit===22?'bloom':'oak'
    const [a,b]=plan(pavilionGrid,x,z)
    // An obscured tree has no trustworthy crown offsets or radial profile.
    // Leave all three fields explicitly unmeasured to use the species shape.
    t.splice(0,t.length,a,b,h,kind,w,d,t[6]??0,habit,dbh,undefined,undefined,undefined)
  }
}
