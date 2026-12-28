import type {Section} from './construction'
import {ALUMINUM,BOND,GLAZED_TILE,HALL_PAVING,SANDED} from './mesh'
import {signs} from './plazaPlan'
import {channelLetters} from './studentLetters'
import type {XY} from './surveySites'
import {alcove,alcoveBack,bandTop,bay,bayLines,body,cap,ceiling,coping,corner,cornerPier,
  course,crownBand,door,doorWall,eastChain,eastEnd,exits,grade,lintel,party,partyChain,pierHalf,plinth,plinthFoot,plinthSoldier,
  soffit,stucco,wall,westChain,westReturn,wing} from './socialLecturePlan'
import {buff,ceilingTint,groove,joint,ochre,pillar,plinthed,shadow,soldiers,stuccoTint,umber,under} from './socialLectureBrick'

const leafTint='#dcd7cc',frameTint='#bdb9af',steel='#8f8d86',navy='#152a63',notice='#1c3463'
const bronze='#43362f',bronzeEdge='#2c2421',accent='#4b3e39'
const crownFoot=cap-coping-crownBand

// The upper wall over an opening ends in a soldier course, and its first
// four inches of soffit are brick. The rest of the lintel is stucco.
function head(s:Section,u:number,end:number,top:number,back:number,detail:boolean){
  soldiers(s,u,end,soffit,lintel,0,buff)
  if(top>lintel)s.face(u,end,lintel,top,0,buff,BOND)
  under(s,[[u,-wall],[end,-wall],[end,detail?-course:0],[u,detail?-course:0]],soffit)
  if(detail)under(s,[[u,-course],[end,-course],[end,0],[u,0]],soffit,'#a88d69',BOND)
  s.g.quad(s.at(u,soffit,back),s.at(u,ceiling,back),s.at(end,ceiling,back),s.at(end,soffit,back),ceilingTint)
}

function arcade(s:Section,detail:boolean){
  for(const x of bayLines){
    pillar(s,[[x-pierHalf,0],[x+pierHalf,0],[x+pierHalf,-wall],[x-pierHalf,-wall]],soffit,detail,true)
    s.face(x-pierHalf,x+pierHalf,soffit,lintel,0,buff,BOND)
    if(x<2*bay)head(s,x+pierHalf,x+bay-pierHalf,lintel,-wall,detail)
    // Every pier carries a dropped beam back to the wall of the recess.
    const back=Math.abs(x)>alcove?doorWall:stucco.z,a=x-pierHalf,b=x+pierHalf
    under(s,[[a,back],[b,back],[b,-wall],[a,-wall]],soffit)
    const {at,g}=s
    g.quad(at(a,soffit,-wall),at(a,ceiling,-wall),at(a,ceiling,back),at(a,soffit,back),ceilingTint)
    g.quad(at(b,soffit,back),at(b,ceiling,back),at(b,ceiling,-wall),at(b,soffit,-wall),ceilingTint)
  }
  under(s,[[-body,doorWall],[body,doorWall],[body,-wall],[-body,-wall]],ceiling)
  // The wing ceilings stop inside their lintels, clear of the brick face.
  const edge=wing-.4,slope=(x:number)=>edge-(x-corner)
  under(s,[[-corner,doorWall],[-body,doorWall],[-body,edge],[-corner,edge]],ceiling)
  under(s,[[-(corner+edge-doorWall),doorWall],[-corner,doorWall],[-corner,edge]],ceiling)
  under(s,[[body,doorWall],[corner,doorWall],[corner,edge],[body,edge]],ceiling)
  under(s,[[corner,doorWall],[eastEnd,doorWall],[eastEnd,slope(eastEnd)],[corner,edge]],ceiling)
}

// The open corner bays share a five-sided pier that follows the chamfer.
function corners(s:Section,detail:boolean){
  const k=Math.SQRT1_2
  for(const d of signs){
    const a:XY=[d*(corner-cornerPier),wing],b:XY=[d*corner,wing]
    const c:XY=[d*(corner+cornerPier*k),wing-cornerPier*k]
    pillar(s,[a,b,c,[c[0]-d*wall*k,c[1]-wall*k],[a[0],wing-wall]],soffit,detail)
  }
  const place=(chain:XY[],i:number)=>{
    const [x,z]=chain[i],[a,b]=chain[i+1]
    return [s.turn(x,z,Math.atan2(b-z,a-x)),Math.hypot(a-x,b-z)] as const
  }
  const bandOver=(t:Section,w:number)=>soldiers(t,0,w,crownFoot,cap-coping,0)
  const solid=(t:Section,u:number,end:number)=>t.face(u,end,soffit,crownFoot,0,buff,BOND)
  const lines=(t:Section,...xs:number[])=>{
    if(detail)for(const x of xs)joint(t,x,soffit,cap-coping,0)
  }
  const n=westChain.length
  {
    const [t,w]=place(westChain,n-3),pierEnd=w-3.05
    plinthed(t,0,pierEnd,4.4,soffit,0,true,detail)
    solid(t,0,pierEnd);solid(t,w-cornerPier,w)
    head(t,pierEnd,w-cornerPier,crownFoot,-wall,detail)
    bandOver(t,w);lines(t,pierEnd,w-cornerPier)
    const [[x,z],[a,b]]=westReturn
    plinthed(s.turn(x,z,Math.atan2(b-z,a-x)),0,Math.hypot(a-x,b-z),4.94,ceiling,0,true,detail)
  }{
    const [t,w]=place(westChain,n-2)
    solid(t,0,cornerPier)
    head(t,cornerPier,w,crownFoot,-wall,detail)
    bandOver(t,w);lines(t,cornerPier)
  }{
    const [t,w]=place(eastChain,0)
    solid(t,w-cornerPier,w)
    head(t,0,w-cornerPier,crownFoot,-wall,detail)
    bandOver(t,w);lines(t,w-cornerPier)
  }{
    const [t,w]=place(eastChain,1)
    solid(t,0,cornerPier)
    head(t,cornerPier,w,crownFoot,-wall,detail)
    bandOver(t,w);lines(t,cornerPier)
    // White cover over the movement joint against Plaza A.
    t.box(w-.075,(soffit-.05+cap-.03)/2,.034,.13,cap-soffit+.02,.066,'#dfe3e4',ALUMINUM)
  }
}

// Square-edged hollow metal doors. The blank panel above continues in
// the plane of the leaves, and open gaps separate all three.
export function doorPair(s:Section,x:number,sill:number,detail:boolean,signage=0){
  const {half,frame}=door,set=-door.set,deep=-.165
  const top=sill+door.head-grade,a=x-half,b=x+half
  const {at,g}=s
  g.quad(at(a,sill,deep),at(a,top,deep),at(a,top,0),at(a,sill,0),frameTint)
  g.quad(at(b,sill,0),at(b,top,0),at(b,top,deep),at(b,sill,deep),frameTint)
  under(s,[[a,deep],[b,deep],[b,0],[a,0]],top,frameTint)
  s.face(a,b,sill,top,deep,shadow)
  if(!detail){
    s.face(a+frame,b-frame,sill+.01,top-frame,set-.02,leafTint)
    return
  }
  for(const d of signs)s.block(...(d<0?[a,a+frame]:[b-frame,b]) as [number,number],sill,top,set-.1,set,frameTint,ALUMINUM)
  s.block(a+frame,b-frame,top-frame,top,set-.1,set,frameTint,ALUMINUM)
  const face=set-.018,back=face-.044,split=sill+door.leaf+.009
  s.block(a+frame+.003,b-frame-.003,split+.007,top-frame-.003,back,face,leafTint)
  for(const d of signs){
    const p=x+(d<0?-half+frame+.004:.003),q=x+(d<0?-.003:half-frame-.004)
    s.block(p,q,sill+.016,split,back,face,leafTint)
    // Through-bolts of the concealed closers.
    for(const k of [-.022,.022])s.box((p+q)/2+k,split-.062,face+.002,.012,.012,.005,steel,ALUMINUM)
    for(const h of [.24,1.09,1.94])s.box(x+d*(half-frame+.002),sill+h,set-.006,.012,.114,.018,steel,ALUMINUM)
  }
  s.box(x,sill+.007,-.075,2*half-2*frame,.014,.15,steel,ALUMINUM)
  // One lever trim, on the right leaf beside the meeting stile.
  s.box(x+.079,sill+1.02,face+.007,.074,.272,.014,steel,ALUMINUM)
  s.post(x+.079,sill+1.088,face+.013,.0145,.001,steel,8)
  s.pipe([x+.079,sill+.973,face+.012],[x+.079,sill+.973,face+.063],.011,steel,7)
  s.box(x+.133,sill+.973,face+.063,.126,.019,.019,steel,ALUMINUM)
  if(!signage)return
  const board=(u:number,h:number,w:number,k:number,c:string)=>s.box(u,sill+h,face+.0025,w,k,.005,c)
  const u=x+signage*.268
  // The two notices were photographed at different heights.
  const h=signage>0?1.545:1.4,k=signage>0?.29:.37
  board(u,h,.505,k,notice)
  const patch=(a:number,b:number,y:number,top:number,c:string)=>
    s.face(u+a,u+b,sill+h+y,sill+h+top,face+.0065,c)
  patch(-.245,.013,k/2-.047,k/2-.009,'#c9b64e')
  patch(-.176,-.106,-.06,.01,'#d8dde2')
  patch(.152,.224,-k/2+.02,-k/2+.082,'#d8dde2')
  if(signage>0){
    board(x+.066,1.328,.104,.098,notice)
    board(x-.203,1.594,.28,.107,'#a9a69c')
  }
}

function recess(s:Section,detail:boolean){
  const {at,g}=s,{z,half,tile}=stucco,low=4.94
  const cells=(u:number,end:number,from:number)=>{
    // Eight-inch tile, counted down from the cap and in from the corner.
    const rows=8-(tile-low)/.2032,a=40-(from-u)/.2032,b=40-(from-end)/.2032
    g.mapUV(b,rows,b,8,a,8,a,rows)
  }
  s.face(-half,half,low,tile,z,navy,GLAZED_TILE)
  cells(-half,half,half)
  s.face(-half,half,tile,ceiling,z,stuccoTint,SANDED)
  if(detail)for(const d of signs)joint(s,d*stucco.joint,tile,ceiling,z,'#7b6b58')
  for(const d of signs){
    const depth=z-alcoveBack,t=s.turn(d*half,z,-d*Math.PI/2)
    const u=d>0?0:-depth,end=d>0?depth:0
    t.face(u,end,low,tile,0,navy,GLAZED_TILE)
    cells(u,end,0)
    t.face(u,end,tile,ceiling,0,stuccoTint,SANDED)
  }
  // Plain brick stands on one ochre soldier course beside the floor.
  const brickwork=(t:Section,u:number,end:number,top:number)=>{
    t.face(u,end,low,plinthFoot,0,ochre,BOND)
    soldiers(t,u,end,plinthFoot,plinthSoldier,0)
    t.face(u,end,plinthSoldier,top,0,buff,BOND)
  }
  for(const d of signs){
    const inner=d*half,outer=d*alcove
    brickwork(s.turn(0,alcoveBack),Math.min(inner,outer),Math.max(inner,outer),ceiling)
    const l=doorWall-alcoveBack,t=s.turn(outer,doorWall,d*Math.PI/2)
    brickwork(t,d>0?-l:0,d>0?0:l,ceiling)
    under(s,[[Math.min(inner,outer),alcoveBack],[Math.max(inner,outer),alcoveBack],
      [Math.max(inner,outer),doorWall],[Math.min(inner,outer),doorWall]],soffit)
    // The lower alcove ceiling returns up to the coffer.
    const header=s.turn(0,doorWall)
    header.face(Math.min(inner,outer),Math.max(inner,outer),soffit,ceiling,0,ceilingTint)
    const wallAt=s.turn(0,doorWall)
    const p=d*(door.mid-door.half),q=d*(door.mid+door.half),end=d>0?eastEnd:westReturn[1][0]
    brickwork(wallAt,Math.min(outer,p),Math.max(outer,p),ceiling)
    brickwork(wallAt,Math.min(q,end),Math.max(q,end),ceiling)
    wallAt.face(Math.min(p,q),Math.max(p,q),door.head,ceiling,0,buff,BOND)
    doorPair(wallAt,d*door.mid,grade,detail,-d)
    if(detail){
      for(const x of [p,q])joint(wallAt,x,door.head,ceiling,0,shadow)
      s.box(d*door.mid,grade+.006,doorWall+.42,1.44,.013,.74,'#25282a')
    }
    // The paved landing stops short of the deeper parts of the recess.
    const seamLine=-3.588
    g.quad(at(Math.min(inner,outer),grade,alcoveBack),at(Math.min(inner,outer),grade,seamLine),
      at(Math.max(inner,outer),grade,seamLine),at(Math.max(inner,outer),grade,alcoveBack),'#b8ac9b',HALL_PAVING)
    const [a,b]=d>0?[alcove,eastEnd]:[-12,-alcove]
    g.quad(at(a,grade,doorWall-.17),at(a,grade,seamLine),at(b,grade,seamLine),at(b,grade,doorWall-.17),'#b8ac9b',HALL_PAVING)
  }
}

// The solid outer walls repeat the plinth level found at the arcade.
// Lidar returns below six metres are darker on the three rear faces too.
function outer(s:Section,detail:boolean){
  for(let i=0;i<westChain.length-3;i++){
    const [x,z]=westChain[i],[a,b]=westChain[i+1]
    const t=s.turn(x,z,Math.atan2(b-z,a-x)),w=Math.hypot(a-x,b-z)
    const exit=exits.find(e=>e.edge===i),low=2.18
    if(exit){
      const {u,sill}=exit,p=u-door.half,q=u+door.half,top=sill+door.head-grade
      for(const [k,l] of [[0,p],[q,w]])plinthed(t,k,l,low,crownFoot,0,false,detail)
      soldiers(t,p,q,Math.max(top,plinth),bandTop,0)
      if(top<plinth)t.face(p,q,top,plinth,0,umber,BOND)
      t.face(p,q,bandTop,crownFoot,0,buff,BOND)
      t.face(p,q,low,sill,0,'#a3937f')
      doorPair(t,u,sill,detail)
    }else plinthed(t,0,w,low,crownFoot,0,false,detail)
    soldiers(t,0,w,crownFoot,cap-coping,0)
  }
  for(let i=0;i+1<partyChain.length;i++){
    const [x,z]=partyChain[i],[a,b]=partyChain[i+1]
    plinthed(s.turn(x,z,Math.atan2(b-z,a-x)),0,Math.hypot(a-x,b-z),2.18,party.top,0,false,detail)
  }
}

// Five registered marks over the piers. A dark square caps each column
// of eight-inch blocks, and only the squares remain at the two ends.
export const marks=[2,8,10,8,2]
export const markFoot=119*course
function facade(s:Section,detail:boolean){
  for(const [i,x] of bayLines.entries()){
    const top=markFoot+marks[i]*course,r=course,v=.007
    if(!detail){
      if(marks[i]>2)s.face(x-r,x+r,markFoot,top-.2032,.015,ochre)
      s.face(x-r,x+r,top-.2032,top,.015,accent)
      continue
    }
    s.face(x-r,x+r,markFoot,top,.004,groove)
    for(let k=0;k<marks[i]/2;k++){
      const y=markFoot+k*.2032
      s.box(x,y+.1016,v,.1972,.1972,.007,k===marks[i]/2-1?accent:ochre)
    }
  }
}

export function lectureEntry(s:Section,detail:boolean){
  arcade(s,detail)
  corners(s,detail)
  recess(s,detail)
  outer(s,detail)
  facade(s,detail)
  // Two spaces before the last word reproduce its wider gap.
  if(detail)channelLetters(s,'SOCIAL SCIENCE LECTURE  HALL',3.955,9.69,.178,.032,bronze,bronzeEdge,bronzeEdge,.026)
}
