import type { XY } from './surveySites'

// 801. In plan +u points towards Donald Bren Hall, +v towards the car park.
// The north and south thresholds share the same finished floor. The lawn
// below the glazed ballroom continues downhill towards Ring Mall.
export const clubFloor=13.855
export const entryU=-12.58, entryGlass=7.49, gardenGlass=-4.13
export const entryHalf=2.282, pierV=12.871, pierOffset=2.478, pierWidth=.83
export const leftJamb=entryU-entryHalf, rightJamb=entryU+entryHalf
export const memorial={left:-19.61,right:leftJamb,face:10.62}
export const nameWall={left:-9.56,right:6.99,face:8.195}
export const ballroom={left:-7.63,right:8.474,back:-17.323,front:-1.261}
export const bistro={left:-29.13,right:-16.32,back:-5.58,front:7.035}
export const annex={left:6.99,right:19.62,front:17.471}
export const service={back:-9.662,east:24.326,step:4.013,end:28.756,front:17.41}

export const clubOutline:XY[]=[
  [bistro.left,bistro.back],[bistro.right,bistro.back],[bistro.right,gardenGlass],
  [ballroom.left,gardenGlass],[ballroom.left,ballroom.back],[ballroom.right,ballroom.back],
  [ballroom.right,service.back],[service.east,service.back],[service.east,service.step],
  [service.end,service.step],[service.end,service.front],[annex.right,service.front],
  [annex.right,annex.front],[annex.left,annex.front],[annex.left,nameWall.face],
  [nameWall.left,nameWall.face],[nameWall.left,memorial.face],[rightJamb,memorial.face],
  [rightJamb,entryGlass],[leftJamb,entryGlass],[leftJamb,memorial.face],
  [memorial.left,memorial.face],[memorial.left,bistro.front],[bistro.left,bistro.front],
]
export const clubWalls:XY[][]=[clubOutline]
for(const u of [entryU-pierOffset,entryU+pierOffset]){
  const a=pierWidth/2
  clubWalls.push([[u-a,pierV-a],[u+a,pierV-a],[u+a,pierV+a],[u-a,pierV+a]])
}

// The projected apex is the intersection of the four measured roof planes.
// The three truncated hips carry separately pitched glass lanterns above it.
export type Hip={
  u:number,v:number,r:number,apex:number,pitch:number,soffit:number,
  neck:number,glass:number,peak:number
}
export const hallHip:Hip={u:.418,v:-9.607,r:9.219,apex:21.903,pitch:.4474,soffit:17.503,
  neck:1.816,glass:22.247,peak:23.269}
export const westHip:Hip={u:-22.823,v:.715,r:7.558,apex:20.731,pitch:.451,soffit:17.054,
  neck:1.542,glass:21.037,peak:21.954}
export const eastHip:Hip={u:13.307,v:11.268,r:7.45,apex:20.833,pitch:.464,soffit:17.087,
  neck:1.584,glass:21.112,peak:22.109}
export const clubEave=hallHip.apex-hallHip.pitch*hallHip.r
export const clubPeak=hallHip.peak+.047
export const linkEdges=[-5.477,.987,7.217,13.752]
export const linkHalf=3.192,linkEave=18.036,linkSoffit=17.633
export const ivory='#f0e9dc',plaster='#f2ebdf',trim='#faf3e5',soffit='#ede2cd'
export const steel='#312f2c',frame='#292926',bronze='#50493f',sill='#bfb9ac',light='#ffe1aa'
