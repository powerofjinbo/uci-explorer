import type {Section} from './construction'
import type {XY} from './surveySites'
import {ALUMINUM,LOUVER,MEMBRANE,ROOF} from './mesh'
import {breaks,east,educationOutline,educationRim,end1,end2,inner,lawOutline,lawRim,
  north,radial,radii,return1,return2,south,start,west} from './lawPlan'
import {metal} from './lawWindows'

const sheet='#dfddd2',pavers='#aea89d',grille='#746e65'
function parapet(s:Section,points:XY[],h:number){
  s.edges(points,(f,_,w)=>{
    f.face(w,0,h-.77,h,-.202,'#aea99d')
    f.lid(-.027,w+.027,-.226,.015,h,metal,ALUMINUM)
  })
}

function fan(s:Section,x:number,v:number,h:number){
  s.post(x,h,v,.468,.079,'#96897d',10)
  s.post(x,h+.079,v,.412,.026,'#373937',10)
  s.post(x,h+.105,v,.089,.044,'#8e8981',8)
  for(const a of [.405,1.976]){
    const f=s.turn(x,v,a)
    f.lid(-.414,.414,-.027,.027,h+.118,'#645f59')
  }
}

// The Law units alternate orientation, with only two drums visible on
// the short unit. The three Education arrays face the inner garden.
function plant(s:Section,h:number,n:number,detail:boolean){
  const end=n===2?2.274:2.851
  s.block(-1.043,1.043,h-3.235,h-2.07,-end+.073,end-.073,grille)
  s.block(-1.113,1.113,h-2.07,h,-end,end,'#b6ada0',LOUVER,1,19)
  if(!detail)return
  s.lid(-1.062,1.062,-end+.04,end-.04,h+.009,'#ccc2b5',ROOF)
  for(const x of [-.5,.5])for(let i=0;i<n/2;i++)fan(s,x,end-.674-i*1.041,h+.01)
  for(let i=1;i<4;i++){
    const z=-end+i*1.077
    s.lid(-1.09,1.09,z,z+.043,h+.017,grille)
  }
  s.block(1.1,2.096,h-1.952,h-.22,-end+.421,-end+2.462,'#aaa296',LOUVER,1,22)
  s.box(1.632,h-2.32,-end+1.259,.635,.756,.794,'#918a7f',ALUMINUM)
}

function screen(s:Section,points:XY[],base:number,h:number,detail:boolean){
  s.edges(points,(f,_,w)=>{
    f.face(0,w,base+.15,h,0,grille,LOUVER,1,21)
    f.face(w,0,base+.15,h,-.113,'#8f8779',LOUVER,1,21)
    f.lid(-.045,w+.045,-.158,.026,h,'#c7bdaa',ALUMINUM)
    if(detail){
      const n=Math.ceil(w/2.84)
      for(let i=0;i<n;i++){
        const u=i*w/n
        f.box(u,(base+h-.421)*.5,-.01,.098,h-base+.421,.277,'#a8a093',ALUMINUM)
        f.pipe([u,h-.11,-.16],[u,base-.329,-1.276],.042,metal,4)
      }
    }
  })
}

// Centimetres above the 21 m datum at the drain lines, intermediate
// shoulders and ridge. Interpolate across the screened equipment instead
// of fitting the mechanical tops as if they belonged to the membrane.
const ridges=[west,-24.19,-21.14,-18.68,-14.465,-9,-2,4.2,10.55,15.81,19.62,22.6,26.793,30.86,east]
const drains=[north,-8.5,-5,-1,2,5.45,7.12,9.734,south]
const lawRise=[
  [62,49,40,29,12,39,56,38,24,38,54,56,30,39,57],
  [58,46,39,32,21,42,56,41,29,44,56,56,31,42,55],
  [58,49,41,41,43,58,67,55,46,60,68,67,44,47,60],
  [57,47,41,51,75,78,76,73,66,77,80,76,54,52,57],
  [60,47,42,56,76,76,76,79,79,79,78,77,60,58,62],
  [58,47,41,47,64,68,76,67,69,73,65,51,55,55,55],
  [56,47,42,42,49,61,69,58,57,67,52,45,61,61,61],
  [58,46,38,34,28,49,60,44,36,49,38,37,37,37,37],
  [62,50,42,30,19,45,58,43,27,44,29,27,27,27,27],
]
function profile(t:number,x:number[],h:number[]){
  for(let i=1;i<x.length;i++)if(t<=x[i])
    return h[i-1]+(h[i]-h[i-1])*Math.max(0,t-x[i-1])/(x[i]-x[i-1])
  return h.at(-1)!
}
function lawHeight(x:number,z:number){
  return 21+.01*profile(z,drains,lawRise.map(h=>profile(x,ridges,h)))
}

export function lawRoofscape(s:Section,detail:boolean){
  const p=(x:number,z:number)=>s.at(x,lawHeight(x,z),z)
  const cuts=[0,1.63,2.542,3.287,4.211]
  const xs=[...ridges,end1,end2],zs=[...drains,return1,return2]
  if(detail)for(const x of cuts.slice(1)){
    xs.push(west+x,east-x,end1-x,end2-x)
    zs.push(north+x,south-x,return1-x,return2-x)
  }
  xs.sort((a,b)=>a-b)
  zs.sort((a,b)=>a-b)
  const onWalk=(x:number,z:number)=>{
    const inset=(d:number)=>x>=west+d&&x<=east-d&&z>=north+d&&z<=south-d&&
      (x<=end2-d||z<=return2-d)&&(x<=end1-d||z<=return1-d)
    return inset(cuts[1])&&!inset(cuts[2])||inset(cuts[3])&&!inset(cuts[4])
  }
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
    const x=xs[i-1],e=xs[i],z=zs[j-1],end=zs[j]
    if(e>end1&&end>return1||e>end2&&end>return2)continue
    const stripe=detail&&onWalk((x+e)*.5,(z+end)*.5)
    s.g.quad(p(x,z),p(x,end),p(e,end),p(e,z),stripe?pavers:sheet,MEMBRANE)
  }
  parapet(s,lawOutline,lawRim)
  screen(s,[[-14.96,-4.36],[12.54,-4.36],[12.54,8.09],[-14.96,8.09]],21.55,23.91,detail)
  for(const [u,v,a,n] of [[-9.99,.98,0,4],[-4.91,2.94,Math.PI,2],[1.28,.98,0,4],[5.36,3.04,Math.PI,4]])
    plant(s.turn(u,v,a),24.297,n,detail)
  if(detail){
    for(const z of [-2.952,6.001]){
      s.box(-1.46,21.844,z,22.51,.146,.918,'#afa89a',ALUMINUM)
      s.run(-12,z,8.421,z,21.984,.186,.146,'#978d7e',ALUMINUM)
    }
    s.block(-20.94,-19.87,21.34,22.282,-2.862,-1.87,'#966452')
    for(const [x,z,a] of [[-19.85,-2.4,0],[-20.124,-1.81,1.63],[15.48,4.71,.124]]){
      const f=s.turn(x,z,a)
      f.block(0,4.98,21.445,21.887,-.48,.48,'#b0ab9d',ALUMINUM)
    }
    for(const x of [-15.2,9.05])for(const z of [-9.81,11.595])
      s.box(x,21.701,z,.954,.362,.523,'#a9a69e',ALUMINUM)
  }
}

// Inner drains sit at quarter points. On the outside each step of the
// radius shortens the fall to the parapet. The two outer records sample
// the same azimuths every .05 radians, at 70 m and at the low gutter.
const angles=Array.from({length:21},(_,i)=>i*.05)
const shoulder=[29,26,28,33,37,38,27,21,29,33,37,23,17,24,28,33,19,11,20,24,29]
const crest=[33,39,44,46,48,50,39,40,44,47,48,49,37,41,42,48,35,33,37,34,33]
const gutter=[24,2,-5,10,19,26,8,1,11,20,26,10,-1,10,16,24,10,2,12,21,28]
function schoolHeight(r:number,t:number){
  const d=Math.min(Math.abs(t-.25),Math.abs(t-.75))
  const slope=profile(r,[inner,50.4,53.5,55.7,57.35,59.26],
    [122*d,4+111*d,26+70*d,40+42*d,52+22*d,61])
  const outside=radii[breaks.findIndex(a=>t<=a+.001)]??radii[3]
  const mid=profile(t,angles,crest)
  const fall=profile(r,[59.26,62.6,65.3,70,outside-1.46,outside],
    [61,47+(mid-35)*.563,mid,profile(t,angles,shoulder),profile(t,angles,gutter),profile(t,angles,gutter)+3])
  const end=31+Math.max(0,Math.min(t,1.01-t))*303
  return 17+.01*Math.min(slope,fall,end)
}

export function educationRoofscape(s:Section,detail:boolean){
  // Radial offsets are exact at the re-entrant corners. Divide the
  // surface at the walk pads so they cannot float over the tapered roof.
  const offsets=detail?[0,1.652,2.548,3.255,4.15,7.55]:[0,7.55]
  const p=(r:number,t:number)=>{const [x,z]=radial(r,t);return s.at(x,schoolHeight(r,t),z)}
  for(const [k,r] of radii.entries()){
    const crown=detail?[57.35,59.26,62.6,65.3]:[59.26]
    const rs=[...offsets.map(x=>inner+x),...crown,...offsets.map(x=>r-x).reverse()]
    const point=(r:number,j:number,n:number)=>{
      const a=k?breaks[k-1]:start(r),b=breaks[k]
      // Keep the grey walks a fixed distance from both straight ends.
      if(detail&&(k===0||k===3)){
        const i=k===0?j:n-j,span=(b-a)*r
        const d=i<=4?offsets[i]:offsets[4]+(span-offsets[4])*(i-4)/(n-4)
        return p(r,k===0?a+d/r:b-d/r)
      }
      return p(r,a+(b-a)*j/n)
    }
    const n=detail?10:5
    for(let i=1;i<rs.length;i++)for(let j=0;j<n;j++){
      const a=rs[i-1],b=rs[i]
      const inset=Math.min(i,rs.length-i,k===0?j+1:k===3?n-j:n)
      const stripe=detail&&(inset===2||inset===4)
      s.g.quad(point(a,j,n),point(b,j,n),point(b,j+1,n),point(a,j+1,n),stripe?pavers:sheet,MEMBRANE)
    }
  }
  parapet(s,educationOutline,educationRim)
  const edge=(r:number)=>Array.from({length:13},(_,i)=>radial(r,.2073+i*.0524))
  screen(s,[...edge(57.452),...edge(68.836).reverse()],17.436,19.662,detail)
  for(const [x,z,a] of [[-3.37,-67.43,.78],[4.73,-56.89,.566],[11.99,-40.12,.27]])
    plant(s.turn(x,z,Math.PI/2-a),20.134,4,detail)
  if(detail){
    for(const [a,b] of [[.267,.538],[.538,.781]]){
      s.run(...radial(65.127,a),...radial(65.127,b),17.633,.771,.278,'#aaa396',ALUMINUM)
      s.run(...radial(65.324,a),...radial(65.324,b),17.835,.173,.159,metal,ALUMINUM)
    }
    for(const [x,z] of [[15.03,-52.026],[16.193,-49.876],[11.827,-31.785],[-2.921,-51.351]])
      s.block(x-.483,x+.483,17.068,18.101,z-.497,z+.497,'#ac795e')
    const f=s.turn(-15.783,-68.906,-1.01)
    f.block(-2.428,2.428,17.18,17.821,-1.105,1.105,'#b2ac9d',ALUMINUM)
    for(const x of [-1.13,1.13])f.lid(x-1.025,x+1.025,-.921,.921,17.834,'#8c877d',ROOF)
  }
}
