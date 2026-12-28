import type {XY} from './surveySites'

// 518, the walk-up Starbucks on the Bio Sci side of Ring Mall.
// The utility footprint in the old map was offset from the counter
// and left out the screened service tower and the return by the doors.
export const bioCafeId=1051403930
export const cafeOutline:XY[]=[
  [-7.37,-.956],[-4.14,-.956],[-4.14,-1.55],[3.39,-1.55],
  [3.39,-.92],[8.16,-.92],[8.16,4.014],[3.39,4.014],
  [3.39,2.054],[-5.92,2.054],[-5.92,2.88],[-7.37,2.88],
]
export const cafeWalls:XY[][]=[cafeOutline,[
  [-6.938,-.956],[-6.938,-1.485],[-4.14,-1.485],[-4.14,-2.052],[3.452,-2.052],[3.452,-.956],
]]
export const barRoof=10.442,capY=10.962,towerTop=11.21,louverTop=12.714
export const counter=8.215,head=9.493,shade=9.967,toe=6.78
export const cabinet='#3f342e',walnut='#705039',countertop='#dfd9ca',jamb='#302e29',copper='#634635'
export const render='#bd926c',tower='#6f5c54',stone='#987967',metal='#827972',steel='#a8a69c'
export const frontGlass=[-2.303,-1.267,-.125,1.758,2.543,3.395]
