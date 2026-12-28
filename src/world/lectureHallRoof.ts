import {MEMBRANE,SANDED,type Tint} from './mesh'
import type {Section} from './construction'
import {canopy,capTop,cope,east,folds,front,jog,low,lowCope,lowDeck,lowFall,lowHeight,lowStrips,
  rear,recess,roofHeight,strips,west,type Pair,type Point} from './lectureHallPlan'

const rose='#a96760',strip='#774848',cap='#ddd3bf'
export const curb=.24

// A membrane follows its falls exactly. Seams and folds share cell edges,
// so the darker strips never float above the sheet or cut through it.
function sheet(s:Section,us:number[],vs:number[],height:(u:number,v:number)=>number,colour:(u:number,v:number)=>Tint){
  const {g,at}=s,p=(u:number,v:number)=>at(u,height(u,v),v)
  for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
    const a=us[i-1],b=us[i],c=vs[j-1],d=vs[j]
    g.quad(p(a,c),p(a,d),p(b,d),p(b,c),colour((a+b)/2,(c+d)/2),MEMBRANE,b-a,d-c)
  }
}
const breaks=(a:number,b:number,values:number[])=>
  [a,...[...new Set(values)].filter(x=>x>a+.001&&x<b-.001).sort((p,q)=>p-q),b]
const bands=(centres:number[],half:number)=>centres.flatMap(x=>[x-half,x+half])

// Tapered insulation rises to the back of each coping. Rings run anticlockwise
// in plan and an edge is divided wherever the deck below it folds.
type Ring={points:Point[],y:(u:number,v:number,k:number)=>number}
function cant(s:Section,rings:Ring[],closed:boolean,cuts:{u:number[],v:number[]}){
  const n=rings[0].points.length,last=rings[rings.length-1].points
  for(let k=0;k<(closed?n:n-1);k++){
    const j=(k+1)%n,[a,b]=last[k],[c,d]=last[j]
    const along=Math.abs(c-a)>Math.abs(d-b)?cuts.u.map(x=>(x-a)/(c-a)):cuts.v.map(x=>(x-b)/(d-b))
    const t=breaks(0,1,along)
    const p=(r:Ring,q:number)=>{
      const [u,v]=r.points[k],[x,z]=r.points[j],e=u+(x-u)*q,f=v+(z-v)*q
      return s.at(e,r.y(e,f,q<.5?k:j),f)
    }
    for(let r=1;r<rings.length;r++)for(let i=1;i<t.length;i++)
      s.g.quad(p(rings[r-1],t[i-1]),p(rings[r],t[i-1]),p(rings[r],t[i]),p(rings[r-1],t[i]),strip,MEMBRANE)
  }
}

// The metal cap projects a little beyond the finished wall.
function coping(s:Section,a:Point,b:Point,top:number,detail:boolean,ends:Pair){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),e=s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]))
  const l=-ends[0],r=length+ends[1]
  if(detail)e.block(l,r,top-.02,top+capTop-cope,-curb,.03,cap,SANDED)
  else e.lid(l,r,-curb,0,top,cap)
}

// The main parapet in anticlockwise order. The rear corner stands forward.
export const roofOutline=(d:number,e=d):Point[]=>[
  [east-e,front-d],[west+d,front-d],[west+d,rear+d],[jog.u+d,rear+d],
  [jog.u+d,jog.rear+d],[jog.east-e,jog.rear+d],[jog.east-e,jog.v-d],[east-e,jog.v-d]]
export function mainRoof(s:Section,detail:boolean){
  const h=strips.half,near=(x:number,list:number[])=>list.some(c=>Math.abs(x-c)<h)
  const colour=(u:number,v:number)=>detail&&(near(u,strips.u)||near(v,strips.v))?strip:rose
  // The end bays twist slightly. Halving them keeps the sheet within 1 cm.
  const us=detail?[...bands(strips.u,h),8.3,16.4,25.2]:[]
  const vs=[...folds,...detail?[...bands(strips.v,h),36.2,52.6]:[]],t=curb+.06
  sheet(s,breaks(west+t,east-t,us),breaks(rear+t,front-t,vs),roofHeight,colour)
  sheet(s,breaks(jog.u+t,jog.east-t,us),[jog.rear+t,rear+t],roofHeight,colour)
  sheet(s,[east-t,jog.east-t],breaks(rear+t,jog.v-t,vs),roofHeight,colour)
  // The solid cap covers a small lap; the distant cap is a single sheet.
  const lap=detail?.02:0
  const high:Ring={points:roofOutline(curb),y:()=>cope-lap}
  const deck:Ring={points:roofOutline(.95,.77),y:(u,v)=>roofHeight(u,v)-.006}
  // The deck is lowest along +u, where the cant breaks at half its width.
  const middle:Ring={points:roofOutline(.5),y:(_u,_v,k)=>k>0&&k<5?17.32:17.25}
  cant(s,detail?[high,middle,deck]:[high,deck],true,{u:[],v:folds})
  const o=roofOutline(0),c=curb
  const ends:Pair[]=[[.03,.03],[-c,-c],[.03,c],[c,-c],[.03,.03],[-c,-c],[.03,c],[c,-c]]
  // Reverse each edge so that local +v faces away from the building.
  o.forEach((p,i)=>coping(s,o[(i+1)%o.length],p,cope,detail,[ends[i][1],ends[i][0]]))
  if(!detail)return
  // Four small pipe vents are inherited from the aerial plan. They are
  // narrower than the spacing of the surveyed roof returns.
  for(const [u,v]of [[6.818,34.28],[7.73,34.31],[28.314,41.786],[28.352,47.754]]){
    const y=roofHeight(u,v)
    s.post(u,y-.015,v,.107,.173,'#79736d',7)
    s.post(u,y+.123,v,.157,.066,'#a9a298',7)
  }
}

// One low coping passes around the smaller room, the eave and the canopy.
// A second follows the L-shaped inner edge inside the tall opening.
export const lowOutline=(d=0):Point[]=>[
  [canopy.east-d,front],[canopy.east-d,canopy.front-d],[canopy.west+d,canopy.front-d],
  [canopy.west+d,low.front-d],[low.west+d,low.front-d],[low.west+d,low.rear+d],[west,low.rear+d]]
export const innerOutline=(d=0):Point[]=>[[canopy.innerU-d,recess.v],[canopy.innerU-d,canopy.innerV+d],[recess.u,canopy.innerV+d]]

export function lowRoof(s:Section,detail:boolean){
  const h=strips.half,t=curb+.06
  const deck=(u:number,v:number)=>v<low.front-.001&&u<west+.001?lowHeight(u,v):lowDeck
  sheet(s,breaks(low.west+t,west,[...detail?bands(lowStrips,h):[],...lowFall.u]),breaks(low.rear+t,low.front,lowFall.v),lowHeight,
    u=>detail&&lowStrips.some(c=>Math.abs(u-c)<h)?strip:rose)
  s.lid(canopy.west+t,west,low.front,canopy.front-t,lowDeck,rose,MEMBRANE)
  s.lid(west,canopy.east-t,front,canopy.front-t,lowDeck,rose,MEMBRANE)
  s.lid(west,canopy.innerU-t,recess.v,front,lowDeck,rose,MEMBRANE)
  s.lid(canopy.innerU-t,recess.u,canopy.innerV+t,front,lowDeck,rose,MEMBRANE)
  for(const outline of [lowOutline,innerOutline])cant(s,[
    {points:outline(curb),y:()=>lowCope-(detail?.02:0)},
    {points:outline(outline===lowOutline?.8:.6),y:(u,v)=>deck(u,v)-.006}],false,lowFall)
  const c=curb,o=lowOutline(),q=innerOutline()
  const ends:Pair[]=[[0,-c],[.03,.03],[-c,c],[c,.03],[-c,-c],[.03,0]]
  ends.forEach((e,i)=>coping(s,o[i+1],o[i],lowCope,detail,[e[1],e[0]]))
  coping(s,q[1],q[0],lowCope,detail,[c,0])
  coping(s,q[2],q[1],lowCope,detail,[0,c])
}
