import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {ALUMINUM,CONCRETE,DICHROIC,FORMED,LOUVER,ROOF,SOLAR,type Batch,type Tint} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {annex,annexEdge as edge,annexStairPlan,annexV,court,halfLandings,halfRise,labRoof,levels,officeRoof,officeWest,penthouse,screen,
  solarRows} from './naturalPlan'
import {concrete,run,steel} from './naturalFacade'
import {membrane,pads} from './naturalWings'
import {glassPanel} from './naturalTwoGlass'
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
  const {a,b,v,front,top}=penthouse,[x,y]=[-36.272,labRoof]
  const well=[-5.796,-3.233]
  // The mechanical roof cantilevers beyond the west wall. A slot on its
  // eastern side leaves three exhaust fans open to the sky.
  slab(s,[[a,v],[b,v],[b,well[0]],[x,well[0]],[x,well[1]],[b,well[1]],[b,front],[a,front]],
    top-.42,top,concrete,FORMED,membrane,ROOF)
  const walls:XY[]=[[-43.4,-13.7],[-26.6,-13.7],[-26.6,well[0]],[x,well[0]],[x,well[1]],[-26.6,well[1]],
    [-26.6,4.2],[-43.4,4.2]]
  s.edges(walls,(t,_i,d)=>t.face(0,d,y,top-.42,0,'#8a8780',LOUVER,Math.max(1,Math.round(d/1.4)),4))
  const {a:l,b:r,v:n,front:f,top:h,gap}=screen,w=.478
  for(const [u,e,p,q] of [[l,r,n,n+w],[l,r,f-w,f],[l,l+w,n+w,f-w],[r-w,r,n+w,gap[0]],[r-w,r,gap[1],f-w],
    [r-3,r,gap[0]-w,gap[0]],[r-3,r,gap[1],gap[1]+w]]){
    s.block(u,e,top-.01,h-.06,p,q,concrete,FORMED)
    s.block(u-.03,e+.03,h-.06,h,p-.03,q+.03,'#c5a7a0')
  }
  // Three openings in one return-air well. The lower equipment and the
  // bright upper collars give separate returns at 33.5 and 35.1 metres.
  s.block(x,b+.44,y,33.491,well[0],well[1],'#82817d',LOUVER,8,3)
  for(const u of [-34.13,-30.632,-27.134]){
    s.block(u-1.073,u+1.073,33.483,33.674,-5.575,-3.409,'#999d98',ALUMINUM)
    s.post(u,33.661,-4.49,.942,1.446,'#b2b4ad',20,.791,ALUMINUM)
    s.post(u,35.081,-4.49,.883,.094,'#bbbcb6',20,.873,ALUMINUM)
    s.post(u,35.175,-4.49,.742,.014,'#242927',20)
    if(!detail)continue
    for(const z of [-5.438,-3.542]){
      s.box(u,34.951,z,2.148,.099,.101,steel,ALUMINUM)
      for(const j of [-1,1])s.box(u+j*1.012,34.343,z,.088,1.375,.095,'#969a95',ALUMINUM)
    }
    for(const side of [-1,1]){
      s.box(u+side*.844,35.073,-4.49,.103,.139,2.645,'#a7aba5',ALUMINUM)
      s.box(u+side*.872,34.672,-4.49,.135,.116,1.867,steel,ALUMINUM)
    }
    s.post(u,35.192,-4.49,.147,.073,'#4f524f',12,.133,ALUMINUM)
    for(let i=0;i<6;i++){
      const t=s.turn(u,-4.49,i*Math.PI/3)
      t.lid(.137,.684,-.044,.026,35.208,'#393e3b',ALUMINUM)
    }
  }
  // The rectangular trunk on the east face stands proud of the siding.
  s.block(b-.281,-24.835,y,33.79,-12.426,-8.365,'#a6aaa5',LOUVER,1,6)
  s.block(b-.31,-24.814,33.79,33.889,-12.47,-8.323,'#bdbeb8',ALUMINUM)
  if(!detail)return
  for(let i=0;i<4;i++){
    const v=-12.363+i*1.311
    s.box(-24.805,32.021,v,.095,3.643,.085,steel,ALUMINUM)
  }
  for(const [z,x0,x1] of [[v+.16,a+.12,b-.08],[front-.16,a+.12,b-.08]]){
    s.box((x0+x1)/2,top+.009,z,x1-x0,.022,.138,'#b39d90',ALUMINUM)
  }
  for(const [z0,z1] of [[v,well[0]],[well[1],front]]){
    s.box(b-.844,34.348,(z0+z1)/2,.34,1.046,z1-z0,'#91857b',FORMED)
    for(let z=z0+.326;z<z1;z+=1.143)
      s.box(b-.923,32.021,z,.223,3.614,.094,'#68655f',ALUMINUM)
  }

}
function photovoltaics(s:Section,detail:boolean) {
  for(const [u,v,e,w,y] of solarRows)run(s,[u,v],[e,w],(t,d)=>{
    const p=t.at,z=.65,hi=y+.44
    t.g.quad(p(0,hi,-z),p(0,y,z),p(d,y,z),p(d,hi,-z),'#1f2b3c',SOLAR,Math.max(1,Math.round(d/1.02)),1)
    t.g.quad(p(d,hi-.04,-z),p(d,y-.04,z),p(0,y-.04,z),p(0,hi-.04,-z),'#74777a')
    t.face(0,d,y-.045,y,z,'#a7aaaa',ALUMINUM)
    if(!detail)return
    const modules=Math.max(1,Math.round(d/1.02)),trim='#adb1ad'
    for(let i=0;i<=modules;i++){
      const a=Math.max(0,d*i/modules-.015),b=Math.min(d,d*i/modules+.015)
      t.g.quad(p(a,hi+.011,-z),p(a,y+.011,z),p(b,y+.011,z),p(b,hi+.011,-z),trim,ALUMINUM)
    }
    for(const u of [0,d])t.box(u,hi-.026,-z,.034,.073,.042,trim,ALUMINUM)
    t.box(d/2,hi-.016,-z,d,.068,.037,trim,ALUMINUM)
    t.box(d/2,y-.008,z,d,.057,.037,trim,ALUMINUM)
    const n=Math.max(2,Math.round(d/3)),deck=y-.52
    for(let i=0;i<=n;i++){
      const x=.12+(d-.24)*i/n
      t.box(x,(deck+hi)/2,-z+.08,.055,hi-deck,.055,steel,ALUMINUM)
      t.box(x,(deck+y)/2,z-.08,.055,y-deck,.055,steel,ALUMINUM)
      t.box(x,deck+.06,0,.32,.12,1.24,'#b9b2a6')
      t.pipe([x,deck+.14,z-.08],[x,hi-.106,-z+.08],.021,'#9ba09a',4)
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
// Seven narrow joints remain visible in both orthophotos. The outer
// six lights cantilever from the stair cover over the open west side.
function annexGlazing(s:Section,detail:boolean,film?:Batch) {
  const inner=annex[0][0],outer=inner-1.393,start=28.063,step=.781
  const point=(u:number,v:number)=>s.at(u,33.78+(u-inner)*.057,v)
  for(let i=0;i<6;i++){
    const v=start+step*i
    glassPanel(s,film,point(outer,v),point(outer,v+step),point(inner,v+step),
      point(inner,v),'#98afb2',DICHROIC,ALUMINUM)
  }
  s.box(outer,33.637,start+3*step,.097,.136,6*step+.096,'#666660',ALUMINUM)
  if(!detail)return
  for(let i=0;i<7;i++){
    const v=start+step*i
    s.pipe([inner+.02,33.731,v],[outer,33.651,v],.046,'#716c64',6)
    s.pipe([inner+.02,33.787,v],[outer,33.708,v],.024,steel,6)
    if(i%2===0)s.pipe([inner+.04,33.547,v],[outer+.36,33.658,v],.028,'#645d55',6)
  }
}

// Folded glass awning across the courtyard side of the lobby.
function courtAwning(s:Section,detail:boolean,film?:Batch) {
  const p=s.at,n=8,from=5.45,to=18.25,v0=court+.05,v1=7.22,v2=8.56
  for(let i=0;i<n;i++){
    const a=from+(to-from)*i/n+.025,b=from+(to-from)*(i+1)/n-.025
    for(const [z,y,w,h] of [[v0,15.42,v1,15.06],[v1,15.06,v2,15.43]]){
      glassPanel(s,film,p(a,y,z),p(a,h,w),p(b,h,w),p(b,y,z),'#92afa9',DICHROIC,ALUMINUM)
    }
  }
  s.box((from+to)/2,14.98,v1,to-from,.13,.16,'#7a807d',ALUMINUM)
  if(!detail)return
  s.box((from+to)/2,15.425,v2,to-from+.073,.09,.062,steel,ALUMINUM)
  for(let i=0;i<=n;i+=1){
    const u=from+(to-from)*i/n
    s.pipe([u,15.33,v0],[u,14.98,v1],.035,'#747a77')
    s.pipe([u,14.98,v1],[u,15.36,v2],.035,'#747a77')
    for(const [y,v] of [[15.37,v0+.23],[15.061,v1],[15.398,v2-.128]])
      s.box(u,y-.008,v,.143,.11,.119,steel,ALUMINUM)
    if(i%2===0)s.pipe([u,17.0,court],[u,15.42,v2-.1],.016,steel,5)
  }
}
export function naturalRoof(s:Section,detail:boolean,film?:Batch) {
  plant(s,detail)
  photovoltaics(s,detail)
  annexStair(s,detail)
  courtAwning(s,detail,film)
  annexGlazing(s,detail,film)
  if(detail)roofFittings(s)
}
