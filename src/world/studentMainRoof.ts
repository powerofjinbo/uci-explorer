import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,LOUVER,MEMBRANE,SANDED} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {mainRoofOutline,steppedRoof,skylight,westHigh,elevator,
  firstStep,millEnd} from './studentMainPlan'
import {roofWalks} from './studentRoofFittings'
import {falls,membrane} from './studentMembrane'
import {bookstoreRoof,shopJoint as seam,trimV,shopRoofY} from './studentBookRoof'
import {eastPlant} from './studentNorthPlant'
import {foodBalcony,balconyFace} from './studentBalcony'
import {westOffice} from './studentWestGallery'
import {crystalMonitor} from './studentClerestory'
import {crystalTruss} from './studentTruss'
import {studentEnergy} from './studentEnergy'
import {straw,seal,graphite,fins,parapetBand} from './studentDetails'
import {shopfront} from './studentStorefront'

const brick='#864e49',drip='#7b7170',warm='#cecab5',pewter='#959794'
export const westDeck=3.662,eastDeck=3.915,linkDeck=3.648
export {seam}

function cut(ring:XY[],x:number,keep:number){
  const part:XY[]=[]
  const inside=(a:number)=>(a-x)*keep>0
  for(let j=0;j<ring.length;j++){
    const [u,v]=ring[j],[a,b]=ring[(j+1)%ring.length]
    if(inside(u))part.push([u,v])
    if(inside(u)!==inside(a))part.push([x,v+(b-v)*(x-u)/(a-u)])
  }
  return part
}
// The shallow falls on the red field meet the light roof at the
// clerestory. Only the triangular strip by the portal steps up again.
const link=cut(cut(steppedRoof,firstStep,1),millEnd,-1)
const throat=cut(link,-22.311,1)
const join=8.824
export const roofFields={
  west:cut(mainRoofOutline,firstStep,-1),
  north:cut(link,-22.311,-1),
  centre:trimV(throat,-1.926,-1),
  lounge:trimV(trimV(throat,-1.926,1),join,-1),
  portal:trimV(throat,join,1),
  east:trimV(cut(cut(mainRoofOutline,millEnd,1),seam,-1),-10.478,1),
  office:westHigh,
}
function sheeting(t:Section,detail:boolean){
  const p=roofFields
  membrane(t,falls.west,p.west,brick)
  membrane(t,falls.link,p.north,warm)
  membrane(t,falls.link,p.centre,warm)
  membrane(t,falls.link,p.lounge,brick)
  membrane(t,falls.portal,p.portal,brick)
  membrane(t,falls.east,p.east,brick,[skylight])
  const end=Math.min(...p.portal.map(q=>q[0]))
  t.block(end,millEnd,3.509,4.424,join-.171,join+.177,'#b9a085',SANDED)
  t.block(end-.045,millEnd+.031,4.424,4.522,join-.241,join+.251,pewter,ALUMINUM)
  foodBalcony(t,detail)
  bookstoreRoof(t,detail)
  for(const [x,a,b,y,h] of [[firstStep,-33.02,15.876,westDeck,4.286],
      [millEnd,-7.573,18.381,eastDeck,4.638],[seam,-10.478,58.31,shopRoofY(0),4.331]]){
    t.block(x-.094,x+.094,3.474,h-.045,a,b,'#ad9b88')
    t.block(x-.137,x+.137,h-.045,h,a,b,drip,ALUMINUM)
    if(y<3.73)t.block(x-2.218,x-2.094,3.59,4.111,a+.193,b-8.211,pewter)
  }
}

function penthouse(t:Section,plan:XY[],low:number,high:number,finish:string,top:string,detail:boolean){
  t.g.cap(outlineAt(t.grid,plan),[],high,top,MEMBRANE)
  t.edges(plan,(e,i,w)=>{
    e.block(0,w,plan===elevator&&i!==0?3.571:low,high,-.143,0,finish,SANDED)
    e.box(w*.5,high+.02,-.067,w+.065,.04,.207,drip,ALUMINUM)
    if(!detail||i%2||w<4.17||plan===elevator&&i===0)return
    e.box(1.713,low+1.214,.007,1.121,2.328,.043,pewter,LOUVER)
  })
}

function upperOffices(t:Section,detail:boolean){
  membrane(t,falls.office,westHigh,warm)
  t.edges(westHigh,(e,i,w)=>{
    const face=i===6||i===10
    // The high coping continues around both bevels and the return
    // behind the lounge. Keep its inner edge separate from the sill line.
    const tall=i>=5&&i<=11
    const h=tall?8.653:7.808,d=tall?.49:.227
    e.box(w/2,h-.036,-d*.5,w+.066,.074,d+.046,drip,ALUMINUM)
    e.block(0,w,7.364,h-.061,-d,0,'#ca9159',SANDED)
    if(i===7)return balconyFace(e,w,detail)
    if(i===8||i===9)return westOffice(e,i,w,detail)
    if(face){
      e.block(0,w,3.424,4.693,-.24,0,straw,BUFF_BLOCK)
      e.block(.066,w-.066,4.356,7.584,-.51,-.264,seal)
      e.block(0,w,6.921,7.364,-.219,0,'#d29c62',SANDED)
      if(w<3.2)e.block(0,w,4.693,6.921,-.223,0,straw,BUFF_BLOCK)
      else{
        const d=w<3.93?.484:.772
        e.block(0,d,4.693,6.921,-.22,0,straw,BUFF_BLOCK)
        e.block(w-d,w,4.693,6.921,-.22,0,straw,BUFF_BLOCK)
        shopfront(e,d,w-d,4.693,6.921,-.149,Math.max(2,Math.round((w-2*d)/1.08)),detail,-1,graphite,1.812)
      }
      fins(e,w,7.348,[.195*w,.695*w],detail,1.136)
      if(detail)parapetBand(e,w,4.382)
    }else e.block(0,w,3.381,7.364,-.172,0,'#d9a975',SANDED)
  })
  penthouse(t,elevator,4.53,7.591,'#be966f',warm,detail)
  if(detail)roofWalks(t)
}

export function mainRoof(t:Section,detail:boolean){
  sheeting(t,detail)
  upperOffices(t,detail)
  eastPlant(t,detail)
  crystalMonitor(t,detail)
  crystalTruss(t,detail)
  studentEnergy(t,detail)
}
