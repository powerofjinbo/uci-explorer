// Robert Cohen Theatre & Dance Studios in its own building grid, in
// metres. +u runs along the street front and +v faces Mesa Road.
// Wall planes, roof plates and floors are fitted to 3DEP returns. The
// entrance photograph was resected on the same laser corners.
export type P=[number,number]
export const box=(a:number,v:number,b:number,d:number):P[]=>[[a,v],[b,v],[b,d],[a,d]]

// Red theatre block and the cream studio wing around its south-east side.
export const west=-20.65,north=-10.04,east=-4.95,south=5.675
export const porch={u:-8.05,v:10.13,end:-3.85}
export const wing={n:-5.65,e:18.9,s:12.15}
export const deck={n:-15.95,w:-6.2,e:15.28}

// Finished levels. The theatre floor and the east gallery are one storey
// above the service lane.
export const floor=-3.6,lane=-7.9,footing=-8.5
export const theatreRim=4.31,studioRim=2.73,fascia=2.5,studioSoffit=2.15
export const deckRim=1.5,deckLip=.5
export const rimWidth=.3

// Laser pulses pass under the roofs as far as their scan angle allows:
// 2.3 m on the east, 3.0 m on the south and 1.6 m below the plant deck.
// The recessed walls stand beyond those limits, at one common setback.
export const inner={e:15.2,s:8.45,n:-4.2,deckE:13.2,deckW:-4.7}
export const gallery={e:19.65,n:-5.9,s:10.8,deckE:15.65,guard:19.45,deckGuard:15.05,
  slab:.4,rail:-2.5}
export const lower={deck:14.53,wing:15.2}
export const stairBox={a:17.9,v:10.8,b:24.45,d:14.67,roof:-.93,rim:-.8}
export const cabinet={a:16.85,v:-7.5,b:19.75,d:-6.05,top:-6.1,foot:-7.98}

export const theatrePath=box(west,north,east,south)
export const studioPath:P[]=[
  [east,wing.n],[wing.e,wing.n],[wing.e,wing.s],[porch.end,wing.s],
  [porch.end,porch.v],[porch.u,porch.v],[porch.u,south],[east,south],
]
export const deckPath:P[]=[
  [deck.w,deck.n],[deck.e,deck.n],[deck.e,wing.n],[east,wing.n],[east,north],[deck.w,north],
]

export const cohenTheatreOutline:P[]=[
  [west,north],[deck.w,north],[deck.w,deck.n],[deck.e,deck.n],[deck.e,wing.n],
  [wing.e,wing.n],[wing.e,stairBox.v],[stairBox.b,stairBox.v],[stairBox.b,stairBox.d],
  [stairBox.a,stairBox.d],[stairBox.a,wing.s],[porch.end,wing.s],[porch.end,porch.v],
  [porch.u,porch.v],[porch.u,south],[west,south],
]
// Walls that meet the ground, without the roofs that oversail them.
export const cohenTheatreWalls:P[][]=[
  theatrePath,
  [[east,wing.n],[lower.wing,wing.n],[lower.wing,inner.s],[porch.end,inner.s],[porch.end,porch.v],[porch.u,porch.v],
    [porch.u,south],[east,south]],
  [[inner.deckW,deck.n],[lower.deck,deck.n],[lower.deck,wing.n],[inner.deckW,wing.n]],
  box(stairBox.a,stairBox.v,stairBox.b,stairBox.d),
]

// Tapered insulation rises to a low crown near the middle of the theatre.
export const crown={u:-12.6,v:-2.2,top:4.55}
export function theatreRoof(u:number,v:number){
  const a=Math.abs(u-crown.u),b=Math.abs(v-crown.v)
  return Math.max(crown.top-.08*Math.hypot(a,b),4.09-.017*Math.min(a,b))
}
// The studio roof is a shallow dish. The plant deck falls to the south.
export const studioRoof=(_u:number,v:number)=>
  2.485+.014*Math.max(0,v-2.3)+.008*Math.max(0,-v)
export const plantDeck=(_u:number,v:number)=>1.19+.0186*Math.max(0,-7.3-v)

// Openings and fixtures on the two painted theatre walls.
export const southDoor={a:-10.17,b:-8.2,top:-1.475}
export const westDoor={a:-3.95,b:-2.1,top:-1.37}
export const nameLine={y:1.2,h:.307,words:[
  ['ROBERT',-20.31,-18.6],['COHEN',-18.36,-16.89],['THEATRE',-16.61,-14.63],
] as [string,number,number][]}

// One lettered steel beam passes in front of the annex and the theatre.
// The west channel and its rectangular post sit on 723. The joint
// is its east return, transformed from the Production Studio grid.
export const sign={a:-47.21554,splice:-28.20554,b:-8.55,v:10.75,bar:11.3,top:2.04,low:1.545,
  post:-15.65,radius:.137,letter:.635}
// Letter centres. The last thirteen average the photograph with two
// aerials; those in front of the annex are legible only from the air.
export const signWords:[string,number[]][]=[
  ['CLAIRE',[-46.65,-45.4,-44.25,-43.15,-42,-40.78]],
  ['TREVOR',[-38.48,-37.35,-36.15,-34.9,-33.72,-32.35]],
  ['SCHOOL',[-30,-28.8,-27.5,-26.3,-24.9,-23.62]],
  ['OF',[-21.28,-20.02]],
  ['THE',[-17.72,-16.44,-15.2]],
  ['ARTS',[-12.9,-11.64,-10.42,-9.2]],
]
