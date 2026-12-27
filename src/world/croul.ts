import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,LIGHT,PLINTH_BLOCK,SANDED,type Batch} from './mesh'
import {croulGrid} from './surveySites'
import {course,crowns,east,eastBay,eastPier,ledge,namePier,north,plinth,sill2,slotU,slotV,south,southBay,
  soffit,stairTower as tower,west,westBay,type Crown} from './croulPlan'
import {cast,concrete,grid,jambs,masonry,overhang,ribbon,tan,type Bay} from './croulWall'
import {croulPiers,inscription,stairTower} from './croulPiers'
import {curtainWall} from './croulGlass'
import {croulLobby} from './croulLobby'
import {croulRoof} from './croulRoof'

const quarter=Math.PI/2
// Second-floor parapet over the gaps on both sides of the round tower.
const lower=ledge+.2

function southFront(s:Section,detail:boolean){
  const {start,step,w,lights}=southBay,end=namePier.a-west
  const bays:Bay[]=[0,1,2,3,4].map(i=>{
    const a=start+step*i-west
    return i===4?{a,b:end-.02,lights:3}:{a,b:a+w,lights}
  })
  masonry(s.turn(west,south),end,bays,detail)
}

function westFront(s:Section,detail:boolean){
  const t=s.turn(west,tower.d,quarter),{start,step,w,lights}=westBay
  const bays:Bay[]=[0,1,2,3].map(i=>{
    const a=start-step*i-tower.d
    return i===1?{a,b:a+w,lights,low:'door',leaf:[a+.02,a+2.03]}:{a,b:a+w,lights,low:'blank'}
  })
  bays.push({a:.135,b:1.848,lights:2,low:'door',leaf:[.16,1.43]})
  masonry(t,south-tower.d,bays,detail)
  masonry(s.turn(west,north,quarter),tower.v-north,
    [1.2,5.36].map(a=>({a,b:a+w,lights})),detail)
  if(!detail)return
  const centre=start+w/2-tower.d
  // A control joint divides the recessed panel behind the name.
  t.face(centre-.004,centre+.004,plinth,sill2-.14,-.2025,'#837868')
  inscription(t.turn(centre),'JOHN V. CROUL HALL',2.499,18.31,.18,-.199)
  t.box(1.98,16.5,.05,.22,.36,.08,'#8d8f8b',ALUMINUM)
  t.box(13.93,17.4,-.17,.1,.13,.07,'#a5382e',ALUMINUM)
}

// No clear ground-level photograph shows the north elevation. Laser wall
// returns fix its plane; the opening rhythm repeats the south facade.
function northFront(s:Section,detail:boolean){
  const t=s.turn(east,north,Math.PI),{start,step,w,lights}=southBay
  const at=(a:number,b:number,n=lights):Bay=>({a:east-b,b:east-a,lights:n})
  const bays=[0,1,2,3,4].map(k=>at(start+k*step,start+k*step+w))
  bays.push({...at(8.72,10.68,2),low:'door',leaf:[east-10.6,east-8.8]})
  bays.push(at(11.4,14.15,3),at(16,19.65),at(21.6,25.25))
  masonry(t,east-west,bays,detail,undefined,lower)
}

function eastFront(s:Section,detail:boolean){
  const {start,step,w,lights}=eastBay
  const t=s.turn(east,slotV,-quarter)
  const bays=[0,1,2].map(k=>({a:slotV-start-step*k-w,b:slotV-start-step*k,lights,deep:.74}))
  masonry(t,slotV-north,bays,detail,undefined,lower)
  masonry(s.turn(slotU,slotV),east-slotU,[],detail,undefined,lower)
  const inner=s.turn(slotU,eastPier.v,-quarter)
  masonry(inner,eastPier.v-slotV,[{a:.5,b:2.6,lights:2}],detail)
}

function topFloor(s:Section,c:Crown,detail:boolean){
  const [a,b]=c.inner,t=s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]))
  const w=Math.hypot(b[0]-a[0],b[1]-a[1])
  overhang(s,c.inner,c.outer,detail)
  // The masonry of the upper storey continues down past the low terraces.
  if(!['south','west','west end'].includes(c.id))
    t.face(0,w,ledge-.04,course-.1,0,tan,PLINTH_BLOCK,w,1.2)
  if(c.id==='east'||c.id==='chamfer'){
    const [l,r]=c.id==='east'?[1.05,3.5]:[.42,2.3],lo=course+.03,hi=soffit-.12
    t.face(0,l,lo,soffit,0,tan,PLINTH_BLOCK,l,1.8)
    t.face(r,w,lo,soffit,0,tan,PLINTH_BLOCK,w-r,1.8)
    t.face(l,r,hi,soffit+.01,0,tan,PLINTH_BLOCK,r-l,.2)
    jambs(t,l,r,lo,hi,0,-.2,tan)
    grid(t,l,r,lo,hi,-.2,c.id==='east'?3:2,detail)
    t.box(w/2,course-.045,-.03,w+.1,.15,.21,cast,SANDED)
    return
  }
  let posts:number[]=[]
  if(c.id==='south')posts=Array.from({length:8},(_,i)=>3.603+3.1035*i)
  else if(c.id==='west')posts=[2.9,7.07,11.23,15.39].map(v=>v-tower.d)
  else if(c.id==='west end')posts=[4.35]
  else if(c.id==='north')posts=Array.from({length:11},(_,i)=>w-3.603-3.1035*(10-i))
  else if(c.id==='north end')posts=[3.15]
  ribbon(t,w,posts,detail,[c.id==='south'||c.id==='west end'||c.id==='north end',c.id==='west'||c.id==='north'])
}

function terraceCurbs(s:Section){
  for(const [a,b] of [[[20.2,north],[14.55,north]],[[east,slotV],[east,-9.29]]]){
    const t=s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),w=Math.hypot(b[0]-a[0],b[1]-a[1])
    t.box(w/2,lower+.02,-.12,w,.07,.32,cast,SANDED)
    t.block(0,w,ledge-.05,lower,-.24,-.012,concrete,SANDED)
  }
}

export function croul(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,croulGrid),detail=!!text
  southFront(s,detail)
  westFront(s,detail)
  northFront(s,detail)
  eastFront(s,detail)
  for(const c of crowns)topFloor(s,c,detail)
  terraceCurbs(s)
  croulPiers(s,detail)
  stairTower(s,detail)
  // Draw the inner guard glass before the outer curtain wall.
  if(film)croulLobby(s,film)
  curtainWall(s,film?new Section(film,croulGrid):undefined)
  croulRoof(s,detail)
  if(!detail)return
  // Recessed downlights beneath the south overhang.
  for(let u=west+2;u<namePier.a-1;u+=6.207)s.box(u,soffit+.03,south+.7,.19,.02,.19,'#fff0d4',LIGHT)
}
