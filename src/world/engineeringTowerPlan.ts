import type {XY} from './surveySites'

// Engineering Tower in the frame of engineeringGrid: metres from the centre
// of the cross, +v outwards on each arm. Heights use the terrain datum.
// Values come from sections through the individual 3DEP returns. Members
// below the arms are resected from photographs against those returns.
export const longArm=22.98,shortArm=20.53
export const ground=7.225,deck=11.87,roof=41.234
export const slab=17.128,rise=3.963,storeys=6
export const floorAt=(j:number)=>slab+rise*j

// Plan of half an arm end. The two outer corners are cut at 45 degrees and
// both sides of the central slot at a flatter angle.
export const flank=11.25,slotSide=1.62
export const lip=.17,blade=.166,back=-.74
export const outerCut={u:10.72,v:-.4},innerCut={u:1.97,v:-.85}
export const slotDepth=2.26
export const bays=6,firstBlade=2.05,bay=1.458,bladeWidth=.23

// Projecting noses of the scooped sills, one storey apart. Offsets are
// measured from the nominal end of the arm, heights from the nose.
export const noses=Array.from({length:storeys},(_,j)=>19.868+rise*j)
export const scoop:XY[]=[[lip,-.1],[lip,.12],[0,.32],[-.2,.65],[-.4,1.01],[-.6,1.42],[-.7,1.8],[back,2.1]]
export const paneSill=2.62,paneHead=.08
export const firstSill:XY[]=[[lip,17.05],[lip,17.11],[back,17.44]]
export const topSill:XY[]=[[lip,-.1],[lip,.09],[-.6,.55],[back,.66]]

// Coping: a sloping fascia with a flat top behind it.
export const capFoot=41.12,capLip=41.3,capTop=42.44
export const capFront=-.47,capRear=-.93,capSide=10.95,capInside=10.52
// Lower fascia of the overhang.
export const band=17.05,heel=15.72,heelFront=-.45

// Re-entrant glazed corners and the glazing at the back of the slots share
// one spandrel section. Offsets are from its nose, heights from the floor.
// A flat face leans back from the nose to the sill, and the soffit falls
// towards the head of the glazing below.
export const cornerNose=13.95,slotNose=-1.5,spandrelDepth=.37
export const spandrel:XY[]=[[-.37,-.03],[-.31,-.03],[-.02,.22],[0,.25],[-.24,1.32],[-.27,1.36],[-.37,1.38]]
export const lightSill=1.38,lightHead=rise-.03,lightTransom=2.93
export const lanternCap:XY[]=[[-.37,40.76],[-.31,40.76],[-.02,40.8],[0,40.82],[-.05,41.21]]

// Wall planes that carry the arms, seen from the side: radius and height.
// The front edges stand just behind the terrace rail on all four sides.
export const pier={inner:13.42,long:16.2,short:15.88,taper:.57,head:15.12,thickness:.62}
export const slotWall={inner:2.05,outer:2.88}
export const portal={shoulder:14.5,reach:.72,head:15.2}
// Openings in the plates between those walls.
export const bayDoor={from:3.85,to:9.7},bayGlass={from:3.92,to:8.9}

// Terrace on the first floor, 0.3 m deeper on the long axis. The rail is
// flush with the point where its posts meet the sloping fascia.
export const terrace={u:16.77,v:16.47,foot:11.29,joint:11.7,toe:12.31,top:12.57,lean:.31,
  rail:{foot:12.83,top:12.94,set:.22,depth:.48},step:1.533,posts:10}
export const core=10.63,coreFront=13.43,groundFront=13.2

// Hipped roof: height falls with the larger of |u| and |v|.
export const eave=11.25
export const hip=(r:number)=>46.206-.1448*r
export const beam={u:1.92,w:.44,top:46.74}
export const trench={north:-1.98,south:1.86,w:.42,top:46.71,floor:45.58,step:6.5,upper:46.29,end:11.2}

// West entrance on the axis of the arm, below the terrace fascia. The
// crown of the canopy has its own returns in the slot above.
export const door={half:2.52,front:16.35}
export const canopy={half:2.55,rear:16.35,front:22.75,crown:15.64,rise:.55,fall:.07}

// Enclosed area at ground level for the campus collision map: the glazed
// core, sixteen bearing walls at their feet and the west vestibule. The
// arcade between them stays open on all four sides.
const area=(a:number,b:number,c:number,d:number):XY[]=>[[Math.min(a,c),Math.min(b,d)],[Math.max(a,c),Math.min(b,d)],
  [Math.max(a,c),Math.max(b,d)],[Math.min(a,c),Math.max(b,d)]]
export const engineeringTowerGroundWalls:XY[][]=[
  [[coreFront,-core],[coreFront,core],[core,core],[core,coreFront],[-core,coreFront],[-core,core],
    [-coreFront,core],[-coreFront,-core],[-core,-core],[-core,-coreFront],[core,-coreFront],[core,-core]],
  ...[-1,1].flatMap(m=>[-1,1].flatMap(n=>[[slotWall.inner,slotWall.outer],[core,flank]].flatMap(([a,b])=>[
    area(m*pier.inner,n*a,m*(pier.long-pier.taper),n*b),
    area(n*a,m*pier.inner,n*b,m*(pier.short-pier.taper)),
  ]))),
  area(-door.front,-door.half,-coreFront,door.half),
]

// Braced screen in front of the slots of the two long arms.
export const mast={half:1.66,front:.17,foot:32.05,step:1.318,panels:9,cap:43.87}
