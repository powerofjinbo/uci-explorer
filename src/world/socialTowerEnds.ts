import type {Section} from './construction'
import {ALUMINUM,CONCRETE,LIGHT,SANDSTONE} from './mesh'
import type {XY} from './surveySites'
import {incline} from './socialDeck'
import {bay,chalk,cream,floor,grey,grout,light,ninety,pavement,plusMinus,shade,shades,white} from './socialPlan'
import {beam,core,endCap,flight,gallery as e,galleryLine,landingEdge,panelFoot,sweep,type Rib} from './socialTowerPlan'

const dark='#3a3733',paint='#e6e5dc',plate='#b9b8b0',leaf='#6b675f'

// Plan of one stair core about its own centre. The corner on the long face
// is a bevel that stops at a narrow square return; the corner facing the
// recess is a plain bevel. Both run the full height of the wall.
export function corePlan(side:number,dir:number):XY[]{
  const {ru,rv,bevel:b,return:r}=core,k=.42
  const path:XY[]=[[-ru,rv],[ru-r-b,rv],[ru-r,rv-b],[ru,rv-b],[ru,-rv+k],[ru-k,-rv],[-ru,-rv]]
  return path.map(([a,c])=>[a*side,c*dir])
}

export function coreWalls(s:Section,detail:boolean){
  for(const side of plusMinus)for(const dir of plusMinus){
    const q=s.turn(side*core.u,dir*core.v)
    q.edges(corePlan(side,dir),(t,_,length)=>{
      t.face(0,length,pavement-2.341,core.top-.13,0,length<1?chalk:white,SANDSTONE)
      if(detail&&length>4)t.face(0,length,core.top-.152,core.top-.138,.003,grout)
    })
  }
}

// Solid leaning parapets, with a slot below the handrail, close five open
// galleries at either end. The first one opens to the outside stair.
function balcony(t:Section,k:number,open:boolean,detail:boolean){
  const o=3.81*k,y=e.floors[k],w=e.half,inside=e.inner
  const lift=(line:readonly Rib[]):Rib[]=>line.map(([h,v])=>[h+o,v])
  const edge:Rib[]=[[e.soffit+o,e.back],[e.soffit+o,e.foot-.07],[e.fold+o,e.foot-.07],...lift(galleryLine)]
  const solid=edge[edge.length-1][0]
  const wall:Rib[]=[...edge,[solid,inside],[y,inside],[y,e.back]]
  const tints=[shade,white,chalk,white,white,white,chalk,cream,'#b9ae9c']
  const cut=open?-flight.near:-w
  sweep(t,cut,w,wall,white,SANDSTONE,tints)
  if(open){
    const step:Rib[]=[...edge.slice(0,3),[e.fold+o,e.foot],[15.7+o,29.85],[y,29.66],[y,e.back]]
    sweep(t,-w,cut,step,white,SANDSTONE,[shade,white,chalk,white,white,'#b9ae9c'])
    endCap(t,cut,[[y,inside],[y,29.66],[solid,e.foot-.63],[solid,inside]],-1,white)
  }
  const mid=(cut+w)/2,span=w-cut
  t.box(mid,y+e.guard-.08,29.15,span,.16,.28,chalk,SANDSTONE)
  for(const i of [-1.5,-.5,.5,1.5]){
    const u=i*bay
    if(u>cut+.2)t.box(u,(solid+y+e.guard-.16)/2,29.16,.25,y+e.guard-.16-solid+.004,.23,white)
  }
  if(open)t.box(cut+.1,(solid+y+e.guard-.16)/2,29.16,.2,y+e.guard-.16-solid+.004,.23,white)
  if(!detail)return
  // One round light hangs a little north of centre at every ceiling.
  const lamp=e.soffit+3.81*(k+1)
  t.post(.65,lamp-.09,28.57,.17,.1,grey,12)
  t.post(.65,lamp-.105,28.57,.12,.02,light,12,.12,LIGHT)
  t.block(-.46,.46,y,y+2.1,e.back,e.back+.045,leaf,ALUMINUM)
  t.box(.36,y+1.02,e.back+.08,.03,.16,.06,'#b4b3ac')
  t.box(0,y+2.13,e.back+.035,1.04,.07,.07,grey)
}

export function galleries(s:Section,detail:boolean){
  const top=shades[4]+panelFoot,w=e.half
  for(const side of plusMinus){
    const t=s.turn(0,0,-side*ninety)
    t.face(-w,w,floor,top-.6,e.back,cream,SANDSTONE)
    t.block(-w,w,floor-.07,floor,e.back-.05,28.33,'#c0b6a4',CONCRETE)
    for(let k=0;k<5;k++)balcony(t,k,side>0&&k===0,detail)
    const c=e.soffit+3.81*5,o=3.81*5
    sweep(t,-w,w,[[c,e.back],[c,e.foot-.07],[e.fold+o,e.foot-.07],[e.fold+o,e.foot],[15.7+o,29.85],
      [35.5,29.5],[36.1,29.3],[36.28,29.2],[36.36,29.05],[36.33,28.95],[35.27,28.95]],white,SANDSTONE,
    [shade,white,chalk,white,white,white,chalk,chalk,cream,cream])
    // The deck opening below the first gallery is dark in every view.
    if(detail)t.ribbon(-.92,.92,floor+.03,floor+2.35,e.back+.03,2,'#2c2e2f','#4d463e',.07)
    else t.face(-.92,.92,floor,floor+2.35,e.back+.03,dark)
  }
}

// The upper flight of the steel stair turns in beside the southeast core
// and lands on the first gallery. The lower flight belongs to the deck.
export function upperFlight(s:Section,detail:boolean){
  const f=flight,n=f.risers,a=s.turn(f.foot,0,Math.PI)
  const run=f.foot-f.head,rise=(f.high-f.low)/n,v0=-f.far,v1=-f.near
  s.block(f.foot,landingEdge+.01,f.low-.164,f.low,1.184,2.98,plate,ALUMINUM)
  if(!detail){
    incline(a,0,run,v0,v1,f.low,f.high,.24,plate,ALUMINUM)
    return
  }
  for(let k=0;k<n;k++){
    const x=k*run/n,y=f.low+(k+1)*rise
    a.block(x,x+run/n+.02,y-.045,y,v0+.05,v1-.05,plate,ALUMINUM)
    a.box(x+.02,y-.04,(v0+v1)/2,.03,.075,v1-v0-.12,paint)
  }
  for(const v of [v0+.03,v1-.03]){
    incline(a,0,run,v-.03,v+.03,f.low+.12,f.high+.12,.3,paint,ALUMINUM)
    for(const i of [0,1/3,2/3,1])a.post(run*i,f.low-.03+(f.high-f.low)*i,v,.024,1.09,paint,6)
    // Seven horizontal pipes in the photograph, closer than on the deck.
    for(let j=0;j<7;j++){
      const h=.2+j*.144
      a.pipe([0,f.low+h,v],[run,f.high+h,v],j===6?.024:.014,paint,5)
      if(v>-2)s.pipe([f.foot,f.low+h,-v],[landingEdge,f.low+h,-v],j===6?.024:.014,paint,5)
    }
  }
  s.post(33.02,floor,1.27,.045,f.low-.164-floor,paint,8)
}

// Solid parts behind the finished faces. The deck storey is two metres
// shallower than the floors above it, and the recess cuts through both.
export function body(s:Section,detail:boolean){
  const w=core.u-core.ru,h=e.half
  s.block(-w,w,pavement-1.279,floor-.4,-7.998,7.998,cream,SANDSTONE)
  s.block(-33.166,33.166,10.249,floor-.051,-9.213,9.213,cream,SANDSTONE)
  s.block(-e.back+.02,e.back-.02,floor-.1,35.27,-h-.01,h+.01,cream)
  for(const i of plusMinus){
    const f=s.turn(0,0,i>0?0:Math.PI)
    f.block(-w,w,floor-.06,beam.soffit+.02,h,6.9,cream,SANDSTONE)
    f.block(-w,w,beam.soffit+.04,35.27,h,8.835,cream,SANDSTONE)
  }
  if(detail)for(const side of plusMinus)for(const i of plusMinus){
    s.block(side>0?w-.02:-w,side>0?w:-w+.02,floor,beam.soffit,i>0?6.9:-9.18,i>0?9.18:-6.9,cream)
  }
}
