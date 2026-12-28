// KUCI, the Arts Annex and the row of trailers beside the Science Library.
// Plans and heights are fitted to individual 3DEP returns in one shared
// grid: +u is north, +v is east, y uses the campus datum. Wall openings
// come from three street photographs registered to the same roof corners.
//
// The campus list attaches 521 to OSM 158053285 and 522 to 158053305. Both
// inscriptions are really on neighbours: KUCI occupies 158053279 and the
// lettered end of the Arts Annex is 158053306. Each model keeps its own id.
import type {XY} from './surveySites'

export type KuciId=158053277|158053278|158053279|158053285|158053302|158053305|158053306
export const kuciHall:KuciId=158053279,kuciWest:KuciId=158053285,kuciShed:KuciId=158053302
export const kuciTrailer:KuciId=158053278,kuciAnnex:KuciId=158053306
export const kuciBlock:KuciId=158053305,kuciShelter:KuciId=158053277

// Half dimensions of the roof and of the enclosing walls. 'shift' moves the
// wall rectangle along the module where the two eaves differ.
export type KuciFrame={
  id:KuciId,u:number,v:number,turn:number
  roof:XY,wall:XY,shift:number
  ends:XY,ridge:number          // south eave, north eave, crown between them
  floor:number,grade:number,foot:number,modules:number
  // Depth of the painted board, and of its top edge below the membrane.
  // Two photographs of KUCI give .248 and .252, .03 to .05 below the laser
  // surface. 306 is deeper and 278 shallower, both level with the membrane.
  // 285 repeats the profile of KUCI: INFERRED.
  fascia:number,drop:number
  band:XY                       // grey board over the joint below the siding
}
const deg=Math.PI/180
export const kuciFrames:Record<'hall'|'west'|'trailer'|'annex',KuciFrame>={
  hall:{id:kuciHall,u:9.08,v:13.031,turn:0,roof:[10,5.68],wall:[9.144,5.486],shift:0,band:[4.21,4.41],
    ends:[7.737,7.774],ridge:7.862,floor:4.43,grade:3.78,foot:2.35,fascia:.25,drop:.04,modules:3},
  west:{id:kuciWest,u:-.422,v:1.735,turn:0,roof:[10.06,3.85],wall:[9.144,3.658],shift:.07,band:[3.65,3.84],
    ends:[6.843,6.859],ridge:7.055,floor:3.86,grade:3.36,foot:2.05,fascia:.25,drop:.04,modules:2},
  trailer:{id:kuciTrailer,u:-10.775,v:14.744,turn:0,roof:[9.42,3.85],wall:[8.65,3.658],shift:.275,band:[4.18,4.38],
    ends:[7.378,7.375],ridge:7.554,floor:4.4,grade:3.65,foot:3,fascia:.19,drop:0,modules:2},
  annex:{id:kuciAnnex,u:3.073,v:43.243,turn:-7.98*deg,roof:[9.99,3.8],wall:[9.144,3.658],shift:0,band:[4.69,4.79],
    ends:[8.083,8.095],ridge:8.299,floor:5.08,grade:4.23,foot:3.7,fascia:.29,drop:0,modules:2},
}
// The shallow crown runs across the modules at the middle of their length.
export const kuciCrown=(f:KuciFrame,a:number)=>f.ridge-(f.ridge-f.ends[a<0?0:1])*Math.abs(a)/f.roof[0]
export const kuciSoffit=(f:KuciFrame,a:number)=>kuciCrown(f,a)-f.drop-f.fascia

// 302 is a separate gabled shed with its ridge across the row.
export const shed={id:kuciShed,u:-13.876,v:3.054,turn:0,roof:[3,5.63] as XY,wall:[2.72,5.35] as XY,
  ridge:6.827,eaves:[5.874,5.923] as XY,floor:3.45,grade:3.36,foot:2.55}

// 305 is masonry below a low hipped roof. Its inner rectangle carries a red
// metal monitor. A shallow level strip projects west over the gateway.
export const block={id:kuciBlock,u:-2.146,v:29.865,turn:-.7*deg,roof:[5.14,9.2] as XY,
  wall:[4.2,8.45] as XY,eave:7.64,strip:-8.5,pitch:.213,inset:3.2,fascia:.4,
  monitor:{a:-1.9,b:2.02,v:-4.97,d:5.93,top:9.03,edge:8.965},floor:4.56,grade:4.5,foot:3.85}
// Its north wall, as x from the wall centre, from two street photographs.
export const blockNorth={door:{x:4.08,w:1.64,high:7.07},panel:{x:1.915,w:2.1,high:6.66},
  gate:{x:7.335,w:1.48,low:4.64,mesh:4.98,rail:5.94,amber:6.3,high:7.16},conduits:[5.24,5.97,6.17]}

// 277 has no walls: a corrugated deck on nine braced posts. Eleven post
// columns in two photographs fit this grid to 1.4 pixels. The north channel
// and its last post run about a metre past the sheet.
export const shelter={id:kuciShelter,u:8.691,v:27.251,turn:-1*deg,roof:[5.17,3.43] as XY,
  west:7.737,east:7.878,grade:4.47,foot:4.2,frames:[-5,.2,5.1],rows:[-3.15,-.12,2.94],outer:4.35,post:.13}
export const shelterPosts:XY[]=shelter.frames.flatMap((a,i)=>shelter.rows.map((b,j):XY=>[a,i===2&&j===2?shelter.outer:b]))

const box=([a,b]:XY,shift=0):XY[]=>[[shift-a,-b],[shift+a,-b],[shift+a,b],[shift-a,b]]
export type KuciSite={
  id:KuciId,u:number,v:number,turn:number,outline:XY[],walls:XY[][]
  base:number,roof:number,top:number
}
const trailer=(f:KuciFrame):KuciSite=>({
  id:f.id,u:f.u,v:f.v,turn:f.turn,outline:box(f.roof),walls:[box(f.wall,f.shift)],
  base:f.grade,roof:f.ridge,top:f.ridge+.05,
})
// The gate stands between the north wall and the corner of the roof. The
// recess behind it belongs to the enclosure and is not a public route.
export const kuciSites:KuciSite[]=[
  // The thin antenna reaches 10.69. It does not raise the whole envelope.
  {...trailer(kuciFrames.hall),top:8.2},
  trailer(kuciFrames.west),trailer(kuciFrames.trailer),trailer(kuciFrames.annex),
  {id:shed.id,u:shed.u,v:shed.v,turn:shed.turn,outline:box(shed.roof),walls:[box(shed.wall)],
    base:shed.grade,roof:shed.ridge,top:shed.ridge+.09},
  {id:block.id,u:block.u,v:block.v,turn:block.turn,outline:box(block.roof),walls:[box(block.wall)],
    base:block.grade,roof:block.monitor.top,top:block.monitor.top+.11},
  {id:shelter.id,u:shelter.u,v:shelter.v,turn:shelter.turn,outline:box(shelter.roof),
    walls:shelterPosts.map(([a,b])=>box([shelter.post/2,shelter.post/2]).map(([x,z]):XY=>[x+a,z+b])),
    base:shelter.grade,roof:shelter.east,top:shelter.east+.03},
]

// Openings on the street front of KUCI, in the shared grid. Two photographs
// from different years agree to about 0.05 m near the stair. The error
// grows to 0.2 m at the far south end, seen at a grazing angle.
export const hallWindows=[1.5,5.63,10.19,15.69]
export const hallWindow={w:.89,low:5.46,high:6.62}
export const hallDoors=[3.56,12.88]
export const hallDoor={w:.914,high:6.45}
export const hallTrim={band:[4.21,4.41] as XY,batten:[7.02,7.09] as XY}
// One tall wall-hung heat pump serves each of the three modules.
export const hallPumps={east:[17.27,13.68,10.05],w:1,d:.4,low:5.68,high:7.455}

// The end wall of 522 and its regular side windows, in the frame of 306.
export const annexDoor={x:-.69,w:.914,high:7.11}
export const annexWindow={x:1.73,w:.91,low:5.99,high:7.24}
export const annexSide=[7.05,3.39,-.27,-3.93,-7.59]

// INFERRED openings on faces that no supplied photograph shows. Positions
// are along each wall from its centre, as seen from outside. They follow
// the measured door landings and a regular 3.6 m module, never a mirror
// image of a photographed front.
export const kuciInferred={
  hallWest:{door:-4.22,windows:[-7.35,-.75,2.9,6.85]},
  westEast:{door:-.05,windows:[-7.2,-3.6,3.4,6.95]},
  westWest:{door:6.2,windows:[-6.9,-3.25,.35,3.9]},
  trailerEast:{windows:[3.3,-.35,-4,-7.1]},
  trailerWest:{door:-7.6,windows:[-4.2,-.55,6.55]},
  annexWest:{windows:[-5.25,-1.6,5.6]},
  window:{w:.89,sill:1.03,head:2.19},
}
// The visible corner of 278, sighted past the shelter. The door is on its
// east wall. The plate and number are on the narrow north end, like 306.
export const trailerDoor={u:-2.74,w:.914,high:6.49}
export const trailerSign={x:-3.28,y:5.98,number:-3.67}

// Timber and steel landings. Heights are first-return medians.
export const kuciDeck={
  y:4.33,wall:18.545,start:3.02,narrow:20.12,wide:21.42,jog:11.3,ramp:9.4,lane:10.12,head:4.6,
  stair:{a:14.43,b:15.24,n:4,low:3.78},rail:5.28,
}
export const passage={y:3.82,a:-2.9,b:2,v:5.45,d:9.35,gap:[-1.8,-.1] as XY,from:10.4,to:17.6,high:4.27}
export const rearDoor={y:4.3,a:-3.9,b:-1.92,v:9.95,d:10.99,steps:{n:6,run:.41,low:3.36}}
export const hallRear={y:4.32,a:12.25,b:14.35,v:5.15,d:7.5,n:9,run:.21,low:2.77}
export const westPad={a:-10.6,b:2.2,v:-5.25,d:-2.02,y:3.36,
  landing:{a:-7.25,b:-5.85,v:-3.1,y:3.83,n:3,run:.28}}
// Local to 306: the platform in front of the door and the long west ramp.
// The returns fall evenly by 1 in 18 from the platform to the apron.
export const annexRamp={y:5.05,a:9.21,b:10.56,east:1.12,turn:-.95,end:-9.5,low:4.58,
  posts:[1.08,.07,-.98,-1.95,-2.98,-3.9,-4.83,-5.81,-6.78,-7.7,-8.6,-9.46]}
// Median of the concrete apron beside it, from east to west.
export const annexApron:XY[]=[[-9.5,4.56],[-5.5,4.55],[-4,4.49],[-2,4.42],[0,4.35],[2.5,4.27],[3.3,4.14]]
