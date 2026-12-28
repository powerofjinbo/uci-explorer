import type {Section} from './construction'
import {AGED_BRONZE,PANTILES,WOOD,type XYZ} from './mesh'
import {half,lowHalf,lowWall,pierFace,studioFourLow,studioFourMain,studioFourRoof,westWall,type Gable} from './studioFourPlan'
import {barrelTile,sheet,studioFourTint as tint,timber,tube} from './studioFourShell'

// Barrels near .28 m apart and .39 m exposures, read from the lidar
// residuals and the open rake in the photograph. The shared clay finish
// has a slightly tighter module, so scale its metric coordinates.
const barrel=.28,exposure=.39,barrelScale=.23/barrel,courseScale=.356/exposure
const cap=.15,deck=.14
const slopeLength=(r:Gable)=>Math.hypot(1,r.fall)

function tiles(t:Section,r:Gable,a:number,b:number,colour:string){
  const top=studioFourRoof(r,cap),edge=studioFourRoof(r,r.eave),{at}=t
  t.g.quad(at(a,top,cap),at(a,edge,r.eave),at(b,edge,r.eave),at(b,top,cap),colour,PANTILES)
  const v=(r.eave-cap)*slopeLength(r)*courseScale
  t.g.mapUV(a*barrelScale,v,a*barrelScale,0,b*barrelScale,0,b*barrelScale,v)
}
function longEave(t:Section,r:Gable,a:number,b:number,wall:number,detail:boolean){
  const y=(v:number)=>studioFourRoof(r,v),edge=y(r.eave)
  // Boards over exposed rafter tails, below a thin lip of clay.
  const inner=wall-.03
  sheet(t,[b,y(inner)-deck,inner],[b,edge-deck,r.eave],[a,edge-deck,r.eave],[a,y(inner)-deck,inner],tint.board,WOOD)
  t.face(a,b,edge-deck,edge,r.eave,'#8c5241')
  if(!detail)return
  const n=Math.round((b-a)/barrel)
  for(let i=0;i<n;i++){
    const u=a+(i+.5)*(b-a)/n,tail=r.eave-.34
    barrelTile(t,[u,edge-.006,r.eave+.035],[u,y(tail)-.012,tail],.077,.07,i%7===3||i%11===5?tint.capClay:tint.clay,6)
  }
  const rafters=Math.round((b-a-.5)/.82)
  for(let i=0;i<=rafters;i++){
    const u=a+.25+(b-a-.5)*i/rafters,end=r.eave-.17
    timber(t,[u,y(inner)-deck-.075,inner],[u,y(end)-deck-.075,end],.09,.15,'#5a4236',WOOD)
  }
}
// One open end: dark boards on purlins, a deep barge board and a line of
// barrel tiles on the rake. x is measured across the gable.
function openEnd(e:Section,r:Gable,wall:number,rake:number,width:number,purlins:number[],detail:boolean){
  const y=(x:number)=>studioFourRoof(r,x),back=wall-.06
  for(const d of [-1,1]){
    const p=(x:number,drop:number,z:number):XYZ=>[d*x,y(x)-drop,z]
    const under=[p(0,.3,back),p(0,.3,rake-.14),p(width,.3,rake-.14),p(width,.3,back)] as const
    if(d<0)sheet(e,...under,tint.timber,WOOD)
    else sheet(e,under[3],under[2],under[1],under[0],tint.timber,WOOD)
    timber(e,p(0,.31,rake-.13),p(r.eave+.01,.31,rake-.13),.055,.27,tint.timber,WOOD)
    const run=r.eave+.02,n=detail?Math.round(run*slopeLength(r)/exposure):1
    if(detail)timber(e,p(0,.215,rake-.085),p(r.eave+.012,.215,rake-.085),.045,.075,'#5b433c',WOOD)
    for(let i=0;i<n;i++){
      const low=run*(1-i/n),high=Math.max(0,run*(1-(i+1)/n)-(detail?.05:0))
      barrelTile(e,p(low,.072,rake-.128),p(high,.082,rake-.128),.131,.118,i%5===2?tint.warmClay:tint.capClay,detail?8:5)
    }
  }
  // One short cap covers the joint where both rows meet at the peak.
  tube(e,[0,y(0)-.045,rake+.006],[0,y(0)-.045,rake-.28],.107,tint.capClay,detail?10:6)
  // The outermost pair also closes the step between the two board levels.
  for(const x of detail?purlins:purlins.filter(x=>x===0||Math.abs(x)>width-.1))
    e.block(x-.075,x+.075,y(x)-.4,y(x)-(Math.abs(x)>width-.1?.12:.28),back,rake-.16,'#33241f',WOOD)
}
// Ridge caps are low and wide: their returns lie 4 to 6 cm below the line
// where the two roof planes would meet.
function ridge(s:Section,r:Gable,from:number,to:number,detail:boolean){
  const base=r.ridge-.09,length=to-from,n=detail?Math.round(length/.42):1,m=detail?8:4
  for(let i=0;i<n;i++){
    const a=from+length*i/n,b=from+length*(i+1)/n+(detail&&i<n-1?.03:0),lap=detail?.012:0
    const p=(u:number,j:number,grow:number):XYZ=>[u,base+(.045+grow)*Math.sin(Math.PI*j/m),(.155+grow)*Math.cos(Math.PI*j/m)]
    const colour=i%6===4?tint.warmClay:tint.capClay
    for(let j=0;j<m;j++){
      sheet(s,p(b,j,0),p(b,j+1,0),p(a,j+1,lap),p(a,j,lap),colour)
      if(detail)s.g.tri(s.at(a,base,0),s.at(...p(a,j,lap)),s.at(...p(a,j+1,lap)),'#7d4b3d')
    }
  }
  // Mortar bedding forms the pale line visible along the ridge from above.
  for(const t of [s,s.turn(0,0,Math.PI)]){
    const [a,b]=t===s?[from,to]:[-to,-from]
    const h=(v:number)=>studioFourRoof(r,v)+.011
    sheet(t,[b,h(.21),.21],[b,h(.115),.115],[a,h(.115),.115],[a,h(.21),.21],tint.mortar)
  }
}
// The round palmette closes the ridge above the entrance.
function palmette(e:Section,detail:boolean){
  const y=9.54,z=studioFourMain.east+.015,r=.285,n=detail?28:12
  const at=(t:number,q:number,d:number):XYZ=>e.at(q*Math.cos(t),y+q*Math.sin(t),z+d)
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n
    e.g.quad(at(a,r,0),at(b,r,0),at(b,r,.085),at(a,r,.085),tint.bronze,AGED_BRONZE)
    e.g.tri(e.at(0,y,z+.06),at(a,r*.87,.06),at(b,r*.87,.06),'#4a6f69',AGED_BRONZE)
    e.g.quad(at(a,r*.87,.06),at(a,r,.085),at(b,r,.085),at(b,r*.87,.06),tint.bronze,AGED_BRONZE)
    e.g.tri(e.at(0,y,z),at(b,r,0),at(a,r,0),tint.bronze,AGED_BRONZE)
  }
  if(!detail)return
  for(let i=0;i<11;i++){
    const t=Math.PI*(-.12+1.24*i/10),q=.1,end=.225
    tube(e,[end*Math.cos(t),y-.02+end*Math.sin(t),z+.078],[q*.6*Math.cos(t),y-.09+q*Math.sin(t),z+.078],.016,'#84aba0',5)
  }
  e.box(0,y-.185,z+.085,.2,.045,.05,'#84aba0',AGED_BRONZE)
  e.box(0,y-.245,z+.07,.26,.05,.06,tint.bronze,AGED_BRONZE)
  for(const d of [-1,1])e.post(d*.075,y-.165,z+.085,.038,.05,'#84aba0',8)
}

export function studioFourCover(s:Section,detail:boolean){
  const main=studioFourMain,low=studioFourLow,tuck=.06
  for(const d of [-1,1]){
    const t=d>0?s:s.turn(0,0,Math.PI)
    const range=(a:number,b:number):[number,number]=>d>0?[a,b]:[-b,-a]
    // Fresher, redder clay covers both overhangs in the 2024 and 2026 views.
    // The fields end below the barrels that finish each rake.
    tiles(t,main,...range(main.west+tuck,westWall),tint.warmClay)
    tiles(t,main,...range(westWall,pierFace),tint.clay)
    tiles(t,main,...range(pierFace,main.east-tuck),tint.warmClay)
    tiles(t,low,...range(low.west+tuck,low.east),tint.warmClay)
    longEave(t,main,...range(main.west+.11,main.east-.11),half,detail)
    longEave(t,low,...range(low.west+.11,westWall),lowHalf,detail)
  }
  ridge(s,main,main.west+.1,main.east-.1,detail)
  ridge(s,low,low.west+.1,westWall,detail)
  const purlins=[-4.93,-3.35,-1.7,0,1.7,3.35,4.93]
  const east=s.turn(0,0,-Math.PI/2),west=s.turn(0,0,Math.PI/2)
  openEnd(east,main,pierFace-.1,main.east,half,purlins,detail)
  openEnd(west,main,-westWall,-main.west,half,purlins,detail)
  openEnd(west,low,-lowWall,-low.west,lowHalf,[-3.7,-1.9,0,1.9,3.7],detail)
  palmette(east,detail)
}
