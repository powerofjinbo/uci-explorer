import type {XY} from './surveySites'

// McGaugh Hall, UCI 503. Two limestone bars with rounded ends slide past
// each other between two patinated laboratory wings. +u is east and +v is
// south on the building grid. Elevations refer to the campus datum.
export const ground=9.5,storey=4.572,footing=4.45
export const floorAt=(i:number)=>ground+i*storey
export const sill=15.15,head=16.826
export type Bar={u:number,r:number,n:number,s:number,roof:number,cap:number}
export const westBar:Bar={u:-16.38,r:2.815,n:-30.45,s:25.93,roof:32.42,cap:32.75}
export const eastBar:Bar={u:-8.79,r:2.815,n:-34.42,s:21.95,roof:37.15,cap:37.35}
export const barFace=(b:Bar,side:number)=>b.u+side*b.r
export const facets=10

// Anticlockwise as drawn with south downwards. A frame built on any edge
// then has its positive depth outside, including on the faceted drums.
export function stadium(b:Bar,r=b.r):XY[] {
  const points:XY[]=[]
  for(const [v,start] of [[b.s,Math.PI],[b.n,0]])
    for(let i=0;i<=facets;i++){
      const a=start-Math.PI*i/facets
      points.push([b.u+r*Math.cos(a),v+r*Math.sin(a)])
    }
  return points
}

// A glazed lobby closes both ends of the slot between the two bars.
export const slotNorth=-31,slotSouth=22,slotRoof=32.48
export const slotRoom=5.5
export const windowPitch=2.743,windowWidth=1.524
// The ten windows of a long face share one shallow recess.
export const recess={depth:.1,glass:.3,width:27.5,low:14.617,high:17.36}
export const westWindows=12.1,eastWindows=-20.59
export const portalDepth=2.2

// The spandrels are the reference plane of both wings.
export const nw={west:-43.9,north:-37.25,east:-15.93,south:-3.53,top:2,roof:27.78}
export const se={west:-9.61,north:-5.03,east:51.4,south:28.79,top:3,roof:32.35}
export const notch={west:18.45,east:23.3,depth:2.3,low:13.88,high:27,
  slot:[19.98,21.68],from:14.95,to:25.75,thickness:1.2}
export const module=2.1336,light=.7112,pair=1.4224
export const glassInset=.56,topInset=.58,baseInset=.5
export const crownInset=1.6,curbInset=2.4
export const crownRise=1.05,crownRun=crownInset-topInset
export const tube={y:13.6,out:.07,r:.5}
export const slit={low:14.97,high:16.7,r:.865}

// Two bays run the full height of the short elevations.
export const bay={base:6.3,front:4.6,out:2.36,r:1.05,cells:13}
export const westBay={u:nw.west+glassInset,v:-20.4,angle:Math.PI/2,top:27.8}
export const eastBay={u:se.east-glassInset,v:11.9,angle:-Math.PI/2,top:32.37}
// The parapet line of the wing, measured from the back of either bay.
export const capInner=glassInset-crownInset
const spread=(bay.base-bay.front)/bay.out
export const bayHalf=(d:number)=>bay.front+spread*(bay.out-Math.max(0,d))

export type Style='pairs'|'side'|'panes'|'lights'
export type Run={
  from:XY,to:XY,m0:number,m1:number,style:Style,lead:number,count:number,
  // Free ends of the horizontal openings and of the aluminium tubes, in
  // metres along the run. The short sides turn a tube down beside the bay.
  tip0?:number,tip1?:number,dome0?:number,dome1?:number,elbow0?:number,elbow1?:number,
  service?:boolean,
}
const bayEdge=(b:{v:number},side:number)=>b.v+side*bay.base
export const nwRuns:Run[]=[
  {from:[nw.east,-33],to:[nw.east,nw.north],m0:0,m1:1,style:'panes',lead:1.55,count:0,tip0:1.72},
  {from:[nw.east,nw.north],to:[nw.west,nw.north],m0:1,m1:1,style:'pairs',lead:1.528,count:12},
  {from:[nw.west,nw.north],to:[nw.west,bayEdge(westBay,-1)],m0:1,m1:0,style:'side',lead:1.55,count:1,tip1:8.75,elbow1:9.86},
  {from:[nw.west,bayEdge(westBay,1)],to:[nw.west,nw.south],m0:0,m1:1,style:'side',lead:1.55,count:1,tip0:1.82,elbow0:.71},
  {from:[nw.west,nw.south],to:[barFace(westBar,-1)+.04,nw.south],m0:1,m1:0,style:'pairs',lead:1.55,count:11},
]
export const seRuns:Run[]=[
  {from:[se.west,24.1],to:[se.west,se.south],m0:0,m1:1,style:'panes',lead:1.55,count:0,tip0:2.2},
  {from:[se.west,se.south],to:[notch.west,se.south],m0:1,m1:1,style:'pairs',lead:1.55,count:12,tip1:27.51,dome1:28.46},
  {from:[notch.east,se.south],to:[se.east,se.south],m0:1,m1:1,style:'pairs',lead:1.55,count:12,tip0:.3,dome0:-.45,service:true},
  {from:[se.east,se.south],to:[se.east,bayEdge(eastBay,1)],m0:1,m1:0,style:'side',lead:1.55,count:1,tip1:8.75,elbow1:9.86},
  {from:[se.east,bayEdge(eastBay,-1)],to:[se.east,se.north],m0:0,m1:1,style:'side',lead:1.55,count:1,tip0:1.88,elbow0:.77},
  {from:[se.east,se.north],to:[notch.east,se.north],m0:1,m1:1,style:'pairs',lead:1.66,count:12,tip1:27.8,dome1:28.55},
  {from:[notch.west,se.north],to:[barFace(eastBar,1)-.04,se.north],m0:1,m1:0,style:'pairs',lead:1.62,count:11,tip0:.55,dome0:-.41},
]
// Ground and top storeys follow both notches. The middle storeys do not.
function returns(v:number,inward:number):Run[] {
  const back=v+inward*notch.depth
  const [a,b]=inward<0?[notch.west,notch.east]:[notch.east,notch.west]
  return [
    {from:[a,v],to:[a,back],m0:1,m1:-1,style:'lights',lead:0,count:3},
    {from:[a,back],to:[b,back],m0:-1,m1:-1,style:'lights',lead:0,count:8},
    {from:[b,back],to:[b,v],m0:-1,m1:1,style:'lights',lead:0,count:3},
  ]
}
export const notchRuns=[returns(se.south,-1),returns(se.north,1)]

const eastDrum=stadium(eastBar),westDrum=stadium(westBar)
const bayPlan=(b:typeof westBay):XY[]=>{
  const side=b.angle>0?-1:1
  return [[b.u,b.v+side*bay.base],[b.u+side*bay.out,b.v+side*bay.front],
    [b.u+side*bay.out,b.v-side*bay.front],[b.u,b.v-side*bay.base]]
}
const last=facets+1
export const mcgaughOutline:XY[]=[
  [nw.west,nw.north],...bayPlan(westBay).map(([u,v],i):XY=>i%3?[u,v]:[nw.west,v]),
  [nw.west,nw.south],[barFace(westBar,-1),nw.south],
  ...westDrum.slice(0,last),[barFace(westBar,1),slotSouth],[barFace(eastBar,-1),slotSouth],
  ...eastDrum.slice(1,5),[se.west,24.63],[se.west,se.south],[se.east,se.south],
  ...bayPlan(eastBay).map(([u,v],i):XY=>i%3?[u,v]:[se.east,v]),
  [se.east,se.north],[barFace(eastBar,1),se.north],
  ...eastDrum.slice(last),[barFace(eastBar,-1),slotNorth],[barFace(westBar,1),slotNorth],
  ...westDrum.slice(last,last+5),[nw.east,-33.22],[nw.east,nw.north],
]
const flat=(a:number,b:number,c:number,d:number):XY[]=>[[a,b],[c,b],[c,d],[a,d]]
const g=baseInset
// Both recessed main doors are open to the edge of their thresholds.
const westPortal=[westWindows-windowPitch/2-windowWidth/2,westWindows+windowPitch/2+windowWidth/2]
const eastPortal=[eastWindows-windowPitch/2-windowWidth/2,eastWindows+windowPitch/2+windowWidth/2]
export const portals={west:westPortal,east:eastPortal}
export const mcgaughWalls:XY[][]=[
  flat(nw.west+g,nw.north+g,nw.east-g,nw.south-g),
  [[se.west+g,se.north+g],[notch.west-g,se.north+g],[notch.west-g,se.north+notch.depth+g],
    [notch.east+g,se.north+notch.depth+g],[notch.east+g,se.north+g],[se.east-g,se.north+g],
    [se.east-g,se.south-g],[notch.east+g,se.south-g],[notch.east+g,se.south-notch.depth-g],
    [notch.west-g,se.south-notch.depth-g],[notch.west-g,se.south-g],[se.west+g,se.south-g]],
  bayPlan(westBay),bayPlan(eastBay),
  [...westDrum.slice(0,last),...westDrum.slice(last),[barFace(westBar,-1),westPortal[0]],
    [barFace(westBar,-1)+portalDepth,westPortal[0]],[barFace(westBar,-1)+portalDepth,westPortal[1]],
    [barFace(westBar,-1),westPortal[1]]],
  [...eastDrum.slice(0,last),[barFace(eastBar,1),eastPortal[1]],[barFace(eastBar,1)-portalDepth,eastPortal[1]],
    [barFace(eastBar,1)-portalDepth,eastPortal[0]],[barFace(eastBar,1),eastPortal[0]],...eastDrum.slice(last)],
  flat(barFace(westBar,1)-.05,slotNorth+.9,barFace(eastBar,-1)+.05,slotSouth-.9),
]

// Roof membranes end inside the curbs and tuck below the stone copings.
const c=curbInset
export const nwRoof:XY[]=[[nw.west+c,nw.north+c],[nw.east-c,nw.north+c],[nw.east-c,-31.9],
  [barFace(westBar,-1)+.2,-30.3],[barFace(westBar,-1)+.2,nw.south-c],[nw.west+c,nw.south-c]]
export const seRoof:XY[]=[[barFace(eastBar,1)-.2,se.north+c],[notch.west-c,se.north+c],
  [notch.west-c,se.north+notch.depth+c],[notch.east+c,se.north+notch.depth+c],[notch.east+c,se.north+c],
  [se.east-c,se.north+c],[se.east-c,se.south-c],[notch.east+c,se.south-c],
  [notch.east+c,se.south-notch.depth-c],[notch.west-c,se.south-notch.depth-c],
  [notch.west-c,se.south-c],[se.west+c,se.south-c],[se.west+c,23.9],[barFace(eastBar,1)-.2,21.9]]
export const well={step:-31,south:15.6,low:32.45,floor:34.8,walk:37.2,west:-10.87,east:-7.2}
// Centre lines and tops from the elevated returns on the east bar.
export const flues=[[-15.8,40],[-9.5,40.2],[-2.6,40.35],[3.6,40.5],[9.75,40.6]]
export const fanBays=[[-29.4,-24.5,36.45],[-23.3,-17.7,36.5],[-16.8,-12.2,36.95],[-10.6,-5.8,36.8],
  [-4,1.3,36.75],[2.6,7.5,36.75],[8.6,14.4,36.75]]
export const beams=[-33.5,-30,-26.9,-23.8,-20.3,-17,-14.2,-11.6,-8.2,-4.7,-1,2.7,8.4]
// Eleven tilted photovoltaic rows, present in both 2024 and 2026.
const wide=[[3.6,18],[21.7,37.9]],ends=[[3.6,14.3],[27.2,37.9]]
export const solar:{v:number,d:number,spans:number[][]}[]=[
  {v:-.45,d:1.2,spans:[[3.8,10.8],[30.8,37.5]]},{v:1.65,d:1.2,spans:wide},{v:3.8,d:1.2,spans:wide},
  {v:6,d:1.17,spans:wide},{v:8.1,d:1.2,spans:wide},{v:10.35,d:1.17,spans:ends},{v:12.5,d:1.14,spans:ends},
  {v:16.3,d:1.2,spans:[[-.95,18],[21.8,37.9]]},{v:18.45,d:1.24,spans:[[-.95,18],[21.8,37.9]]},
  {v:20.65,d:1.2,spans:[[-.95,18],[23.4,37.9]]},{v:22.8,d:1.24,spans:[[-.95,14.5],[27.2,37.95]]},
]
export const solarHigh=33.15,solarLow=32.77
// Three intake chambers on each wing are joined by narrower couplings.
// The parts are distances along the plenum from its middle.
export const plenums=[
  {u:-42.1,v:-20.4,angle:Math.PI/2,depth:3,y:nw.roof,top:30.45,parts:[[-6.55,-3.05],[-2.1,1.6],[2.55,6.45]]},
  {u:49.6,v:11.875,angle:-Math.PI/2,depth:3,y:se.roof,top:35,parts:[[-6.57,-2.62],[-1.7,1.92],[2.75,6.57]]},
]
export const coralFans=[{v:7.3,top:34.35,flue:6.2},{v:11.45,top:34.45,flue:10.45},{v:15.55,top:34.4,flue:14.6}]
export const flueTop=39.5,paleFans=[-24,-16.7]

export const stone='#dcdadb',tan='#cbb99e',panel='#cdc1b2',joint='#ebe7e1',lintel='#a99e90'
export const patina='#57a49c',patinaShade='#3c877f',steel='#b4b4bd',zinc='#8d8d98',frame='#86b3ad'
export const solid='#9aabb0',teal='#2f6063',pale='#b9babf',gravel='#94756c',shadow='#2c3336'
