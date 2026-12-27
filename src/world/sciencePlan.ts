import type {XY} from './surveySites'

// Local u points along the main entrance. The fitted centre of the drum
// is 11.48 m east of the source polygon centroid. The wings and rotunda
// are dimensioned directly in this frame, without shearing their walls.
export const drum=27.595,glassRadius=15.091,inner=14.454,chord=10.686
export const shoulder=13.983,slot=3.692,porch=8.921,nose=45.586
export const stack=-31.535,spine=-41.836,returnEnd=-54.014,span=41.539,heel=31.296
export const low=3.536,base=4.394,sill=8.583,soffit=11.568,join=16.234,roof=28.154
export const heights=[3.827,8.593,12.354,16.237,20.201,24.167,28.156]
export const stone='#bc816a',plum='#7b5145',rust='#a5614a',earth='#9d6351'
export const tile='#dbd4c6',lime='#e2d6c6',ivory='#d9c8ae',cream='#cdb599'
export const curtain='#567482',green='#5b7373',ink='#3f4a4c',lintel='#bcb8ae'
export const zinc='#919c9f',cap='#cfcebf',slate='#4a5457',coal='#343234'
export const corner=Math.asin(shoulder/drum)
export const shoulderX=Math.sqrt(drum*drum-shoulder*shoulder)
export const courtAngle=Math.acos(chord/glassRadius)
export const tau=Math.PI*2,halfPi=Math.PI*.5
export const angles=[0,tau/3,-tau/3]
export const arcPoints=(r:number,a:number,b:number,count:number):XY[]=>Array.from({length:count+1},(_,i)=>{
  const t=a+(b-a)*i/count
  return [r*Math.cos(t),r*Math.sin(t)]
})
export const reference:XY[]=[
  [nose,slot],[nose,shoulder],...arcPoints(drum,corner,Math.PI-corner,32),
  [stack,shoulder],[stack,span],[returnEnd,span],[returnEnd,heel],[spine,heel],
  [spine,-heel],[returnEnd,-heel],[returnEnd,-span],[stack,-span],[stack,-shoulder],
  ...arcPoints(drum,Math.PI+corner,tau-corner,32),
  [nose,-shoulder],[nose,-slot],[drum,-slot],[drum,slot],
]
// Three cantilevered reading rooms alternate with curved glass returns.
export const ocular:XY[]=angles.flatMap((_,i)=>arcPoints(glassRadius,
  i*tau/3+courtAngle,(i+1)*tau/3-courtAngle,10)).reverse()

// Separate the two lower halls. The ramp goes straight through the
// footprint and into the cylindrical courtyard.
function vestibule(side:number):XY[]{
  const a=Math.asin(3.302/inner)
  const arc=arcPoints(inner,a,Math.PI-a,39)
  const points:XY[]=[
    [nose,porch],[nose,shoulder],...arcPoints(drum,corner,Math.PI-corner,32),
    [stack,shoulder],[stack,span],[returnEnd,span],[returnEnd,heel],
    [spine,heel],[spine,10.061],[spine+.901,10.061],[spine+.901,3.302],...arc.reverse(),[26.943,3.302],[26.943,porch],
  ]
  return points.map(([u,v]):XY=>[u,v*side])
}
export const lower=[vestibule(1),vestibule(-1)]

