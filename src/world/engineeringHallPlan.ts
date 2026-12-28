import type {XY} from './surveySites'

// Dimensions refitted to individual lidar returns and to four resected
// photographs. The registered axis is retained. Plan units are metres on
// ehGrid, heights are NAVD88 less 24 m.
export const north=-20.05,south=35.45,westEnd=-45.32,westStep=-10.2,westInner=-39.83
export const courtNorth=1.68,courtEast=2.91,notchU=24,notchV=26.85,street=29.71,endWall=-7.9
export const slotU=6.41,slotV=-18.95

// The tower's glass hangs inside a separate steel frame.
export const tower={west:8.72,east:19.31,north:-21.24,south:-10.66,frame:.36}
export const portalSide=15.78

// Upper outline. The slot beside the lantern is a real recess in the wall.
export const hallShell:XY[]=[
  [slotU,north],[westEnd,north],[westEnd,westStep],[westInner,westStep],
  [westInner,courtNorth],[courtEast,courtNorth],[courtEast,south],[notchU,south],
  [notchU,notchV],[street,notchV],[street,endWall],[portalSide,endWall],
  [portalSide,tower.south],[tower.west,tower.south],[tower.west,slotV],[slotU,slotV],
]

// Finished floors coincide with the paired rails on the glass tower.
export const floors=[10.386,15.71,20.13,24.55,28.99,33.45]
export const coping=14.55,overhang=18.73,wallTop=35.06
export type Row=[sill:number,head:number,transom?:number]
export const windowRows:Row[]=[[16.6,19.45,18.93],[21.04,23.73,23.2],[25.42,28.04,27.51],[29.84,31.86]]
export const joints=[16.49,19.74,20.93,24.02,25.31,28.43,29.73,32.03,33.3]
export const openingWidth=1.98

export type Face={
  name:string
  at:[u:number,v:number,angle:number]
  length:number
  foot:number
  // Local opening centres. World positions follow from the origin and angle.
  windows:number[]
  // Index of the lowest row present on this elevation.
  first:number
}
const series=(first:number,pitch:number,n:number)=>Array.from({length:n},(_,i)=>first+pitch*i)
export const faces:Face[]=[
  {name:'north',at:[slotU,north,Math.PI],length:slotU-westEnd,foot:9.9,windows:series(7.9,3.2,13),first:1},
  {name:'west',at:[westEnd,north,Math.PI/2],length:westStep-north,foot:9.9,windows:[1.85],first:0},
  {name:'step',at:[westEnd,westStep,0],length:westInner-westEnd,foot:9.9,windows:[],first:0},
  {name:'exit',at:[westInner,westStep,Math.PI/2],length:courtNorth-westStep,foot:9.9,windows:[],first:0},
  {name:'courtNorth',at:[westInner,courtNorth,0],length:courtEast-westInner,foot:9.9,windows:series(6.2,3.2,11),first:0},
  {name:'courtEast',at:[courtEast,courtNorth,Math.PI/2],length:south-courtNorth,foot:9.9,windows:series(3.64,2.84,10),first:0},
  {name:'south',at:[courtEast,south,0],length:notchU-courtEast,foot:12.6,windows:series(2.05,2.82,7),first:0},
  {name:'notch',at:[notchU,south,-Math.PI/2],length:south-notchV,foot:12.6,windows:[3.25,6.11],first:0},
  {name:'return',at:[notchU,notchV,0],length:street-notchU,foot:12.6,windows:[],first:0},
  {name:'street',at:[street,notchV,-Math.PI/2],length:notchV-endWall,foot:9.9,windows:series(4.75,2.815,9),first:0},
  {name:'end',at:[street,endWall,Math.PI],length:street-portalSide,foot:overhang,windows:series(2.06,2.82,3),first:1},
  {name:'portal',at:[portalSide,endWall,-Math.PI/2],length:endWall-tower.south,foot:overhang,windows:[],first:0},
  {name:'slot',at:[tower.west,slotV,Math.PI],length:tower.west-slotU,foot:9.9,windows:[],first:0},
  {name:'slotEnd',at:[slotU,slotV,-Math.PI/2],length:slotV-north,foot:9.9,windows:[],first:0},
]

// Second-level bays span two or three of the columns above: 2-3-3-3-2.
export const storefrontGroups=[2,3,3,3,2]
export const storefront=()=>{
  const c=faces[0].windows,half=openingWidth/2
  let k=0
  return storefrontGroups.map(n=>{
    const columns=c.slice(k,k+=n)
    return {from:columns[0]-half,to:columns[n-1]+half,columns}
  })
}
export const canopySpan=[6.2,47.9] as const // local to the north face

// A single masonry arc starts beyond the street wall, passes behind the
// corner pier and encloses the inside of the covered passage.
export const greyWall={u:26,v:17,r:20,end:33.8,inner:15.1,cap:16.65,thickness:.34}
export const greyFace=(u:number)=>greyWall.v-Math.sqrt(greyWall.r**2-(u-greyWall.u)**2)
export const service={from:18.05,to:26.1,head:14.1,depth:.62}
export const gallery={from:18.3,to:25.95}
// The balcony walls were read where they meet the soffit in the night view.
// The first follows the arc's chord, the second returns towards the passage.
export const balcony={corner:[15.78,-1.42] as XY,start:[18.3,.135] as XY,rear:[13.44,2.36] as XY,
  end:[11.95,.2] as XY,far:[8.6,1.67] as XY,court:[8.6,5.1] as XY}
export const soffitLamps:XY[]=[
  [26.24,-6.99],[23.16,-7.07],[20.07,-6.55],[17.06,-5.8],[13.94,-4.5],
  [26.05,-4.45],[23.18,-4.38],[20.36,-3.82],[17.5,-3.03],[14.76,-2.01],[12.21,-.67],[9.86,.85],
  [17.54,-.95],[15.94,-.29],[14.39,.4],
]
export const pier={u0:28.4,u1:29.75,v0:-7.96,v1:-6.12,cap:14.47}

// Street base, planted roof and the terrace reached by two outside stairs.
export const base={front:32.35,from:.65,roof:16.69,sill:12.76,head:14.75,shade:15.31,shadeFront:33.13}
export const niche={roof:15.95,north:-2.35}
export const terrace={deck:15.85,west:20.98,south:37.7,east:32.2,edge:31.99}
export const eastFlight={from:terrace.edge,to:37.14,u0:29.78,u1:31.98,low:12.95}
export const southFlight={from:terrace.west,to:15.92,v0:35.8,v1:terrace.south,low:13.29}
export const pergola={y:20.14,inner:28.95,outer:32.2,north:23.2,south:38.02,west:20,southInner:35.35}

// Exterior exit stair, turned 20 degrees from the building grid.
export const exitStair={u:-43.75,v:-7.9,angle:20*Math.PI/180,length:7.46,width:4,
  half:.75,turn:2.69,floors:[11.75,15.71,20.13,24.6,29.02,33.46]}

// Built-up roofs have continuous falls. There is no step between bars.
export const northFall=(v:number)=>v< -4?33.514-.0207*v:33.568-.0067*v
export const eastFall=(u:number)=>u>6.6?33.43+.0206*u:33.528+.0058*u
export const roofY=(u:number,v:number)=>u<courtEast?northFall(v):v>-4?eastFall(u):Math.max(eastFall(u),northFall(v))
export const plants=[
  {u0:-22.75,u1:-6.15,v0:-13.1,v1:-5.3,y:37.735,shelf:-4.35,ledge:35.04},
  {u0:9.05,u1:24.78,v0:8.58,v1:13.58,y:37.99,shelf:14.3,ledge:35.09},
]
export const stairHead={u0:-30.8,u1:-25.62,v0:-7.47,v1:-1.7}
export const crown={u0:7.35,u1:20.76,v0:-22.74,v1:-9.22,rim:39.46,deck:39.29,soffit:38.5}
