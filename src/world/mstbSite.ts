import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {mstbGrid,type XY} from './surveySites'
import {
  halfU,halfV,longWall,shortWall,doorCentre,doorHalf,doorDepth,central,endBay,
  outer,inner,centreOfWing,floor,
} from './mstbPlan'
import {mstbApproach,backEdge,westEdge,eastEdge,walkY,blend} from './mstbApproach'
export {approachBeds,westTurf} from './mstbApproach'

export const mstbField=new CourtGrade()
const g=mstbField,landing=floor-.018
const innerWalk=43.47,sideWidth=3.323
const frontSoil=profile([[-halfU,16.397],[-36.55,16.428],[-32.38,16.448],[-27.45,16.451],
  [-23.87,16.507],[-21.336,16.476],[-15.24,16.473],[-9.144,16.442],[-central,16.452],
  [central,16.421],[9.144,16.364],[15.24,16.351],[21.336,16.39],
  [27.45,16.381],[32.38,16.411],[37.33,16.498],[halfU,16.481]])
const backSoil=profile([[-halfU,16.421],[-30.4,16.287],[-23.64,16.31],[-15.24,16.37],
  [-10.56,16.493],[-5.45,16.308],[1.53,16.304],[10.25,16.29],[16.24,16.388],[24.38,16.34],
  [32.16,16.368],[37.24,16.346],[halfU,16.51]])
const northY=(u:number,v:number)=>blend(walkY(u,backEdge)+.044,frontSoil(u),(v-backEdge)/3.706)
const southY=(u:number,v:number)=>backSoil(u)+Math.max(0,v-halfV)*.007
const porchY=(u:number,v:number)=>blend(walkY(u,backEdge),landing,(v-backEdge)/(-longWall-backEdge))

function apron(){
  const wings=[central,6.096,9.144,12.192,15.24,18.288,inner,23.87,outer,31.24,35.16,38.7,halfU]
  for(const k of [-1,1]){
    const xs=wings.map(u=>u*k).sort((a,b)=>a-b)
    const wing=[inner*k,k*centreOfWing,outer*k].sort((a,b)=>a-b)
    g.pad(xs,[backEdge,-21.27,-halfV],northY,'earth')
    g.pad(wing,[-halfV,-longWall],northY,'earth')
    g.pad(wing,[longWall,halfV],southY,'earth')
    const a=k*doorCentre
    g.pad([a-doorHalf,a+doorHalf],[-longWall,-longWall+doorDepth],()=>landing,'stone')
  }
  g.pad([-central,central],[longWall,halfV],southY,'earth')
  const all=[...wings.map(u=>-u).reverse(),0,...wings]
  g.pad(all,[halfV,19.52,20.483],southY,'earth')
  g.pad([-central,-doorCentre,0,doorCentre,central],[backEdge,-21.54,-19.836,-longWall],porchY,'stone')
}

const eastLine=profile([[backEdge,walkY(44.317,backEdge)],[-20.227,16.254],[-18.31,16.291],
  [-14,16.327],[-10.64,16.361],[-6.29,16.391],[-sideWidth,16.412],[0,16.45],[sideWidth,16.451],
  [6,16.43],[9.34,16.414],[13.29,16.404],[15.57,16.41],[18.31,16.455]])
const eastBank=profile([[backEdge,16.259],[-20.227,16.463],[-18.31,16.487],[-14,16.52],
  [-10.64,16.586],[-6.29,16.599],[-sideWidth,16.483],[sideWidth,16.512],
  [6,16.59],[9.34,16.55],[13.29,16.54],[15.57,16.535],[18.31,16.483]])
function eastY(u:number,v:number){
  const y=eastLine(v)-.019*(u-44.317)
  return blend(walkY(u,backEdge),y,(v-backEdge)/2.766)
}
const plantedEast=(u:number,v:number)=>eastBank(v)+.017*(42.446-u)
const eastDoor=(u:number,v:number)=>blend(landing,eastY(innerWalk,v),(u-shortWall)/(innerWalk-shortWall))

const redEdge=profile([[backEdge,16.183],[-20,16.214],[-17,16.265],[-15.014,16.268],
  [-12.81,16.266],[-10.77,16.286],[-6.26,16.337],[-sideWidth,16.367],[0,16.37],[3.38,16.377],
  [5.176,16.398],[7.59,16.499],[10,16.637],[14,16.88],[halfV,17.14]])
const westWallY=profile([[backEdge,16.265],[-20,16.335],[-17,16.367],[-15.014,16.361],
  [-12.81,16.358],[-10.77,16.38],[-6.26,16.416],[-sideWidth,16.454],[0,landing],
  [3.38,16.437],[5.176,16.468]])
const westY=(u:number,v:number)=>blend(redEdge(v),westWallY(v),(u-westEdge)/(-shortWall-westEdge))
const westDoor=(u:number,v:number)=>blend(westY(u,v),landing,(u+44.353)/4.117)

function sideEntry(k:number){
  const y=k>0?eastDoor:westDoor
  const xs=(us:number[])=>us.map(u=>u*k).sort((a,b)=>a-b)
  g.pad(xs([shortWall-doorDepth,shortWall]),[-doorHalf,doorHalf],()=>landing,'stone')
  g.pad(xs([shortWall,halfU]),[-endBay,-doorHalf,doorHalf,endBay],y,'stone')
  g.pad(xs([halfU,k>0?42.144:43.914,k>0?innerWalk:-westEdge]),
    [-sideWidth,-endBay,-1.525,0,1.525,endBay,sideWidth],y,'walk')
}

function east(){
  const a=[backEdge,-20.227,-18.31,-14,-10.64,-6.29,-sideWidth]
  const b=[sideWidth,6,9.34,13.29,15.57,18.31]
  for(const zs of [a,b]){
    g.pad([halfU,42.13,innerWalk-.143],zs,plantedEast,'earth')
    g.pad([innerWalk-.143,innerWalk],zs,(_u,v)=>plantedEast(innerWalk,v)+.031,'curb')
  }
  sideEntry(1)
  const steps=[...a,-1.525,0,1.525,...b]
  g.pad([innerWalk,44.343,eastEdge-.17],steps,eastY,'walk')
  g.pad([eastEdge-.17,eastEdge],steps,eastY,'curb')
  // At the final parking stall the walk has already started to turn.
  const angle=(z:number)=>innerWalk+.536*(z-halfV)
  const foot=(z:number)=>eastEdge+.536*(z-halfV)
  const around=(u:number,v:number)=>blend(eastY(u,v),16.591+.012*(u-46),(v-halfV)/2.173)
  g.run([halfV,20.483],()=>halfU,angle,(u,v)=>
    blend(southY(halfU,v),around(u,v)+.027,(u-halfU)/(angle(v)-halfU)),'earth',true,.96)
  g.run([halfV,20.483],angle,foot,around,'walk',true,.96)
}

function west(){
  // The tan court on the west is cut by two narrow planted returns.
  const wall=-41.883
  const zs=[backEdge,-20,-17,-15.014,-11.512,-10.77,-6.26,-sideWidth]
  g.pad([wall,-halfU],zs,westY,'earth')
  g.pad([westEdge,-45.742,-43.846,wall],zs.slice(0,4),westY,'earth')
  g.pad([westEdge,-45.742,-43.846,wall],[-15.014,-13.31,-11.512],westY,'road')
  g.pad([westEdge,-45.742,-43.846],[-11.512,-10.77],westY,'earth')
  g.pad([-43.846,wall],[-11.512,-10.77],westY,'road')
  g.pad([westEdge,-45.742],zs.slice(-3),westY,'earth')
  // A tree stands in the west court between the lower table and the
  // return of the entrance path. Leave room for the crown of its roots.
  const slot=[-6.64,-6.26,-4.86]
  g.pad([-45.742,-44.592],slot,westY,'earth')
  g.pad([-44.592,-43.846,wall],slot,westY,'road')
  for(const ends of [[-10.77,slot[0]],[slot[2],-sideWidth]])
    g.pad([-45.742,-44.592,-43.846,wall],ends,westY,'road')
  sideEntry(-1)
  g.pad([-44.1,-42.344,-halfU],[sideWidth,5.176],westY,'road')
  g.pad([westEdge,-44.1],[sideWidth,5.176],westY,'earth')
  // The outer cycle lane climbs above the south lawn. The bank falls
  // sharply towards the wall, well below the adjacent treetop returns.
  const xs=[westEdge,-45.71,-44.1,-43.4,-42.344,-41.173,-halfU]
  const vs=[5.176,7.59,10,14,halfV]
  const h=[
    xs.map(x=>westY(x,5.176)),
    [16.499,16.554,16.721,16.815,16.823,16.681,16.497],
    [16.637,16.698,16.767,16.865,16.812,16.665,16.455],
    [16.88,17.189,17.218,17.113,16.929,16.518,16.437],
    [17.14,17.538,17.371,17.18,16.989,16.497,16.421],
  ]
  g.pad(xs,vs,(u,v)=>h[vs.indexOf(v)][xs.indexOf(u)],'earth',1.302)
  const lower=profile([[westEdge,17.237],[-45.71,17.496],[-44.1,17.24],[-43.4,17.041],
    [-42.344,16.538],[-41.173,16.414],[-halfU,16.436]])
  g.pad(xs,[halfV,20.483],(u,v)=>v===halfV?h[4][xs.indexOf(u)]:lower(u),'earth',1.24)
}

export const mstbBeds:XY[][]=[
  [[-halfU,backEdge],[-central,backEdge],[-central,-halfV],[-halfU,-halfV]],
  [[central,backEdge],[halfU,backEdge],[halfU,-halfV],[central,-halfV]],
  [[-halfU,halfV],[halfU,halfV],[halfU,20.483],[-halfU,20.483]],
  [[halfU,backEdge],[innerWalk-.143,backEdge],[innerWalk-.143,-sideWidth],[halfU,-sideWidth]],
  [[halfU,sideWidth],[innerWalk-.143,sideWidth],[innerWalk-.143,halfV],[halfU,halfV]],
  [[westEdge,backEdge],[-halfU,backEdge],[-halfU,-sideWidth],[-41.883,-sideWidth],
    [-41.883,-15.014],[westEdge,-15.014]],
  [[westEdge,-11.512],[-43.846,-11.512],[-43.846,-10.77],[-45.742,-10.77],
    [-45.742,-6.64],[-44.592,-6.64],[-44.592,-4.86],[-45.742,-4.86],[-45.742,-sideWidth],[westEdge,-sideWidth]],
  [[westEdge,sideWidth],[-44.1,sideWidth],[-44.1,5.176],[-halfU,5.176],[-halfU,halfV],[westEdge,halfV]],
]

mstbApproach(g)
apron()
east()
west()
export const {level:mstbLevel,under:underMstb}=courtSurface(g,mstbGrid,56)
