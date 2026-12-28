import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,CONCRETE,FORMED,GLASS,GRANITE,LIGHT,PLINTH_BLOCK,WOOD,type Batch} from './mesh'
import type {XY} from './surveySites'
import {arcStart,awning,blade,bladeTop,coping,curtainAngles,drum,entryPanes,halfLandings,hub,landingPanes,landingTable,levels,moduleAngle,northEast,
  officeCap,polar,stair,stairLane as lane,storefront,terrace} from './naturalPlan'
import {bronze,concrete,pane,run,sash,slate,steel} from './naturalFacade'
import {canopy} from './naturalTwoCanopy'
import {castFlight,sector} from './naturalTwoFlights'
import {downlight} from './naturalTwoLobby'
import {glassAwning,rotunda} from './naturalTwoCurtain'
import {storeEnd,storeStart} from './naturalWings'

export {canopyTop,canopyStep,canopyWest,stripWest,stripFront} from './naturalTwoCanopy'
export {sector} from './naturalTwoFlights'

const radial=(s:Section,t:number)=>s.turn(...hub,t*Math.PI/180)

export const module=moduleAngle,mullions=curtainAngles
export const doorFrom=curtainAngles[entryPanes[0]],doorTo=curtainAngles[entryPanes[1]]

// Stainless posts, a rounded top rail and horizontal cables.
export function rail(s:Section,points:XY[],y:(i:number)=>number,h=1.07,cables=6) {
  points.forEach(([u,v],i)=>{
    if(cables>7){
      s.post(u,y(i),v,.032,h,steel,8,.032,ALUMINUM)
      s.post(u,y(i),v,.063,.081,'#858885',8,.053,ALUMINUM)
    }else s.box(u,y(i)+h/2,v,.05,h,.05,steel,ALUMINUM)
    if(!i)return
    const [a,b]=points[i-1]
    s.pipe([a,y(i-1)+h,b],[u,y(i)+h,v],.028,steel,6)
    for(let j=1;j<cables;j++){
      const k=.08+(h-.14)*j/cables
      s.pipe([a,y(i-1)+k,b],[u,y(i)+k,v],.0065,'#9a9d9a',3)
    }
  })
}
const pave='#a9a398'
function soffit(s:Section,y:number) {
  const {spring,start,split,step,outer,edge}=stair
  const wood=['#47362d','#4e3a30','#4a382f','#503e31']
  const strip=(lo:number,hi:number,from:number,to:number,h:number,n:number)=>{
    const at=(r:number,a:number)=>{
      const [u,v]=polar(r,a)
      return s.at(u,h,v)
    }
    // Planks follow the radial grid. A shallow shadow joint remains
    // between the boards and the pale rim of the concrete landing.
    for(let i=0;i<n;i++){
      const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n
      s.g.quad(at(lo,a),at(hi,a),at(hi,a+.025),at(lo,a+.025),'#2f241f')
      s.g.quad(at(lo,a+.025),at(hi,a+.025),at(hi,b),at(lo,b),wood[i%wood.length],WOOD)
    }
  }
  strip(drum+.196,split-.177,spring+.58,start-.67,y-.713,19)
  strip(split+.072,outer-.138,edge+.42,step-.42,y-.363,9)
  for(const r of [10.782,11.935,13.088]){
    const [u,v]=polar(r,-48.95)
    downlight(s,u,v,y-.744,.091)
  }
}

// Paired light boxes flank the leading corner of the stair pier. Each
// one returns onto a separate face so it reads from both approaches.
function pier(s:Section,r:number,t:number,detail:boolean) {
  const p=radial(s,t),top=33.17,lip='#71635a'
  p.box(r,(10.4+top)/2,0,.52,top-10.4,.56,'#8c8075',FORMED)
  if(!detail)return
  for(const y of levels.slice(0,4)){
    p.box(r,y+3.747,0,.622,.26,.68,lip,FORMED)
    if(t< -70)continue
    const h=y+1.97
    p.box(r+.122,h,.315,.151,1.228,.078,bronze,ALUMINUM)
    p.box(r+.122,h,.361,.073,1.088,.036,'#ffe9bd',LIGHT)
    p.box(r+.299,h,.123,.078,1.228,.151,bronze,ALUMINUM)
    p.box(r+.345,h,.123,.036,1.088,.073,'#ffe9bd',LIGHT)
  }
}

function terraceTable(s:Section) {
  const [u,v]=landingTable,y=levels[3],c='#4c4944'
  s.post(u,y,v,.256,.046,c,12,.17,ALUMINUM)
  s.post(u,y+.04,v,.067,.689,c,10,.052,ALUMINUM)
  s.post(u,y+.71,v,.386,.056,c,20,.386,ALUMINUM)
  for(const a of [-.4,1.8]){
    const x=u+.551*Math.cos(a),z=v+.551*Math.sin(a)
    s.post(x,y+.428,z,.186,.039,c,12,.186,ALUMINUM)
    for(const dx of [-.114,.114])for(const dz of [-.114,.114])
      s.pipe([x+dx,y,z+dz],[x+dx*.84,y+.43,z+dz*.84],.013,steel,5)
  }
}

export function outdoorStair(s:Section,detail:boolean) {
  const {start,step,edge,spring,far,end,split,outer,inner}=stair
  const flight=(r0:number,r1:number,from:number,to:number,y:number)=>castFlight(s,t=>{
    const a=from+(to-from)*t
    return [polar(r0,a),polar(r1,a)]
  },y,detail)
  for(const y of levels.slice(1)){
    sector(s,drum,split,spring,start,y-.7,y,concrete,FORMED,5,pave,CONCRETE)
    sector(s,split,outer,edge,step,y-.35,y,concrete,FORMED,2,pave,CONCRETE)
    sector(s,split,lane,spring,edge,y-.35,y,concrete,FORMED,1,pave,CONCRETE)
    if(!detail)continue
    rail(s,[...[drum+.1,11.1,12.9,split-.07].map(r=>polar(r,start-.35)),
      ...[-40.9,-44.2,step+.1].map(t=>polar(split-.07,t)),polar(outer-.07,step-.3),
      ...[-51.8,edge+.15].map(t=>polar(outer-.07,t))],()=>y,1.07,9)
    soffit(s,y)
  }
  if(detail)terraceTable(s)
  levels.slice(0,4).forEach((y,i)=>{
    const half=halfLandings[i]
    flight(inner,split-.07,spring,far,y)
    flight(split+.07,lane,far,spring,half)
    sector(s,inner,outer,end,far,half-.35,half,concrete,FORMED,3,pave,CONCRETE)
    if(!detail)return
    const m=5,on=(k:number)=>spring+(far-spring)*k/m
    const ks=Array.from({length:m+1},(_,k)=>k)
    rail(s,ks.map(k=>polar(inner+.06,on(k))),k=>y+2.286*k/m+.04)
    rail(s,ks.map(k=>polar(split-.036,on(k))),k=>y+2.286*k/m+.04,1.07,3)
    rail(s,ks.map(k=>polar(split+.036,on(k))),k=>half+2.286*(1-k/m)+.04,1.07,3)
    rail(s,[...[far-.6,-79.9,-84.2,end+.25].map(t=>polar(outer-.07,t)),
      ...[15.1,inner+.07].map(r=>polar(r,end+.25)),...[-84.2,-79.9,far].map(t=>polar(inner+.07,t))],()=>half)
  })
  // Concrete columns carry both landing ends and the canopy above.
  // A darker post beside the doors stops below the third-floor landing.
  const post=radial(s,start-1.3),under=levels[2]-.7
  post.box(drum+.32,(10.4+under)/2,0,.36,under-10.4,.42,'#4d453e',ALUMINUM)
  pier(s,split,spring-.2,detail)
  pier(s,split,far-.9,detail)
}
// The curved granite blade has a single vertical slot across all storeys.
export const slot=[-61.6,-64.3] as const
function graniteBlade(s:Section,detail:boolean) {
  const [a,b]=blade,last=-76.2,c='#876f69'
  sector(s,a,b,slot[0],stair.edge,10.4,bladeTop,c,GRANITE,3)
  sector(s,a,b,last,slot[1],10.4,bladeTop,c,GRANITE,5)
  sector(s,a,b,slot[1],slot[0],29.8,bladeTop,c,GRANITE,1)
  sector(s,a,b,slot[1],slot[0],10.4,12.7,c,GRANITE,1)
  sector(s,a-.04,b+.04,last-.15,stair.edge+.15,bladeTop,bladeTop+.1,'#bcb0a4',0,9)
  if(!detail)return
  for(let i=0;i<4;i++)sector(s,a+.16,b-.16,slot[1],slot[0],28.45-i*4.572,28.68-i*4.572,concrete,FORMED)
  // Fit each panel to the chord of its structural backing. A recessed
  // joint separates the courses without filling the slot in the blade.
  const panels=(high:number,low:number,n:number)=>{
    for(let i=0;i<n;i++){
      const k=high+(low-high)*i/n,l=high+(low-high)*(i+1)/n
      run(s,polar(b,k),polar(b,l),(t,d)=>{
        t.face(d-.012,d,10.4,bladeTop,.003,'#604d48')
        for(let j=0;j<19;j++){
          const y=10.134+j*1.143,top=Math.min(y+1.143,bladeTop)
          const tone=['#896f6a','#89726a','#836d68','#8c756f'][(i+3*j)%4]
          t.face(0,d-.012,Math.max(y,10.4),top-.012,.008,tone,GRANITE)
          t.face(0,d-.012,top-.012,top,.003,'#634944')
        }
      })
    }
  }
  panels(stair.edge,slot[0],3)
  panels(slot[1],last,5)
}

function terraceFront(s:Section,detail:boolean) {
  const n=16
  for(let i=0;i<n;i++){
    const a=storeStart+(storeEnd-storeStart)*i/n,b=storeStart+(storeEnd-storeStart)*(i+1)/n
    run(s,polar(storefront,a),polar(storefront,b),(t,d)=>{
      sash(t,0,d,terrace+.05,32.92,0,[1],detail,bronze)
      t.face(0,d,terrace-.02,terrace+.05,.02,bronze)
      t.face(0,d,32.92,officeCap,0,slate,PLINTH_BLOCK,-1,-1)
      t.box(d/2,officeCap-.03,-.13,d+.03,.09,.34,'#716762')
      if(detail&&i===1){
        t.box(d/2,terrace+1.15,.03,d-.08,2.24,.07,'#a5805a',ALUMINUM)
        t.face(.17,d-.17,terrace+.3,terrace+2.12,.07,pane,GLASS,1)
      }
    })
  }
  if(!detail)return
  // Vertical light at the end of the slate wall beside the terrace.
  run(s,[31,northEast(31)],[29.4,northEast(29.4)],(t,d)=>
    t.box(d-.32,31.98,.05,.1,1.5,.09,'#fff0d2',LIGHT))
}
export function tower(s:Section,detail:boolean,text?:Inscriptions,film?:Batch) {
  rotunda(s,detail,text,film)
  if(detail)for(const arc of [mullions.slice(0,landingPanes[0]+1),mullions.slice(landingPanes[1])])
    rail(s,arc.filter((_,i)=>i%2===0).map(t=>polar(drum-.12,t)),()=>coping+.028,.36,1)
  glassAwning(s,detail,film)
  sector(s,awning-1.04,awning-.946,doorTo-module,arcStart-.361,16.16,16.297,'#676e68',ALUMINUM,8)
  sector(s,drum+.04,drum+.364,doorTo-module,arcStart-.361,15.138,15.513,concrete,FORMED,8)
  outdoorStair(s,detail)
  graniteBlade(s,detail)
  terraceFront(s,detail)
  canopy(s,detail,film)
}
