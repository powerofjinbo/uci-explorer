import type {XY} from './surveySites'

// The survey found a 14 ft floor interval. The same levels continue
// from the laboratory bar to the two links and stepped glazing.
export const levels=[14.372,18.639,22.906,27.173,31.44,35.707,39.974]
export const slab=levels[0], terrace=levels[3]
export const yDeck=40.311, parapet=40.527, ridge=41.408
export const west=-41.419,east=38.398,north=-9.676,south=19.974
export const fold=-45.393,foldStart=-7.167,pitch=4.954,foldDepth=1.328
export const lastFold=foldStart+4*pitch
export const stairFront=-43.861
export const annexLeft=3.251,annexRight=30.621,annexBack=-35.481,annexFace=-18.121
export const links=[6.921,11.922,22.621,27.951]
export const innerCourt:XY[]=[
  [12.121,-17.512],[12.121,-10.229],[22.416,-10.229],[22.416,-17.512],
]

export const folded:XY[]=Array.from({length:4},(_,j)=>{
  const a=foldStart+j*pitch
  return [[fold,a],[fold+foldDepth,a+pitch]] as XY[]
}).flat()

export const outline:XY[]=[
  [west,north],[links[0],north],[links[0],-18.009],[-.037,-18.009],
  [-.037,-21.669],[2.934,-21.669],[2.934,annexBack],[annexRight,annexBack],
  [annexRight,-18.629],[33.338,-18.629],[33.338,-15.111],[links[3],-15.111],[links[3],north],[east,north],[east,south],
  [stairFront,south],[stairFront,lastFold],...folded.slice().reverse(),[west,foldStart],
]
export const returnGlass=-6.127
// West entrance. Beyond the fan of four plaza steps the long run
// spans the service access and ends at a second floor gallery.
export const entry={
  low:-18.016,high:-14.837,side:-14.994,returnRun:.307,
  cantilever:3.284,upper:8.703,service:6.921,door:9.469,
  doorLeft:-12.581,doorRight:-10.651,vestibule:11.786,
}
// The lower east fire stair projects beyond the stack above it. Its
// intermediate landing was surveyed at 16.67 m (14 + 12 risers).
export const eastExit={
  north:-16.764,inner:-14.944,outer:-14.783,south:-13.126,
  lower:30.265,loTurn:34.031,upper:30.481,hiTurn:33.685,end:35.235,
  join:links[3]+1.869,mid:slab+14*(levels[1]-slab)/26,
}
export const officeBase={
  left:4.651,right:29.32,rear:-34.062,backZ:-35.789,turn:-21.544,east:-18.495,
  columns:[3.268,10.052,16.84,23.621,30.411],
  // Ground falls by about 1.3 m along the north service passage.
  back:[[3.054,14.354],[7.627,14.354],[8.944,13.763],[11.753,13.706],
    [14.866,13.638],[17.931,13.512],[22.513,13.296],[26.482,13.131],[30.834,13.087]],
}

export const groundEnvelope:XY[]=[
  [west,returnGlass],[entry.door,returnGlass],[entry.door,entry.doorRight],
  [entry.vestibule,entry.doorRight],[entry.vestibule,entry.doorLeft],
  [entry.door,entry.doorLeft],[entry.door,annexFace],[annexLeft,annexFace],
  [annexLeft,officeBase.turn],[officeBase.left,officeBase.turn],
  [officeBase.left,officeBase.rear],[officeBase.right,officeBase.rear],
  [officeBase.right,annexFace],[links[3],annexFace],
  [links[3],north],[37.783,north],[37.783,19.557],[west,19.557],
]
export const steel='#898f90', zinc='#b7bdbf',dark='#363f45',light='#fff2d7',grate='#575c61'
export const stone='#d2c1a9', cement='#b6b2a7',bone='#e6daca', worktop='#b4b9b6'
export const glass='#49788c',border='#3e535d',visor='#526875',onix='#4c5a66'
