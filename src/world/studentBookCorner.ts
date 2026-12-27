import {vestibuleY} from './studentBookApproach'
import type {Section} from './construction'
import type {XY} from './surveySites'
import {ALUMINUM,BUFF_BLOCK,FORMED,GLASS,GLAZED_TILE,SANDED} from './mesh'
import {dockTurn,bookArc,bookBrow,serviceStreet} from './studentMainPlan'
import {shopfront} from './studentStorefront'
import {baseboard,bronze,capstone,graphite,ink,pale,straw} from './studentDetails'

const steel='#4b4842',sand='#d0a679',seal='#917454',stone='#c8ae88',clay='#904e38'
export const doorHead=-.227
const lintel=-.121,head=2.691

export function alongWall(t:Section,p:XY,q:XY){
  const a=p[0]-q[0],b=p[1]-q[1]
  return {s:t.turn(q[0],q[1],Math.atan2(b,a)),w:Math.hypot(a,b)}
}

export function bookCap(s:Section,w:number,y:number){
  s.box(w*.5,y-.036,-.093,w+.043,.072,.251,'#6f5a4c',ALUMINUM)
  s.box(w*.5,y-.139,-.076,w+.021,.136,.196,sand,SANDED)
}

function front(t:Section,detail:boolean){
  // The raised bank hides the lower store on most of Pereira Drive.
  // Maintain two floor lines behind it, with stepped plinth and expansion
  // joints. The original service elevation is largely in tree cover.
  for(let i=3;i<dockTurn.length-1;i++){
    const {s,w}=alongWall(t,dockTurn[i],dockTurn[i+1])
    const h=i===5?4.461:4.434
    s.block(0,w,-5.816,lintel,-.441,0,baseboard,BUFF_BLOCK)
    s.block(0,w,lintel,h-.201,-.351,0,straw,BUFF_BLOCK)
    bookCap(s,w,h)
    for(const y of [-1.138,lintel,3.181])s.box(w/2,y,.011,w,.079,.032,clay,GLAZED_TILE)
    if(!detail||i!==5)continue
    for(let j=1;j<6;j++){
      const x=j*w/6
      s.box(x,.458,.004,.023,7.556,.013,seal)
      s.box(x,3.481,.022,.202,.201,.046,sand)
      s.box(x,3.481,.054,.116,.118,.021,'#273d5c',GLAZED_TILE)
    }
    for(const x of [15.54,19.08,23.496]){
      s.box(x,2.866,.093,.24,.718,.184,steel)
      s.box(x,2.862,.207,.155,.569,.086,pale)
      s.box(x,2.879,.263,.272,.076,.092,bronze)
    }
    // A narrow apron and metal drip immediately above the foundation.
    s.box(w*.5,lintel-.089,.007,w,.061,.117,seal,ALUMINUM)
  }
}

function returnPier(t:Section,a:XY,b:XY){
  const {s,w}=alongWall(t,a,b)
  s.block(0,w,-3.708,-.204,-.396,0,baseboard,BUFF_BLOCK)
  s.block(0,w,-.204,4.082,-.336,0,sand,SANDED)
  for(const y of [lintel,head,3.51])s.box(w*.5,y,.012,w,.058,.041,seal)
  bookCap(s,w,4.28)
}

// Follow the cubic in the campus plan with short chords. The lower
// threshold ties into two descending flights. The head is constrained
// by returns just behind the outer radius. Glazing divisions are inferred.
function rotunda(t:Section,detail:boolean){
  const start=4,end=10
  const {s:doors,w:width}=alongWall(t,bookArc[start],bookArc[end])
  returnPier(t,dockTurn.at(-1)!,bookBrow[0])
  returnPier(t,bookBrow[0],bookArc[0])
  returnPier(t,bookArc.at(-1)!,bookBrow.at(-1)!)
  returnPier(t,bookBrow.at(-1)!,serviceStreet[0])
  doors.block(0,width,vestibuleY-.661,vestibuleY-.021,-.271,.066,baseboard,FORMED)
  doors.block(0,width,vestibuleY-.021,vestibuleY+.01,-.12,.213,stone)
  shopfront(doors,.058,width-.058,vestibuleY,doorHead,-.083,4,detail,1,graphite,2.143)
  doors.box(width/2,doorHead-.027,-.042,width+.112,.139,.258,bronze)
  for(const x of [0,width]){
    doors.box(x,(doorHead+vestibuleY)/2,-.035,.139,doorHead-vestibuleY,.283,steel)
  }
  for(let j=0;j<bookArc.length-1;j++){
    const {s,w}=alongWall(t,bookArc[j],bookArc[j+1])
    if(j<start||j>=end){
      s.block(0,w,-3.951,vestibuleY+.539,-.431,0,stone,BUFF_BLOCK)
      s.block(0,w,vestibuleY+.539,doorHead,-.373,0,straw,BUFF_BLOCK)
      s.box(.5*w,vestibuleY+.549,.011,w+.005,.064,.031,clay,GLAZED_TILE)
    }
    s.block(0,w,doorHead,.292,-.566,0,stone,SANDED)
    s.box(.5*w,lintel,-.063,w+.015,.087,.239,steel,ALUMINUM)
    if(j<2||j>11){
      s.block(0,w,.292,head,-.334,0,sand,SANDED)
    }else{
      s.face(-.003,w+.003,.292,head,-.132,'#344958',GLASS)
      s.box(w*.5,.328,-.068,w+.013,.093,.204,bronze)
      s.box(w*.5,head-.031,-.066,w+.013,.104,.198,bronze)
      s.box(0,(head+.292)*.5,-.077,.063,head-.246,.204,steel,ALUMINUM)
      if(j===2)s.box(w,(head+.292)*.5,-.078,.091,head-.25,.207,steel,ALUMINUM)
      if(detail)s.box(w*.5,2.098,-.071,w+.016,.066,.168,steel,ALUMINUM)
    }
    s.block(0,w,head,4.101,-.308,0,sand,SANDED)
    s.box(.5*w,2.783,-.101,w+.013,.119,.264,capstone)
    bookCap(s,w,4.279)
    if(!detail)continue
    s.box(.5*w,3.508,.012,w+.01,.028,.041,seal)
    if(j%2===1&&j>2&&j<11){
      s.box(w,3.041,.057,.136,.136,.118,capstone)
      s.box(w,3.041,.127,.075,.075,.028,ink)
    }
  }
}

export function bookCornerFacade(t:Section,detail:boolean){
  front(t,detail)
  rotunda(t,detail)
}
