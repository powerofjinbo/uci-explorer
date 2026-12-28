import {divisions,type Ground} from './studentGradeField'
import {profile,type CourtGrade} from './highBayGrade'
import {courtEast,courtWest,east,west,northEast,northWest,front,left,right,arch,towers,stairSize,utility} from './engineeringGatewayPlan'
import {broadWalk,serviceApproach,serviceY,sharedX,seamLine,walkLeft,walkRight,lip,
  landing,lowForecourt,court,mainToe} from './engineeringGatewayLevels'
import type {XY} from './surveySites'

export const northLimit=-42.35,westLimit=-129.35
export const entryEnd=9.686
export const bank:XY[]=[[landing,walkLeft],[-4.474,walkLeft],[-4.474,-89.12],
  [10.764,-89.12],[10.764,-87.095],[18.229,-87.095],[18.229,left],[front,left]]
export const bankX=profile(bank)
const westStations=[-33.856,-30.555,-27.393,-25.75,-20.456,-16.731,-12.483,-9.758,
  -4.474,-4.419,-.84,2.841,5.721,5.761,9.732,10.764,10.828,11.873,15.717,18.229,18.306,front]
// The central bypass follows the valley, between the west entry walk
// at level 2 and the retaining wall above the three staggered planters.
const westLevel=profile([[-33.856,13.171],[-30.555,14.32],[-27.393,15.42],[-25.75,15.788],
  [-20.456,15.969],[-12.484,15.984],[-.84,15.957],[9.732,15.989],[front,15.944]])
const midLevel=profile([[-33.856,13.037],[-30.555,13.149],[-27.393,13.292],[-20.456,13.682],
  [-12.483,14.056],[-4.419,14.398],[2.841,14.896],[9.732,15.259],[15.717,15.587],
  [18.229,15.899],[front,15.982]])
const bedLevel=profile([[-33.856,12.887],[-30.555,12.96],[-27.393,13.017],[-25.75,13.032],
  [-20.456,13.178],[-16.731,13.311],[-12.483,13.363],[-4.474,13.411],
  [-4.419,13.552],[5.721,13.545],[10.764,13.518],[10.828,15.454],[11.873,15.458],
  [15.717,15.627],[18.229,15.763],[front,15.978]])
const ridge=profile([[-33.856,-98.8],[-20.456,-97.8],[-12.483,-97.28],
  [-4.474,-96.764],[5.761,-96.13],[11.873,-95.9],[front,-95.331]])
export const bypassLeft=(v:number)=>ridge(v)-.263,bypassRight=(v:number)=>ridge(v)+1.452
const shoulder=profile([[-33.856,13.137],[-30.555,13.913],[-27.393,14.452],[-25.75,14.666],
  [-20.456,15.05],[-16.731,15.084],[-12.483,15.298],[-4.474,15.462],
  [-.84,15.518],[5.761,15.493],[9.732,15.536],[15.717,16.019],[18.229,15.989],[front,15.951]])
const planter=profile([[-33.856,12.97],[-30.555,13.047],[-27.393,13.18],[-25.75,13.706],
  [-20.456,14.127],[-16.731,14.225],[-12.483,14.391],[-4.474,14.528],
  [-.84,14.793],[5.761,15.092],[9.732,15.174],[11.873,15.521],[15.717,15.617],[18.229,15.829],[front,16.243]])
const outer=profile([[-33.856,12.948],[-30.555,12.997],[-27.393,13.058],[-25.75,13.596],
  [-20.456,13.794],[-16.731,13.883],[-12.483,14.338],[-4.474,14.401],[-4.419,14.201],
  [-.84,14.151],[5.761,14.435],[9.732,14.573],[10.764,14.766],[10.828,15.473],
  [15.717,15.598],[18.229,15.972],[front,16.241]])
export const bankTop:Ground=(u,v)=>{
  const entrance=v< -20.456?westLevel(v):15.954
  return profile([[courtWest,entrance],[-102.776,westLevel(v)-.074],
    [-100.382,shoulder(v)],[bypassLeft(v),midLevel(v)+.026],[bypassRight(v),midLevel(v)],
    [-93.225,planter(v)], [bankX(v)-1.666,outer(v)],[bankX(v),bedLevel(v)]])(u)
}
export function bankHeight(i:number,u:number,v:number){
  const [a]=bank[i]
  const z=i>0&&v===a?westStations.find(w=>w>a)!:v
  return bankTop(u,z)
}
export const palmY:Ground=(u,v)=>13.308+.008*Math.sin((u+v)*.8)-.0179*Math.max(0,-v-15.532)

function gardens(field:CourtGrade){
  const [nw,ne]=towers
  // A terraced bank separates the upper west doors from the palm walk.
  // Surveyed stations track the small jogs in the retaining wall.
  const seams=[()=>courtWest,()=>-102.776,()=>-100.382,bypassLeft,
    bypassRight,()=>-93.225]
  for(let i=1;i<seams.length;i++){
    const end=i===1?18.229:18.306
    const zs=westStations.filter(v=>v<=end)
    if(i===1){
      field.run(zs.filter(v=>v<=-20.456),seams[i-1],seams[i],bankTop,'earth',true,.492)
      field.run(zs.filter(v=>v>=-20.456),seams[i-1],seams[i],bankTop,'walk',true,.492)
    }else field.run(zs,seams[i-1],seams[i],bankTop,i===4?'walk':'earth',true,.492)
    field.run([end,front],seams[i-1],seams[i],bankTop,'walk',true,.504)
  }
  // A grade break on each return keeps the retaining face vertical.
  // Sweeping a single triangle around a square corner would project its
  // plane several metres below the ground at the adjacent metre posts.
  for(let i=0;i<bank.length;i+=2){
    const [a,x]=bank[i],[b]=bank[i+1]
    const from=i===0?-33.856:a
    const v=westStations.filter(z=>z>from&&z<b)
    const height:Ground=(u,z)=>bankHeight(i,u,z)
    field.pad([-93.225,x-1.666],[from,...v,b],height,'earth',1.847)
    field.pad([x-1.666,x],[from,...v,b],height,b===front?'walk':'earth',2.982)
    field.run(divisions(a,b,2.31,[entryEnd,18.09]),()=>x,()=>arch,court,'walk',true,.384)
  }
  const landingY=profile([[nw.x,15.99],[-111.08,16.156],[-107.221,16.112],[courtWest,15.749]])
  const terrace:Ground=(u,v)=>{
    const foot=broadWalk(u,-33.856)
    const mid=14.93+.124*Math.max(0,1-Math.abs(u+108.26)/3.42)-.07*Math.abs(u+109.813)
    return profile([[-33.856,foot],[-31.93,foot+.594],[-30.555,mid],[-28.568,mid+.779],[nw.z,landingY(u)]])(v)
  }
  field.pad(divisions(nw.x,courtWest,2.412),[-33.856,-31.93,-30.555,-28.568,nw.z],terrace,'earth')
  field.pad([nw.x+stairSize,courtWest],[nw.z,nw.z+stairSize],
    (_,v)=>15.959-.007*(v+23.5),'walk')
  const crown=profile([[westLimit,14.123],[-126.241,14.521],[-122.33,14.568],[-118.889,14.543],
    [-116.201,14.491],[nw.x,13.977]])
  field.pad(divisions(westLimit,nw.x,2.416),[-33.856,-32.738,-32.065,northWest],(u,v)=>{
    const foot=broadWalk(u,-33.856),y=crown(u)
    return profile([[-33.856,foot],[-32.738,foot+.773*(y-foot)],[-32.065,y],[northWest,14.864]])(v)
  },'earth')
  const mound=profile([[northWest,14.954],[-25.558,15.642],[-20.866,15.927],[12.65,15.977],[27.164,16.12]])
  field.pad([westLimit,west],[northWest,-25.558,-20.866,12.65,27.164],(_,v)=>mound(v),'earth')
  // Raised lawn and palms east of the entrance court.
  field.pad([walkRight,-73.371,-70.885,courtEast],divisions(-25.883,entryEnd,2.662,[lip,landing]),palmY,'earth',.841)
  field.pad([courtEast,-64.1,ne.x],[-25.883,-21.5,ne.z,ne.z+stairSize],palmY,'earth',.83)
  field.pad([ne.x,ne.x+stairSize],[-25.883,-23.86,ne.z],(x,z)=>12.689-.024*(x-ne.x)-.006*(z+23.86),'walk',.582)
  field.pad(divisions(ne.x+stairSize,east,2.494),[-25.883,-24.601,northEast],
    (x,z)=>12.068+.196*(z+25.883)+.016*(east-x),'earth',.684)
}

// At Rockwell the east walk rises to a small terrace before dropping to
// the service road. The terminal vertices also belong to the 317 apron.
export const rockwell:[number,number,number][]=[
  [-65.02802,-33.85967,12.481],[-63.11002,-33.86231,12.47],[-61.49802,-33.86453,12.511],
  [-58.07303,-33.86925,12.48114],[-55.87803,-33.87227,12.462],[-52.51203,-33.8769,12.58897],
  [-50.25803,-33.88,12.674],[-49.53303,-33.881,12.47913],[-48.70703,-33.88214,12.29849],
  [-47.77104,-33.88343,12.178],[-46.46904,-33.88522,12.26996],[-45.17004,-33.88701,12.545],
  [-44.865,-34,12.181],[-41.71,-34,12.123],[-38.555,-34,12.111],[sharedX,-34,12.15],
]
export function gatewayForecourt(field:CourtGrade){
  const x0=-65.159
  field.pad(divisions(westLimit,x0,3.375),[northLimit,-38.446,-33.856],broadWalk,'walk')
  field.pad(divisions(walkLeft,x0,3.06,[walkRight]),[-33.856,-32.618,-29.176,-25.883],broadWalk,'walk')
  const from:typeof rockwell=[[x0,-33.856,broadWalk(x0,-33.856)],...rockwell]
  const boundary=profile(from.map(([u,v])=>[u,v])),elevation=profile(from.map(([u,,h])=>[u,h]))
  const knots=from.map(([u])=>u)
  field.run(knots,boundary,()=>-32.618,(u,v)=>v< -33?elevation(u):serviceApproach(u,v),'walk',false,.593)
  field.pad(knots,[-32.618,-30.75,-27.5,-25.883],serviceApproach,'walk')
  field.pad([east,-40.78,-37.56,sharedX],[-25.883,-24.25,-21,utility.north],serviceY,'walk')
  field.pad([utility.edge,sharedX],[utility.north,...seamLine.map(([v])=>v).filter(v=>v>utility.north&&v<utility.south),
    utility.south],serviceY,'road')
  field.pad(divisions(walkLeft,walkRight,3.35,[arch]),[-25.883,-24.312,lip],lowForecourt,'walk')
  gardens(field)
  const zs=divisions(landing,front,2.31,[...bank.map(([v])=>v),entryEnd,18.09])
  field.run(zs,()=>arch,()=>walkRight,court,'walk',true,.384)
  field.pad([walkRight,-71.859,courtEast],divisions(entryEnd,front,2.223,[14.448,18.09]),court,'walk')
  field.pad([left,arch,right],[front,mainToe],court,'walk')
}
