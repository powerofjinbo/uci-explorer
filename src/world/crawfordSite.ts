import type {Tree} from './campus'
import {metric,crawfordHallGrid,type XY} from './surveySites'
import {registerTrees} from './registeredTrees'
import {nearCrawford,crawfordFoot} from './crawfordGrade'
import {eastStair,westStair,guardU,guardN,guardS,bulge,stair,southGate,deck,arch,linkU,gymU,gymWall} from './crawfordHallPlan'
import {upperStair,flightEnd,lowerRuns,poolSteps} from './crawfordRuns'
import {lampBanks,scoring,tiers,shadeTent,eastSeats,driveU,standU,fenceV,returnV,hedgeU,spares} from './aquaticsPlan'

export function crawfordTrees(trees:Tree[]){
  // The apparent pair of trees in the bleachers is actually the two
  // 18 m lighting standards. Three other inventory centres land on the
  // concrete apron or the terrace, with no woody returns at either.
  registerTrees(trees,crawfordHallGrid,[],[[-497,-266],[-466,-247],[-463,-220],[-469,-209],[-485,-184]])
}
export const westTables:XY[]=[[-17.016,23.724],[-13.824,25.221],[-19.949,30.429],[-16.403,32.027]]
export const garden:XY[]=[[-22.44,17.92],[-6.371,17.92],[-6.371,25.51],[-9.32,25.51],[-14.98,22.36],[-19.681,22.36],[-22.44,21.46]]
export const southGarden:XY[]=[[-18.26,39.766],[-18.26,35.303],[-13.63,34.213],[-10.72,31.322],[-6.704,30.899],[-6.704,39.766]]
export const courtyardLamps:XY[]=[[-24.646,22.983],[-24.646,33.471],[10.657,24.064],[16.071,24.064],[21.505,24.064],[26.981,24.064]]
const rect=(a:number,b:number,v:number,w:number):XY[]=>[[a,v],[b,v],[b,w],[a,w]]
export const barriers:{path:XY[],top:number}[]=[
  {path:rect(-51.225,-51.025,-.36,22.762),top:.185},
  {path:rect(34.046,34.216,-17.84,-5.68),top:-1.737},
  {path:rect(36.367,36.538,-15.653,.788),top:-1.64},
  {path:rect(38.581,38.748,-18.12,-6.042),top:-2.48},
  {path:rect(36.418,50.084,2.734,2.942),top:-1.959},
  {path:rect(hedgeU-.161,hedgeU+.051,fenceV,-29.943),top:-2.288},
  {path:rect(hedgeU,standU,fenceV-.121,fenceV+.104),top:-1.473},
  {path:rect(standU-.121,standU+.131,fenceV,returnV),top:-1.519},
  {path:rect(driveU-.122,standU+.104,returnV-.093,returnV+.13),top:-1.519},
  {path:rect(driveU-.126,driveU+.128,returnV,poolSteps.a),top:-1.519},
  {path:rect(driveU-.121,poolSteps.to,poolSteps.a-.106,poolSteps.a+.097),top:-1.523},
  {path:rect(driveU-.137,38.68,poolSteps.b-.073,poolSteps.b+.077),top:-2.286},
  ...spares.map(([u,v])=>({path:rect(u-1.632,u+1.632,v-.909,v+.123),top:-1.714})),
  {path:rect(-42.027,-40.165,-49.953,-45.922),top:-1.714},
  {path:rect(...scoring),top:3.446},
  {path:rect(...shadeTent),top:1.476},
  ...eastSeats.map(([n,s])=>({path:rect(33.09,35.896,n,s),top:-.716})),
  {path:garden,top:2.442},{path:southGarden,top:2.658},
  ...westTables.map(([u,v])=>({path:rect(u-.81,u+.81,v-.71,v+.71),top:2.21})),
  ...lampBanks.map(([u,v])=>({path:rect(u-.27,u+.27,v-.27,v+.27),top:15.399})),
  ...courtyardLamps.map(([u,v])=>({path:rect(u-.09,u+.09,v-.09,v+.09),top:5.243})),
  ...tiers.map(([a,b])=>({path:rect(a,b,-27.472,-22.49),top:.237})),
]

function above(u:number,v:number){
  if(v<guardN||Math.abs(u)>guardU)return
  if(Math.abs(u)<gymU+gymWall&&v> -17.96&&v<17.96)return
  const extended=u>=bulge.left&&u<=bulge.right
  if(v>(extended?bulge.v:guardS))return
  if(u> -31.72&&u< -29.95&&v> -18.9&&v< -6.3)return deck+.012
  return deck
}

// Both balcony and lower service walk pass the same columns. Never
// pull somebody arriving below the soffit up to the balcony above.
export function crawfordLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!nearCrawford(x,z))return
  const [u,v]=metric(crawfordHallGrid,x,z)
  const t=upperStair(u,v)
  if(t!==undefined)return t
  const h=above(u,v)
  if(h!==undefined&&h<=ceiling&&(previous===undefined||previous>=h-.43))return h
  return crawfordFoot(x,z)
}

function barrier(u:number,v:number,y:number,r:number){
  const k=Math.abs(u),z=Math.abs(v-stair.v),gate=z<stair.half
  const flight=u>0?eastStair:westStair,end=flightEnd(flight)
  if(k>guardU-r-.22&&k<end+.55+r&&Math.abs(z-stair.half)<stair.wall+r)return true
  if(v>=stair.v-stair.half-stair.wall&&v<=stair.v+stair.half+stair.wall&&k<=end+.37&&k>=guardU-.3&&!gate)return true
  for(const q of lowerRuns){
    const a=q.along==='u'?u:v,b=q.along==='u'?v:u
    if(a>Math.min(q.from,q.to)-r&&a<Math.max(q.from,q.to)+r&&
      Math.min(Math.abs(b-q.a),Math.abs(b-q.b))<r+.084)return true
  }
  if(y<deck-.411){
    // The bank meets the closed end of the undercroft on each side.
    if(v>17.781-r&&v<56.915+r&&k<31.25+r)return true
    return false
  }
  if(v>guardN-r&&v<guardS+r&&Math.abs(k-guardU)<.232+r&&!gate)return true
  if(k<guardU+r&&Math.abs(v-guardN)<.232+r)return true
  if(k<guardU+r&&(u<southGate.left+r||u>southGate.right-r)){
    const d=u>=bulge.left&&u<=bulge.right?bulge.v:guardS
    if(Math.abs(v-d)<.202+r)return true
    if(v>guardS-.202-r&&v<bulge.v+.202+r&&Math.min(Math.abs(u-bulge.left),Math.abs(u-bulge.right))<.21+r)return true
  }
  if(k<gymU+gymWall+r&&v<17.96&&v> -17.96)return true
  if(k<linkU+r&&z<arch.half){
    const d=Math.min(arch.half,z+r)
    return arch.crown-arch.radius+Math.sqrt(arch.radius**2-d*d)<deck+1.842
  }
  return false
}
export function crawfordObstacle(x:number,z:number,y:number,r:number){
  if(!nearCrawford(x,z))return false
  return barrier(...metric(crawfordHallGrid,x,z),y,r)
}
