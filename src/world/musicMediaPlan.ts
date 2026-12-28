import type {XY} from './surveySites'

// The directory has a single polygon. The School's plan distinguishes
// Winifred Smith Hall, the Music and Media Building and the teaching wings.
// Coordinates follow the Beall gallery grid across the plaza.
export const smithFloor=-1.148,westFloor=-.861,studioFloor=-3.114,eastFloor=-1.151
export const smithFront=25.807,smithLeft=-27.772,smithRight=.122
export const smithDoors=[3.734,23.962]
export const doorHalf=1.774,doorDepth=.748
export const bridgeEdge=61.12,bridgeFloor=-.79
export const rect=(u:number,v:number,b:number,f:number):XY[]=>[[u,v],[b,v],[b,f],[u,f]]

// Two changes of curvature on the brick elevation above West Peltason.
// Fit the wall returns below the top rails. The end run was occluded
// by the bridge gallery, so stop the polynomial at the window jamb.
export const musicWest=-39.988,musicEast=-1.806
export function musicFront(u:number) {
  const a=u+28.8317778,b=u+16.9389361
  const west=65.2125704-a*a*(.0417968+a*(.0048375+a*.0004155))
  const east=64.135125+b*b*(.0106449+b*(.0001681-b*.0000124))
  const t=Math.min(1,Math.max(0,(u+27.93)/2.92))
  return west+(east-west)*t*t*(3-2*t)
}
export const bendSlope=(u:number)=>(musicFront(u+.002)-musicFront(u-.002))/.004
export const musicLights=[-37.592,-33.941,-29.94,-25.861,-21.744,-17.53,-13.19,-8.973,-4.713]
const curve:XY[]=Array.from({length:46},(_,j)=>{
  const u=musicEast+(musicWest-musicEast)*j/45
  return [u,musicFront(u)]
})
const [a,b]=smithDoors
export const smithWall:XY[]=[
  [smithLeft,smithFront],[-b-doorHalf,smithFront],[-b-doorHalf,smithFront+doorDepth],
  [-b+doorHalf,smithFront+doorDepth],[-b+doorHalf,smithFront],[-a-doorHalf,smithFront],
  [-a-doorHalf,smithFront+doorDepth],[-a+doorHalf,smithFront+doorDepth],[-a+doorHalf,smithFront],
  [smithRight,smithFront],[smithRight,42.39],[smithLeft,42.39],
]
export const musicWall:XY[]=[
  [-34.868,45.921],[-29.888,45.921],[-29.888,42.39],[-2.38,42.39],[-2.38,45.921],[musicEast,45.921],
  [musicEast,55.081],[5.272,55.081],[5.272,60.563],[musicEast,60.563],
  ...curve,[musicWest,59.954],[-34.868,59.954],
]
export const rehearsal:XY[]=[
  [15.185,37.442],[30.386,37.442],[30.386,56.077],[39.967,56.077],
  [39.967,50.126],[47.54,50.126],[47.54,62.226],[30.401,62.226],
  [30.401,63.257],[23.486,63.257],[23.486,56.077],[26.105,56.077],
  [26.105,54.151],[15.185,54.151],
]
export const westRoom=rect(-44.35,28.018,-29.888,45.921)
export const elevator=rect(-51.506,57.145,-47.301,60.851)
export const restrooms=rect(smithRight,25.965,10.163,35.656)
export const eastWall:XY[]=[
  [35.496,18.454],[46.558,18.454],[46.558,47.463],
  [36.217,47.463],[36.217,24.132],[35.496,24.132],
]
export const studioTower=rect(36.345,50.335,39.309,53.688)
const connector:XY[]=[
  [smithRight,39.796],[15.185,39.796],[15.185,47.457],[musicEast,47.457],
  [musicEast,45.921],[-2.38,45.921],[-2.38,42.39],[smithRight,42.39],
]
// The exterior capitals broaden above head height. Only the chamfered
// stem occupies the walkway. The other row is engaged in the long wall.
export const galleryPosts:XY[]=[
  [34.865,17.932],[34.865,24.219],[34.865,32.791],[34.865,40.221],[34.865,47.65],
  [46.281,17.932],[11.485,35.061],[18.865,35.061],[26.245,35.061],[32.328,35.061],
]
const stem:XY[]=[[-.196,-.329],[.196,-.329],[.329,-.196],[.329,.196],[.196,.329],[-.196,.329],[-.329,.196],[-.329,-.196]]
export const artsWalls=[smithWall,musicWall,westRoom,elevator,restrooms,eastWall,rehearsal,studioTower,
  rect(-38.718,49.937,-34.868,57.665),connector,rect(-29.886,30.062,-27.774,30.179),
  ...galleryPosts.map(([x,z])=>stem.map(([u,v]):XY=>[x+u,z+v]))]
export const artsOutline:XY[]=[
  [-44.4,27.863],[-29.785,27.863],[-29.785,42.468],[-28.339,42.468],
  [-28.339,25.101],[.646,25.101],[.646,25.811],[10.292,25.811],
  [10.292,33.828],[33.625,33.828],[33.625,16.386],[47.586,16.386],
  [47.586,49.041],[42.42,49.041],[42.42,50.126],[47.54,50.126],
  [47.54,62.226],[30.401,62.226],[30.401,63.257],[23.486,63.257],[23.486,56.077],
  [26.105,56.077],[26.105,54.151],[15.185,54.151],[15.185,47.457],[musicEast,47.457],
  [musicEast,55.081],[5.272,55.081],[5.272,60.563],[musicEast,60.563],...curve,
  [musicWest,60.255],[-47.131,60.255],[-47.131,60.97],[-51.642,60.97],
  [-51.642,57.018],[-47.131,57.018],[-47.131,57.86],[-43.049,57.86],
  [-43.049,49.93],[-47.049,49.93],[-47.049,45.577],[-44.4,45.577],
]
export const artsLightwell:XY[]=[
  [30.386,39.796],[33.625,39.796],[33.625,49.041],
  [39.967,49.041],[39.967,56.077],[30.386,56.077],
]
