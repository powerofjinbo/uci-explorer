import {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,EXPOSED,FORMED,SANDED,type XYZ} from './mesh'
import {channelLetters} from './studentLetters'
import {eastAngle,type Station} from './humanitiesMallPlan'
import {gardenEnd,ringRail,ringWall,signPad,streetRoad,tableBed} from './humanitiesMallRing'
import {rampBanks,rampEdges,rampExit,rampPaths,rampStart} from './humanitiesMallRamp'
import {stairEnd,topStep} from './humanitiesMallWalk'
import {instructionalGrid} from './surveySites'

const concrete='#c0b19a',cap='#cbbda7',metal='#57605f',brick='#bb8f62'
// Extruded mitred sections. The two offsets use the same corner at every
// joint, so a radius or a change in fall never opens up the cap.
export function course(s:Section,path:Station[],width:number,lo:number,hi:number,
  color=concrete,m=SANDED,offset=0){
  const at=(i:number,u:number,h:number):XYZ=>{
    const [x,z,y]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
    const l=Math.hypot(b[0]-a[0],b[1]-a[1])
    return s.at(x-(b[1]-a[1])*u/l,y+h,z+(b[0]-a[0])*u/l)
  }
  const p=path.map((_,i)=>{
    const a=offset-width/2,b=offset+width/2
    return [at(i,a,lo),at(i,b,lo),at(i,b,hi),at(i,a,hi)]
  })
  const g=s.g,k=p.length-1
  for(let i=1;i<=k;i++){
    const a=p[i-1],b=p[i],l=Math.hypot(a[0][0]-b[0][0],a[0][2]-b[0][2])
    g.quad(a[3],a[2],b[2],b[3],color,m)
    g.quad(b[1],b[2],a[2],a[1],color,m,l,hi-lo)
    g.quad(a[0],a[3],b[3],b[0],color,m,l,hi-lo)
  }
  const a=p[0],b=p[k]
  g.quad(a[0],a[1],a[2],a[3],color,m)
  g.quad(b[0],b[3],b[2],b[1],color,m)
}
export function guard(s:Section,path:Station[],height=1.02,n=3,tint=metal){
  for(let i=1;i<path.length;i++){
    const [x,z,y]=path[i-1],[u,v,h]=path[i]
    const at=(t:number,d:number):XYZ=>[x+(u-x)*t,y+(h-y)*t+d,z+(v-z)*t]
    const count=Math.ceil(Math.hypot(u-x,v-z)/1.658)
    for(let j=i===1?0:1;j<=count;j++){
      const t=j/count
      s.pipe(at(t,-.018),at(t,height),.029,tint,6)
      s.pipe(at(t,-.014),at(t,.044),.064,'#83867e',7)
    }
    for(let j=0;j<n;j++){
      const r=height-j*(height-.225)/n
      s.pipe(at(0,r),at(1,r),j===0?.027:.016,tint,6)
    }
  }
}

function garden(s:Section){
  // Back walls of the three arcs. Each fits inside the wedge between
  // adjacent runs, leaving the turning aprons clear.
  const highEdges=rampEdges.map((path,j)=>path.slice(0,8).map(([u,v],i):Station=>{
    const y=[-3.576,-4.962,-5.841][j]
    return [u,v+.052,y-.016*i]
  }))
  for(const wall of highEdges){
    course(s,wall,.205,-1.579,-.061,brick,BUFF_BLOCK)
    course(s,wall,.219,-.061,0,'#d1b99b')
  }
  for(const [j,rows] of rampBanks.entries()){
    const lip=rows.left.map(([x,z,h]):Station=>[x,z,h+.118])
    course(s,lip,.144,-1.14,.035,brick,BUFF_BLOCK)
    course(s,lip,.165,.035,.089,cap)
    const wall=j===4?highEdges[0].slice(1):j%2?highEdges[(j+1)/2]:
      rows.right.map(([x,z,h]):Station=>[x,z-.047,h+.23])
    if(j===0||j===2){
      course(s,wall,.145,-1.348,-.041,brick,BUFF_BLOCK)
      course(s,wall,.175,-.041,0,cap)
    }
    const k=j===0||j===2?0:lip.length-1
    course(s,[lip[k],wall[k]],.153,-1.186,0,brick,BUFF_BLOCK)
    course(s,[lip[k],wall[k]],.179,0,.047,cap)
  }
  // Preserve the view from the upper walk down over the planting.
  const a=rampEdges[0][1]
  const side:Station[]=[[32.34,a[1],-3.59],[32.34,6.416,-3.4]]
  course(s,side,.247,-1.523,-.055,brick,BUFF_BLOCK)
  course(s,side,.278,-.055,.009,cap)
  const side2:Station[]=[[29.91,3.18,-3.801],[29.91,5.8,-3.761]]
  course(s,side2,.228,-1.321,.057,brick,BUFF_BLOCK)
  course(s,side2,.256,.057,.102,cap)
  const end=rampPaths[4].low.slice(0,2).map(([u,v,h]):Station=>[u,v-.03,h])
  course(s,end,.11,-.36,.026,concrete)
  for(const [z0,z1] of [[3.39,topStep[1]],[stairEnd[1],11.54]]){
    const path:Station[]=[[topStep[0]-.07,z0,-.16],[topStep[0]-.07,z1,-.16]]
    course(s,path,.202,-4.179,.067,brick,BUFF_BLOCK)
    course(s,path,.244,.067,.122,cap)
    guard(s,path.map(([x,z,h])=>[x,z,h+.119]),1.006,5)
  }
  // The break in the paths at each end of the first flight is wider
  // than the brick-sized side wall. Close the buried ends of the slab.
  for(const p of [rampStart[0],rampExit[0]]){
    const line:Station[]=[[topStep[0],p[1],-.21],[17.035,p[1],-1.443],[18.525,p[1],-1.443],[p[0],p[1],-3.86]]
    course(s,line,.173,-3.839,0,brick,BUFF_BLOCK)
  }
}

// Lamps recessed below the coping at the edge of Ring Mall.
function recess(s:Section,x:number,h:number,z:number){
  s.box(x,h,z,.328,.232,.042,'#8b877d',ALUMINUM)
  s.face(x-.139,x+.139,h-.091,h+.091,z+.022,'#403f3d')
  for(const k of [-.06,-.02,.02,.06])s.box(x,h+k,z+.031,.273,.013,.018,'#a79e93',ALUMINUM)
}
function seatWall(s:Section,profile:Station[],reverse=false){
  course(s,profile,.298,-1.079,-.184,'#bcafa0',FORMED)
  course(s,profile,.286,-.184,-.149,'#68645d')
  course(s,profile,.326,-.149,0,'#cfc1ad')
  for(let i=1;i<profile.length;i++){
    const [x,z,y]=profile[i-1],[u,v,h]=profile[i]
    const p=s.turn((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x)+(reverse?Math.PI:0))
    const n=Math.ceil(Math.hypot(x-u,z-v)/3.9)
    for(let j=0;j<n;j++){
      const a=(j+.5)/n
      recess(p,(a-.5)*Math.hypot(x-u,z-v)*(reverse?-1:1),y+(h-y)*a-.425,.15)
    }
  }
}
function sign(s:Section){
  // The stepped block sign is freestanding beside room 100. Its reading
  // face is normal to the long wall and points into the door approach.
  const p=s.turn(18.548,27.991,-Math.PI/2)
  const ink='#433930',bronze='#392f25',h=signPad.top
  const breaks=[0,1.674,2.056,2.438,2.82]
  for(let j=1;j<breaks.length;j++){
    const a=breaks[j-1],b=breaks[j],top=h+.97-.182*(j-1)
    p.block(a,b,h-.133,top,-.379,0,'#b99974',BUFF_BLOCK)
    p.block(a-.006,b+.006,top,top+.025,-.385,.012,'#c6b29a',SANDED)
  }
  for(const [text,w,y] of [['HIB 100',.887,.66],['LUCILLE KUEHN',1.781,.396],['AUDITORIUM',1.49,.141]] as const){
    channelLetters(p.turn(.102+w*.5,0),text,w,h+y,.151,.005,ink,bronze,bronze,.016,0,false,8)
  }
}
function ring(s:Section){
  const h=new Section(s.g,instructionalGrid).turn(0,0,eastAngle+s.grid.angle-instructionalGrid.angle)
  const wall:Station[]=[[6.181,28.35,.14],[9.5,28.35,.136],[12,28.35,-.107],[16,28.35,-.444],[17.70,28.35,-.598]]
  seatWall(h,wall)
  for(const u of [6.181,17.70]){
    const end=u<10?.136:-.598
    const path:Station[]=[[u,21.454,end],[u,25,end],[u,28.369,end]]
    course(h,path,.254,-.795,-.067,concrete,EXPOSED)
    course(h,path,.288,-.067,0,cap)
  }
  const pad=signPad
  h.block(pad.x,pad.shoulder,-1.185,pad.top,pad.back,pad.elbow,concrete,FORMED)
  h.block(pad.x,pad.end,-1.185,pad.top,pad.elbow,pad.front,concrete,FORMED)
  sign(h)
  const north:Station[]=[[tableBed[0]+.03,26.117,-.397],[tableBed[0]+.03,30.683,-.397],[25,30.683,-.397],
    [30,30.683,-.397],[34.316,30.683,-.418],[34.316,26.117,-.456]]
  seatWall(h,north)
  course(h,[north[0],north[5]],.206,-.903,.008,cap)
  const south:Station[]=[[20.829,42.691,-.306],[20.829,38.776,-.306],[25.85,38.776,-.338],
    [30.972,38.776,-.379],[34.289,38.776,-.386],[34.289,42.691,-.386]]
  seatWall(h,south,true)
  course(h,[south[0],south[5]],.18,-.841,0,cap)
  seatWall(s,ringWall.map(([u,v,h])=>[u,v-.091,h+.731]),false)
  course(s,ringRail,.265,-3.85,.093,brick,BUFF_BLOCK)
  course(s,ringRail,.292,.093,.171,cap)
  guard(s,ringRail.slice(0,13).map(([x,z,y])=>[x,z,y+.167]),.964,4)
  for(let i=1;i<gardenEnd.length;i++){
    const at=([u,v,h]:Station)=>s.at(u,h,v)
    const a=at(gardenEnd[i-1]),b=at(gardenEnd[i]),c=at(ringRail[i]),d=at(ringRail[i-1])
    s.g.quad(a,b,c,d,brick,BUFF_BLOCK)
    s.g.quad(d,c,b,a,brick,BUFF_BLOCK)
  }
  // The eastern way in has a short capped post.
  const u=35.432,y=streetRoad(u)
  h.post(u,y-.1,28.3,.168,.752,'#bbb09e',10,.168,SANDED)
  h.post(u,y+.65,28.3,.174,.036,'#8a8071',10)
  h.post(u,y+.686,28.3,.164,.043,cap,10,.115,SANDED)
}

export function mallWalls(s:Section){
  garden(s)
  ring(s)
}
