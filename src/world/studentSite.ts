import {metric,plan,studentGrid,studentMainGrid,type XY} from './surveySites'
import {terraceY,westY,left,near} from './studentSouthPlan'
import {portalFlights,stairEnd,stairIn,frontSet,hillFlight,hillLanding,hillFloor,cafeBound,atrium,insideAtrium} from './studentMainPlan'
import {turnIn,turnV,bedX,bedJoin,bedEnd,lemonSoil} from './studentCafeReturn'
import {citrusTrees} from './studentCitrus'
import {laneTrees} from './studentLaneTrees'
import {dockTrees} from './studentDockTrees'
import {bedHeight,beneathBed} from './studentDockBeds'
import {bookstoreSurface,belowBookstore} from './studentLaneGrade'
import {loadingSurface,belowLot} from './studentDockGrade'
import {dohenyGround} from './studentDohenyPlan'
import {studentEntry,entryTerrain,inDrive} from './studentPereiraSite'
import type {Tree} from './campus'

// The Anteater Steps run across the upper edge of West Courtyard. The
// lower two flights grow successively wider towards the food court.
export const flights=[
  {from:22.637,to:25.827,start:.508,landing:27.126},
  {from:27.126,to:30.356,start:.508,landing:32.151},
  {from:32.151,to:35.344,start:-3.954,landing:37.091},
  {from:37.091,to:40.274,start:-7.877,landing:40.78},
]
export const stairR=6.102,steps=10
export const flightY=(i:number)=>terraceY+(westY-terraceY)*i/4
// The west arcade turns through 45 degrees below the dining patio.
// The front face is shared by the deck edge, colonnade and rail piers.
export const northBank=19.083,westReturn=42.397,westEnd=-32.269
export const terraceLimit=flights[0].from
export const stageL=41.757,stageR=52.248,stageY=-.013
export const stageX=(stageL+stageR)/2
export const stageArc=(x:number)=>12.306-Math.sqrt(8.054**2-(x-stageX)**2)
export const upper:XY[]=[
  [westEnd,28.471],[-18.192,28.471],[-4.176,7.618],[-4.176,-10.44],
  [30.5,-10.44],[30.5,-18.994],[38.533,-18.994],[38.533,-24.101],
  [57.483,-24.101],[57.483,-18.994],[70.12,-18.994],[70.12,-8.256],
  [80.94,-8.256],[80.94,7.177],[78.07,7.177],[78.07,13.07],
  [left,13.07],[left,34.668],[9.978,34.668],[9.978,23.196],
  [stairR,23.196],[stairR,terraceLimit],[.508,terraceLimit],[.508,23.196],
  [northBank-23.196,23.196],[northBank-westReturn,westReturn],[westEnd,westReturn],
]

export function nearStudent(x:number,z:number){
  return x>=-39&&x<=123&&z>=-429&&z<=-244
}
export function stairLevel(u:number,v:number){
  if(v<terraceLimit||v>40.78||u>stairR)return
  for(let i=0;i<flights.length;i++){
    const f=flights[i]
    if(v>f.landing)continue
    const a=v<f.to?f.start:(flights[i+1]?.start??f.start)
    if(u<a)return
    return flightY(i+Math.min(1,(v-f.from)/(f.to-f.from)))
  }
}
export function studentLevel(u:number,v:number){
  if(u>=stairEnd&&u<=portalFlights[0].start&&v>=frontSet&&v<=stairIn){
    let base=terraceY
    for(const f of portalFlights){
      if(u>=f.end)return base+(f.top-base)*Math.max(0,(f.start-u)/(f.start-f.end))
      base=f.top
    }
  }
  if(u>stageL&&u<stageR&&v>=stageArc(u)&&v<11.089)return stageY
  if(v>terraceLimit&&v<40.78&&u<=stairR){
    const y=stairLevel(u,v)
    if(y!==undefined)return y
  }
  if(v>=-24.101&&v<=westReturn&&u>=westEnd&&u<=80.94){
    const back=u< -18.192?28.471:u< -4.176?7.618-(u+4.176)*20.853/14.016:
      u<30.5?-10.44:u<38.533?-18.994:
      u<57.483?-24.101:u<70.12?-18.994:-8.256
    const front=u<northBank-23.196?northBank-u:u<.508?23.196:u<stairR?terraceLimit:
      u<9.978?23.196:u<left?34.668:u<78.07?13.07:near+.041
    if(v>=back&&v<=front)return terraceY
  }
  if(u>=westEnd&&u<=15.93&&v>=Math.min(westReturn,northBank-u)&&v<=45.215&&v>22.614)return westY
  if(u>15.86&&u<78.2&&v>42.345&&v<49.428)return westY
}
export function bookGrade(x:number,z:number){
  const {left,right,start,end}=hillFlight
  if(x<left-.484||x>cafeBound||z<48.961||z>59.463)return
  if(x>right)return z<=57.171&&(x<turnIn||z<turnV)?hillFloor:undefined
  if(z<51.112)return
  return hillFloor+(hillLanding-hillFloor)*Math.min(1,Math.max(0,(z-start)/(end-start)))
}

export function studentGround(x:number,z:number){
  const entry=studentEntry(x,z)
  if(entry!==undefined)return entry
  if(x>44&&x<121&&z< -319&&z> -409){
    const [u,v]=metric(studentMainGrid,x,z)
    const loading=loadingSurface(u,v)??bedHeight(u,v)
    if(loading!==undefined)return loading
  }
  if(x>56&&x<157&&z< -242&&z> -417){
    const [u,v]=metric(studentMainGrid,x,z)
    if(u>64.388&&u<=bedX&&v>=bedJoin&&v<=bedEnd)return lemonSoil(u,v)
    const street=bookstoreSurface(u,v)
    if(street!==undefined)return street
  }
  const patio=dohenyGround(x,z)
  if(patio!==undefined)return patio
  if(!nearStudent(x,z))return
  if(z>-306&&z< -279&&x>52&&x<76&&insideAtrium(...metric(studentMainGrid,x,z)))return atrium.y
  if(z>-284&&x>43){
    const grade=bookGrade(...metric(studentMainGrid,x,z))
    if(grade!==undefined)return grade
  }
  return studentLevel(...metric(studentGrid,x,z))
}
export function studentSubstrate(x:number,z:number,raw:number){
  raw=entryTerrain(x,z,raw)
  if(x>42&&x<122&&z< -315&&z> -410){
    const [u,v]=metric(studentMainGrid,x,z)
    raw=belowLot(u,v,beneathBed(u,v,raw))
  }
  if(x>54&&x<160&&z< -241&&z> -419)raw=belowBookstore(...metric(studentMainGrid,x,z),raw)
  const patio=dohenyGround(x,z,.784)
  if(patio!==undefined)raw=Math.min(raw,patio-.119)
  if(!nearStudent(x,z))return raw
  if(z>-306&&z< -279&&x>52&&x<76&&insideAtrium(...metric(studentMainGrid,x,z),1.476))
    return Math.min(raw,atrium.y-.137)
  if(z>-284&&x>43){
    const [a,b]=metric(studentMainGrid,x,z)
    // A one-metre survey cell can cross a diagonal façade. Lower
    // the entire cell at the door and at the outer edge of the patio.
    if(a>63.519&&a<bedX+.214&&b>=bedJoin-.285&&b<bedEnd+.499)
      raw=Math.min(raw,lemonSoil(a,b)-.119)
    if(a>41.512&&a<=cafeBound+1.093&&b>47.88&&b<=58.897){
      if(a<=hillFlight.right+.268){
        if(b<56.045)return Math.min(raw,hillFloor-.119)
        if(a>=42.079){
          const grade=bookGrade(Math.min(a,hillFlight.right),b-.926)
          if(grade!==undefined)return Math.min(raw,grade-.083)
        }
      }else if(b<=58.239)return Math.min(raw,hillFloor-.169)
    }
  }
  const [u,v]=metric(studentGrid,x,z)
  if(v>22.494&&v<48.014&&u>westEnd-.413&&u<16.86&&v>Math.min(westReturn-1.51,17.496-u))
    return Math.min(raw,westY-.232)
  if(u>westEnd-.4&&u<.43&&v>11.61&&v<westReturn+.042)return Math.min(raw,terraceY-.158)
  if(v>41.895&&v<49.695&&u>15.86&&u<78.43)return Math.min(raw,westY-.192)
  if(u<=80.52&&v>=-23.8&&v<=22.93&&u>=-4.05)return Math.min(raw,terraceY-.212)
  return raw
}

// Reassign the small crowns of the terrace planters. The deck is six
// metres above bare earth. The tiled arcade, stairs and shade roofs
// had been included in the crown envelopes by the automated survey.
const planters=[
  [10.541,3.524,3.614,2.471],[10.32,-3.367,3.459,2.285],
  [16.48,3.057,3.445,2.365],[22.612,3.136,3.94,2.356],
  [16.716,-3.347,3.817,2.395],[22.644,-3.353,3.685,2.49],
  [71.398,3.015,3.693,2.29],[76.92,3.155,3.416,2.06],
  [83.137,3.255,3.476,2.18],[83.159,-3.708,3.81,2.113],
  [-.217,21.106,3.561,2.206],[6.606,21.192,3.971,2.497],
  [83.157,-6.839,3.745,2.327],[81.712,6.449,3.463,2.17],
] as const
export const studentPlanters=planters
// Small callery pears visible through the paving bands. The 2023 tree
// inventory distinguishes the two eastern boles under the joined crown.
// Trunk centres follow the circular wells in the 2024 to 2026 orthos.
// Heights, crown spans, crown skirt and offset use local 3DEP returns.
export const pearWells=[
  [33.805,79.939,3.816,1.923,1.862,123,138,68,72],
  [34.286,83.791,3.777,1.943,1.774,124,132,208,42],
  [45.378,75.047,4.341,2.978,2.792,123,154,177,109],
  [48.654,75.316,4.147,3.166,2.847,141,139,71,42],
] as const
export function studentTrees(trees:Tree[]){
  // Match original centroids explicitly so later reordering or editing
  // of the tree catalog cannot relocate unrelated vegetation.
  const source=[
    [13.1,32.7],[23.1,-3.2],[17.9,5.1],[29.9,5.8],[38.7,8],[56.8,8.5],
    [61.9,8.2],[72.3,5.6],[79.3,6.5],[57.4,47.9],[.6,20.9],[13.3,23.7],
    [66.6,47.2],[86.8,17.7],
  ]
  // Three crowns are the belfry and the two steel roofs. The tower
  // top and the highest return agree to a few centimetres. Reassign
  // their records to measured crowns in the gardens at either end.
  // Preserve order and tree count for the seeded grove variations.
  const onStreet=[
    [-63.1,-39.86,-35.822,-45.838,7.293,5.361],
    [-47.35,-45.33,-79.186,-41.141,7.184,5.252],
    [-74.89,-37.20,-83.741,-40.965,7.597,5.872],
    [-51.35,-44.26,-50.606,-43.927,8.23,5.938],
    [-52.66,-41.33,-52.417,-39.596,6.914,4.522],
    [-57.8,-44.84,-57.36,-44.82,5.659,3.356],
  ]
  // The canopy fit along the long café planter lost its low outer
  // returns to the trellis. Preserve the trunks and replace the crown
  // dimensions only, using the isolated patches above the steel.
  const planterTrees=[
    [52.2,60.44,5.293,4.703,4.167],[57.03,60.25,6.638,6.115,5.905],
    [56.52,64.29,6.802,6.847,5.68],
  ]
  for(let j=trees.length-1;j>=0;j--){
    const t=trees[j]
    if(inDrive(t[0],t[1])){
      const [x,z]=metric(studentMainGrid,t[0],t[1])
      const q=onStreet.find(p=>Math.hypot(p[0]-x,p[1]-z)<.054)
      if(q){
        const [, ,a,b,h,d]=q
        const profile=(145<<24|144<<16|121<<8|143)>>>0
        t.splice(0,t.length,...plan(studentMainGrid,a,b),h,t[3],d,d*.827,
          studentMainGrid.angle+(a+b)%Math.PI,1,17,profile,undefined,undefined)
        continue
      }
    }
    if(!nearStudent(t[0],t[1]))continue
    if(t[0]>51&&t[1]>-268){
      const [x,z]=metric(studentMainGrid,t[0],t[1])
      const patch=planterTrees.find(([a,b])=>Math.hypot(a-x,b-z)<.032)
      if(patch){
        t[2]=patch[2]
        t[4]=patch[3]
        t[5]=patch[4]
        continue
      }
    }
    const [u,v]=metric(studentGrid,t[0],t[1])
    if(u<-.09||u>87.35||v< -4.98||v>48.71||u>77.97&&v>27.082)continue
    const i=source.findIndex(([a,b])=>Math.abs(u-a)<.076&&Math.abs(v-b)<.076)
    const q=planters[i]
    if(!q)continue
    const [x,z,h,w]=q
    const c=studentGrid
    const profile=(136<<24|116<<16|128<<8|128)>>>0
    t.splice(0,t.length,...plan(c,x,z),h,'oak',w,w*.911,
      c.angle+(i*.583)%Math.PI,1,10+i%4,profile,undefined,undefined)
  }
  dockTrees(trees)
  laneTrees(trees)
  citrusTrees(trees)
  for(const [i,[u,v,h,w,d,tint,skirt,dx,dz]] of pearWells.entries()){
    const [x,z]=plan(studentMainGrid,u,v)
    if(trees.some(a=>Math.hypot(a[0]-x,a[1]-z)<.817))continue
    const profile=(tint<<24|skirt<<16|dz<<8|dx)>>>0
    trees.push([x,z,h,'oak',w,d,studentMainGrid.angle,1,i===2?13:10,profile,
      0x68809174,0x8186767d])
  }
}
