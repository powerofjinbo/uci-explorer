// Biological Sciences III and its attached lecture hall. The laboratory
// wing and the west service block share one grid. The Ring Mall wing and
// the hall share another, turned 14.4 degrees from it about the same point.
// Wall planes and roof levels are fitted to individual laser returns.
export type P=[number,number]
export const mainAngle=-.26797,eastAngle=-.01697
const turn=mainAngle-eastAngle,cs=Math.cos(turn),sn=Math.sin(turn)
export const toEast=([u,v]:P):P=>[cs*u-sn*v,sn*u+cs*v]
export const toMain=([u,v]:P):P=>[cs*u+sn*v,cs*v-sn*u]

// Finished heights. The joints, sills and stone cap are common to the
// three photographs. The floors follow the terrace and the low roofs.
export const yard=3.04,hallFloor=5.32,floor1=7.62,floor2=11.95,floor3=16.4
export const cap=9.87,capFoot=9.69,head1=10.55,sill2=12.55,head2=14.86
export const joints=[11.82,14.2,16.21]
export const ledge=17.19,transom=18.72,soffit=19.58,lip=19.8,flashing=19.9,coping=21.25

// Main wing, west to east, in the main grid.
export const main={w:-31.95,e:22.2,n:-16.05,s:21.5,nw:-26.6,sw:-27,niche:-14.7,sniche:20.1,out:1.47}
export const service={w:-51.13,step:-41.9,e:-31.3,n:-16.05,s:21.65,low:12.08,lowRim:12.72,high:16.4,highRim:17.16,
  notch:[.9,4.5] as P,notchU:-40.4}
export const pit={w:-40.5,n:-8.15,s:13.73,top:19.52,t:.36}
export const stairs=[
  {a:-32,b:-25.95,v:-14.72,d:-4.65,roof:24.11,rim:24.62},
  {a:-34.72,b:-28.42,v:.92,d:7.78,roof:24.05,rim:24.6},
]
export const screen={w:2.5,e:25.05,n:-10.05,s:15.45,top:24.15,t:.36}

// Ring Mall wing, in the east grid. A two-storey bay projects between
// its recessed corners, and the south-west corner stands over a porch.
export const east={w:19.6,e:46.65,bay:48,n:-22.85,s:18.05,flank:29.55,back:14.2,slot:-19.5,
  bayN:-16.8,bayS:12,porch:38.38,eaveE:48.33,eaveN:-24.22,eaveS:19.53,eaveW:28.4}
export const porchHead=15.25
export const balcony={a:1.4,b:-6.2,back:46.2,head:14.83,foot:11.42}
export const terrace={u:50.45,a:1.7,b:-6.5,top:7.65,canopy:10.45}
export const porchColumn={u:30.6,v:17.35,r:.33}

// Lecture hall. Piers and openings are given from west to east.
export const hall={w:17.55,jog:19.3,jogV:-25.4,e:46.35,n:-35.15,front:-38.9,a:22.65,b:41.2,
  rim:12.72,head:10.53,joint:9.95,course:12,cap:7.89,back:-34.25}
export const piers:P[]=[[22.65,24.45],[29.15,30.74],[33.48,34.99],[39.52,41.2]]
export const pierDepth=1.6
export const screenHall={w:24.4,e:39.35,n:-34.8,s:-25.7,top:15.76,eave:15.17,edge:14.98,out:1.2}
export const awning={y:8.83,front:-40.75}
// Outdoor posts and trellis ends that meet the ground, for the landscape.
export const pergolaPosts:P[]=[[21.35,-39.85],[17.2,-39.85],[42.5,-39.85],[46.65,-39.85]]
export const terracePosts:P[]=[[50,1],[50,-5.8]]

const rect=(u0:number,v0:number,u1:number,v1:number):P[]=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]
const m=toMain,H=hall,E=east,M=main,S=service
const north:P[]=[[S.w,S.n],[S.e,S.n],[S.e,M.niche],[M.nw,M.niche],[M.nw,M.n],[M.e,M.n],
  m([18.02,E.slot]),m([E.w,E.slot]),m([E.w,E.n]),m([H.jog,E.n]),m([H.jog,H.jogV]),m([H.w,H.jogV]),m([H.w,H.n])]
const south:P[]=[[M.e,M.s],[M.sw,M.s],[M.sw,M.sniche],[S.e,M.sniche],[S.e,S.s],[S.w,S.s]]
const corner:P[]=[m([H.e,H.n]),m([H.e,E.n]),m([E.e,E.n]),m([E.e,E.bayN]),m([E.bay,E.bayN])]
const slotEnd=m([26.51,E.back])
// Upper walls, used for the map and the label.
export const bioThreeOutline:P[]=[...north,m([H.a,H.n]),m([H.a,H.front]),m([H.b,H.front]),m([H.b,H.n]),...corner,
  m([E.bay,E.bayS]),m([E.e,E.bayS]),m([E.e,E.s]),m([E.flank,E.s]),m([E.flank,E.back]),slotEnd,...south].reverse()
// Shallow piers between the portico doors, the stone passage of the hall's
// east door and the entrance under the building number.
export const doorPiers:P[]=[[29,30.5],[33.36,34.85]],doorPierV=-35.1
export const passage={n:-29.3,s:-27.1,back:44.4},numberDoor={n:15.13,s:16.35,back:45.4}
// Walls at the ground leave the portico, the south porch and the
// covered entrance behind the raised terrace open to visitors.
const portico:P[]=[[H.a,H.n],[H.a,H.back],...doorPiers.flatMap(([a,b]):P[]=>
  [[a,H.back],[a,doorPierV],[b,doorPierV],[b,H.back]]),[H.b,H.back],[H.b,H.n]]
const notch=(u:number,n:number,s:number,back:number)=>([[u,n],[back,n],[back,s],[u,s]] as P[]).map(m)
export const bioThreeWalls:P[][]=[
  [...north,...portico.map(m),corner[0],...notch(H.e,passage.n,passage.s,passage.back),...corner.slice(1),
    ...notch(E.bay,balcony.b,balcony.a,balcony.back),m([E.bay,E.bayS]),m([E.e,E.bayS]),
    ...notch(E.e,numberDoor.n,numberDoor.s,numberDoor.back),m([E.e,E.s]),m([E.porch,E.s]),m([E.porch,E.back]),slotEnd,...south].reverse(),
  ...piers.map(([a,b])=>rect(a-.08,H.front-.08,b+.08,H.front+pierDepth+.08).map(m)),
  rect(porchColumn.u-.3,porchColumn.v-.3,porchColumn.u+.3,porchColumn.v+.3).map(m),
  ...pergolaPosts.map(([u,v])=>rect(u-.25,v-.25,u+.25,v+.25).map(m)),
]

// Window rhythm. Three openings form a group nine and a half metres wide.
export type Hole={a:number,b:number,y:number,top:number,deep?:number,kind?:'window'|'door'|'open'|'louver',lights?:number}
export const groupCentres=[16.3,6.7,-2.9,-12.5,-22.1]
export const trio:P[]=[[-3.54,-2.3],[-.95,.95],[2.26,3.58]]
export const bayTrio:P[]=[[1.73,2.97],[4.32,6.22],[7.56,8.88]]
export const cornerPair:P[]=[[1.7,2.92],[4.65,5.82]]
// Third-floor piers, centre and width. Measured south of the balcony
// and mirrored about the middle of the bay to the north.
const half:P[]=[[4.4,.36],[6.15,.7],[9.45,.38],[12.67,.4],[16,.8]]
export const eastPosts:P[]=[[.28,.56],...half,[20.45,.42],...half.map(([u,w]):P=>[40.9-u,w]).reverse(),[40.62,.56]]
