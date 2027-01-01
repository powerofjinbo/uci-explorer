import {CourtGrade,courtSurface,profile} from './highBayGrade'
import type {Path,Tree} from './campus'
import {setTrunk} from './trunkSurvey'
import {outlineAt,plan,surveys} from './surveySites'
import {entryBack,hallBase,middleHalls,mirkwood,rearBack,southCape,stair,type Hall} from './middlePlan'

const {hi,lo,n,left,right,start,end}=stair
export const nosing=(i:number)=>start+(end-start)*i/(n-1)
export const stepY=(i:number)=>hi-(hi-lo)*i/n
export const wallEdge={back:-19.416,front:-19.244}

// Both orthophotos show the L-shaped screen along the South Cape
// terrace and a shorter planting against the sloping bank to the east.
export const screens=[
  {a:-20.21,b:-15.08,back:-19.62,front:-18.21,top:13.236,rim:.072},
  {a:-15.14,b:-11.89,back:-18.466,front:-17.455,top:13.21,rim:.072},
  {a:4.035,b:6.53,back:-18.265,front:-16.36,top:12.794,rim:0},
]
const axis=surveys[mirkwood.id].axis

// Keep the crowns recorded by the survey. Both stems fell on the
// through walk when the apron was brought to its measured width.
export function mirkwoodTrees(trees:Tree[]){
  for(const t of trees){
    if(t[0]===343.8&&t[1]===86.8)setTrunk(t,...plan(axis,-12.42,-19.34))
    if(t[0]===361.91&&t[1]===86.94)setTrunk(t,...plan(axis,5.74,-18.90))
  }
}

function barrier(a:number,b:number,back:number,front:number,top:number){
  return {p:outlineAt(axis,[[a,back],[b,back],[b,front],[a,front]]),holes:[],top}
}
export const middleBarriers=[
  ...screens.map(({a,b,back,front,top,rim})=>barrier(a-rim,b+rim,back-rim,front+rim,top)),
  ...[left,right].map(u=>barrier(u-.074,u+.074,start-.344,end+.415,hi+.978)),
  barrier(-10.02,.86,wallEdge.back,wallEdge.front,12.174),
]

// Preserve the connection to the cross-campus path. The two former
// stair nodes were uphill of the measured ends and against the rail.
export function mirkwoodPaths(paths:Path[]){
  const u=(left+right)*.5,top=plan(axis,u,start),toe=plan(axis,u,end)
  for(const path of paths){
    const [x,z,xx,zz]=path.p
    if(path.p.length!==4)continue
    if(path.k==='walk'&&xx===357.84&&zz===86.33)path.p=[x,z,...top]
    else if(path.k==='stairs'&&x===357.84&&z===86.33&&xx===358.16&&zz===88.9){
      path.p=[...top,...toe]
      path.w=right-left-.16
    }else if(path.k==='walk'&&x===358.16&&z===88.9){
      path.p=[...toe,...plan(axis,1.32,-13.4),...plan(axis,1.32,entryBack-.87)]
    }
  }
}

// Southern edge of the Brandywine walk, transformed into the dorm grid.
// Keep the breaks in the two independently triangulated approaches aligned.
const anchors=[-15.02,-12.779574,-10.02,-8.488666,-5.425742,-2.236328,.411211,left,2.816777,right,4.75]
const seam=profile([[-20.48,-22.165586],[-16.319913,-20.923138],[-15.02,-20.533304],[-12.779574,-19.861418],[-8.488666,-19.773932],
  [-2.236328,-19.441456],[2.816777,-19.744297],[4.75,-19.538229],[6.68,-19.332505]])
const elevation=profile([[-20.48,11.159732],[-16.319913,11.096],[-15.02,11.145935],[-12.779574,11.232],[-8.488666,11.148],
  [-2.236328,11.676],[2.816777,11.839],[4.75,11.916281],[6.68,12.024572]])
export const wallCap=(u:number)=>Math.max(11.456,elevation(u)+.396)
const courtWest=profile([[-20.48,11.168],[-18.23,11.109],[-15.02,11.032],[-10.74,11.092]])
const approach=(u:number,v:number)=>{
  const k=Math.max(0,Math.min(1,(-17.72-v)/(-17.72-seam(u))))
  return courtWest(u)+(elevation(u)-courtWest(u))*k
}

function northCourt(field:CourtGrade){
  const a=anchors.slice(0,3)
  // The one-storey South Cape opens onto a side court. The level return
  // in front of the west rooms links it to the bottom landing.
  field.run([-20.48,-18.23,-16.319913,-15.02],seam,()=>-17.72,approach,'earth',false,.37)
  const bed=screens[1].b+screens[1].rim
  field.run([a[0],a[1],bed],seam,()=>-17.72,approach,'earth',false,.41)
  field.run([bed,a[2]],seam,()=>-17.72,approach,'walk',false,.41)
  field.pad(a,[-17.72,-16.10,-11.77],courtWest,'red',.34)
  field.pad([-20.48,-18.23,-15.02],[-17.72,-16.10],courtWest,'red',.39)
  field.run(anchors.slice(2,8),seam,()=>wallEdge.back,(u)=>elevation(u),'earth',false,.61)
  field.pad([-10.02,-9.79,-4.16,-1.03,left],[wallEdge.front,-17.72],()=>lo,'walk',.39)
  // A short, almost level tongue takes up the skew of the existing path.
  const us=[left,2.816777,right]
  // The first riser closes this edge. A skirt here would cover its front.
  field.run(us,seam,()=>start,(u,v)=>Math.abs(v-start)<.0001?hi:elevation(u),'walk')
  for(let i=0;i<n-1;i++){
    field.pad([left,right],[nosing(i),nosing(i+1)],()=>stepY(i+1),'step',0)
  }
  field.pad([left,right],[end,-17.72],()=>lo,'walk',.37)
  field.pad([-10.02,-9.79,-4.16,-1.03],[-17.72,-17.49],()=>lo,'walk',.38)
  // The planted strip on the right falls with the stair.
  const side=[right,4.75,6.68]
  const bank=profile([[right,lo],[4.75,11.365],[6.68,11.53]])
  const foot=profile([[right,lo],[4.75,11.12],[6.68,11.175]])
  field.run(side,seam,()=>-17.72,(u,v)=>v<-19?elevation(u):bank(u),'earth',false,.54)
  field.pad(side,[-17.72,-15.36,-14.91],(u,v)=>v<-17?bank(u):foot(u),'earth',.47)
}
export const eastFloor=(h:Hall)=>h.low-(h.code==='553'?1.51:1.575)
function court(h:Hall){
  const f=new CourtGrade(),side=h.side,floor=hallBase(h)
  if(h===mirkwood)northCourt(f)
  const bounds=(a:number,b:number)=>side===1?[a,b]:[-b,-a]
  const front=h===mirkwood?-17.72:-18.93
  const entrance=profile([[front,h===mirkwood?lo:floor-.025],[-15.02,floor+.022],[-11.84,floor+.01],[entryBack,floor+.014]])
  const cuts=[front,-15.02,-11.84,entryBack+.07].map(v=>side*v).sort((a,b)=>a-b)
  f.pad([-1.047,1.06,3.52],cuts,(_,v)=>entrance(side*v),'walk',.44)
  // The rear approach at Hobbiton falls across the opening. Three
  // other houses have the same threshold against more level ground.
  const rear=(u:number,v:number)=>{
    const rise=h.code==='555'?.031+.057*(u+1.21):h.code==='553'||h.code==='545'?.116:.011
    return floor+.011+(rise-.011)*Math.max(0,(side*v-rearBack)/(11.64-rearBack))
  }
  f.pad([-1.212,.13,2.13],bounds(rearBack-.046,11.64),rear,'walk',.39)
  // The path at the east end meets the short second bay. The lower
  // projection at the opposite end sits in planting on the side slope.
  const widths=h===mirkwood||h.code==='553'?[14.45,16.46,19.66]:[14.45,16.46]
  const sideY=profile([[14.45,eastFloor(h)],[16.46,h.low-(h.code==='545'?1.697:1.613)],
    [19.66,h.low-(h===mirkwood?1.53:1.605)]])
  f.pad(widths,bounds(-7.69,-5.13),sideY,'walk',.31)
  return {field:f,...courtSurface(f,surveys[h.id].axis,24)}
}
export const courts=new Map(middleHalls.filter(h=>h!==southCape).map(h=>[h.id,court(h)]))
const near=(x:number,z:number)=>x>333&&x<463&&z>18&&z<185
export function middleLevel(x:number,z:number){
  if(!near(x,z))return
  for(const site of courts.values()){
    const y=site.level(x,z)
    if(y!==undefined)return y
  }
}
export function underMiddle(x:number,z:number,raw:number){
  if(near(x,z))for(const site of courts.values())raw=site.under(x,z,raw)
  return raw
}
