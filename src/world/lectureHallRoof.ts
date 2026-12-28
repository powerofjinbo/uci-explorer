import {MEMBRANE,SANDED,type Tint} from './mesh'
import type {Section} from './construction'
import {canopy,capTop,cope,drains,east,folds,front,jog,low,lowBorder,lowCap,lowCope,lowDeck,lowDrain,lowFall,
  lowHeight,lowPipe,lowStrips,pipes,rear,recess,roofHeight,strips,west,type Pair,type Point} from './lectureHallPlan'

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
function cant(s:Section,rings:Ring[],closed:boolean,cuts:{u:number[],v:number[]},
  colour:(u:number,v:number)=>Tint=()=>strip){
  const n=rings[0].points.length,last=rings[rings.length-1].points
  for(let k=0;k<(closed?n:n-1);k++){
    const j=(k+1)%n,[a,b]=last[k],[c0,d0]=last[j]
    const along=Math.abs(c0-a)>Math.abs(d0-b)?cuts.u.map(x=>(x-a)/(c0-a)):cuts.v.map(x=>(x-b)/(d0-b))
    const t=breaks(0,1,along)
    const p=(r:Ring,q:number)=>{
      const [u,v]=r.points[k],[x,z]=r.points[j],e=u+(x-u)*q,f=v+(z-v)*q
      return s.at(e,r.y(e,f,q<.5?k:j),f)
    }
    for(let i=1;i<t.length;i++){
      const m=(t[i-1]+t[i])/2,c=colour(a+(c0-a)*m,b+(d0-b)*m)
      for(let r=1;r<rings.length;r++)
        s.g.quad(p(rings[r-1],t[i-1]),p(rings[r],t[i-1]),p(rings[r],t[i]),p(rings[r-1],t[i]),c,MEMBRANE)
    }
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
  // The dark border is wider than the cant below it. New pink sheet
  // replaces it between the two drains on the low side.
  const e=strips.border,patch=(v:number)=>v>folds[0]&&v<folds[1]
  const edged=(u:number,v:number)=>u<west+e||v>front-e||v<(u<jog.u?rear:jog.rear)+e||u>(v<jog.v?jog.east:east)-e&&!patch(v)
  const colour=(u:number,v:number)=>detail&&(near(u,strips.u)||near(v,strips.v)||edged(u,v))?strip:rose
  // The end bays twist slightly. Halving them keeps the sheet within 1 cm.
  const us=detail?[...bands(strips.u,h),8.3,16.4,25.2,west+e,jog.u,east-e,jog.east-e]:[]
  const vs=[...folds,...detail?[...bands(strips.v,h),36.2,52.6,front-e,rear+e,jog.rear+e]:[]],t=curb+.06
  sheet(s,breaks(west+t,east-t,us),breaks(rear+t,front-t,vs),roofHeight,colour)
  sheet(s,breaks(jog.u+t,jog.east-t,us),[jog.rear+t,rear+t],roofHeight,colour)
  sheet(s,[east-t,jog.east-t],breaks(rear+t,jog.v-t,vs),roofHeight,colour)
  // The solid cap covers a small lap; the distant cap is a single sheet.
  const lap=detail?.02:0
  const high:Ring={points:roofOutline(curb),y:()=>cope-lap}
  const deck:Ring={points:roofOutline(.95,.77),y:(u,v)=>roofHeight(u,v)-.006}
  // The deck is lowest along +u, where the cant breaks at half its width.
  const middle:Ring={points:roofOutline(.5),y:(_u,_v,k)=>k>0&&k<5?17.32:17.25}
  cant(s,detail?[high,middle,deck]:[high,deck],true,{u:[],v:folds},
    (u,v)=>u>27&&patch(v)?rose:strip)
  const o=roofOutline(0),c=curb
  const ends:Pair[]=[[.03,.03],[-c,-c],[.03,c],[c,-c],[.03,.03],[-c,-c],[.03,c],[c,-c]]
  // Reverse each edge so that local +v faces away from the building.
  o.forEach((p,i)=>coping(s,o[(i+1)%o.length],p,cope,detail,[ends[i][1],ends[i][0]]))
  if(!detail)return
  // The small pipes fall between lidar returns, so their height is nominal.
  for(const [u,v]of pipes)pipe(s,u,v,roofHeight(u,v),.075,.2)
  for(const [u,v]of drains){
    // A strainer sits in a level sump, cut into the foot of the cant.
    const y=Math.max(roofHeight(u,v),u>28.8?17.02:0)+.04
    s.box(u,y-.09,v,.46,.2,.46,'#c9bdb2')
    s.post(u,y+.005,v,.11,.075,'#3e3b39',8,.07)
  }
}
function pipe(s:Section,u:number,v:number,y:number,r:number,h:number,colour='#5e5753'){
  s.post(u,y-.02,v,r,h,colour,8)
  s.post(u,y+h-.03,v,r*1.35,.05,'#8b847c',8)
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
  const b=lowBorder,edged=(u:number,v:number)=>u<low.west+b||v<low.rear+b&&u<west-.9||v>low.front-b&&u<canopy.west+.2
  sheet(s,breaks(low.west+t,west,[...detail?[...bands(lowStrips,h),low.west+b,canopy.west+.2,west-.9]:[],...lowFall.u]),
    breaks(low.rear+t,low.front,[...detail?[low.rear+b,low.front-b]:[],...lowFall.v]),lowHeight,
    (u,v)=>detail&&(lowStrips.some(c=>Math.abs(u-c)<h)||edged(u,v))?strip:rose)
  if(detail){
    // White flashing runs down the cant into the drain, beside a dark pad.
    const {u,v,w,d,pad}=lowDrain,toe=low.rear+.8,head=low.rear+curb+.02
    const flat=(x:number,z:number)=>lowHeight(x,Math.max(z,toe))+.012+
      Math.max(0,(toe-z)/(toe-head))*(lowCope-.02-lowHeight(x,toe))
    const cloth=(x:number,z:number,w:number,d:number,c:Tint)=>
      sheet(s,breaks(x-w/2,x+w/2,lowFall.u),breaks(Math.max(z-d/2,head),z+d/2,[toe]),flat,()=>c)
    cloth(u,v,w,d,'#e9e6df');cloth(pad[0],pad[1],.8,.8,'#4d3a3b')
    s.post(u,flat(u,v)-.01,v,.12,.09,'#6b6864',9,.075)
    const [x,z]=lowCap,y=lowHeight(x,z)
    s.post(x,y-.02,z,.1,.2,'#cfcbc3',9);s.post(x,y+.17,z,.17,.07,'#eeebe4',9,.11)
    pipe(s,...lowPipe,lowHeight(...lowPipe),.05,.18)
  }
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
