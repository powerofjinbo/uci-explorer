import {boxPlan} from './rockwellPlan'
import type {XY} from './surveySites'

// The auditorium axis is rotated a little over five degrees from the
// office building. Here u points from the brick end towards the canopy.
// Positive v is the brick elevation on the side facing Engineering Hall.
export const audId=158053286
export const audFloor=12.608,stageFloor=10.352
export const audBack=-10.063,lobby=12.109,vaultStart=-10.348,marquee=23.565
export const radius=13.482,slope=.13715,apex=19.179
export const ridge=(u:number)=>apex+u*slope
export const barrel=(u:number,v:number)=>ridge(u)+Math.sqrt(radius*radius-v*v)-radius
export const vaultWidth=(u:number)=>6.587+.03425*u
export const brickWidth=(u:number)=>6.376+.0312*u
export const towerTop=28.391,towerHeel=8.344,towerEnd=17.493
export const faceW=1.963,bigBay=.932,doorModule=1.832,doorPlane=lobby-.128
export const canopyPost=[20.387,21.552,5.054,7.516] as const
// Intersection with the measured courtyard face of the office block.
// The connector follows that face, including its slight angle.
export const rearJoint=(x:number)=>(5.62-12.967784-x*Math.sin(.08976))/Math.cos(.08976)
export const auditoriumOutline:XY[]=[
  [audBack,-brickWidth(audBack)],[towerHeel,-brickWidth(towerHeel)],
  [towerHeel,rearJoint(towerHeel)],[towerEnd,rearJoint(towerEnd)],
  [towerEnd,-faceW],[16.966,-faceW],[16.966,-.281],[lobby,-.281],
  [lobby,brickWidth(lobby)],[audBack,brickWidth(audBack)],
]
export const auditoriumWalls:XY[][]=[
  [...auditoriumOutline.slice(0,8),[lobby,bigBay],[doorPlane,bigBay],
    [doorPlane,bigBay+2*doorModule],[lobby,bigBay+2*doorModule],...auditoriumOutline.slice(8)],
  boxPlan(canopyPost[0],canopyPost[2],canopyPost[1],canopyPost[3]),
]
