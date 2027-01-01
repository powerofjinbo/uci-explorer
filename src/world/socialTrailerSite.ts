import type {Path,Tree} from './campus'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {sidewalk,slopeOfHall} from './plazaSite'
import {east,far,floor,near,north,south,west} from './socialTrailerPlan'
import {metric,outlineAt,plan,socialLectureGrid,trailerGrid as grid,type XY} from './surveySites'

export const trailerField=new CourtGrade()
const field=trailerField

export const divide=1.468,rampBase=-12.58,rampTop=-6.278
export const rampHeight=profile([[rampBase,4.731],[rampTop,floor]])
export const stairEast={toe:east,lip:9.042,foot:4.596,a:near,b:far}
export const stairWest={toe:west,lip:-7.306,foot:4.782,a:near,b:divide}
export const stairs=[stairEast,stairWest]

// Both entrances lead to the same open-air walk. The west entrance
// splits into a short flight and a ramp which starts out on the lawn.
field.pad([stairWest.lip,rampTop,stairEast.lip],[near,divide],()=>floor,'walk')
field.pad([rampTop,stairEast.lip],[divide,far],()=>floor,'walk')
field.pad([rampBase,rampTop],[divide,far],rampHeight,'walk')
field.pad([rampBase,west],[near,divide],profile([[rampBase,4.731],[west,stairWest.foot]]),'walk')
for(const {toe,lip,a,b,foot} of stairs){
  const step=(toe-lip)/3,rise=(floor-foot)/4
  for(let j=0;j<3;j++){
    const d=lip+j*step,h=floor-(j+1)*rise
    const left=Math.min(d,d+step),right=Math.max(d,d+step)
    field.pad([left,right],[a,b],()=>h,'stone',0)
    if(j)field.side([d,h+rise,a],[d,h+rise,b],rise+.005)
  }
  field.side([toe,foot+rise,a],[toe,foot+rise,b],rise+.005)
}

// The two roads meet just below the entrance. Tie the two crossfalls
// to the same curb corner. All heights are campus metres, not offsets
// from the smoothed terrain grid.
const curb=-8.137,bend=15.06
export const edge=(v:number)=>bend+.142*(v-curb)
const turn=-19.36
const main=[turn,-13.28,west,-2.98,1.83,6.63,east,13.66,bend]
const gutter=profile([[-19.36,4.432],[-13.28,4.443],[-2.98,4.459],[1.83,4.456],
  [6.63,4.359],[east,4.289],[13.66,4.216],[bend,4.159],[19,4.092]])
const crown=profile([[-14.176,.121],[-11.414,.087],[curb-.426,.018],[curb,0]])
const road=(x:number,v:number)=>gutter(x)+crown(v)
const curbHeight=(x:number,v:number)=>gutter(x)+.129+(v-curb)*.023
field.pad([...main,19],[-14.176,-11.414,curb-.426,curb],road,'stall',.32)
field.pad(main.slice(0,-1),[curb,curb+.17,north],curbHeight,'walk',.36)

const roadEdge=profile([[curb,gutter(bend)],[-4.824,4.177],[-1.527,4.224],
  [near,4.28],[far,4.384],[5.37,4.528],[8.349,4.658],[south,4.74]])
const lip=(z:number)=>roadEdge(z)+.119
// The asphalt opens into a much wider intersection here. Both
// edges of the SSLH sidewalk turn through this apron. Use the original
// sidewalk grid and its grade so there is no overlap at the skew join.
const hall=(u:number,v:number)=>metric(grid,...plan(socialLectureGrid,u,v))
const [atU,atV]=hall(sidewalk[0],sidewalk[3])
const [endU,endV]=hall(sidewalk[0],sidewalk[3]-4.473)
const [stepU,stepV]=hall(sidewalk[0]+5.3,sidewalk[3])
const stations=[curb,north,-4.824,endV,atV,-1.527,near,far,5.37,8.349,south]
const limit=(v:number)=>v<=far?19:edge(v)+2.54
const outer=profile([[curb,gutter(19)],[-4.824,4.081],[-1.527,4.142],[near,4.239],
  [far,4.332],[5.37,4.46],[8.349,4.62],[south,4.712]])
field.run(stations,edge,limit,(u,v)=>
  roadEdge(v)+(outer(v)-roadEdge(v))*(u-edge(v))/(limit(v)-edge(v)),'stall',true,.37)
const apronEdge=profile([[endV,endU],[atV,atU],[stepV,stepU]])
const apronHeight=profile([[-14.176,3.96],[curb,3.941],[endV,slopeOfHall(sidewalk[0])],
  [atV,slopeOfHall(sidewalk[0])],[stepV,slopeOfHall(sidewalk[0]+5.3)]])
const apron=(x:number,v:number)=>{
  const grade=v<curb?road(19,v):outer(v)
  return grade+(apronHeight(v)-grade)*(x-19)/(apronEdge(v)-19)
}
const run=[-14.176,-11.414,curb-.426,curb,north,-4.824,endV]
field.run(run,()=>19,apronEdge,apron,'stall',true)
// Low-intensity road returns follow the turn a short distance beyond
// the two covers before giving way to the lighter sloping pavement.
field.run([endV,atV],()=>19,apronEdge,apron,'stall',true)
const change=profile([[atV,atU],[-1.527,22.647],[near,20.593],[far,19]])
const corner=[atV,-1.527,near,far]
field.run(corner,()=>19,change,apron,'stall',true)
field.run(corner,change,apronEdge,apron,'gutter',true)
field.skirt(run.map(v=>[endU,v]),apron,.321)
field.side([19,apron(19,far),far],[apronEdge(far),apronHeight(far),far],.395)
field.side([19,apron(19,run[0]),run[0]],[endU,apronHeight(run[0]),run[0]],.305)

field.run([curb,curb+.17,north],()=>13.66,v=>edge(v)-.152,
  (x,v)=>x>14?lip(v):curbHeight(x,v),'walk',true,.36)
field.run(stations,v=>edge(v)-.152,edge,(_,v)=>lip(v),'curb',true,.475)

const across=(x:number,v:number)=>Math.max(0,Math.min(1,(x-east)/(edge(v)-.152-east)))
const path=(x:number,v:number)=>stairEast.foot+across(x,v)*(lip(v)-stairEast.foot)
field.run([near,far],()=>east,v=>edge(v)-.152,path,'walk',true,.422)
const planting=profile([[north,4.438],[-4.824,4.482],[-1.527,4.568],[near,4.59],
  [far,4.601],[4.46,4.833],[7.872,4.903],[south,5.033]])
export const beds:XY[][]=[]
for(const route of [[north,-4.824,-1.527,near],[far,4.46,5.37,7.872,8.349,south]]){
  const y=(x:number,v:number)=>planting(v)+across(x,v)*(lip(v)-.035-planting(v))
  field.run(route,()=>east,v=>edge(v)-.152,y,'earth',true,.411)
  beds.push([[east,route[0]],...route.map((v):XY=>[edge(v)-.152,v]),[east,route[route.length-1]]])
}

// The oblique path at the west end runs between two planted slopes.
// The high point near the small equipment pad is above the ramp toe.
const forks=[turn,-16.039,-13.68,rampBase]
const inner=profile([[turn,2.242],[-16.039,1.239],[-13.68,.58],[rampBase,near]])
const outerWalk=profile([[turn,4.122],[-16.039,3.143],[-13.68,far],[rampBase,far]])
const parkWalk=profile([[turn,4.611],[-16.039,4.656],[-13.68,4.709],[rampBase,4.731],[west,4.782]])
field.run(forks,inner,outerWalk,parkWalk,'walk',false,.362)
const w=[...forks,west]
field.run(w,()=>north,inner,(x,v)=>v===north?curbHeight(x,v):parkWalk(x)-.025,'earth',false,.402)
field.pad([-20.998,turn],[north,-4.24,1.174,4.122],
  (x,v)=>4.575+.008*(v+2)-.027*(turn-x),'walk')
const pad=[-13.144,-9.921,7.295,8.962]
export const utility=[
  {a:-12.802,b:-11.757,v:7.597,d:8.663,h:7.128},
  {a:-11.428,b:-10.466,v:7.832,d:8.735,h:5.836},
]
const bendY=profile([[turn,4.634],[-16.039,4.684],[-13.68,4.83],[rampBase,4.954],[west,4.83]])
const stems=profile([[turn,4.799],[-16.039,4.757],[rampBase,4.884],[west,4.974]])
const bank=[turn,-16.039,-13.68,pad[0],rampBase,pad[1],west]
function slope(u:number,v:number){
  if(v<4.4)return u<=rampBase?parkWalk(u)-.027:Math.min(rampHeight(u)-.043,bendY(u)-.021)
  if(v===5.434)return bendY(u)
  if(v===south)return stems(u)
  if(u>=pad[0]&&u<=pad[1])return 4.83
  return stems(u)-.024
}
function ivy(xs:number[],top:(u:number)=>number,end:number){
  field.run(xs,top,()=>end,slope,'earth')
  beds.push([...xs.map((x):XY=>[x,top(x)]),[xs[xs.length-1],end],[xs[0],end]])
}
ivy(bank,outerWalk,5.434)
ivy(bank,()=>5.434,pad[2])
ivy(bank.slice(0,4),()=>pad[2],pad[3])
ivy(bank.slice(5),()=>pad[2],pad[3])
ivy(bank,()=>pad[3],south)
// The five pieces share their internal edges. Only the outer two
// boundaries need a skirt where the metre terrain grid resumes.
field.skirt([4.122,5.434,pad[2],pad[3],south].map(v=>[turn,v]),slope,.424)
field.skirt(bank.map(u=>[u,south]),slope,.424)
field.pad(pad.slice(0,2),pad.slice(2),()=>4.868,'walk',.26)

// The bank rises past the sill of room 100 on its way to the tower.
const toe=profile([[west,4.948],[-3.75,5.031],[.63,5.107],[5.212,5.266],[east,5.054]])
const crest=profile([[west,5.147],[-3.75,5.174],[.63,5.2],[5.212,5.549],[east,5.315]])
field.pad([west,-3.75,.63,5.212,east],[south,12.477],(u,v)=>v===south?toe(u):crest(u),'earth',.402)
beds.push([[west,south],[east,south],[east,12.477],[west,12.477]])

const grade=courtSurface(field,grid,32)
export const trailerLevel=grade.level,underTrailers=grade.under
export const pole:XY=[10.277,-7.737],marker:XY=[edge(-.884)-.161,-.884]
export const bin:XY=[5.852,far-.202]
const poles=[pole,marker]
export function trailerObstacle(x:number,z:number,r:number){
  if(Math.abs(x-grid.x)>21||Math.abs(z-grid.z)>19)return false
  const [u,v]=metric(grid,x,z)
  if(u>=west-r&&u<=rampTop+r&&Math.abs(v-divide)<r+.031)return true
  for(const [a,b] of poles)if((u-a)**2+(v-b)**2<(r+.046)**2)return true
  if((u-bin[0])**2+(v-bin[1])**2<(r+.214)**2)return true
  for(const {a,b,v:z,d} of utility)if(u>a-r&&u<b+r&&v>z-r&&v<d+r)return true
  return false
}

// The two classroom exterior views locate the forked stem east of
// the landing. The canopy centroid lies farther into the planting bed.
export function trailerTrees(trees:Tree[]){
  const stem=trees.find(t=>t[0]===240.16&&t[1]===-126.62)
  if(stem)[stem[0],stem[1]]=plan(grid,12.077,-1.279)
}

// Keep the outer shared nodes on the original network. The source
// stair polyline used to extend almost six metres into the corridor.
export function trailerPaths(paths:Path[]){
  const local=(...p:XY[])=>outlineAt(grid,p)
  const centre=(near+far)/2,mid=(divide+far)/2
  const bottom:XY=[east,centre],top:XY=[stairEast.lip,centre]
  let split=false
  for(const path of paths){
    const p=path.p
    const starts=(a:number,b:number,c:number,d:number)=>p[0]===a&&p[1]===b&&p[2]===c&&p[3]===d
    if(path.k==='stairs'&&starts(241.32,-122.91,236.31,-120.03)){
      path.p=local(bottom,top)
      path.w=far-near
    }else if(path.k==='walk'&&starts(246.74,-126.07,241.32,-122.91)){
      path.p=[p[0],p[1],...local([edge(centre),centre],bottom)]
      path.w=far-near
    }else if(path.k==='walk'&&starts(236.31,-120.03,221.25,-111.86)){
      path.p=[...local(top,[rampTop+.78,centre],[rampTop+.091,mid],[rampBase,mid],
        [rampBase-.371,centre],[-16.039,2.193],[turn,3.182]),...p.slice(6)]
      path.widths=Array.from({length:path.p.length/2},(_,i)=>i===2||i===3?far-divide:path.w)
      split=true
    }
  }
  if(split){
    const m=(near+divide)/2
    paths.push(
      {k:'walk',w:divide-near,p:local([rampTop+.78,centre],[rampTop+.397,m],[stairWest.lip,m])},
      {k:'stairs',w:divide-near,p:local([stairWest.lip,m],[west,m])},
      {k:'walk',w:divide-near,p:local([west,m],[rampBase,m],[rampBase-.371,centre])},
    )
  }
}
