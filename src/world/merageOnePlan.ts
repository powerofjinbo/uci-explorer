// The 2015 Paul Merage School of Business building in its own metre grid.
// +u follows the long bar, +v points towards the courtyard. Wall planes,
// floor levels and the curved wing are fitted to 3DEP returns. The bay
// rhythm, sills and transoms were resected from four site photographs
// held to the same laser corners.
export type MeragePoint=[number,number]
type P=MeragePoint

export const north=-11.98,court=4.13,wingCourt=-17.45,wingWest=-30
export const barWest=-2.32,barEast=42.37,notchBack=-7.4,notchWest=-10.69

// Finished floors, from returns on the decks and through the glazing.
export const grade=6.4
// Rooms on the ground floor. The hall lies a hand's breadth above the court
// paving, which also makes the thirty risers of its stair 170 mm each.
export const hallGrade=6.5,cafeGrade=6.412,shopGrade=6.38
export const floors=[grade,11.6,16.35,20.55,24.53]
export const roof=28.6,coping=28.93
export const levelTwo=11.6,deckLevel=16.33,eastDeck=20.62
// Bottom and top of the precast band at each upper floor.
export const bands:[number,number][]=[[10.6,11.56],[15.87,16.41],[20,20.5],[23.64,24.61]]

// The two outer faces of the west wing are concentric.
export const arcCentre:P=[23.3,4.12],arcR=55.1,lipR=56.9
export const lipTop=28.55
const southV=29.5
const start=Math.asin((southV-arcCentre[1])/arcR)
// s runs north along the wall face from the south-west corner.
export const arcAngle=(s:number)=>start-s/arcR
export function onArc(s:number,r=arcR):P {
  const a=arcAngle(s)
  return [arcCentre[0]-r*Math.cos(a),arcCentre[1]+r*Math.sin(a)]
}
export const arcBay=3.094,firstPier=3.321
export const arcPiers=Array.from({length:12},(_,i)=>firstPier+arcBay*i)
export const arcEnd=arcPiers[11]+.33

// A second axis, parallel to the older school, sets the terrace edge,
// both open stairs and the end walls.
export const skew=-.4645
const sc=Math.cos(skew),ss=Math.sin(skew)
export const fromSkew=(along:number,across:number):P=>[along*sc-across*ss,along*ss+across*sc]
export const toSkew=([u,v]:P):P=>[u*sc+v*ss,v*sc-u*ss]

const slope=.5011
export const deckEdge=(u:number)=>14.88-slope*u
export const hallLine=(u:number)=>11.91-slope*u
export const southWall=(u:number)=>16.64-slope*u
export const deckTip=20
export const terrace:P[]=[[wingCourt,court],[deckTip,court],[deckTip,deckEdge(deckTip)],[wingCourt,deckEdge(wingCourt)]]

// Columns repeat at about thirty feet. Three windows fill each bay.
export const columnLines=[-29.6,-20.3,-11.09,-1.9,7.31,16.52,25.74,34.95,41.97]
export const hallColumns:P[]=[-12.2,-3.02,6.18,15.37].map(u=>[u,14.18-slope*u])
export const cornerSW:P=[-25.66,southV]

// One curtain-wall module is a sixth of the column grid. Its phase comes
// from image profiles of thirty-one mullions in each dusk photograph.
export const mullion=9.2/6,glassEnd=31.95,firstMullion=31.7
export const moduleAt=(i:number)=>firstMullion-mullion*i
export const mullions=Array.from({length:32},(_,i)=>moduleAt(i+1))
export const vestibule:[number,number]=[moduleAt(24),moduleAt(22)]
// The hall repeats the same module along its own diagonal.
export const hallModule=(k:number)=>-3.51+mullion*sc*k
export const hallDoors:[number,number][]=[2,4].map(k=>[hallModule(k)-.95,hallModule(k)+.95])
export const northDoor:[number,number]=[-5.5,-3.5]
export const hallEnd=(11.91-court)/slope

// Three-storey block at the east end, below a flat 20.6 m roof.
export const eastBlock:P[]=[[barEast,north],[50.45,3.92],[38.65,10.19],[35.57,court],[barEast,court]]

// Footprints of the two stairs: the flights run along the first axis.
export const stairSE={along:[26.3,29.86] as P,across:[18.1,26.06] as P,run:[20.75,24.1] as P}
export const stairSW={along:[-35.42,-27.72] as P,across:[14.95,18.42] as P,run:[-33.3,-29.93] as P}
export const midLandings=[9.04,14.05,18.4,22.5]
export const sign={along:-35.46,across:[16.63,18.58] as P,y:7,top:23.77,text:[8.85,22.7] as P}
export const bridge:P[]=[[wingCourt,20.65],[-15.02,19.43],[-15.02,27.9],[-17.45,29.15]]

// Ground-floor enclosure. The orange wall stands behind the colonnade
// and turns the north-west corner on a long curve.
export const groundNorth=-10.6,shopR=53.6,drumR=51.3,shopEnd=9.5
const west:P[]=[]
for(let s=.35;s<shopEnd;s+=1.525)west.push(onArc(s,shopR))
west.push(onArc(shopEnd,shopR))
export const shopLine=west
export const drumLine:P[]=[]
for(let s=shopEnd;s<29;s+=2.64)drumLine.push(onArc(s,drumR))
drumLine.push([-27.95,-.3],[-27.45,-3.1],[-26.5,-5.3],[-25.15,-7.15],[-23.3,-8.9],[-21.1,-10.05],[-18.7,groundNorth])

// The auditorium drum as seen in the glazed hall, from the west end of
// the glass wall round to the foot of the main stair. Twelve points on
// its upper edge fit this circle to a few centimetres.
export const drumArc={centre:[-24.6,6.2] as P,r:15.15,door:7}
export const auditorium:P[]=[61.5,56,50.5,45,39.5,34,28.4,16.9,11.5,6,.5,-4,-8.6].map(q=>{
  const a=q*Math.PI/180
  return [drumArc.centre[0]+drumArc.r*Math.cos(a),drumArc.centre[1]+drumArc.r*Math.sin(a)]
})
export const mainStair={u:[-9.45,-7.6] as P,v:[4.3,-4.1] as P,risers:30,bend:.5}
export const woodCore={u:[-2.85,4.6] as P,v:[-1.6,5.3] as P,top:15.1}
export const galleryEdge=6.9
export const hallPosts:P[]=[[-3.6,5.6],[-10.3,10]]
export const cafe={u:[17.1,33.1] as P,v:2.6,back:-3.2}
export const hallBack=1

const strip=(a:number,b:number):P[]=>{
  const t=.09
  return [[a,hallLine(a)-t],[b,hallLine(b)-t],[b,hallLine(b)+t],[a,hallLine(a)+t]]
}
const rect=(a:number,v:number,b:number,d:number):P[]=>[[a,v],[b,v],[b,d],[a,d]]
const skewed=(a:P,b:P):P[]=>[fromSkew(a[0],b[0]),fromSkew(a[1],b[0]),fromSkew(a[1],b[1]),fromSkew(a[0],b[1])]
export const columnFeet:P[][]=[
  ...columnLines.map(u=>rect(u-.4,north+.08,u+.4,north+.83)),
  ...hallColumns.map(([u,v])=>rect(u-.32,v-.32,u+.32,v+.32)),
  ...[2,5,8,11].map(i=>{
    const [a,b]=[arcPiers[i]-.36,arcPiers[i]+.36]
    return [onArc(b,arcR-.06),onArc(a,arcR-.06),onArc(a,arcR-.78),onArc(b,arcR-.78)]
  }),
  rect(hallPosts[0][0]-.3,hallPosts[0][1]-.3,hallPosts[0][0]+.3,hallPosts[0][1]+.3),
]

// Collision follows the ground-floor walls. The colonnades, the hall and
// its two courtyard doors all remain open to a visitor on foot.
export const merageOneWalls:P[][]=[
  [...shopLine,...drumLine,[-7.35,groundNorth],[-7.35,4.3],...auditorium.slice(0,-1).reverse(),
    [wingCourt,hallLine(wingCourt)],[wingCourt,southWall(wingCourt)],cornerSW],
  [[-3.5+.65,groundNorth],[41.9,groundNorth],[barEast,north],[50.45,3.92],[38.65,10.19],[35.57,court],
    [cafe.u[1],court],[cafe.u[1],cafe.v],[hallEnd,cafe.v],[hallEnd,hallBack],[woodCore.u[1],hallBack],
    [woodCore.u[1],woodCore.v[1]],[woodCore.u[0],woodCore.v[1]]],
  rect(-7.4,groundNorth-.1,northDoor[0],groundNorth+.12),rect(northDoor[1],groundNorth-.1,-2.8,groundNorth+.12),
  strip(-16.95,hallDoors[0][0]),strip(hallDoors[0][1],hallDoors[1][0]),strip(hallDoors[1][1],hallEnd),
  skewed(stairSE.along,[20.75,stairSE.across[1]]),
  skewed(stairSW.along,stairSW.across),
  ...columnFeet,
]

// The map polygon follows the roof overhang, terrace and open stairs.
export const lipCorner:P=[-27.1,30.27],lipNorth:P=[-32.38,-7.5]
const lip:P[]=[]
const a0=Math.asin((lipCorner[1]-arcCentre[1])/lipR),a1=Math.asin((lipNorth[1]-arcCentre[1])/lipR)
for(let i=0;i<=24;i++){
  const a=a0+(a1-a0)*i/24
  lip.push([arcCentre[0]-lipR*Math.cos(a),arcCentre[1]+lipR*Math.sin(a)])
}
export const lipLine=lip
export const merageOneOutline:P[]=[
  [wingWest,notchBack],[wingWest,north],[barEast,north],[50.45,3.92],[38.65,10.19],
  fromSkew(stairSE.along[1],stairSE.across[1]),fromSkew(stairSE.along[0],stairSE.across[1]),
  [glassEnd,court],[deckTip,court],[deckTip,deckEdge(deckTip)],[wingCourt,deckEdge(wingCourt)],
  [wingCourt,southWall(wingCourt)],fromSkew(stairSW.along[1],stairSW.across[1]),
  fromSkew(stairSW.along[0],stairSW.across[1]),fromSkew(stairSW.along[0],15.1),...lip,
]

// The membrane drains to a shallow valley along each wing.
export const barValley=-4,wingValley=-22.4
export const barRoof=(v:number)=>v<barValley?28.52+.021*(barValley-v):28.52+.0195*(v-barValley)
export const plant={
  west:{u:[-28.94,-23.43] as P,v:[3.99,12.85] as P,top:31.85},
  east:{u:[1.88,14.09] as P,v:[-6.93,-2.43] as P,top:32.24},
  annex:{u:[14.09,15.75] as P,v:[-5.25,-2.6] as P,top:31.2},
  westScreen:{u:[-23.2,-20.7] as P,v:[8.23,12.78] as P,top:31.78},
  eastScreen:{u:[-.4,8.17] as P,v:[-9.72,-6.93] as P,top:31.8},
  box:{u:[-.15,5.2] as P,v:[-.42,2.05] as P,top:28.88},
}
// Grey ribs over the north terrace carry seven pale blades in each gap.
export const pergola={top:28.905,beam:[28.15,28.75] as P,beamV:[-12.05,-11.15] as P,first:-29.36,ribs:17,pitch:1.115,blades:7}
// Two-foot pavers follow the diagonal edge of the terrace. This joint was
// read from a photograph rectified onto the deck, as along and across.
export const paver={size:.6096,joint:[-22.4,12.12] as P}
// Fixed lights and planter boxes on the terrace above the hall. The boxes
// are empty here: umbrellas, seats and plants belong to the site.
export const lampHead=20.03
export const terraceLamps:P[]=[[-10.88,16.15],[-2.66,11.98],[5.7,7.5]]
export const terracePlanters:{at:P,size:number,h:number}[]=[
  ...[19.1,16.03,12.96,9.9,6.83].map(v=>({at:[-15.2,v] as P,size:.88,h:.76})),
  ...([[-10.76,6.46],[-1.25,6.03],[6.96,6.4]] as P[]).map(at=>({at,size:1.2,h:.88})),
]
