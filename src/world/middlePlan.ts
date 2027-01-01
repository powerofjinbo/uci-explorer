import type { XY } from './surveySites'

// UC building inventory 9531–9537. The seven 1974 halls have the same
// floor area and room pitch. Register the two roof decks and clerestories
// independently of the mapped centroids. Three plans reverse north/south.
export type Hall={
  id:number,code:string,name:string,x:number,z:number,angle:number,side:1|-1,low:number
}
export const mirkwood:Hall={
  id:624107480,code:'561',name:'Mirkwood',x:359.331,z:107.358,angle:-.13941,side:1,low:13.89
}
export const southCape:Hall={...mirkwood,id:624107481,code:'563',name:'South Cape',low:13.86}
export const middleHalls:Hall[]=[
  mirkwood,
  {id:1042971109,code:'555',name:'Hobbiton',x:400.229,z:43.955,angle:-.13434,side:-1,low:16.95},
  {id:624107482,code:'553',name:'Lorien',x:399.614,z:88.794,angle:-.13892,side:1,low:16.94},
  {id:624107478,code:'551',name:'Isengard',x:396.684,z:132.102,angle:-.13962,side:1,low:16.33},
  {id:624108551,code:'547',name:'The Shire',x:437.432,z:112.93,angle:-.13598,side:-1,low:18.77},
  {id:809866699,code:'549',name:'Rivendell',x:433.81,z:159.938,angle:-.13878,side:1,low:18.77},
  {id:1042971110,code:'545',name:'Misty Mountain',x:435.618,z:65.342,angle:-.13502,side:-1,low:19.39},
  southCape,
]
export const middleById=new Map(middleHalls.map(h=>[h.id,h]))
export const hallBase=(h:Hall)=>h.low-2.84
export const hallRoof=(h:Hall)=>h===southCape?h.low:h.low+4.005
export const middleCrown=(h:Hall)=>h===southCape?15.58:hallRoof(h)+1.56

// The west rooms sit one storey below their roof. The opposite side is
// both a storey taller and on higher ground. Edges run clockwise in the
// unreflected plan. Their tags describe the face to the following point.
export type Use='pair'|'single'|'short'|'full'|'porch'|'lounge'|'exit'|'shared'|'service'|'inset'|'high'|'join'
type Corner=[number,number,Use?]
export const west:Corner[]=[
  [-1.19,7.85,'short'],[-1.19,16.14,'single'],[-5.94,16.14],[-5.94,14.37],[-10.93,14.37,'pair'],
  [-10.93,7.78],[-13.07,7.78,'pair'],[-13.07,1.29],[-8.50,1.29,'single'],[-8.50,-5.10],
  [-11.82,-5.10,'join'],[-11.82,-11.82],[-9.80,-11.82,'pair'],[-9.80,-18.22],
  [-4.16,-18.22],[-4.16,-17.55,'short'],[-1.03,-17.55,'single'],[-1.03,-11.82,'porch'],
]
export const east:Corner[]=[
  [3.43,-11.82],[3.43,-14.99],[8.83,-14.99],[8.83,-14.27,'short'],[12.10,-14.27,'pair'],
  [12.10,-8.48],[14.48,-8.48,'pair'],[14.48,-2.94],[11.46,-2.94,'lounge'],[11.46,5.62],
  [13.21,5.62,'inset'],[13.21,11.08,'shared'],[10.87,11.08,'inset'],[10.87,16.80,'short'],
  [7.64,16.80],[7.64,17.65],[2.10,17.65,'pair'],[2.10,11.08,'high'],[.13,11.08,'high'],
  [.13,7.85,'high'],[.13,4.45,'high'],[4.62,4.45,'high'],[4.62,-1.86,'high'],
  [1.04,-1.86,'high'],[1.04,-8.49,'high'],[3.43,-8.49,'high'],
]
// A lower service roof wraps the last two east bays.
export const service:Corner[]=[
  [13.21,7.74],[16.17,7.74,'service'],[16.17,14.37,'short'],[10.87,14.37,'shared'],
  [10.87,11.08,'shared'],[13.21,11.08,'shared'],
]
export const cape:Corner[]=[
  [-11.82,-5.10],[-15.42,-5.10,'short'],[-15.42,-1.63,'pair'],[-21.46,-1.63],
  [-21.46,-5.07],[-23.42,-5.07],[-23.42,-7.33],[-24.47,-7.33,'single'],
  [-24.47,-11.56],[-24.18,-11.56],[-24.18,-13.85],[-24.95,-13.85,'pair'],
  [-24.95,-18.49,'single'],[-20.44,-18.49],[-20.44,-16.15,'full'],[-14.90,-16.15,'exit'],
  [-14.90,-11.82],[-11.82,-11.82,'shared'],
]
export const entryBack=-10.49
export const rearBack=7.16
export const oriented=(h:Hall,points:Corner[]):XY[]=>points.map(([u,v])=>[u,h.side*v])
export function hallOutline(h:Hall){
  if(h===southCape)return oriented(h,cape)
  return oriented(h,[...west,...east.slice(0,11),...service.slice(0,4),...east.slice(13,20)])
}
export const stair={left:.90,right:3.52,n:5,start:-19.42,end:-18.08,hi:11.807,lo:11.092}
export function hallWalls(h:Hall){
  if(h===southCape)return [oriented(h,cape)]
  // Return the doors under both roof projections. The rear exit is
  // sheltered by part of the upper floor, not a full-height stair block.
  const walls=[oriented(h,[
    ...west,[-1.03,entryBack],[3.43,entryBack],...east.slice(0,11),
    ...service.slice(0,4),...east.slice(13,18),[2.10,rearBack],[-1.19,rearBack],
  ])]
  if(h===mirkwood){
    const {left,right,start,end}=stair
    for(const u of [left,right])walls.push([[u-.06,start-.344],[u+.06,start-.344],[u+.06,end+.405],[u-.06,end+.405]])
    walls.push([[-10.02,-19.416],[.86,-19.416],[.86,-19.244],[-10.02,-19.244]])
  }
  return walls
}

// West eaves and end stations of the ten rising surfaces. A robust fit to
// the returns on all seven buildings gives a 1:1 pitch, facing west even
// when the entrance of the building is on the opposite side.
export const lights:[number,number,number][]=[
  [-6.01,-18.28,-11.72],[-7.98,-11.72,-5.18],[-2.94,-5.18,1.27],
  [-9.27,1.27,7.78],[-7.31,7.78,14.38],
  [7.137,-15.05,-8.49],[5.19,-8.49,-1.89],[8.37,-1.89,4.51],
  [3.88,4.51,11.06],[5.84,11.06,17.72],
]
