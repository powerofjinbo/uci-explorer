import type {XY} from './surveySites'

// Engineering Tower in the frame of engineeringGrid: metres from the centre
// of the cross, +v outwards on each arm. Heights use the terrain datum.
// Values come from sections through the individual 3DEP returns. Members
// below the arms are resected from photographs against those returns.
export const longArm=22.98,shortArm=20.53
export const ground=7.225,deck=11.87,roof=41.234
export const slab=17.128,rise=3.963,storeys=6
export const floorAt=(j:number)=>slab+rise*j

// Plan of half an arm end. The two outer corners and both sides of the
// central slot are cut back at about 27 degrees.
export const flank=11.25,slotSide=1.62
export const lip=.17,blade=.15,back=-.74
export const outerCut={u:10.76,v:-.8},innerCut={u:1.97,v:-.85}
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
export const cornerNose=13.97,slotNose=-1.5,spandrelDepth=.76
export const spandrel:XY[]=[[-.76,-.22],[-.42,-.22],[0,.16],[0,.4],[-.1,.53],[-.2,.71],[-.3,.97],
  [-.42,1.16],[-.55,1.28],[-.76,1.36]]
export const lightSill=1.36,lightHead=rise-.22,lightTransom=2.91

// Wall planes that carry the arms, seen from the side: radius and height.
export const pier={inner:13.42,outer:16.45,atDeck:16.42,foot:16,head:15.12,thickness:.62}
export const portal={start:17.3,head:15.25}

// Square terrace on the first floor, measured at the foot of its fascia.
export const terrace={u:16.55,v:16.4,foot:11.35,joint:11.7,top:12.47,rail:12.94,lean:.36,posts:21}
export const core=10.63,coreFront=13.4,groundFront=13.3

// Hipped roof: height falls with the larger of |u| and |v|.
export const eave=11.25
export const hip=(r:number)=>46.206-.1448*r
export const beam={u:1.92,w:.44,top:46.74}
export const trench={north:-1.98,south:1.86,w:.42,top:46.71,floor:45.58,step:6.5,upper:46.29,end:11.2}

// West entrance on the axis of the arm, below the terrace fascia. The
// crown of the canopy has its own returns in the slot above.
export const door={half:2.55,front:16.5}
export const canopy={half:2.55,rear:16.35,front:22.75,crown:15.64,rise:.55,fall:.07}

// Braced screen in front of the slots of the two long arms.
export const mast={half:1.66,front:.17,foot:32.05,step:1.318,panels:9,cap:43.87}
