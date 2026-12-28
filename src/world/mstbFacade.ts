import {ALUMINUM,LOUVER,SANDED} from './mesh'
import type {Section} from './construction'
import {band,cap,central,centreOfWing,cornerRun,crown,doorCentre,doorHalf,endBay,endRun,
  floor,halfU,halfV,head,inner,longRun,longWall,mstbOutline,outer,returnDepth,shortWall,
  sill,upperHead,upperSill} from './mstbPlan'
import {base,doubleDoor,paneHalf,plaster,stone,upperHalf,windowBay} from './mstbWindows'
import {channelLetters} from './studentLetters'

const grade=floor-1.84
const shadow='#8d715d',joint='#b39c83'
const pitch=(head-sill)/15,lintel=head+5*pitch

// The full-size side photograph resolves fifteen courses at the lower
// lights and five more above. Model the lip and shadowed bevel only
// between the glass openings. No rib crosses a window or door.
function ribbed(s:Section,a:number,b:number,y:number,n:number,detail:boolean){
  if(!detail){
    s.face(a,b,y,y+n*pitch,0,'#dfcdb6',LOUVER)
    return
  }
  const p=s.at
  const left=a===-halfU||a===-halfV?a-.027:a
  const right=b===halfU||b===halfV?b+.027:b
  for(let i=0;i<n;i++){
    const lo=y+i*pitch,hi=lo+pitch
    s.g.quad(p(b,lo,0),p(right,hi-.02,.027),p(left,hi-.02,.027),p(a,lo,0),'#dbccb9',SANDED)
    s.g.quad(p(right,hi-.02,.027),p(b,hi,0),p(a,hi,0),p(left,hi-.02,.027),'#ad967c',SANDED)
  }
}

function plinth(s:Section,a:number,b:number){
  s.face(a,b,grade,sill-.115,0,base,SANDED)
  s.block(a,b,sill-.115,sill,-.034,.067,'#c69d75',SANDED)
}
function lower(s:Section,a:number,b:number,centres:number[],door:boolean,detail:boolean){
  const w=door?doorHalf:paneHalf
  let left=a
  for(const u of [...centres,b+w]){
    const right=u-w
    if(door){
      plinth(s,left,right)
      ribbed(s,left,right,sill,15,detail)
      s.face(left,right,head,lintel,0,'#ddcdb6',SANDED)
    }else ribbed(s,left,right,sill,15,detail)
    if(u<b){
      if(door){
        doubleDoor(s,u,detail)
        s.face(u-w,u+w,floor+2.932,lintel,0,'#dfd1be',SANDED)
      }else windowBay(s,u,false,detail)
    }
    left=u+w
  }
  if(!door){
    plinth(s,a,b)
    ribbed(s,a,b,head,5,detail)
  }
  s.face(a,b,lintel,band,0,stone,SANDED)
  s.block(a,b,band-.056,band+.017,-.038,.049,'#a67954')
}

function upper(s:Section,a:number,b:number,centres:number[],detail:boolean){
  let left=a
  for(const u of [...centres,b+upperHalf]){
    s.face(left,u-upperHalf,upperSill,upperHead,0,plaster,SANDED)
    if(u<b){
      windowBay(s,u,true,detail)
      if(detail){
        s.face(u-.011,u+.011,band+.018,upperSill,.003,joint)
        s.face(u-.011,u+.011,upperHead,crown,.003,joint)
      }
    }
    left=u+upperHalf
  }
  s.face(a,b,band,upperSill,0,plaster,SANDED)
  s.face(a,b,upperHead,crown,0,plaster,SANDED)
  s.face(a,b,crown,cap-.103,0,stone,SANDED)
  if(detail&&b-a>10){
    const u=(a+b)/2
    s.face(u-.012,u+.012,band,cap-.105,.004,joint)
  }
}

function elevation(s:Section,side:'north'|'south'|'east'|'west',detail:boolean){
  const long=side==='north'||side==='south'
  const full=long?halfV:halfU,back=long?longWall:shortWall
  const ext=long?halfU:halfV,c=long?central:endBay
  const main=side==='north'
  const centre=s.turn(0,back)
  lower(centre,-c,c,main?[-doorCentre,doorCentre]:long?[]:[0],main||!long,detail)
  upper(centre,-c,c,main?[-doorCentre,doorCentre]:[0],detail)
  for(const k of [-1,1]){
    const span=(a:number,b:number,at:number,bays:number[])=>{
      const t=s.turn(0,at),xs=k<0?bays.map(x=>-x).reverse():bays
      const l=k<0?-b:a,r=k<0?-a:b
      lower(t,l,r,xs,false,detail)
      upper(t,l,r,xs,detail)
    }
    if(long){
      span(c,inner,full,longRun)
      span(inner,outer,back,[centreOfWing])
      span(outer,ext,full,cornerRun)
    }else span(c,ext,full,endRun)
    if(detail){
      for(const u of long?[c,inner,outer]:[c]){
        const x=k*(u+(u===inner?.071:-.071))
        s.box(x,(cap+grade)/2,back+.125,.137,cap-grade,.256,'#e3d8c7',ALUMINUM)
        for(const y of [17.244,20.436,25.383])
          s.face(x-.08,x+.08,y-.024,y+.024,back+.273,'#b49e84',ALUMINUM)
      }
    }
  }
}

function name(s:Section){
  // The two lines and small right-aligned number occupy the northwest
  // corner of the upper buff band. Positions are in the north frame.
  const metal=['#493d32','#725847','#48392c'] as const
  const line=(u:number,y:number,w:number,h:number,title:string)=>
    channelLetters(s.turn(u,halfV),title,w,y,h,.006,...metal,.033,0,false,22)
  line(37.03,25.945,3.772,.207,'MULTIPURPOSE SCIENCE')
  line(37.012,25.681,2.948,.191,'AND TECHNOLOGY')
  line(38.547,25.452,.572,.173,'415')
}

export function mstbFacade(s:Section,detail:boolean){
  const north=s.turn(0,0,Math.PI)
  elevation(north,'north',detail)
  elevation(s,'south',detail)
  elevation(s.turn(0,0,-Math.PI/2),'east',detail)
  elevation(s.turn(0,0,Math.PI/2),'west',detail)
  // The return walls follow the full height of the recessed bays.
  s.edges(mstbOutline,(t,_i,len)=>{
    if(len<=returnDepth+.001){
      t.face(0,len,grade,sill,0,base,SANDED)
      t.face(0,len,sill,crown,0,plaster,SANDED)
      t.face(0,len,crown,cap-.103,0,stone,SANDED)
    }
    if(detail)t.face(0,len,cap-.144,cap-.105,.006,shadow)
  })
  if(detail)name(north)
}
