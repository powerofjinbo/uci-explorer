import type {CourtGrade} from './highBayGrade'
import {profile} from './highBayGrade'
import type {Ground} from './studentGradeField'
import type {XY} from './surveySites'
import {bridge,floorY,house,southBlock,stage} from './trevorTheatrePlan'
import {add,atU,atV,beall,cuts,flat,mix,musicEnd,musicHeight,musicStart,musicX,musicZ,
  plazaSouth,prop,ribbon,sections,stair,stepStations,vertex,type Bed,type Flight} from './trevorCourtPlan'
import {bankV,screenEnd} from './trevorCourtEast'

// Four flights between Arts Plaza and the path below the grating. Bright
// nosings recur at 30 cm in both orthos. The path below the junction has
// twice that going, with only 13 risers to the service parking bays.
const crossing=31.146,far=33.635,pathEnd=27.54
const pathL=-9.621,pathR=bridge.e-.2,hedgeEnd=16.778
const bridgeCorner=beall(-57.284,36.745),bridgeTail=beall(-57.284,40.76)
const outer=(v:number)=>atV(bridgeCorner,bridgeTail,v)
export const southRuns:Flight[]=[
  {start:-4.736,end:-2.036,n:10,bottom:-5.218,top:-3.666,near:crossing,far},
  {start:1.892,end:2.792,n:4,bottom:-3.434,top:-2.828,near:crossing,far},
  {start:6.688,end:7.888,n:5,bottom:-2.704,top:-1.993,near:crossing,far},
  {start:12.822,end:14.322,n:6,bottom:-1.796,top:-.875,near:crossing,far},
]
export const westRun:Flight={start:-17.968,end:-10.768,n:13,bottom:-7.543,top:-5.445,near:35.628,far:37.122}
const foot:XY[]=[
  [pathR,-5.326],[-5.934,-5.25],[.145,-3.545],[4.225,-2.797],[5.8,-2.779],
  [9.846,-1.917],[11.411,-1.864],[15.172,-.833],
  ...southRuns.flatMap(f=>[[f.start,f.bottom],[f.end,f.top]] as XY[]),
]
const landing=profile(foot.sort((a,b)=>a[0]-b[0]))
const eastCut=southRuns[3].end
const stations=cuts(...foot.map(([x])=>x),...southRuns.flatMap(stepStations))
const stairsY=(x:number)=>{
  const run=southRuns.find(f=>x>f.start&&x<f.end)
  if(!run)return landing(x)
  const index=Math.round((x-run.start)/.3)
  return mix(run.bottom,run.top,(index+.5)/run.n)
}
const pathY=profile([[pathEnd,bridge.path],[28.63,-5.269],[30.2,-5.3],
  [crossing,-5.326],[far,-5.338],[35.628,-5.409],[37.122,-5.424],[38.47,-5.46],[40.63,-5.617]])
const bankLow=sections([pathR,-5,-3,-1,1,3,5,7,9,11,13,15,hedgeEnd],
  [bankV,26.41,27.68,28.985,30.513],[
    [-422,-291,-261,-267,-232,-181,-154,-146,-117,-111,-91,-77,-97],
    [-424,-285,-246,-231,-204,-182,-135,-132,-115,-104,-91,-73,-87],
    [-502,-383,-278,-235,-215,-197,-159,-151,-136,-116,-103,-86,-88],
    [-493,-395,-316,-272,-245,-231,-222,-181,-158,-124,-102,-88,-79],
    [-520,-451,-403,-310,-326,-267,-246,-212,-178,-156,-128,-88,-84],
  ])
const bankY:Ground=(x,z)=>z<30.513?bankLow(x,z):
  mix(bankLow(x,z),x<eastCut?stairsY(x)-.028:-.876,prop(z,30.513,crossing))
const rearLawn=sections([pathR,-5,-3,-1,1,3,5,7,9,11,13,15.77],
  [35,36.5,38,39.5,40.63],[
    [-533,-518,-440,-363,-344,-302,-279,-243,-217,-198,-164,-109],
    [-538,-516,-451,-395,-364,-312,-289,-262,-243,-222,-190,-185],
    [-542,-518,-459,-424,-362,-348,-329,-295,-284,-271,-291,-274],
    [-548,-532,-484,-444,-419,-400,-350,-352,-344,-320,-325,-339],
    [-559,-545,-509,-473,-465,-426,-411,-389,-373,-370,-371,-386],
  ])
const lowerBank:Ground=(x,z)=>mix(stairsY(x)-.036,rearLawn(x,z),prop(z,far,35))

export const southBeds:Bed[]=[
  {name:'Portico hedge',ring:[[pathR,bankV],[screenEnd,bankV],[screenEnd,20.122],[hedgeEnd,20.122],
    [hedgeEnd,crossing],[pathR,crossing]]},
  {name:'Under the grating',ring:[[pathR,house.s],[house.e,house.s],[house.e,bankV],[pathR,bankV]]},
  {name:'Hillside lawn',grass:true,ring:[[pathR,far],bridgeCorner,[outer(40.63),40.63],[pathR,40.63]]},
  {name:'Stage ivy',ring:[[-19.64,stage.s],[southBlock.w,stage.s],[southBlock.w,southBlock.s],
    [southBlock.e,southBlock.s],[southBlock.e,pathEnd],[pathL,pathEnd],[pathL,westRun.near],[-19.64,westRun.near]]},
  {name:'Parking stair lawn',grass:true,ring:[[-19.47,westRun.far],[pathL,westRun.far],[pathL,40.63],[-19.47,40.63]]},
]

function eastSide(f:CourtGrade){
  const y:Ground=(x,z)=>mix(floorY,-1.206,prop(x,screenEnd,plazaSouth[0]))+
    .051*prop(z,musicZ(x),20.122)*prop(x,screenEnd,19)
  const xs=[screenEnd,plazaSouth[0],14.5,hedgeEnd,musicStart[0]]
  ribbon(f,xs.map(x=>{
    const z=x<plazaSouth[0]?plazaSouth[1]:musicZ(x)
    return [vertex([x,z],y(x,z)),vertex([x,20.122],y(x,20.122))]
  }))
  // The last few millimetres of the skew are absorbed by a splayed reveal.
  f.polygon([[musicStart[0],20.122],musicStart,[musicX(20.122),20.122]],
    (_,z)=>musicHeight(z),'walk')
  const eastRows=[20.122,...[24,26,28,30.025,32.355].map(v=>beall(-54,v)[1]),crossing]
  ribbon(f,eastRows.map(z=>[
    vertex([hedgeEnd,z],z===20.122?y(hedgeEnd,z):musicHeight(z)),
    vertex([musicX(z),z],musicHeight(z)),
  ]))
  const rise:Ground=(x,z)=>mix(floorY,mix(-1.188,bankLow(x,bankV),prop(z,20.122,bankV)),prop(x,screenEnd,12.24))
  add(f,[screenEnd,12.24,13,15,hedgeEnd],[20.122,21.9,23.43,bankV],rise,'earth')
  const edgeX=stations.filter(x=>x<=eastCut)
  for(const width of [edgeX,[eastCut,15.172,hedgeEnd]])
    add(f,width,[bankV,26.41,27.68,28.985,30.513,crossing],bankY,'earth')
  // Under the raised bridge the soil rises sharply toward the portico.
  add(f,[pathR,-5,-3,-1,house.e],[house.s,bridge.walk,bankV],
    (x,z)=>mix(mix(-4.22,-1.82,prop(x,pathR,house.e)),bankLow(x,bankV),prop(z,house.s,bankV)),'earth')
}

function stairPath(f:CourtGrade){
  let start=pathR
  for(const run of southRuns){
    add(f,stations.filter(x=>x>=start&&x<=run.start),[crossing,far],landing)
    stair(f,run)
    start=run.end
  }
  const line=(x:number)=>x<=bridgeCorner[0]?mix(far,bridgeCorner[1],prop(x,eastCut,bridgeCorner[0])):
    atU(bridgeCorner,musicEnd,x)
  const endY=(x:number)=>mix(landing(x),-.858,prop(x,15.172,bridgeCorner[0]))
  ribbon(f,[eastCut,15.172,bridgeCorner[0],hedgeEnd].map(x=>[
    vertex([x,crossing],endY(x)),vertex([x,line(x)],endY(x))]))
  const edge=beall(-54,34.51)[1]
  ribbon(f,[crossing,edge,musicEnd[1]].map(z=>[
    vertex([hedgeEnd,z===musicEnd[1]?line(hedgeEnd):z],-.858),vertex([musicX(z),z],musicHeight(z))]))
  const xx=stations.filter(x=>x<=eastCut)
  const rows=[35,36.5,38,39.5,40.63]
  add(f,xx,[far,...rows],lowerBank,'road')
  ribbon(f,[bridgeCorner[1],...rows].map((z,i)=>[
    vertex([eastCut,i?z:far],lowerBank(eastCut,z)),vertex([outer(z),z],lowerBank(outer(z),z))]),'road')
}

function downhill(f:CourtGrade){
  // The orthophoto shows a straight path under the stair, then a narrower
  // tee at the long flight down to the painted parking bay.
  add(f,[pathL,pathR],[pathEnd,28.63,30.2,crossing,far,35.628,37.122,38.47,40.63],
    (_,z)=>pathY(z))
  add(f,[southBlock.e,pathL],[pathEnd,28.63],(_,z)=>mix(bridge.path,-5.11,prop(z,pathEnd,28.63)),'walk')
  const yard=sections([-19.64,-17,-15,-13,-11,pathL],[24.5,27.5,29,30.5,32,33.5,westRun.near],[
    [-626,-623,-616,-598,-517,-516],[-611,-616,-598,-566,-514,-510],
    [-651,-628,-592,-550,-511,-526],[-696,-632,-591,-560,-509,-530],
    [-732,-672,-612,-559,-517,-533],[-778,-702,-626,-563,-523,-534],
    [-757,-722,-659,-611,-549,-541],
  ])
  const west=[-19.64,-17,-15,southBlock.w]
  add(f,west,[stage.s,24.5,southBlock.s],yard,'earth')
  add(f,[...west,southBlock.e],[southBlock.s,28.63],yard,'earth')
  add(f,[...west,-13,-11,pathL],[28.63,29,30.5,32,33.5,westRun.near],yard,'earth')
  stair(f,westRun)
  add(f,[westRun.end,pathL],[westRun.near,westRun.far],x=>
    mix(westRun.top,-5.418,prop(x,westRun.end,pathL)))
  add(f,[-19.64,westRun.start],[westRun.near,westRun.far],flat(westRun.bottom))
  add(f,[-22.674,-21.12,-19.64],[33.72,35.63,37.12,40.63],(x,z)=>
    mix(-7.744,-7.617,prop(z,33.72,40.63))-.045*prop(x,-22.674,-19.64),'stall')
  // The verge starts at the wheel curb. The grass rolls almost half a
  // metre down to the lowered edge of the drive.
  const boundary=[westRun.far,37.61,38.36,39.5,40.63]
  add(f,[-19.64,-19.47],boundary,(_,z)=>mix(-7.618,-7.511,prop(z,westRun.far,40.63)),'curb')
  add(f,[-19.47,-19.16,-18.78,-18.24],boundary,
    sections([-19.47,-19.16,-18.78,-18.24],boundary,[
      [-759,-758,-754,-752],[-752,-750,-747,-743],
      [-739,-741,-735,-722],[-736,-730,-720,-705],[-733,-729,-717,-709],
    ]),'road')
  add(f,[-18.24,-17,-15,-13,-11,pathL],[westRun.far,38.36,39.5,40.63],
    sections([-18.24,-17,-15,-13,-11,pathL],[westRun.far,38.36,39.5,40.63],[
      [-752,-731,-666,-612,-562,-543],[-722,-690,-651,-588,-535,-545],
      [-705,-681,-648,-590,-536,-551],[-709,-683,-649,-596,-549,-561],
    ]),'road')
}
export function theatreSouth(f:CourtGrade){
  eastSide(f)
  stairPath(f)
  downhill(f)
}
