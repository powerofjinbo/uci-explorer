// City of Irvine 2024/2026 orthophotos and 3DEP returns in campus metres.
// x,z are the centres of the stone supports. y is the top of the last
// plinth, where each carving begins. Local +v faces the viewer. Width,
// depth and height describe the carving alone, including hair and props.
export const jaoSites=[
  {id:'quYuan', x:-22.455,z:-191.25,y:-6.735,angle:-1.775,width:.75,depth:.68,height:1.87},
  {id:'liBai',  x:-22.48, z:-179.13,y:-6.394,angle:-2.18, width:.493,depth:.556,height:1.733},
  {id:'maGu',   x:-28.13, z:-185.21,y:-6.706,angle:-2.3,  width:1.06,depth:.696,height:1.62},
  {id:'laoZi',  x:-32.16, z:-197.31,y:-6.426,angle:-1.09, width:1.025,depth:.839,height:1.067},
] as const
export type JaoSite=typeof jaoSites[number]
export type JaoName=JaoSite['id']
