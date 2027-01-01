import type {Path} from './campus'
import type {XYZ} from './mesh'
import {engineeringGrid,plan,type XY} from './surveySites'
import {deckEnd,plinth} from './engineeringSite'
import {court,jog} from './lectureHallPlan'
import {type CourtGrade,profile} from './highBayGrade'
import {east,elbow,short,tail} from './vehiclePlan'

// Walk around the back of 305. Each station gives the two edges, the
// height at the inside of the bend and the rise to the planted bank.
export const bend=[
  [15.31,23.33,23.33,plinth,0],[18.26,23.33,25.48,plinth,0],
  [22.06,23.33,28.07,plinth,.89],[deckEnd,25.952,30.461,7.187,.856],
  [27.18,26.703,30.893,7.184,.804],[29.86,27.812,31.278,7.153,.751],
  [32.21,28.421,31.533,7.119,.947],[elbow,28.702,31.696,7.207,.895],
  [37.78,29.104,32.148,7.418,.864],[east,29.585,32.721,7.578,.938],
  [44.46,30.202,33.333,7.726,.981],[47.09,30.895,34.013,7.82,.937],
  [50.277,32.034,35.184,8.04,.831],[54.17,33.803,36.956,8.389,.53],
  [57.82,35.343,38.336,8.691,.115],
]
const interpolant=(i:number)=>profile(bend.map(p=>[p[0],p[i]]))
export const lowEdge=interpolant(1),highEdge=interpolant(2),walk=interpolant(3),rise=interpolant(4)
const pathY=(u:number,v:number)=>walk(u)+.009*(highEdge(u)-v)*(Math.min(1,Math.max(0,(u-22.06)/4)))
const crest=(u:number)=>pathY(u,lowEdge(u))+rise(u)
export const edgeHeight=(u:number)=>crest(u)+.051
const lip=.241
export const bankEdge=(u:number)=>lowEdge(u)-lip
export const retaining=bend.slice(2).map(p=>p[0])

function track(f:CourtGrade){
  const stations=bend.map(p=>p[0])
  f.run(stations,lowEdge,highEdge,pathY,'walk')
  // Connect the splayed entry to the ground beyond the tower podium.
  // Four metre downstands also close the old terrain cut below the deck.
  f.run(retaining,bankEdge,lowEdge,u=>crest(u),'curb')
  f.skirt(retaining.map(u=>[u,lowEdge(u)]),crest,1.18)
  f.skirt(retaining.slice(0,2).map(u=>[u,bankEdge(u)]),crest,5.56)
  f.skirt([[22.06,lowEdge(22.06)],[22.06,bankEdge(22.06)]],crest,.9)
  f.skirt([[57.82,lowEdge(57.82)],[57.82,bankEdge(57.82)]],crest,.55)
  f.skirt([[57.82,lowEdge(57.82)],[57.82,highEdge(57.82)]],pathY,.49)

  // Preserve a single floor at the lecture exits. The existing hall
  // batch supplies all three faces of this fan, including its crossfall.
  const floor=court.map(([[x,v],y]):XYZ=>[x,y,v])
  for(let i=2;i<floor.length;i++)f.patch(floor[0],floor[i-1],floor[i],floor[0],'step')
  const westDoor=floor.at(-1)!,eastDoor=floor[0]
  const atWall=profile([[22.06,7.38],[westDoor[0],westDoor[1]],[eastDoor[0],eastDoor[1]]])
  const rearPad=[22.06,westDoor[0],deckEnd,27.18,jog.east]
  f.run(rearPad,highEdge,()=>jog.rear,(u,v)=>v===jog.rear?atWall(u):pathY(u,v),'walk')
  f.run([jog.east,32.21],highEdge,()=>jog.rear,(u,v)=>
    v!==jog.rear?pathY(u,v):u===jog.east?eastDoor[1]:7.099,'walk')
  f.pad([jog.east,32.21],[jog.rear,36.11,floor[1][2]],(u,v)=>
    7.26+(v-jog.rear)*(floor[1][1]-7.26)/(floor[1][2]-jog.rear)-.161*(u-jog.east)/(32.21-jog.east),'walk',.46)
  f.skirt([[32.21,highEdge(32.21)],[32.21,jog.rear]],(_,v)=>v===jog.rear?7.099:pathY(32.21,v),.551)
  // Carry the opposite shoulder into the lawn. The hillside here is
  // steeper than 1:3 and exposed metre-grid cuts form a sawtooth edge.
  const bank=stations.slice(stations.indexOf(32.21))
  const y=profile([[32.21,7.168],[elbow,7.61],[37.78,8.224],[east,8.586],
    [44.46,8.926],[47.09,9.137],[50.277,9.61],[54.17,9.912],[57.82,9.472]])
  const rim=(u:number)=>highEdge(u)+3.36
  const shoulder=(x:number,z:number)=>z===rim(x)?y(x):pathY(x,z)
  f.run(bank,highEdge,rim,shoulder,'earth')
  f.skirt(bank.map(u=>[u,rim(u)]),shoulder,.479)
  f.skirt([[57.82,highEdge(57.82)],[57.82,rim(57.82)]],shoulder,.55)
  const outer=(x:number,z:number)=>z===31.94?7.38:pathY(x,z)
  f.skirt([[22.06,highEdge(22.06)],[22.06,jog.rear]],outer,.73)
  const spring=[-10.6,1,9.55,15.31,18.26,22.06]
  const near=(x:number)=>x<=15.31?23.33:highEdge(x)
  const top=(x:number)=>near(x)+2.04
  const planted=(x:number)=>x<10?7.643:x<19?7.515:7.38
  f.run(spring,near,top,(x,z)=>z===near(x)?pathY(x,z):planted(x),'earth')
  f.skirt(spring.map(u=>[u,top(u)]),planted,.79)
  f.polygon([[22.06,23.33],[deckEnd,23.33],[deckEnd,bankEdge(deckEnd)]],
    (_,z)=>z===23.33?plinth:crest(deckEnd)-.104,'earth')
}

// Grass wraps the shallow side of the roof. Three measured sections
// connect its rear wall to the high bank beside the pedestrian route.
function hillside(f:CourtGrade){
  const rows=[
    [deckEnd,5.331,5.907,6.798],[27.18,5.196,5.713,6.702],[29.86,5.022,5.699,6.706],
    [32.21,4.807,5.483,6.654],[elbow,4.858,5.422,6.632],[37.78,4.84,5.317,6.708],
    [east,4.55,5.319,6.673],[44.46,4.075,5.276,6.588],[47.09,4.015,5.168,6.541],
    [50.277,3.818,4.857,6.292],[54.17,3.562,4.573,5.991],[57.82,3.443,4.403,5.802],
  ]
  const cells=rows.map(([u,h,a,b]):XYZ[]=>[
    [u,h,tail],[u,a,18.055],[u,b,22.82],[u,crest(u)-.104,bankEdge(u)],
  ])
  for(let i=1;i<cells.length;i++){
    const l=cells[i-1],r=cells[i]
    for(let j=1;j<l.length;j++)f.patch(l[j-1],l[j],r[j],r[j-1],'earth')
    f.side([l[3][0],l[3][1]+.104,l[3][2]],[r[3][0],r[3][1]+.104,r[3][2]],.137)
  }
  for(const edge of [cells[0],cells.at(-1)!])
    for(let i=1;i<edge.length;i++)f.side(edge[i-1],edge[i],i===1?3.6:5.55)
  const ur=rows.map(p=>p[0]),grade=profile(rows.map(p=>[p[0],p[1]]))
  f.run(ur.slice(4,7),()=>short,()=>tail,(u,v)=>
    v===tail?grade(u):4.375-.027*(u-elbow),'earth')
  f.skirt([[east,short],[east,tail]],(_,v)=>v===tail?grade(east):4.197,3.32)
  const land=[east,42.836,44.46,47.09,50.277,54.17,57.82]
  const y=(u:number,v:number)=>v===tail?grade(u):v>9?2.86:1.512
  f.run(land.slice(0,2),()=>4.56,()=>tail,y,'earth')
  f.run(land.slice(1,5),()=>9.65,()=>tail,y,'earth')
  f.run(land.slice(4),()=>4.56,()=>tail,y,'earth')
  f.skirt(land.slice(1,5).map(u=>[u,9.65]),y,1.65)
  for(const u of [42.836,50.277])f.skirt([[u,4.56],[u,tail]],y,2.4)
  f.skirt([[57.82,4.56],[57.82,tail]],y,.46)
}

export function vehicleWalk(f:CourtGrade){
  track(f)
  hillside(f)
}
export function vehiclePaths(paths:Path[]){
  // Follow the paved centreline past the bank. Preserve both endpoints
  // and the outer leg from the end of the walk to the street.
  const path=paths.find(p=>p.k==='walk'&&p.p[0]===247.65&&p.p[1]===128.6)
  if(!path)return
  const stations=[54.17,47.09,40.88,34.11,29.86,deckEnd,21.283,18.21]
  const points=stations.map((u):XY=>[u,(lowEdge(u)+highEdge(u))*.5])
  path.p.splice(10,path.p.length-12,...plan(engineeringGrid,58.51,36.712),...points.flatMap(p=>plan(engineeringGrid,...p)))
}
