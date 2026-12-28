// Merage School of Business II (221), the older tiled building south of the
// glass-fronted 222. Metres in its own grid: +u east, +v south, origin on the
// ridge. Planes, slopes and levels are fitted to 3DEP returns. Window rows and
// the lettering were resected from two photographs held to the same corners.
export type P=[number,number]

export const west=-26.1,east=26.1,south=10,north=-10
// A narrower stair hall projects from the east gable.
export const hall={u:28.35,v:7.75,gable:5.15}

// Both elevations repeat a 20-foot bay. Openings are centred on u = 0, ±20 ft.
export const step=6.096,half=2.057
export const bays=Array.from({length:9},(_,i)=>(i-4)*step)

// Midpoints of the solid wall between windows.
export const pierLines=Array.from({length:8},(_,i)=>(i-3.5)*step)

// Finished levels. The courtyard is one storey below the south terrace.
export const court=6.42,terrace=10.51
export const storeys=[court,terrace,14.6,18.7]
export const soffitN=8.9,soffitS=12.95

// Two window rows below the shoulder, then a clerestory under the eaves.
export const lower={y:11.4,top:14.02},upper={y:15.93,top:18.15}
export const shoulder={y:19.66,back:19.97,lip:19.9}
export const attic={v:7.3,end:8.05,y:20.12,top:21.94,light:step/4}

// Tile planes meet at 26.776 and fall 0.5427 in one, within 4 cm rms.
export const ridge=26.776,pitch=.5427
export const tileEdge=8.32,gutter=8.6
export const roofY=(v:number)=>ridge-pitch*Math.abs(v)
export const rake=.2

// Floor returns below both overhangs stop at the bay centres, where the
// granite piers stand. Photo 14 gives their width.
export const pier=1.055
export const recessN=-8,recessS=6.95
// Plain corner of the ground floor, beside the first granite pier.
export const cornerPost={u:-25.5,v:-9.8}

// Low curbs over the roof hatches: centre u, centre v, width, depth.
export const hatches:[number,number,number,number][]=[[-19.68,1.27,1.75,1.36],[20.58,1.24,1.75,1.36]]
export const drains=[-3,-1,1,3].map(k=>k*step)

// End windows, left to right along +v. The corner lights turn onto each side.
export const westUpper:P[]=[[-10,-7.9],[-4.62,-2.32],[-1.2,1.44],[2.36,4.86],[7.78,10]]
export const westLower:P[]=[[-10,-7.9]]
export const westGable={a:-5.1,b:5.3,y:20.05,top:22.1}
// Tiled alcove below the west gable. A granite pier closes its south end, and
// two returns at 7.55 and 7.63 m lie on the ledge in front of the tiles.
export const chequer={a:-9.8,b:-6,end:-5.1,y:6.75,top:8.95,u:-25.48,ledge:7.55,from:-8.75}
export const hallGlass=[{y:11.72,top:14.02},{y:15.93,top:19.05},{y:19.42,top:21.62}]
export const hallSide:P=[5.42,7.6]
export const hallHalf=4.7

// Building name. Photo 17 fixes both rows on the north wall between the sill
// course and the hoods below it. On the west wall only part of one row shows
// through the trees, 0.22 m high at 15.1 m. Its upper row is inferred.
type Title={at:number,h:number,rows:{text:string,y:number,w:number}[]}
const words=['THE PAUL MERAGE','SCHOOL OF BUSINESS']
export const titles:{north:Title,west:Title}={
  north:{at:pierLines[7],h:.31,rows:[{text:words[0],y:15,w:4.35},{text:words[1],y:14.54,w:4.8}]},
  west:{at:-7.4,h:.22,rows:[{text:words[0],y:15.43,w:3.08},{text:words[1],y:15.1,w:3.4}]},
}

// Service yard walls attached to the stair hall. The south one retains the
// lawn and falls with it beyond u = 38.
export const yard={v:-7.24,end:37.4,top:9.02,grade:6.42,back:.07,ledge:9.45,level:38,far:45,low:8.32}

export const merageTwoOutline:P[]=[
  [west,north],[east,north],[east,-hall.v],[hall.u,-hall.v],
  [hall.u,hall.v],[east,hall.v],[east,south],[west,south],
]
const box=(a:number,b:number,c:number,d:number):P[]=>[[a,b],[c,b],[c,d],[a,d]]
// Walls that meet the ground. Both arcades stay open between their piers.
export const pierN:[number,number]=[-9.88,-9.24],pierS:[number,number]=[9.24,9.88]
export const span=(u:number):P=>[Math.max(west,u-pier),Math.min(east,u+pier)]
export const merageTwoWalls:P[][]=[
  [[west,recessN],[east,recessN],[east,-hall.v],[hall.u,-hall.v],[hall.u,recessS],[west,recessS]],
  ...bays.map(u=>box(span(u)[0],pierN[0],span(u)[1],pierN[1])),
  ...bays.map(u=>box(span(u)[0],pierS[0],span(u)[1],pierS[1])),
  box(west,north,cornerPost.u,cornerPost.v),
  box(chequer.u,pierN[1],chequer.u+.1,recessN),
  box(hall.u,yard.v-.1,yard.end,yard.v+.1),
  box(hall.u,yard.back-.15,yard.far,yard.back+.15),
]
