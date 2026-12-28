import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {ALUMINUM,CONCRETE,FORMED,LOUVER,ROOF,SOLAR,type Tint} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {annex,annexEdge as edge,annexStairPlan,annexV,court,halfLandings,halfRise,labRoof,levels,officeRoof,officeWest,penthouse,screen,
  solarRows} from './naturalPlan'
import {concrete,run,steel} from './naturalFacade'
import {membrane,pads} from './naturalWings'
import {castFlight} from './naturalTwoFlights'
import {rail} from './naturalTower'

// A horizontal slab over any simple plan, including its underside.
export function slab(s:Section,p:XY[],y:number,top:number,c:Tint,finish:number,roof:Tint,rm:number) {
  s.g.cap(outlineAt(s.grid,p),[],top,roof,rm)
  const at=p.map(([u,v])=>s.at(u,y,v))
  for(const [a,b,d] of ShapeUtils.triangulateShape(p.map(q=>new Vector2(...q)),[]))s.g.tri(at[a],at[b],at[d],c,finish)
  s.edges(p,(t,_i,d)=>t.face(0,d,y,top,0,c,finish,-1,-1))
}
function plant(s:Section,detail:boolean) {
  const {a,b,v,front,top}=penthouse,[x,y]=[-35.65,labRoof]
  const well=[-5.9,-3.1]
  // The mechanical roof cantilevers beyond the west wall. A slot on its
  // eastern side leaves three exhaust fans open to the sky.
  slab(s,[[a,v],[b,v],[b,well[0]],[x,well[0]],[x,well[1]],[b,well[1]],[b,front],[a,front]],
    top-.42,top,concrete,FORMED,membrane,ROOF)
  const walls:XY[]=[[-43.4,-13.7],[-26.6,-13.7],[-26.6,well[0]],[x,well[0]],[x,well[1]],[-26.6,well[1]],
    [-26.6,4.2],[-43.4,4.2]]
  s.edges(walls,(t,_i,d)=>t.face(0,d,y,top-.42,0,'#8a8780',LOUVER,Math.max(1,Math.round(d/1.4)),4))
  const {a:l,b:r,v:n,front:f,top:h,gap}=screen,w=.34
  for(const [u,e,p,q] of [[l,r,n,n+w],[l,r,f-w,f],[l,l+w,n+w,f-w],[r-w,r,n+w,gap[0]],[r-w,r,gap[1],f-w],
    [r-3,r,gap[0]-w,gap[0]],[r-3,r,gap[1],gap[1]+w]]){
    s.block(u,e,top-.01,h-.06,p,q,concrete,FORMED)
    s.block(u-.03,e+.03,h-.06,h,p-.03,q+.03,'#c5a7a0')
  }
  for(const u of [-33.6,-30.1,-26.9]){
    s.block(u-1.05,u+1.05,y,33.05,-5.55,-3.42,'#a5a6a1',LOUVER,2,3)
    s.post(u,33.05,-4.49,.83,.72,'#c0c1ba',18,.74,ALUMINUM)
    s.post(u,33.78,-4.49,.64,.02,'#2d3233',18)
    if(detail)for(const z of [-5.62,-3.35])s.box(u,33.9,z,2.5,.09,.09,steel,ALUMINUM)
  }
}
function photovoltaics(s:Section,detail:boolean) {
  for(const [u,v,e,w,y] of solarRows)run(s,[u,v],[e,w],(t,d)=>{
    const p=t.at,z=.65,hi=y+.44
    t.g.quad(p(0,hi,-z),p(0,y,z),p(d,y,z),p(d,hi,-z),'#1f2b3c',SOLAR,Math.max(1,Math.round(d/1.02)),1)
    t.g.quad(p(d,hi-.04,-z),p(d,y-.04,z),p(0,y-.04,z),p(0,hi-.04,-z),'#74777a')
    t.face(0,d,y-.045,y,z,'#a7aaaa',ALUMINUM)
    if(!detail)return
    const n=Math.max(2,Math.round(d/3)),deck=y-.52
    for(let i=0;i<=n;i++){
      const x=.12+(d-.24)*i/n
      t.box(x,(deck+hi)/2,-z+.08,.055,hi-deck,.055,steel,ALUMINUM)
      t.box(x,(deck+y)/2,z-.08,.055,y-deck,.055,steel,ALUMINUM)
      t.box(x,deck+.06,0,.32,.12,1.24,'#b9b2a6')
    }
  })
}
function roofFittings(s:Section) {
  const strip=(a:number,b:number,v:number,f:number,y:number)=>s.lid(a,b,v,f,y+.018,pads,ROOF)
  strip(-36.4,2.45,-19.95,-19.05,labRoof);strip(-35.8,-4,9.85,10.75,labRoof)
  strip(1.55,2.45,-19.05,-.9,labRoof);strip(-4.4,-3.5,3,9.85,labRoof)
  strip(-24.1,-23.2,-19.05,-14.7,labRoof);strip(-24.1,-23.2,5.4,9.85,labRoof)
  strip(23.4,24.3,-4.2,25,officeRoof);strip(5.4,23.4,-10,-9.1,officeRoof)
  strip(11.7,12.6,-13.6,4.2,officeRoof);strip(2.9,11.7,3.3,4.2,officeRoof)
  strip(38.8,39.7,9.5,20.6,officeRoof);strip(24.3,38.8,19.9,20.6,officeRoof)
  // Curbed access hatch and one round exhaust read clearly in both flights.
  s.block(19.72,22.38,officeRoof,officeRoof+.62,-1.95,.24,'#a69a8f')
  s.box(21.05,officeRoof+.84,-.85,.86,.44,.62,'#d8d9d3',ALUMINUM)
  s.post(5.5,officeRoof,-.5,.42,.55,'#c9cac5',14,.5,ALUMINUM)
  s.post(5.5,officeRoof+.55,-.5,.54,.17,'#d5d6d0',14,.18,ALUMINUM)
  for(let u=-41;u<3;u+=3.66)for(const v of [-18.1,9.2])s.post(u,labRoof,v,.055,.36,'#b8b2aa',7)
  for(const v of [-9.7,-5.5,-1.4,2.6,8.4,13.4,18.7,23.2])s.post(officeWest+3.4,officeRoof,v,.055,.36,'#b8b2aa',7)
  for(const [u,v,y] of [[-1.5,-15.7,labRoof],[-2.4,-3.9,labRoof],[30.5,1.8,officeRoof]] as const)
    s.block(u-.42,u+.42,y+.12,y+.62,v-.42,v+.42,'#d8d9d5',ALUMINUM)
}
// The south-west egress stair is open under the main roof. Its landings
// were visible in the scan at every half storey.
function annexStair(s:Section,detail:boolean) {
  slab(s,annex,33.53,33.92,concrete,FORMED,membrane,ROOF)
  const {l,r,mid,near,far}=annexStairPlan
  const flight=(a:number,b:number,from:number,to:number,y:number)=>castFlight(s,t=>{
    const v=from+(to-from)*t
    return [[a,v],[b,v]]
  },y,detail)
  for(const [i,y] of levels.entries()){
    if(i)s.block(l,r,y-.3,y,annexV,near,concrete,FORMED)
    if(i===4)continue
    const half=halfLandings[i]
    slab(s,[[l,far],[r,far],[r,edge(r)],[l,edge(l)]],half-.3,half,concrete,FORMED,'#aaa499',CONCRETE)
    flight(l,mid-.1,near,far,y)
    flight(mid+.1,r-.02,far,near,half)
    if(!detail)continue
    const line=(u:number)=>[0,1,2,3].map((k):XY=>[u,near+(far-near)*k/3])
    rail(s,[[l+.05,far],[l+.05,edge(l)-.06],[mid,edge(mid)-.06],[r-.1,edge(r)-.06]],()=>half)
    rail(s,line(l+.05),k=>y+halfRise*k/3+.04)
    rail(s,line(mid-.051),k=>y+halfRise*k/3+.04,1.07,3)
    rail(s,line(mid+.051),k=>half+halfRise*(1-k/3)+.04,1.07,3)
    rail(s,line(r-.08),k=>half+halfRise*(1-k/3)+.04)
    if(i)rail(s,[[l+.05,annexV+.08],[l+.05,near]],()=>y)
  }
  if(detail)rail(s,[[l+.05,annexV+.08],[l+.05,near],[mid,near]],()=>levels[4])
  for(const [u,v] of [[l+.24,edge(l)-.3],[r-.26,edge(r)-.3],[l+.24,annexV+2.02]])
    s.box(u,(10.4+33.53)/2,v,.46,33.53-10.4,.46,concrete,FORMED)
}
// Folded glass awning across the courtyard side of the lobby.
function courtAwning(s:Section,detail:boolean) {
  const p=s.at,n=8,from=5.45,to=18.25,v0=court+.05,v1=7.22,v2=8.56
  for(let i=0;i<n;i++){
    const a=from+(to-from)*i/n+.025,b=from+(to-from)*(i+1)/n-.025
    for(const [z,y,w,h] of [[v0,15.42,v1,15.06],[v1,15.06,v2,15.43]]){
      s.g.quad(p(a,y,z),p(a,h,w),p(b,h,w),p(b,y,z),'#8eada8')
      s.g.quad(p(b,y-.03,z),p(b,h-.03,w),p(a,h-.03,w),p(a,y-.03,z),'#657f79')
    }
  }
  s.box((from+to)/2,14.98,v1,to-from,.13,.16,'#7a807d',ALUMINUM)
  if(!detail)return
  for(let i=0;i<=n;i+=1){
    const u=from+(to-from)*i/n
    s.pipe([u,15.33,v0],[u,14.98,v1],.035,'#747a77')
    s.pipe([u,14.98,v1],[u,15.36,v2],.035,'#747a77')
    if(i%2===0)s.pipe([u,17.0,court],[u,15.42,v2-.1],.016,steel,5)
  }
}
export function naturalRoof(s:Section,detail:boolean) {
  plant(s,detail)
  photovoltaics(s,detail)
  annexStair(s,detail)
  courtAwning(s,detail)
  if(detail)roofFittings(s)
}
