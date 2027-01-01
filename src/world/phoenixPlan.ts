import type {XY} from './surveySites'

// Phoenix Food Court, 204. Positive v is the high side of the shed roof.
// Its pitch and azimuth come from a plane fit to 2,080 supported returns.
// The stair edges have a separate, nearly north-south orientation.
export const phoenixAngle=.56586
export const floor=4.692
export const shed=(v:number)=>12.60075+.18882*v
export const girders=[-16.666,-10.817,-4.968]
export const beamAngle=-.313
export const beamLine=(u:number)=>.956/Math.cos(beamAngle)+u*Math.tan(beamAngle)
export const beamTop=12.274,bladeTop=11.657
export const beamEnd=(u:number)=>beamLine(u)+3.01
export const eave=(u:number)=>beamLine(u)-.093
export const west=-15.374,corner=1.708,rear=-9.91
export const lowWest=-5.175,lowGlass=-3.941
export const wingEdge=(u:number)=>14.352-.227*u
export const yardEdge=(u:number)=>9.154-.309*u
export const highWing=6.638,endWall=20.087
export const curtainBack=-8.167,portalBack=3.363
export const threshold=8.573
export const serviceBack=-5.794,plantEnd=-12.061
export const bladeEnd=-15.492,bladeStart=-20.739
export const wallDepth=.607
export const joint=14.438
export const lowOutline:XY[]=[
  [lowWest,rear],[-.955,rear],[-.955,plantEnd],[highWing,plantEnd],
  [highWing,serviceBack],[joint,serviceBack],[joint,-9.812],[endWall,-9.812],
  [endWall,yardEdge(endWall)],[highWing,yardEdge(highWing)],[highWing,13.114],
  [lowWest,wingEdge(lowWest)],
]
export const phoenixOutline:XY[]=[
  [-19.47,rear],...lowOutline.slice(1),[lowWest,beamLine(lowWest)],
  [girders[0],beamLine(girders[0])],[girders[0],curtainBack],[-19.47,curtainBack],
]
export const cheek=(x:number,y:number):XY=>[x-y*Math.sin(beamAngle),beamLine(x)+y*Math.cos(beamAngle)]
export const highBlade:XY[]=[
  cheek(bladeStart,-wallDepth/2),cheek(bladeEnd,-wallDepth/2),
  cheek(bladeEnd,wallDepth/2),cheek(bladeStart,wallDepth/2),
]
// Separate structural leaves keep the two walks beneath the overhang
// and the recessed glazed entry open to visitors.
export const phoenixWalls:XY[][]=[[
  [-19.47,rear],...lowOutline.slice(1,10),[highWing,14.412],[5.462,14.412],
  [5.14,wingEdge(5.14)-1.03],[lowGlass,wingEdge(lowGlass)-1.03],
  [lowGlass,portalBack],[-6.814,portalBack],[-6.814,corner],[west,corner],
  [west,curtainBack],[-19.47,curtainBack],
],highBlade,[
  [-5.346,6.119],[-4.041,6.119],[-4.041,8.047],[-5.346,8.047],
],[
  [-5.346,13.835],[-5.119,13.835],[-5.119,14.864],[-3.374,14.864],
  [-3.374,15.088],[-5.119,15.088],[-5.119,15.962],[-5.346,15.962],
],[
  [8.762,serviceBack],[8.762,-8.611],[12.469,-8.611],[12.469,serviceBack],
],[
  [-2.483,rear],[-2.483,plantEnd],[-.955,plantEnd],[-.955,rear],
],[
  [-19.547,-13.732],[-19.313,-13.732],[-19.313,-11.258],[-19.547,-11.258],
]]
export const buff='#c0b09a',coping='#d7cbb5',stucco='#cbbfac'
export const metal='#516678',steel='#496172',frame='#394c57',sill='#938579'
export const silver='#a9afaa',zinc='#879599',roofSheet='#d4d1c7',paint='#ece8d7'
export const bronze='#786d64'
export const nightGlass='#324348',reveal='#2c3133'
