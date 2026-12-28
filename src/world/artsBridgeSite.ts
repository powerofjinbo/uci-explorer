import type {Bridge,Path} from './campus'
import {beallGrid,metric,plan} from './surveySites'

// Stations increase south from the Arts Plaza towards Humanities.
// The city path only supplies the id and the connections to the walks.
// Setting the floor relative to the road underneath put both arrivals
// several metres below their plazas.
export const artsBridgeID=171169264
export const artsEnd=61.12,humanitiesEnd=113.12
export const artsRadius=1.75
export const artsAxis=(v:number)=>-55.073425+.00163391*(v-87)
export const artsArch=(v:number)=>2.464686+.01793274*(v-87)-.0051634256*(v-87)**2
export const artsProfile=[
  [artsEnd,-.79],[65,-.77],[71.4,-.68],[82.5,-.49],[90,-.343],[95,-.26],
  [105,-.17],[111,-.125],[humanitiesEnd,-.122],[116,-.206],[120,-.177],
  [124,-.165],[127.55,-.165],
] as const
export function artsGrade(v:number){
  for(let i=1;i<artsProfile.length;i++){
    const [z,y]=artsProfile[i]
    if(v>z)continue
    const [a,b]=artsProfile[i-1]
    return b+(y-b)*Math.max(0,(v-a)/(z-a))
  }
  return artsProfile[artsProfile.length-1][1]
}
export const artsApron={left:-62.86,right:-47.14,back:127.55}
export const artsPlan=(v:number)=>plan(beallGrid,artsAxis(v),v)
const coords=[...artsPlan(humanitiesEnd),...artsPlan(artsEnd)]
const len=Math.hypot(coords[0]-coords[2],coords[1]-coords[3])
export function surveyedArts(path:Path,paths:Path[]):Bridge{
  // Keep the existing direction and only move the shared graph nodes.
  for(const line of paths){
    if(line===path||line.k!=='walk')continue
    for(const i of [0,line.p.length-2])for(const j of [0,path.p.length-2]){
      if(line.p[i]!==path.p[j]||line.p[i+1]!==path.p[j+1])continue
      line.p[i]=coords[j?2:0]
      line.p[i+1]=coords[j?3:1]
    }
  }
  path.p=coords.slice()
  path.w=2*artsRadius
  return {...path,len,height:d=>artsGrade(humanitiesEnd-d*(humanitiesEnd-artsEnd)/len)}
}
function near(x:number,z:number){
  return x> -187&&x< -141&&z> -363&&z< -292
}
export function artsBridgeLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!near(x,z))return
  const [u,v]=metric(beallGrid,x,z)
  if(v<artsEnd-.00001||v>humanitiesEnd+.00001||Math.abs(u-artsAxis(v))>artsRadius+.00001)return
  const y=artsGrade(v)
  if(y<=ceiling&&(previous===undefined||Math.abs(y-previous)<.638))return y
}
export function artsLanding(x:number,z:number){
  if(x< -166||x> -143||z< -316||z> -294)return
  const [u,v]=metric(beallGrid,x,z)
  if(u>=artsApron.left&&u<=artsApron.right&&v>=humanitiesEnd-.00001&&v<=artsApron.back)return artsGrade(v)
}
export function underArtsLanding(x:number,z:number,raw:number){
  if(x< -168||x> -141||z< -318||z> -292)return raw
  const [u,v]=metric(beallGrid,x,z)
  if(u<artsApron.left-1.3||u>artsApron.right+1.3||v<112||v>artsApron.back+1.3)return raw
  return Math.min(raw,artsGrade(v)-.104)
}
export function artsBridgeObstacle(x:number,z:number,y:number,r=.24){
  if(!near(x,z))return false
  const [u,v]=metric(beallGrid,x,z),h=y-artsGrade(v)
  const d=Math.abs(u-artsAxis(v))
  if(h<-.55||h>4.64)return false
  if(Math.abs(d-2.48)<r+.54&&(Math.abs(v-61.05)<r+.54||Math.abs(v-humanitiesEnd)<r+.54))return true
  if(h>1.27)return false
  if(v>=artsEnd-r&&v<=humanitiesEnd+r&&Math.abs(d-1.647)<r+.105)return true
  return Math.abs(v-humanitiesEnd)<r+.115&&d>2.4-r&&u>=artsApron.left&&u<=artsApron.right
}
