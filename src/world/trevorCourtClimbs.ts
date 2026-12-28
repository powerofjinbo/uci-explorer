import {annex,deck,exitStair as exit,four,gardenStair,plaza,sideStair,southStair,
  terrace,three,tower,two} from './contemporaryPlan'
import {lightBoxes} from './trevorCourtEntry'
import {laneU,laneV} from './trevorCourtLawn'
import {mix,prop} from './trevorCourtPlan'

const storeys=[plaza,two,three,four]
function tread(q:number,a:number,b:number,lo:number,hi:number){
  const n=Math.round((hi-lo)/.168)
  return mix(lo,hi,(1+Math.floor(prop(q,a,b)*n))/n)
}

// For a flight above a path, only switch layers when the previous foot
// height reaches it. This keeps pedestrians on the ground under the open
// stringers and lets them take the same stair in either direction.
export function galleryLevel(u:number,v:number,previous:number|undefined,ceiling:number){
  const high=(y:number)=>y<=ceiling+.000001&&previous!==undefined&&Math.abs(previous-y)<.48
  if(u>=terrace.u&&u<=terrace.end&&v>=tower.d&&v<=terrace.v&&high(plaza))return plaza
  const a=sideStair
  if(u>=a.run[0]&&u<=a.run[1]&&v>=a.v&&v<=a.d){
    const h=tread(u,a.run[0],a.run[1],a.levels[0],a.levels[1])
    if(high(h))return h
  }
  if(u>=deck.u&&u<=deck.end&&v>=deck.v&&v<=deck.d&&high(two))return two
  const {run:[l,b,c,h],u:left,end:right,levels:[lo,mid,hi]}=southStair
  if(u>=left&&u<=right&&v>=l&&v<h){
    const y=v<b?tread(v,l,b,lo,mid):v<c?mid:tread(v,c,h,mid,hi)
    if(high(y))return y
  }
  if(u>=exit.u&&u<=exit.end&&v>=exit.v&&v<=exit.back&&previous!==undefined){
    for(let i=0;i<storeys.length;i++){
      if(v>=exit.floor&&high(storeys[i]))return storeys[i]
      if(i===3||v>=exit.floor)continue
      const rest=exit.landings[i]
      const h=v<=exit.landing?rest:u>exit.mid?tread(v,exit.floor,exit.landing,storeys[i],rest):
        tread(v,exit.landing,exit.floor,rest,storeys[i+1])
      if(high(h))return h
    }
  }
}

export function galleryObstacle(u:number,v:number,y:number,r:number){
  const block=(left:number,right:number,back:number,face:number)=>
    u>left-r&&u<right+r&&v>back-r&&v<face+r
  if(v<8&&u< -22&&lightBoxes.some(([a,b])=>Math.abs(u-a)<.841+r&&Math.abs(v-b)<.841+r))return true
  if(v>=8.75&&u< -3.45){
    const t=terrace,f=gardenStair
    if(y> -1.42&&block(t.u-.78,t.end,t.v-.127,t.v-.074))return true
    if(y<= -1.42&&(block(t.u,t.u+.3,tower.d,t.v)||block(t.wall,t.end,tower.d,t.v)))return true
    if(block(t.end,f.run[0],f.d-.12,f.d-.06))return true
  }
  if(v>sideStair.d&&v<laneV&&Math.abs(u-laneU(v))<.131+r&&y<-.74)return true
  if(y<-.80&&block(-22.62,-20.28,13.55,19.59))return true
  if(u>21&&y<0&&block(sideStair.run[0],annex.end+.4,sideStair.d-.125,sideStair.d-.055))return true
  if(y>1&&u>=deck.u){
    if(block(deck.u,deck.end,deck.d-.13,deck.d-.07)||
      block(deck.end-.13,deck.end-.07,deck.v,deck.d))return true
  }
  if(y>-.28&&v>=southStair.run[0]&&v<deck.v){
    for(const x of [southStair.u+.07,southStair.end-.07])if(Math.abs(u-x)<.024+r)return true
  }
  if(u>=exit.u&&u<=exit.end&&v>exit.v&&v<exit.back&&y>-.31){
    return block(exit.mid-.023,exit.mid+.067,exit.landing,exit.floor)||
      block(exit.u,exit.end,exit.v,exit.v+.09)
  }
  return false
}
