import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,CONCRETE,FORMED,GLASS,GRANITE,LIGHT,PLINTH_BLOCK,type Tint} from './mesh'
import type {XY} from './surveySites'
import {arcEnd,arcStart,awning,blade,bladeTop,coping,drum,eave,ground,halfLandings,hub,levels,northEast,
  officeCap,polar,rim,stair,storefront,terrace} from './naturalPlan'
import {bronze,concrete,oxblood,panel,pane,run,sash,slate,steel} from './naturalFacade'
import {storeEnd,storeStart,upperNorth} from './naturalWings'

// A solid ring segment, with a separate finish on its walking surface.
export function sector(s:Section,r0:number,r1:number,from:number,to:number,y:number,top:number,c:Tint,m=0,n=1,
  floor:Tint=c,fm=m) {
  const a=Math.min(from,to),b=Math.max(from,to),p=s.at,g=s.g
  const q=(r:number,t:number,h:number)=>{const [u,v]=polar(r,t);return p(u,h,v)}
  for(let i=0;i<n;i++){
    const k=a+(b-a)*i/n,l=a+(b-a)*(i+1)/n
    g.quad(q(r0,k,top),q(r0,l,top),q(r1,l,top),q(r1,k,top),floor,fm)
    g.quad(q(r1,k,y),q(r1,l,y),q(r0,l,y),q(r0,k,y),c,m)
    g.quad(q(r1,k,y),q(r1,k,top),q(r1,l,top),q(r1,l,y),c,m,-1,-1)
    g.quad(q(r0,l,y),q(r0,l,top),q(r0,k,top),q(r0,k,y),c,m,-1,-1)
  }
  g.quad(q(r1,b,y),q(r1,b,top),q(r0,b,top),q(r0,b,y),c,m,-1,-1)
  g.quad(q(r0,a,y),q(r0,a,top),q(r1,a,top),q(r1,a,y),c,m,-1,-1)
}
const radial=(s:Section,t:number)=>s.turn(...hub,t*Math.PI/180)

// Mullions repeat every 5.7 degrees. The doors occupy two of these lights.
export const module=5.7
export const mullions=[arcStart,...Array.from({length:16},(_,i)=>module*(1-i)),arcEnd]
export const doorFrom=-3*module,doorTo=-5*module

function drumWall(s:Section,detail:boolean,text?:Inscriptions) {
  for(let i=0;i<mullions.length-1;i++){
    const from=mullions[i],to=mullions[i+1]
    run(s,polar(drum,from),polar(drum,to),(t,d)=>{
      const door=from<doorFrom+.1&&from>doorTo+.1
      // Lobby: a low rail, tall lights and a transom at the door head.
      t.face(0,d,ground-.7,ground+.05,0,'#77726a')
      if(door)entrance(t,d,i%2===1,detail)
      else{
        t.face(0,d,ground+.05,15.12,0,pane,GLASS,1)
        if(detail)for(const y of [12.72,14.62])t.box(d/2,y,.018,d,.06,.075,'#a5a7a2',ALUMINUM)
      }
      for(let k=1;k<5;k++){
        const y=levels[k],low=y-.88,high=k===4?coping:y+.09
        t.face(0,d,k===1?15.12:low,high,.02,panel,ALUMINUM,-1,-1)
        if(k<4){
          t.face(0,d,y+.09,levels[k+1]-.88,0,pane,GLASS,1)
          if(detail)for(const h of [y+.94,y+2.84])t.box(d/2,h,.018,d,.045,.075,'#6b6e6c',ALUMINUM)
        }
        if(detail){
          t.box(d/2,high,.03,d+.012,.05,.09,'#787f7e',ALUMINUM)
          t.box(d/2,k===1?15.12:low,.03,d+.012,.05,.09,'#787f7e',ALUMINUM)
        }
      }
      if(detail)t.box(0,(ground+terrace)/2,.018,.05,terrace-ground,.082,'#4e5150',ALUMINUM)
      t.g.quad(t.at(0,coping+.03,-.34),t.at(0,coping+.03,.07),t.at(d,coping+.03,.07),t.at(d,coping+.03,-.34),'#c6c7c0')
      t.face(0,d,terrace,coping+.03,.07,panel,ALUMINUM,-1,-1)
    })
    // Inner face of the terrace upstand.
    run(s,polar(drum-.34,to),polar(drum-.34,from),(t,d)=>t.face(0,d,terrace,coping+.03,0,panel,ALUMINUM))
  }
  if(detail)rail(s,mullions.filter((_,i)=>i%2===0).map(t=>polar(drum-.12,t)),()=>coping+.03,.36,1)
  if(text){
    const [u,v]=polar(drum+.12,-6.4)
    text.put(s.at(u,13.73,v),s.grid.angle+(-6.4-90)*Math.PI/180,'NATURAL SCIENCES II',1.92,.135,'#eef0ea')
  }
}
function entrance(t:Section,d:number,left:boolean,detail:boolean) {
  const top=14.55
  t.face(0,d,ground+.04,top,-.05,'#5b6d74',GLASS,1)
  t.face(0,d,top,15.12,-.02,pane,GLASS,1)
  if(!detail)return
  const c='#b1b5b2'
  for(const u of [.07,d-.07])t.box(u,(ground+top)/2,.01,.13,top-ground,.12,c,ALUMINUM)
  for(const [y,h] of [[ground+.14,.24],[ground+1.02,.1],[top-.09,.18]])t.box(d/2,y,.01,d-.2,h,.1,c,ALUMINUM)
  t.box(d/2,top+.07,.05,d,.13,.2,c,ALUMINUM)
  const u=left?d-.19:.19
  t.pipe([u,ground+.78,.13],[u,ground+1.42,.13],.018,steel)
}
// The steel and glass awning runs only as far as the first stair landing.
function entryAwning(s:Section,detail:boolean) {
  const start=7.6,end=-32.6,n=7,p=s.at
  for(let i=0;i<n;i++){
    const a=start+(end-start)*i/n+.12,b=start+(end-start)*(i+1)/n-.12
    const q=(r:number,t:number,y:number)=>{const [u,v]=polar(r,t);return p(u,y,v)}
    const y0=16.24,y1=16.44
    s.g.quad(q(drum+.12,b,y0),q(drum+.12,a,y0),q(awning,a,y1),q(awning,b,y1),'#83a59c')
    s.g.quad(q(awning,b,y1-.03),q(awning,a,y1-.03),q(drum+.12,a,y0-.03),q(drum+.12,b,y0-.03),'#5c7b73')
    s.g.quad(q(awning,a,y1-.13),q(awning,b,y1-.13),q(awning,b,y1),q(awning,a,y1),'#a9b1ac')
    s.g.quad(q(awning,a,y1-.13),q(awning,a,y1),q(awning,b,y1),q(awning,b,y1-.13),'#a9b1ac')
  }
  if(!detail)return
  for(let i=0;i<=n;i++){
    const t=radial(s,start+(end-start)*i/n)
    t.pipe([drum,15.72,0],[awning-.18,16.27,0],.045,'#6d736f')
    t.pipe([drum,16.14,0],[awning-.05,16.34,0],.036,'#6d736f')
  }
  sector(s,awning-1.05,awning-.98,end,start,16.17,16.28,'#6d736f',ALUMINUM,n)
  sector(s,drum,drum+.36,end,arcStart-1,15.12,15.5,concrete,FORMED,n)
}

// Stainless posts, a rounded top rail and horizontal cables.
export function rail(s:Section,points:XY[],y:(i:number)=>number,h=1.07,cables=6) {
  points.forEach(([u,v],i)=>{
    s.box(u,y(i)+h/2,v,.05,h,.05,steel,ALUMINUM)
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
function flight(s:Section,r0:number,r1:number,from:number,to:number,y:number) {
  const risers=14,rise=2.286/risers,n=risers-1
  for(let i=0;i<n;i++){
    const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n,top=y+(i+1)*rise
    sector(s,r0,r1,a,b,top-.36,top,concrete,FORMED,1,pave,CONCRETE)
  }
}
export function outdoorStair(s:Section,detail:boolean) {
  const {start,step,edge,spring,far,end,split,outer,inner}=stair
  const lane=blade[0]-.08
  for(const y of levels.slice(1)){
    sector(s,drum,split,spring,start,y-.7,y,concrete,FORMED,5,pave,CONCRETE)
    sector(s,split,outer,edge,step,y-.35,y,concrete,FORMED,2,pave,CONCRETE)
    sector(s,split,lane,spring,edge,y-.35,y,concrete,FORMED,1,pave,CONCRETE)
    if(!detail)continue
    rail(s,[...[drum+.1,11.1,12.9,split-.07].map(r=>polar(r,start-.35)),
      ...[-40.9,-44.2,step+.1].map(t=>polar(split-.07,t)),polar(outer-.07,step-.3),
      ...[-51.8,edge+.15].map(t=>polar(outer-.07,t))],()=>y)
    // Recessed lamps in the dark timber soffits below each landing.
    sector(s,drum+.45,split-.45,spring+1,start-2,y-.715,y-.695,'#574539',0,4)
    for(const t of [-42,-46,-50])sector(s,12.02,12.2,t-.4,t+.4,y-.735,y-.712,'#fff0d2',LIGHT)
  }
  levels.slice(0,4).forEach((y,i)=>{
    const half=halfLandings[i]
    flight(s,inner,split-.07,spring,far,y)
    flight(s,split+.07,lane,far,spring,half)
    sector(s,inner,outer,end,far,half-.35,half,concrete,FORMED,3,pave,CONCRETE)
    if(!detail)return
    const m=5,on=(k:number)=>spring+(far-spring)*k/m
    const ks=Array.from({length:m+1},(_,k)=>k)
    rail(s,ks.map(k=>polar(inner+.06,on(k))),k=>y+2.286*k/m+.04)
    rail(s,ks.map(k=>polar(split,on(k))),k=>y+2.286*k/m+.04,1.07,3)
    rail(s,ks.map(k=>polar(split,on(k))),k=>half+2.286*(1-k/m)+.04,1.07,3)
    rail(s,[...[far-.6,-79.9,-84.2,end+.25].map(t=>polar(outer-.07,t)),
      ...[15.1,inner+.07].map(r=>polar(r,end+.25)),...[-84.2,-79.9,far].map(t=>polar(inner+.07,t))],()=>half)
  })
  // Concrete columns carry both landing ends and the canopy above.
  // A darker post beside the doors stops below the third-floor landing.
  const post=radial(s,start-1.3),under=levels[2]-.7
  post.box(drum+.32,(10.4+under)/2,0,.36,under-10.4,.42,'#4d453e',ALUMINUM)
  for(const [r,t] of [[split,spring-.2],[split,far-.9]]){
    const q=radial(s,t),top=33.2
    q.box(r,(10.4+top)/2,0,.52,top-10.4,.56,concrete,FORMED)
    if(detail&&t> -70)for(const y of levels.slice(1))for(const z of [-.14,.14])
      q.box(r-.3,y+1.9,z,.07,1.32,.09,'#ffe9bd',LIGHT)
  }
}
// The curved granite blade has a single vertical slot across all storeys.
export const slot=[-61.6,-64.3] as const
function graniteBlade(s:Section,detail:boolean) {
  const [a,b]=blade,last=-76.2,c='#97837d'
  sector(s,a,b,slot[0],stair.edge,10.4,bladeTop,c,GRANITE,3)
  sector(s,a,b,last,slot[1],10.4,bladeTop,c,GRANITE,5)
  sector(s,a,b,slot[1],slot[0],29.8,bladeTop,c,GRANITE,1)
  sector(s,a,b,slot[1],slot[0],10.4,12.7,c,GRANITE,1)
  sector(s,a-.04,b+.04,last-.15,stair.edge+.15,bladeTop,bladeTop+.1,'#bcb0a4',0,9)
  if(!detail)return
  for(let i=0;i<4;i++)sector(s,a+.16,b-.16,slot[1],slot[0],28.45-i*4.572,28.68-i*4.572,concrete,FORMED)
  for(let y=12.42;y<bladeTop;y+=1.143){
    sector(s,b,b+.003,slot[0],stair.edge,y-.006,y+.006,'#654845',0,3)
    sector(s,b,b+.003,last,slot[1],y-.006,y+.006,'#654845',0,5)
  }
}

// A flat copper canopy follows the terrace, widens over the stair and
// tapers towards the laboratories.
export const canopyTop=33.95,canopyStep=-37.3,canopyWest=20.6,stripWest=2.35
export const stripFront=(u:number)=>-19.55+.149*(u-stripWest)
const rimEnd=Math.acos((canopyWest-hub[0])/rim)*-180/Math.PI
const copper='#4b3a33',rimTint='#87807a',glassTop='#a5c8d2'
function canopy(s:Section,detail:boolean) {
  const p=s.at,g=s.g,low=canopyTop-.22
  const eaveStart=8.6,r0=storefront+.18
  const sweep=(r:number,edge:number,from:number,to:number,n:number)=>{
    for(let i=0;i<n;i++){
      const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n
      // Translucent field, metal rim and a two-step copper fascia.
      sector(s,r,edge-.42,b,a,low+.1,canopyTop-.03,'#51413a',0,1,glassTop,ALUMINUM)
    }
    sector(s,edge-.42,edge,to,from,low,canopyTop,copper,ALUMINUM,n,rimTint)
    sector(s,edge-.62,edge-.2,to,from,canopyTop-.86,low,copper,ALUMINUM,n)
  }
  sweep(r0,eave,eaveStart,canopyStep,8)
  sweep(r0,rim,canopyStep,rimEnd,9)
  // Radial edge between the shallow and the deep part of the canopy.
  const edge=radial(s,canopyStep)
  edge.box((eave+rim)/2-.1,(low+canopyTop)/2,.02,rim-eave+.2,canopyTop-low,.42,copper,ALUMINUM)
  edge.box((eave+rim)/2-.3,(low+canopyTop-.86)/2,-.12,rim-eave-.4,.64,.3,copper,ALUMINUM)
  // Long tapered strip above the fifth-floor terrace.
  const zw=stripFront(stripWest),ze=stripFront(canopyWest)
  g.quad(p(stripWest,canopyTop,zw),p(stripWest,canopyTop,upperNorth),p(canopyWest,canopyTop,upperNorth),
    p(canopyWest,canopyTop,ze),glassTop,ALUMINUM)
  g.quad(p(canopyWest,low,ze),p(canopyWest,low,upperNorth),p(stripWest,low,upperNorth),p(stripWest,low,zw),'#51413a')
  run(s,[canopyWest,ze],[stripWest,zw],(t,d)=>{
    t.box(d/2,(low+canopyTop)/2+.01,-.2,d,canopyTop-low,.42,copper,ALUMINUM)
    t.lid(0,d,-.41,.012,canopyTop+.022,rimTint)
    t.box(d/2,canopyTop-.54,-.42,d,.64,.3,copper,ALUMINUM)
  })
  s.box(stripWest+.2,canopyTop-.1,(zw+upperNorth)/2,.42,.24,upperNorth-zw,copper,ALUMINUM)
  const rv=-Math.sqrt(rim**2-(canopyWest-hub[0])**2)+hub[1]
  s.box(canopyWest+.02,canopyTop-.42,(rv+ze)/2,.42,.86,ze-rv+.1,copper,ALUMINUM)
  if(!detail)return
  // Exposed rafters and roof lights seen from the forecourt.
  const beam=canopyTop-.52
  for(let i=0;i<=17;i++){
    const t=eaveStart-.6+(rimEnd+1-eaveStart)*i/17,deep=t<canopyStep-1
    const q=radial(s,t),end=(deep?rim:eave)-.5
    q.box((r0+end)/2,beam,0,end-r0,.56,.19,copper,ALUMINUM)
    if(i===17)continue
    const mid=t+(rimEnd+1-eaveStart)/34
    for(const r of deep?[9.6,12.3,14.9]:[9.55])
      sector(s,r-.33,r+.33,mid-1.95,mid+1.95,low+.06,low+.092,'#e3eff5',LIGHT)
  }
  for(const r of [11.0,13.6])sector(s,r-.09,r+.09,rimEnd+1,canopyStep-.6,beam-.26,beam+.28,copper,ALUMINUM,8)
  for(let u=stripWest+1.1;u<canopyWest-.3;u+=1.216){
    const front=stripFront(u)+.4
    s.box(u,beam+.06,(front+upperNorth)/2,.16,.44,upperNorth-front,copper,ALUMINUM)
    s.box(u+.6,low-.008,(front+upperNorth)/2,.5,.02,.55,'#d5e6ee',LIGHT)
  }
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
export function tower(s:Section,detail:boolean,text?:Inscriptions) {
  drumWall(s,detail,text)
  entryAwning(s,detail)
  outdoorStair(s,detail)
  graniteBlade(s,detail)
  terraceFront(s,detail)
  canopy(s,detail)
  if(detail)landingDoors(s)
}
// Pairs of timber-framed doors open directly from the lobby bridges.
function landingDoors(s:Section) {
  for(const y of levels.slice(1,4))
    run(s,polar(drum,mullions[9]),polar(drum,mullions[11]),(t,d)=>{
      t.box(d/2,y+1.21,.02,d-.1,2.42,.12,oxblood,ALUMINUM)
      for(const u of [.1,d/2+.03]){
        t.box(u+(d-.26)/4,y+1.17,.09,(d-.26)/2,2.3,.05,'#aa8661',ALUMINUM)
        t.face(u+.13,u+(d-.26)/2-.13,y+.28,y+2.16,.117,pane,GLASS,1)
      }
    })
}
