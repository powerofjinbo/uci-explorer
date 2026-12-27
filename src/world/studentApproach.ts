import {loadingBank} from './studentDockLandscape'
import {loadingRamp} from './studentDockRamp'
import {loadingPaving} from './studentDockPaving'
import {dohenyCourt} from './studentDohenyCourt'
import {bookCourt} from './studentBookCourt'
import type {Campus} from './campus'
import {gardenCraft} from './studentStreetGarden'
import {Section} from './construction'
import {type Batch,BUFF_BLOCK,CONCRETE,EXPOSED,GLAZED_TILE,type XYZ} from './mesh'
import {studentMainGrid} from './surveySites'
import {nearCurb,sidewalk,pathY,landingY,stairTop,stairFront,stairFoot,stairsA,stairsB,
  conferenceCount,mainA,mainB} from './studentPereiraSite'
import {conferenceFloor as floor} from './studentMainPlan'
import {capstone,ink,graphite,straw,baseboard} from './studentDetails'

const walk='#c6b7a3',stone='#b09d83',tread='#c4b7a3',navy='#253448'
type Profile=(x:number,v:number)=>number
const front=(x:number)=>nearCurb(x)+sidewalk

// Follow the real curb grade and fall across it. Adjacent panels share
// texture coordinates even where the cross slope changes at a curb cut.
function pavement(t:Section){
  const strip=(left:number,right:number,a:(x:number)=>number,b:(x:number)=>number,
               y:Profile,red=false,drop=true)=>{
    const corners=[left,right,-98,-91,-85,-79,-73,-69.172,-68,-67.45,-66.386,-64.11,
      -63.041,-61,-59.47,-55,-49,mainA,-46.16,-45.046,-42.278,-41.139,-37,mainB]
    const n=Math.ceil((right-left)/1.288)
    for(let j=1;j<n;j++)corners.push(left+(right-left)*j/n)
    const cuts=[...new Set(corners)].filter(x=>x>=left&&x<=right).sort((a,b)=>a-b)
    const point=(x:number,z:number,dy=0)=>t.at(x,y(x,z)+dy,z)
    const normal=(x:number,z:number):XYZ=>{
      const u=y(x-.01,z)-y(x+.01,z),v=y(x,z-.01)-y(x,z+.01)
      const L=Math.hypot(u,.02,v),c=Math.cos(t.grid.angle),s=Math.sin(t.grid.angle)
      return [(c*u-s*v)/L,.02/L,(s*u+c*v)/L]
    }
    for(let i=1;i<cuts.length;i++){
      const x=cuts[i-1],u=cuts[i],A=a(x),B=b(x),C=a(u),D=b(u)
      if(u-x<.0001)continue
      const p=point(x,A),q=point(u,C),r=point(x,B),s=point(u,D)
      const isRed=red&&x> -88&&x< -35&&Math.min(A-nearCurb(x),C-nearCurb(u))<.01
      const colour=isRed?'#a64b3b':stone
      t.g.smoothPanel([p,r,s,q],[normal(x,A),normal(x,B),normal(u,D),normal(u,C)],
        red?colour:walk,CONCRETE,x+98,0,u-x,(B-A+D-C)*.5)
      if(drop)t.g.quad(point(x,A,-1.42),p,q,point(u,C,-1.42),colour)
      t.g.quad(point(u,D,-1.424),s,r,point(x,B,-1.424),stone)
    }
    for(const x of [left,right]){
      const [v,z]=x===left?[b(x),a(x)]:[a(x),b(x)]
      t.g.quad(point(x,v,-1.261),point(x,v),point(x,z),point(x,z,-1.261),stone)
    }
  }
  const gutter=(x:number)=>nearCurb(x)+.168
  strip(-98,-32.54,nearCurb,gutter,pathY,true)
  strip(-98,-32.54,gutter,front,pathY,false,false)
  strip(stairsA-.451,stairsB+.451,front,()=>stairFront,landingY,false,false)
  strip(mainA,mainB,front,()=>-41.44,landingY,false,false)
  strip(mainA,mainB,()=>-41.44,()=>-35.062,landingY,false,false)
}

function returns(t:Section,world:Campus){
  for(const [start,side,R] of [[-98,-1,6.244]]){
    const make=(v:number,i:number,dy=0):XYZ=>{
      const angle=Math.PI*.5*i/17,r=R-v
      const x=start+side*Math.sin(angle)*r,z=nearCurb(start)+R-r*Math.cos(angle)
      const p=t.at(x,0,z)
      const grade=world.surface(p[0],p[2])
      const level=pathY(start,nearCurb(start)+v)
      const a=i/17,f=a*a*(3-2*a)
      p[1]=Math.max(level*(1-f)+(grade+.021)*f,grade+.017)+dy
      return p
    }
    const panel=(p:XYZ,q:XYZ,r:XYZ,s:XYZ,c:string,cap:boolean)=>{
      const f=cap?CONCRETE:0
      if(side>0)t.g.quad(p,q,r,s,c,f)
      else t.g.quad(q,p,s,r,c,f)
    }
    for(let i=0;i<17;i++){
      for(const [a,b] of [[0,.168],[.168,sidewalk]]){
        panel(make(a,i),make(b,i),make(b,i+1),make(a,i+1),a===0?stone:walk,true)
      }
      panel(make(0,i,-.87),make(0,i),make(0,i+1),make(0,i+1,-.87),stone,false)
      panel(make(sidewalk,i+1,-.77),make(sidewalk,i+1),make(sidewalk,i),make(sidewalk,i,-.77),stone,false)
    }
  }
}

function flight(t:Section){
  const count=conferenceCount
  const dx=stairsB-stairsA,run=(stairTop-stairFront)/count,rise=(floor-stairFoot)/count
  const center=(stairsA+stairsB)*.5
  t.block(stairsA-.449,stairsB+.449,stairFoot-.571,floor,stairTop,-32.811,walk,CONCRETE)
  for(let i=0;i<count;i++){
    const z=stairFront+run*i,h=stairFoot+(i+1)*rise
    t.block(stairsA,stairsB,stairFoot-.241,h-.043,z,z+run,baseboard,BUFF_BLOCK)
    t.block(stairsA,stairsB,h-.043,h,z-.024,z+run,tread,EXPOSED)
    t.box(center,h+.003,z+.018,dx-.137,.008,.054,stone)
  }
  for(const side of [-1,1]){
    const a=side<0?stairsA-.451:stairsB,b=a+.451
    const x=side<0?a:b
    t.block(a,b,stairFoot-.471,floor+.107,stairFront-.231,-33.047,straw,BUFF_BLOCK)
    t.block(a-.017,b+.017,floor+.107,floor+.217,stairFront-.231,-33.047,capstone)
    for(const h of [-6.449,-5.924])t.box(x,h,-37.052,.029,.098,5.752,'#674334',GLAZED_TILE)
    const u=side<0?stairsA+.131:stairsB-.131
    for(const [v,y] of [[stairFront-.347,stairFoot],[stairTop+.396,floor]]){
      t.post(u,y-.069,v,.024,.991,graphite,7)
      t.post(u,y,v,.059,.043,navy,7)
    }
    t.pipe([u,floor+.93,stairTop],[u,floor+.93,stairTop+.4],.032,navy,8)
    t.pipe([u,stairFoot+.93,stairFront-.349],[u,stairFoot+.93,stairFront],.032,navy,8)
    t.pipe([u,stairFoot+.93,stairFront],[u,floor+.93,stairTop],.032,navy,8)
  }
  // Three pairs of separate steel loops divide the flight. Each loop
  // returns to the paving on both landings.
  for(const mid of [center-2.193,center,center+2.193]){
    for(const x of [mid-.117,mid+.117]){
      for(const [d,a,b,y] of [[-1,stairFront-.35,stairFront,stairFoot],[1,stairTop+.409,stairTop,floor]]){
        t.post(x,y-.003,a,.029,.876,navy,8)
        t.post(x,y-.002,a,.069,.049,ink,7)
        t.pipe([x,y+.866,a],[x,y+.944,a-d*.063],.034,navy,8)
        t.pipe([x,y+.944,a-d*.063],[x,y+.944,b],.034,navy,8)
      }
      t.pipe([x,stairFoot+.944,stairFront],[x,floor+.944,stairTop],.033,navy,9)
      const z=(stairFront+stairTop)*.5
      t.post(x,(floor+stairFoot)*.5-.057,z,.026,1.019,graphite,7)
    }
    for(const [z,y] of [[stairTop+.409,floor],[stairFront-.35,stairFoot]]){
      t.box(mid,y+.713,z,.24,.035,.039,navy)
    }
  }
}

export function studentApproach(g:Batch,world:Campus){
  const t=new Section(g,studentMainGrid)
  bookCourt(t,world)
  dohenyCourt(t)
  loadingPaving(t)
  loadingRamp(t)
  loadingBank(t)
  pavement(t)
  returns(t,world)
  flight(t)
  gardenCraft(t,world)
}
