import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,EXPOSED,GLASS,LIGHT,SANDED,type Batch} from './mesh'
import {pslhGrid} from './surveySites'
import {beam,grade,landing,plinth,seatWall,underside} from './pslhPlan'
import {bone,bronze,cast,sand,stone} from './pslhCast'
import {lectureWings} from './pslhWings'
import {linkScreen} from './pslhLink'
import {lectureRoof} from './pslhRoof'
import {lectureGallery} from './pslhGallery'
import {serviceRoof} from './pslhAnnex'

function doors(t:Section,width:number,lift:boolean,detail:boolean){
  const frame=lift?'#b4ada1':'#4e3a32'
  const leaf=lift?'#978f82':'#683b31'
  const w=width/2,h=lift?2.195:2.284,top=grade+h
  t.block(-w,w,grade-.042,top,-.531,-.254,'#36302b')
  for(const k of [-1,1]){
    t.box(k*(w-.047),grade+h/2,-.11,.094,h,.279,frame,ALUMINUM)
    t.box(k*(w*.5-.042),grade+h/2,-.204,w-.099,h-.104,.085,leaf,ALUMINUM)
    if(!detail)continue
    if(lift){
      for(let i=0;i<7;i++){
        const x=k*w*.467
        t.box(x,grade+.141+i*.311,-.159,w-.115,.002,.003,'#a49f97')
      }
    }else{
      t.box(k*.099,grade+.998,-.108,.034,.394,.081,'#bfb9a8',ALUMINUM)
      t.face(k*w*.462-.082,k*w*.462+.082,grade+1.296,grade+1.799,-.154,'#354145',GLASS)
      t.box(k*(w*.539),grade+.162,-.152,w-.129,.251,.01,'#886a5b',ALUMINUM)
    }
  }
  t.block(-w,w,top-.09,top,-.233,.019,frame,ALUMINUM)
  t.box(0,grade+.008,-.127,width,.017,.27,'#b7b4a7',ALUMINUM)
  if(lift){
    t.box(0,top+.123,.009,.214,.171,.034,'#78372d',ALUMINUM)
    t.box(0,top+.115,.034,.086,.03,.014,'#f3d3a3',LIGHT)
  }else{
    t.box(0,top+.144,.013,1.023,.223,.035,'#493243')
    t.box(0,top+.14,.033,.351,.018,.006,'#b6aa96')
  }
}

function cut(t:Section,w:number,x:number,u:number,lift:boolean,detail:boolean){
  const a=x-u/2,b=x+u/2,h=grade+(lift?2.195:2.284)
  for(const [l,r] of [[0,a],[b,w]]){
    if(r-l<=0)continue
    t.face(l,r,grade-.69,plinth,0,stone,EXPOSED)
    t.face(l,r,plinth,h,0,cast,SANDED)
  }
  t.face(0,w,h,beam,0,cast,SANDED)
  doors(t.turn(x),u,lift,detail)
}

function body(s:Section,detail:boolean){
  // The elevator is on the diagonal. The exit doors turn away on either
  // side so that the landing can be seen between the supporting piers.
  s.edges(seatWall,(t,i,w)=>{
    if(i>12)return
    if(i===3||i===9){
      cut(t,w,i===3?.941:w-1.971,1.718,false,detail)
    }else if(i===6){
      cut(t,w,w/2,1.164,true,detail)
    }else{
      t.face(0,w,grade-.812,plinth,0,stone,EXPOSED)
      t.face(0,w,plinth,beam,0,i===0||i===12?sand:cast,SANDED)
    }
    if(i>=3&&i<=8){
      t.face(0,w,beam,underside,0,sand,SANDED)
      if(detail){
        for(const y of [plinth,16.772,landing,19.479,20.41]){
          if(i===6||i===3)continue
          t.box(w*.5,y,.003,w,.012,.007,'#a89782')
        }
        if(i===5||i===7){
          t.box(w/2,19.732,.023,1.227,2.458,.049,'#775446')
          t.box(w/2,19.72,.052,.04,2.409,.045,'#423029')
        }
        if(i===5){
          t.box(.18,grade+1.128,.009,.124,.351,.027,'#877f70',ALUMINUM)
          t.box(.18,grade+1.162,.026,.063,.059,.009,'#eac787')
        }
      }
    }else{
      t.face(0,w,beam,underside,0,cast,SANDED)
    }
    if(detail&&(i===4||i===8)){
      t.box(.31,grade+1.421,.011,.285,.352,.034,bronze)
      t.box(.31,grade+1.449,.032,.17,.025,.007,bone)
    }
  })
}

export function physicalLecture(g:Batch,text?:Inscriptions){
  const s=new Section(g,pslhGrid),detail=!!text
  body(s,detail)
  lectureGallery(s,detail)
  lectureWings(s,detail)
  serviceRoof(s,detail)
  lectureRoof(s,detail)
  linkScreen(s,detail)
}
