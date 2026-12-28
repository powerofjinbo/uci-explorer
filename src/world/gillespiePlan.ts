// William J. Gillespie Performance Studios (728), in metres. +u runs along
// the long axis to the east-north-east, +v to the lane beside building 727.
// The wall planes are fits to 343 + 389 + 129 + 82 lidar wall returns (5 cm
// rms). The elevations come from resecting the photograph of the south-west
// corner on its bands and 326 block joints (0.4 pixel rms on the bands) and
// tying it to the laser sills and copings.
export type GillespiePoint=[number,number]
type P=GillespiePoint

export const west=-35.872,east=37.768,north=-7.141,south=8.566
// The roof drops by one band pitch where the taller block ends.
export const step=12.9

// Eight-by-sixteen block. A pitch is one double band of three half courses
// plus four full courses. The datum is the underside of the first band.
export const block=.4064,course=.2032,pitch=5.5*course,datum=8.27
export const bandHeight=course/2,bandProud=.025
export const bandPair=(k:number)=>[datum-k*pitch,datum-k*pitch-course] as const
// First and last pairs carried by each block. The second photograph shows
// all eight of the west block down to the paving.
export const highPairs=[0,7],lowPairs=[1,7]

// Copings: 100 mm face, projecting 28 mm. Laser profiles of all six outer
// edges fall 13 cm towards the roof. The cap of the step wall is flat.
export const copingHigh=datum+.15,copingLow=copingHigh-pitch
export const copingFace=.1,copingLip=.028,copingWidth=.44,copingFall=.13
export const stepCap={width:.5,top:8.41}
// Sloped strips where the membrane turns up.
export const cant={rise:.16,run:.38}
// Monopitch membranes, fitted panel by panel (2 cm rms).
export const highRoof=(v:number)=>7.818+.0243*v
export const lowRoof=(v:number)=>6.72+.0267*v
// Upstands across the roof: centre, width and top.
export const crossWalls=[
  {u:-16.9,w:.82,top:8.35},{u:1.7,w:.44,top:8.28},{u:25.4,w:.44,top:7.19},
]

// Every opening repeats one bay: 8.5 blocks clear on an 11 block spacing,
// counted from the south-west corner.
export const bayWidth=8.5*block,bayPitch=11*block
export const bay=(k:number)=>west+bayWidth+k*bayPitch

export const foundation=-3.2
export const floorHigh=-.38,floorLow=-.86,floorLane=-.42
export const ribbonSill=bandPair(3)[1],ribbonHead=bandPair(2)[1]-course
// The second photograph (0.27 pixel median on the bands) shows the lintel of
// a low bay two courses below the fifth pair.
export const lowHead=bandPair(5)[1]-2*course
export const tallSill=bandPair(6)[1]-2*course,tallHead=bandPair(3)[1]
// Blue doors under the fourth bay. Paint shows between the leaves of a tree
// up to 2.95 m and the first wall return above them is at 3.56 m.
export const doorHead=bandPair(5)[0]+bandHeight+2*course,leafHead=1.82
// Low lane bays and doors stand one block behind the wall face.
export const recessDepth=block

export type Fitting='ribbon'|'tall'|'window'|'front'|'doors'|'steel'|'recess'
export type Opening={a:number,b:number,lo:number,hi:number,kind:Fitting}
const span=(k:number,lo:number,hi:number,kind:Fitting):Opening=>({a:bay(k),b:bay(k)+bayWidth,lo,hi,kind})
export const laneDoors:Opening={a:-14.01,b:-11.97,lo:floorLane,hi:doorHead,kind:'steel'}
export const southOpenings:Opening[]=[
  ...[0,1,4,5,6].map(k=>span(k,ribbonSill,ribbonHead,'ribbon')),
  laneDoors,span(5,floorLane,lowHead,'recess'),span(6,floorLane,lowHead,'recess'),
  span(11,floorLow,lowHead,'steel'),
]
export const northOpenings:Opening[]=[
  span(4,tallSill,lowHead,'window'),
  span(5,floorHigh,lowHead,'front'),span(6,floorHigh,lowHead,'front'),span(7,floorHigh,lowHead,'front'),
  span(8,floorHigh,lowHead,'doors'),
  // Two tall studio windows, nine blocks wide, off the bay spacing.
  {a:17.35,b:21.008,lo:tallSill,hi:tallHead,kind:'tall'},
  {a:29.436,b:33.094,lo:tallSill,hi:tallHead,kind:'tall'},
]
// Fittings on the lane beside the doors, read from the second photograph.
export const laneLight={u:-11.66,y:2.03,r:.19},standpipe={u:-8.36,v:south-recessDepth+.2,top:1.36}

// A low platform against the lane wall, 42 cm above the paving.
export const platform={a:-5.3,b:-2.55,front:9.2,top:-.04}

export const gillespieOutline:P[]=[[west,north],[east,north],[east,south],[west,south]]
export const gillespieWalls:P[][]=[gillespieOutline]

// Name signs, 300 mm capitals. Offsets of the two sides of each letter from
// the start of its line, averaged over both photographed elevations.
export const letterHeight=.305,letterDepth=.02
export const signLines=[
  {start:1.51,length:4.68,y:datum-1.686,text:'WILLIAMJ.GILLESPIE',at:[
    [0,.375],[.407,.521],[.563,.792],[.807,1.042],[1.057,1.167],[1.21,1.49],[1.51,1.875],[2.084,2.28],[2.285,2.345],
    [2.567,2.86],[2.89,3],[3.05,3.278],[3.297,3.525],[3.54,3.765],[3.79,4.01],[4.035,4.275],[4.295,4.41],[4.44,4.69]]},
  {start:1.195,length:5.3,y:datum-2.087,text:'PERFORMANCESTUDIOS',at:[
    [0,.233],[.26,.497],[.518,.78],[.802,1.035],[1.04,1.365],[1.39,1.68],[1.69,2.04],[2.055,2.355],[2.37,2.65],
    [2.675,2.967],[2.995,3.238],[3.45,3.672],[3.683,3.962],[3.99,4.245],[4.275,4.57],[4.595,4.715],[4.737,5.062],[5.085,5.3]]},
]
// Street number, only on the end wall, distances from the corner.
export const numerals={y:datum-2.002,height:.168,at:[['7',.934,.837],['2',.824,.718],['8',.696,.584]] as [string,number,number][]}
