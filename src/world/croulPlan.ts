// John V. Croul Hall in its own building grid, in metres. Wall planes and
// roof tiers come from 3DEP returns. Window modules and the curtain wall
// were resected from four photographs held to the same laser corners.
export type P=[number,number]

export const west=-23.08,south=19.97,north=-14.66,east=26.5
export const eaves={w:-24.54,s:21.42,n:-16.14,e:27.95}
export const grade=14.62,cellar=9.45

// Horizontal datums shared by all tan masonry elevations.
export const plinth=15.49,sill1=15.68,head1=17.49,sill2=19.97,head2=21.87
export const course=24,soffit=25.83,eave=26.1,flat=26.97,coping=27.05
// Low roof over the gaps on either side of the drum.
export const ledge=22.78

// Slender grey towers finished in ground-face block.
export const namePier={a:6.62,b:8.76,v:12.22,d:21.5,rim:28.45,well:27.07}
export const eastPier={a:21.1,b:28.05,v:1.95,d:5.58,rim:28.45,well:26.98}
export const stairTower={a:-24.6,b:-14.2,v:-6.02,d:-.08,rim:32.62,roof:32.03,
  notch:-16.1,back:-4.35}
export const towerPlan:P[]=[
  [stairTower.a,stairTower.v],[stairTower.notch,stairTower.v],
  [stairTower.notch,stairTower.back],[stairTower.b,stairTower.back],
  [stairTower.b,stairTower.d],[stairTower.a,stairTower.d],
]

// The curtain wall turns once between the two grey piers.
export const glassV=15.85
export const bend:P=[17.35,glassV],glassEnd:P=[24.8,5.58]
export const diagonal=Math.hypot(glassEnd[0]-bend[0],glassEnd[1]-bend[1])
export const run:P=[(glassEnd[0]-bend[0])/diagonal,(glassEnd[1]-bend[1])/diagonal]
export const out:P=[-run[1],run[0]]
export const onGlass=(s:number,d=0):P=>[bend[0]+run[0]*s+out[0]*d,bend[1]+run[1]*s+out[1]*d]

export const drum={x:17.396,z:-5.517,r:7.31,rim:29.22,roof:27.2}

// Three-light and four-light bays. Distances are the outer block edges.
export const southBay={start:-21.266,step:6.207,w:3.653,lights:4}
export const westBay={start:15.669,step:4.162,w:2.756,lights:3}
export const eastBay={start:-13.82,step:4.162,w:2.756,lights:3}

// A deep vertical slot separates the east pier from the tan wing.
export const slotU=25.3,slotV=-1.2

export const croulOutline:P[]=[
  [west,north],[east,north],[east,slotV],[slotU,slotV],[slotU,eastPier.v],
  [eastPier.b,eastPier.v],[eastPier.b,eastPier.d],glassEnd,bend,
  [namePier.b,glassV],[namePier.b,namePier.d],[namePier.a,namePier.d],
  [namePier.a,south],[west,south],[west,stairTower.d],[stairTower.a,stairTower.d],
  [stairTower.a,stairTower.v],[west,stairTower.v],
]

// Third-floor facades and overhangs. Each inner and outer pair runs left
// to right as seen from outside. The two chamfers meet the round tower.
export type Crown={id:string,inner:[P,P],outer:[P,P]}
export const crowns:Crown[]=[
  {id:'south',inner:[[west,south],[namePier.a,south]],outer:[[eaves.w,eaves.s],[namePier.a,eaves.s]]},
  {id:'west',inner:[[west,stairTower.d],[west,south]],outer:[[eaves.w,stairTower.d],[eaves.w,eaves.s]]},
  {id:'west end',inner:[[west,north],[west,stairTower.v]],outer:[[eaves.w,eaves.n],[eaves.w,stairTower.v]]},
  {id:'north',inner:[[14.55,north],[west,north]],outer:[[15.65,eaves.n],[eaves.w,eaves.n]]},
  {id:'north gap',inner:[[15.35,-12.4],[14.55,north]],outer:[[16.75,-12.85],[15.65,eaves.n]]},
  {id:'east gap',inner:[[20.2,north],[19.65,-12.5]],outer:[[19.1,eaves.n],[18.2,-12.85]]},
  {id:'north end',inner:[[east,north],[20.2,north]],outer:[[eaves.e,eaves.n],[19.1,eaves.n]]},
  {id:'east',inner:[[east,-9.29],[east,north]],outer:[[eaves.e,-8.3],[eaves.e,eaves.n]]},
  {id:'chamfer',inner:[[23.9,-8.24],[east,-9.29]],outer:[[24.85,-7.05],[eaves.e,-8.3]]},
  {id:'slot',inner:[[slotU,eastPier.v],[slotU,-2.38]],outer:[[eaves.e,eastPier.v],[eaves.e,-2.75]]},
  {id:'slot gap',inner:[[slotU,-2.38],[24.13,-2.93]],outer:[[eaves.e,-2.75],[24.75,-4.25]]},
]
