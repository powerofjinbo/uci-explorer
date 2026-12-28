// Claire Trevor Theatre in its own building grid, in metres. Wall planes,
// roof falls and cornices are line fits to individual 3DEP returns. The
// glass screen was resected from two photographs with one common eye point.
export type P=[number,number]

// Stage house. All four walls fit within 6 cm over their full height.
export const stage={w:-29.09,e:-13.59,n:-10.47,s:23.07}
// Auditorium, with a narrower neck where it joins the stage.
export const house={w:-10.95,e:2.1,n:-7.96,s:20.57,neckN:-5.4,neckS:18}

// Traversed with the outside on the right-hand side of the plan, so every
// wall runs left to right for an observer in front of it.
export const stageLoop:P[]=[[stage.w,stage.s],[stage.e,stage.s],[stage.e,stage.n],[stage.w,stage.n]]
export const houseLoop:P[]=[
  [stage.e,house.neckS],[house.w,house.neckS],[house.w,house.s],[house.e,house.s],
  [house.e,house.n],[house.w,house.n],[house.w,house.neckN],[stage.e,house.neckN],
]

// Cornice section: outward distance from the wall and elevation. A concave
// flare carries a flat fascia below a concave ribbed metal crown.
export type Crown={start:number,lip:number,out:number,crown:P[],coping:number,inner:number}
export const stageCrown:Crown={
  start:15.32,lip:17.5,out:.8,coping:19.17,inner:-1.06,
  crown:[[.8,18.02],[.6,18.13],[.3,18.235],[0,18.32],[-.2,18.44],[-.4,18.6],[-.52,18.76],[-.62,18.95],[-.7,19.17]],
}
export const houseCrown:Crown={
  start:7.67,lip:9.85,out:.88,coping:11.74,inner:-.96,
  crown:[[.88,10.42],[.7,10.57],[.45,10.75],[.25,10.815],[0,10.91],[-.2,11.08],[-.32,11.24],[-.43,11.45],[-.54,11.74]],
}

// Tapered membrane roofs. Each value is the lowest of four sloping planes.
export type Plane=[a:number,b:number,c:number]
const hip=(u:number,y:number,su:number,n:number,s:number,sv:number):Plane[]=>
  [[su,0,y-su*u],[-su,0,y+su*u],[0,sv,y-sv*n],[0,-sv,y+sv*s]]
export const stagePlanes=hip(-21.32,19.127,.1295,-3.91,16.41,.1681)
export const housePlanes=hip(-5.75,11.363,.088,-1.7,14.1,.1065)
export const level=(planes:Plane[],u:number,v:number)=>Math.min(...planes.map(([a,b,c])=>a*u+b*v+c))
export const foyerRoof=(u:number)=>6.76+.0105*u
export const wingRoof=6.79

// Suspended glass screen around the open portico.
export const screen={e:11.5,s:27.22,w:-2.93,n:1.55,west:23.6}
export const rails={under:1.68,foot:1.96,rail:3.53,low:4.4,high:5.65,head:6.3,top:7.6,cap:7.63}
// Bays are one, two or three modules wide. Only the ends of the two-module
// bays stand on the ground. The lines are regressions through both photos.
export const southBays=[1,2,3,3,2,1],eastBays=[1,2,3,3,2,3,3,2,3],westBays=[2,1]
export const southLines=[screen.w,-1.51,.84,4.38,7.91,10.26,screen.e]
export const eastLines=[screen.s,25.884,23.572,20.104,16.636,14.324,10.856,7.388,5.076,1.608]
export const westLines=[screen.west+.06,26.02,screen.s]

// Portico slab, floor and its flared columns. The last three columns are
// hidden in every photograph and continue the measured 9.4 m rhythm.
export const slab={e:10.72,s:26.45,w:-2.15,soffit:6.3,curb:7.15}
export const floorY=-1.12
export const columns:P[]=[[9,24.7],[9,15.3],[9,5.95],[-.45,24.7],[9,-3.43],[9,-11.87],[-.45,-11.87]]
export const shaft=.74,capital=1.42,flareY=3.9
export const vitrine={u:4.95,s:13.45,wall:10.9,n:4.7,plinth:-.72,top:1.95}

// Low L-shaped wing. The upper storey stands back from the eaves and the
// ground floor again from the upper storey, except along the north court.
export const eaves={w:-2.65,joint:13.55,n:-14.2,s:-.75,e:38.55,leg:24.95,end:-32.45}
export const upper={w:10.3,s:-2,n:-13,e:37.45,leg:26.05,end:-31.4}
export const lower={s:-3.75,e:35.95,leg:27.4}
export const eaveY=6.1,sillY=3.1,bandY=5.22,ledgeY=2.45

export const box={a:14.4,b:22.6,top:2.42}
export const stairWell={a:23.4,b:31.2,v:-5.6}
export const awning:[number,number,number][]=[[12.1,3.18,-1.98],[19.7,3.28,-1.98],[19.4,2.35,-.55],[12.4,1.45,.65]]

// Solid blocks either side of the auditorium and the decks beside them.
export const southBlock={w:-13.95,e:-10.85,s:27.2,n:house.neckS,roof:3.83,top:3.93,foot:-6.7}
export const northBlock={w:-13.95,e:-10.85,s:house.neckN,n:-14.8,roof:3.83,top:3.93,foot:-4}
// The south landing, its gallery and the outer strip of the north terrace
// are open gratings: pulses reach the ground in the same half-metre cells.
export const bridge={y:.04,e:-6.95,s:27.35,n:house.s,walk:22.2,end:house.e,ground:-4.25,path:-5.18}
export const terrace={y:.4,w:northBlock.e,e:-2.75,n:-15.95,edge:-14,s:house.n}
// Grated shelves on the block walls: two levels at the same v range.
export const shelfOut=1.1
export const southShelves={n:20.8,s:24.7,levels:[4.16,2.18]}
export const northShelves={n:-13,s:-9,levels:[4.03,2.04]}
export const annex={w:-7.85,e:-2.2,n:-12.9,s:house.n,roof:3.07}
export const dock={w:-15.9,e:-7.8,n:-16.65,s:northBlock.n,y:-.94,foot:-3.8}

// Lettering on the shaded end wall, resected from a single photograph.
// Distances run from the wall's left corner; word gaps are wider than usual.
export const lettering={y:15.56,h:.32,words:[['CLAIRE',1.37,4.03],['TREVOR',4.56,7.57],['THEATRE',8.01,11.22]] as [string,number,number][]}

export const trevorTheatreOutline:P[]=[
  [stage.w,stage.n],[northBlock.w,stage.n],[northBlock.w,northBlock.n],[terrace.w,northBlock.n],
  [terrace.w,terrace.n],[terrace.e,terrace.n],[terrace.e,eaves.n],[eaves.leg,eaves.n],
  [eaves.leg,eaves.end],[eaves.e,eaves.end],[eaves.e,eaves.s],[screen.e,eaves.s],
  [screen.e,screen.s],[screen.w,screen.s],[screen.w,bridge.walk],[bridge.e,bridge.walk],
  [bridge.e,bridge.s],[southBlock.e,bridge.s],[southBlock.e,southBlock.s],[southBlock.w,southBlock.s],
  [southBlock.w,stage.s],[stage.w,stage.s],
]
const square=([u,v]:P,r:number):P[]=>[[u-r,v-r],[u+r,v-r],[u+r,v+r],[u-r,v+r]]
const strip=(a:number,b:number,c:number,d:number,r=.1):P[]=>[[a-r,b-r],[c+r,b-r],[c+r,d+r],[a-r,d+r]]
// The portico stays open to pedestrians between the columns and the legs.
export const trevorTheatreWalls:P[][]=[
  [[stage.w,stage.n],[northBlock.w,stage.n],[northBlock.w,northBlock.n],[terrace.w,northBlock.n],
    [terrace.w,terrace.n],[terrace.e,terrace.n],[terrace.e,house.n],[house.e,house.n],
    [house.e,vitrine.n],[vitrine.u,vitrine.n],[vitrine.u,vitrine.s],[house.e,vitrine.wall],
    [house.e,bridge.walk],[bridge.e,bridge.walk],[bridge.e,bridge.s],[southBlock.e,bridge.s],
    [southBlock.e,southBlock.s],[southBlock.w,southBlock.s],[southBlock.w,stage.s],[stage.w,stage.s]],
  [[upper.w,upper.n],[lower.leg,upper.n],[lower.leg,upper.end],[lower.e,upper.end],
    [lower.e,lower.s],[stairWell.b,lower.s],[stairWell.b,stairWell.v],[stairWell.a,stairWell.v],
    [stairWell.a,lower.s],[upper.w,lower.s]],
  ...columns.map(c=>square(c,shaft/2)),
  // Cross bars close the gap between the two legs of each pair.
  ...southBays.flatMap((n,i)=>n===2?[strip(southLines[i],screen.s-.28,southLines[i+1],screen.s-.28)]:[]),
  ...eastBays.flatMap((n,i)=>n===2?[strip(screen.e-.28,eastLines[i+1],screen.e-.28,eastLines[i])]:[]),
  ...westBays.flatMap((n,i)=>n===2?[strip(screen.w+.28,westLines[i],screen.w+.28,westLines[i+1])]:[]),
]
// Finished floors of the building for first-person movement. Terrain below
// the slab is interpolated and differs from these measured levels.
export function trevorTheatreFloor(u:number,v:number){
  if(u>=house.e&&u<=11.2&&v>=eaves.n&&v<=24.4)return floorY
  if(u>=eaves.w&&u<house.e&&v>=eaves.n&&v<=house.n)return floorY
}
