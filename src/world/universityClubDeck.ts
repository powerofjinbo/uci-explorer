import type {Section} from './construction'
import {ALUMINUM, CONCRETE, LIGHT, PERFORATED_STEEL, WOOD, shade} from './mesh'
import {bistro,entryGlass,entryHalf,entryU,gardenGlass,ivory,light,steel,trim} from './universityClubPlan'
import {
  deckEast,deckLeft,deckY,footY,frontY,going,landing,outerWalk,porchV,rise,sideV,stair,
} from './universityClubSite'

const wood='#9a8476',timber='#625349',joist='#3e3834',rail='#232321'
const paving='#cec4b2',joint='#938879'

function approach(s:Section,detail:boolean){
  const t=s.turn(entryU,0),{g,at:p}=t,w=entryHalf
  const grade=(u:number,v:number)=>frontY(v,u+entryU)
  const joints=[entryGlass,10.295,porchV,16.077,18.887,outerWalk]
  const widths=[-w,-1.145,1.145,w]
  for(let j=1;j<joints.length;j++){
    const a=joints[j-1],b=joints[j]
    const slab=(x:number,end:number,v:number,z:number,color:string)=>{
      g.quad(p(x,grade(x,v),v),p(x,grade(x,z),z),p(end,grade(end,z),z),p(end,grade(end,v),v),color,CONCRETE,end-x,z-v)
    }
    if(detail){
      for(let i=1;i<widths.length;i++){
        const x=widths[i-1],u=widths[i]
        slab(x,u-.013,a,b-.013,paving)
        slab(u-.013,u,a,b-.013,joint)
      }
      slab(-w,w,b-.013,b,joint)
    }else slab(-w,w,a,b,paving)
    for(const k of [-1,1]){
      const x=k*w
      const v=k>0?b:a,z=k>0?a:b
      g.quad(p(x,grade(x,v)-.282,v),p(x,grade(x,z)-.282,z),p(x,grade(x,z),z),p(x,grade(x,v),v),paving,CONCRETE)
    }
  }
  const h=frontY(outerWalk)-.146
  g.quad(p(-w,h,outerWalk),p(w,h,outerWalk),p(w,grade(w,outerWalk),outerWalk),
    p(-w,grade(-w,outerWalk),outerWalk),paving,CONCRETE)
  t.block(-w,w,13.529,frontY(entryGlass),entryGlass-.055,entryGlass,paving,CONCRETE)
}

// Fixed decking courses with narrow dark rebates. The floor continues into
// both recessed door sills to close the gap between the masonry piers.
function platform(s:Section,detail:boolean){
  const fill=detail?deckY-.016:deckY
  const boards=(l:number,r:number,a:number,b:number)=>{
    s.block(l,r,10.436,fill,a,b,detail?joist:wood,WOOD)
    if(!detail)return
    const n=Math.round((b-a)/.147)
    for(let j=0;j<n;j++){
      const v=a+j*(b-a)/n,z=a+(j+1)*(b-a)/n
      s.lid(l,r,v,z-.005,deckY,shade(wood,.908+.187*(j*17%23)/22),WOOD)
    }
  }
  boards(deckLeft,deckEast,stair.top,bistro.back+.316)
  boards(bistro.right,deckEast,bistro.back+.316,gardenGlass+.056)
  boards(stair.right,deckEast,sideV,stair.top)
  const t=s.turn(0,0,Math.PI)
  for(const [x,end,z] of [[deckLeft,stair.left,stair.top],[stair.right,deckEast,sideV]]){
    t.lid(-end,-x,-z-.074,-z+.018,deckY+.001,timber,WOOD)
    t.face(-end,-x,deckY-.337,deckY,-z+.017,timber,WOOD)
    if(!detail)continue
    t.face(-end,-x,11.211,deckY-.337,-z+.011,'#393430',PERFORATED_STEEL,end-x,2.29)
    for(let u=x+.052;u<end;u+=1.894)s.box(u,12.326,z-.034,.084,2.354,.071,joist,WOOD)
  }
  s.lid(deckLeft-.012,deckLeft+.082,stair.top,bistro.back,deckY+.002,timber,WOOD)
  s.turn(deckLeft,0,Math.PI/2).face(stair.top,bistro.back,deckY-.34,deckY,.012,timber,WOOD)
}

function post(s:Section,x:number,v:number,y:number,detail:boolean){
  const a=.071,h=y+1.117
  s.box(x,y+.494,v,.117,1.245,.117,trim,WOOD)
  if(!detail)return
  s.box(x,h-.011,v,.157,.034,.157,ivory,WOOD)
  const {g,at:p}=s.turn(x,v)
  for(let j=0;j<4;j++){
    const pt=(i:number)=>p(i===0||i===3?-a:a,h,i<2?a:-a)
    g.tri(pt(j),pt((j+1)%4),p(0,h+.043,0),trim)
  }
}

function guard(s:Section,a:number,b:number,v:number,detail:boolean,last:boolean,first=true){
  const n=Math.max(1,Math.round((b-a)/1.853)),d=(b-a)/n,y=deckY
  for(let j=first?0:1;j<=n;j++)if(j<n||last)post(s,a+j*d,v,y,detail)
  s.box((a+b)/2,y+1.04,v,b-a,.064,.128,ivory,WOOD)
  s.box((a+b)/2,y+.105,v,b-a,.055,.046,rail,ALUMINUM)
  if(!detail)return
  s.box((a+b)/2,y+.996,v,b-a,.041,.064,rail,ALUMINUM)
  const count=Math.round(d/.133)
  for(let i=1;i<n*count;i++){
    if(i%count===0)continue
    const x=a+i*d/count
    s.pipe([x,y+.112,v],[x,y+.997,v],.018,rail,4)
  }
}

function stairRail(s:Section,x:number,k:number,detail:boolean){
  const {bottom:a,top:b}=stair
  const y=footY+.152,h=deckY
  post(s,x,b+.072,h,detail)
  post(s,x,a-.046,footY,detail)
  s.pipe([x,y+.927,a],[x,h+.927,b],.055,rail,5)
  s.pipe([x,y+.081,a],[x,h+.081,b],.034,rail,4)
  if(!detail)return
  for(let i=1;i<23;i++){
    const v=a+(b-a)*i/23,base=y+(h-y)*i/23
    s.pipe([x,base+.071,v],[x,base+.934,v],.018,rail,4)
  }
  const u=x-.103*k
  s.pipe([u,y+.808,a],[u,h+.808,b],.029,steel,6)
  for(const [v,t] of [[a-.285,y],[b+.296,h]]){
    const z=v<a?a:b
    s.pipe([u,t+.808,z],[u,t+.808,v],.029,steel,6)
    s.pipe([u,t+.808,v],[u,t+.631,v],.029,steel,6)
    s.pipe([u,t+.631,v],[x,t+.631,z],.029,steel,6)
  }
}

function stairs(s:Section,detail:boolean){
  const {left:l,right:r,bottom:a,top:b,count}=stair,t=s.turn(0,0,Math.PI)
  s.block(landing.left,landing.right,11.544,footY,landing.v,a,paving,CONCRETE)
  s.block(l,r,11.491,footY,a,b,joist,WOOD)
  for(let i=0;i<count;i++){
    const z=a+going*i,y=footY+rise*(i+1)
    t.face(-r,-l,y-rise,y,-z,timber,WOOD)
    if(i<count-1){
      s.lid(l,r,z,z+going,y,wood,WOOD)
      for(const k of [-1,1]){
        const x=k<0?l:r
        s.turn(x,z+going/2,-k*Math.PI/2).face(-going/2,going/2,footY,y,0,joist,WOOD)
      }
    }
    if(!detail)continue
    t.face(-r,-l,y-.027,y,-z+.009,'#aa9784',ALUMINUM)
    if(i%3===1)for(const x of [l+.897,r-.897]){
      const {g,at:p}=s.turn(x,z,Math.PI)
      const pt=(n:number)=>p(.049*Math.cos(n*Math.PI/4),y-.084+.049*Math.sin(n*Math.PI/4),.012)
      for(let j=1;j<7;j++)g.tri(pt(0),pt(j),pt(j+1),light,LIGHT)
    }
  }
  stairRail(s,l,-1,detail)
  stairRail(s,r,1,detail)
}

export function clubDeck(s:Section,detail:boolean){
  approach(s,detail)
  platform(s,detail)
  stairs(s,detail)
  guard(s,deckLeft+.071,stair.left,stair.top+.072,detail,false)
  guard(s.turn(deckLeft+.071,0,Math.PI/2),stair.top+.072,bistro.back-.041,0,detail,true,false)
  guard(s,stair.right,deckEast-.061,sideV+.072,detail,true)
  guard(s.turn(stair.right,0,Math.PI/2),sideV+.072,stair.top+.072,0,detail,false,false)
}
