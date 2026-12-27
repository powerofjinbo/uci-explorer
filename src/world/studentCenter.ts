import type {Inscriptions} from './craft'
import {Section} from './construction'
import {type Batch,BUFF_BLOCK} from './mesh'
import {studentGrid,studentMainGrid} from './surveySites'
import {studentMainOutline,northwestFace,retailBoundary,eastWalk,westFloor} from './studentMainPlan'
import {atriumEnvelope} from './studentAtrium'
import {mainRoof} from './studentMainRoof'
import {westGallery} from './studentWestGallery'
import {westCourt} from './studentWestCourt'
import {studentPortal} from './studentPortal'
import {studentMarquees} from './studentMarquees'
import {pereiraFacade} from './studentPereiraFacade'
import {coveFacade,dockFacade} from './studentDockFacade'
import {loadingCourt} from './studentReceiving'
import {dohenyFacade} from './studentDoheny'
import {studentFood} from './studentFood'
import {studentPub} from './studentPub'
import {studentCafe} from './studentCafe'
import {studentHill} from './studentHill'
import {studentBell} from './studentBell'
import {straw,capstone,ink} from './studentDetails'
import {terraceY} from './studentSouthPlan'
import {shopfront} from './studentStorefront'

const front=northwestFace.length+retailBoundary.length
function outer(t:Section,detail:boolean,text?:Inscriptions){
  t.edges(studentMainOutline,(e,i,w)=>{
    const side=i-front,portal=side===eastWalk.length-2
    if(side>=eastWalk.length-1)return westGallery(e,side-eastWalk.length+1,w,detail)
    const bay=i-northwestFace.length+1
    if(portal||bay>=23&&side<=8)return
    if(i<3)return dohenyFacade(e,i,w,detail)
    if(i<=10)return pereiraFacade(e,i,w,detail,text)
    if(bay<0)return coveFacade(e,i,w,detail)
    if(bay<=3)return dockFacade(e,bay,w,detail)
    const high=4.02
    e.block(0,w,high-.141,high+.449,-.224,0,straw,BUFF_BLOCK)
    e.box(w/2,high+.462,-.082,w+.038,.069,.243,'#7f6a61')
    e.block(0,w,westFloor-.409,terraceY-.004,-.413,0,capstone,BUFF_BLOCK)
    if(w<4.58){
      e.block(0,w,terraceY-.004,high-.127,-.322,0,straw,BUFF_BLOCK)
      return
    }
    const n=Math.ceil(w/6.174)
    for(let j=0;j<n;j++){
      const a=j*w/n,b=(j+1)*w/n
      e.block(a,a+.573,terraceY,2.417,-.352,0,straw,BUFF_BLOCK)
      e.block(b-.566,b,terraceY,2.417,-.352,0,straw,BUFF_BLOCK)
      shopfront(e,a+.571,b-.564,terraceY,2.421,-.276,4,detail,j===Math.floor(n/2)?1:-1,ink)
    }
    e.block(0,w,2.417,high-.127,-.392,0,straw,BUFF_BLOCK)
  })
  loadingCourt(t,detail,text)
  atriumEnvelope(t,detail)
}

export function studentCenter(g:Batch,text?:Inscriptions){
  const detail=!!text
  const t=new Section(g,studentMainGrid),s=new Section(g,studentGrid)
  outer(t,detail,text)
  westCourt(t,s,detail)
  mainRoof(t,detail)
  studentPortal(s,detail,text)
  studentPub(s,detail,text)
  studentFood(s,detail,text)
  studentHill(t,s,detail,text)
  studentCafe(t,detail,text)
  studentBell(s,detail)
  studentMarquees(t,detail)
}
