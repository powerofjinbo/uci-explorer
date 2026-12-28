import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {studentGrid,studentMainGrid} from './surveySites'
import {studentMainOutline,northwestFace,retailBoundary,eastWalk} from './studentMainPlan'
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
import {serviceGate} from './studentServiceGate'
import {shopSteps} from './studentBookSteps'
import {bookPaving} from './studentBookPaving'
import {bookCornerFacade} from './studentBookCorner'
import {rearStreet} from './studentRearStreet'

const front=northwestFace.length+retailBoundary.length
function outer(t:Section,detail:boolean,text?:Inscriptions){
  t.edges(studentMainOutline,(e,i,w)=>{
    const side=i-front
    if(side>=eastWalk.length-1)return westGallery(e,side-eastWalk.length+1,w,detail)
    const bay=i-northwestFace.length+1
    if(bay>3)return
    if(i<3)return dohenyFacade(e,i,w,detail)
    if(i<=10)return pereiraFacade(e,i,w,detail,text)
    if(bay<0)return coveFacade(e,i,w,detail)
    dockFacade(e,bay,w,detail)
  })
  bookCornerFacade(t,detail)
  bookPaving(t)
  shopSteps(t,detail)
  serviceGate(t,detail)
  rearStreet(t,detail)
  loadingCourt(t,detail,text)
  atriumEnvelope(t,detail)
}

export function studentCenter(g:Batch,text?:Inscriptions,film?:Batch){
  const detail=!!text
  const t=new Section(g,studentMainGrid),s=new Section(g,studentGrid)
  outer(t,detail,text)
  westCourt(t,s,detail)
  mainRoof(t,detail)
  studentPortal(s,detail,text,film)
  studentPub(s,detail,text)
  studentFood(s,detail,text)
  studentHill(t,s,detail,text)
  studentCafe(t,detail,text)
  studentBell(s,detail)
  studentMarquees(t,detail)
}
