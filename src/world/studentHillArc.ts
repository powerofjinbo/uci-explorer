import type {Section} from './construction'
import type {XY} from './surveySites'
import {ALUMINUM,BUFF_BLOCK,CHECK_TILE,DISPLAY_GLASS,SANDED,CURVED_BLOCK,type XYZ} from './mesh'
import {hillArc,hillArcPoints,hillRadius,hillAngle,hillFace,hillWindows,openEnd,southPlaza,westFloor} from './studentMainPlan'
import {baseboard,capstone,cream,graphite,straw,blue,sconce,check,fins,reveal} from './studentDetails'
import {shopfront} from './studentStorefront'
import {terraceY} from './studentSouthPlan'

const sill=.464,head=2.388,coping=4.463
const frame='#394872',alum='#76605b',warm='#cf9b62'
const windows=[[69.217,71.12],[75.491,77.418],[79.53,81.984]] as const

// A curved wall viewed almost tangentially on Ring Mall. At each end
// of a display window the face of the frame meets the brick circle.
// Only the masonry and its coping run around the intervening arc.
function display(t:Section,a:number,b:number,detail:boolean){
  const slope=hillArc(b)-hillArc(a)
  const w=Math.hypot(b-a,slope)
  const e=t.turn(a,hillArc(a),Math.atan2(slope,b-a))
  // One continuous reflective plane. The transom and the uprights
  // divide the actual sheet and cast the shade along each pane.
  e.face(0,w,sill,head,-.207,'#263e4f',DISPLAY_GLASS)
  if(!detail)return
  reveal(e,0,w,sill,head,.217)
  // Narrow sidelights flank a single wide centre pane. The two
  // intermediate mullions are visible against the blue shade sails.
  for(const r of [0,.277,.723,1]){
    const post=r===0||r===1?.071:.059
    e.box(w*r,(head+sill)/2,-.139,post,head-sill,.143,frame,ALUMINUM)
  }
  for(const y of [sill+.032,1.776,head-.041])
    e.box(w/2,y,-.138,w,.069,.144,frame,ALUMINUM)
  e.box(w/2,sill-.037,-.065,w+.054,.078,.239,capstone,SANDED)
  e.box(w/2,head+.011,-.037,w+.034,.045,.176,alum,ALUMINUM)
  e.face(-.034,w+.034,head+.027,head+.405,.014,'#ecad39',CHECK_TILE,14,2)
}
// Unroll the coursing in true arc length. Re-projecting each facet in
// world space breaks the bond every time the tangent changes direction.
function masonry(t:Section,x:number,a:number,base:number,high:number,color:string){
  const h=hillAngle(x),k=hillAngle(a),z=hillArc(x),b=hillArc(a)
  const normal=(q:number):XYZ=>[-Math.sin(q+t.grid.angle),0,Math.cos(q+t.grid.angle)]
  const p=t.at,l=normal(h),r=normal(k)
  t.g.smoothPanel([p(a,base,b),p(a,high,b),p(x,high,z),p(x,base,z)],[r,r,l,l],
    color,CURVED_BLOCK,-k*hillRadius,base,(k-h)*hillRadius,high-base)
}
function arc(t:Section,detail:boolean){
  for(let i=1;i<hillArcPoints.length;i++){
    const [x,z]=hillArcPoints[i-1],[a,b]=hillArcPoints[i]
    const e=t.turn(x,z,Math.atan2(b-z,a-x))
    const w=Math.hypot(a-x,b-z)
    const inBay=hillWindows.some(([l,r])=>x>=l&&a<=r)
    masonry(t,x,a,westFloor-.3,sill,baseboard)
    if(!inBay)masonry(t,x,a,sill,head,straw)
    masonry(t,x,a,head,coping-.077,straw)
    e.block(-.003,w+.003,3.69,coping-.077,-.261,-.017,straw,BUFF_BLOCK)
    e.box(w*.5,coping-.038,-.103,w+.011,.077,.334,'#b39169',SANDED)
    if(detail){
      e.box(w*.5,sill-.046,.005,w,.049,.045,capstone,SANDED)
      if(x===37.773){
        sconce(e,w*.5,2.598)
        e.box(w*.5,.401,.036,.076,.123,.072,alum,ALUMINUM)
      }
    }
  }
  for(const [a,b] of hillWindows)display(t,a,b,detail)
}

function side(s:Section,detail:boolean){
  const e=s.turn(0,hillFace)
  let last=southPlaza
  const wall=(u:number)=>{
    e.block(last,u,terraceY-.012,sill,-.414,0,baseboard,BUFF_BLOCK)
    e.block(last,u,sill,head,-.414,0,straw,BUFF_BLOCK)
  }
  e.block(last,openEnd,westFloor-.3,terraceY-.012,-.419,0,capstone,BUFF_BLOCK)
  e.block(last,openEnd,head,coping-.076,-.414,0,straw,BUFF_BLOCK)
  e.block(last-.028,openEnd+.023,coping-.076,coping,-.332,.036,'#b39371',SANDED)
  for(const [j,[a,b]] of windows.entries()){
    wall(a)
    if(detail){
      reveal(e,a,b,terraceY,head,.563)
      check(e,a,b,head+.004)
    }
    shopfront(e,a,b,terraceY,head,-.512,2,detail,0,frame,2.32)
    if(detail){
      for(const u of [a-.049,b+.049])e.box(u,.941,-.042,.065,head-terraceY,.137,frame,ALUMINUM)
      if(j!==2)sconce(e,b+.359,2.51)
    }
    last=b
  }
  wall(openEnd)
  if(detail)for(let j=0;j<4;j++){
    const x=71.043+j*3.318
    for(const y of [3.571,3.812])e.box(x,y,.011,.147,.217,.022,blue,ALUMINUM)
  }
}

export const canopies=[
  {x:68.113,end:77.924,z:-7.438,left:-20.68,right:-20.786,top:6.733},
  {x:16.384,end:25.897,z:-7.482,left:-13.439,right:-20.716,top:6.713},
] as const

// The two parapets have different returns, including a short leg next
// to the pub. Leave the back open to the membrane and roof equipment.
function terraceCrown(s:Section,shape:typeof canopies[number],detail:boolean){
  const {x,end,z,left,right,top}=shape
  const p:XY[]=[[x,left],[x,z],[end,z],[end,right]]
  for(let j=0;j<3;j++){
    const [u,v]=p[j],[a,b]=p[j+1]
    const w=Math.hypot(a-u,b-v)
    const e=s.turn(u,v,Math.atan2(b-v,a-u))
    e.block(-.162,w+.162,3.852,top-.091,-.241,.118,warm,SANDED)
    e.block(-.181,w+.181,top-.106,top,-.297,.179,alum,ALUMINUM)
    e.block(-.151,w+.151,top-.367,top-.278,.111,.132,cream,SANDED)
    if(detail)for(const h of [4.558,5.283,top-.139]){
      e.box(w/2,h,.137,w+.227,.037,.036,'#9d7651')
    }
    const n=j===1?2:w>9?3:1
    const stations=Array.from({length:n+1},(_,i)=>(w-.352)*i/n+.176)
    const shade=top-.87
    fins(e.turn(-.816,.119),w+1.632,shade,stations.map(i=>i+.816),detail,1.102)
    for(const i of stations){
      e.box(i,shade-.602,.198,.154,1.277,.171,graphite,ALUMINUM)
      if(detail)e.box(i,shade-.119,.583,.121,.19,.958,'#262e3d',ALUMINUM)
    }
  }
}

export function studentHillArc(t:Section,s:Section,detail:boolean){
  arc(t,detail)
  side(s,detail)
  for(const shape of canopies)terraceCrown(s,shape,detail)
}
