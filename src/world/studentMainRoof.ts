import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,GLASS,LOUVER,MEMBRANE,SANDED} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {mainRoofOutline,skylight,westHigh,elevator,glassService,
  eastMid,firstStep,westOfficeY,millEnd} from './studentMainPlan'
import {bookstoreRoof,shopJoint as seam,trimV,shopRoofY} from './studentBookRoof'
import {westOffice} from './studentWestGallery'
import {crystalTruss} from './studentTruss'
import {studentEnergy} from './studentEnergy'
import {straw,seal,cream,graphite,fins,parapetBand} from './studentDetails'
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
function sheeting(t:Section,detail:boolean){
  const cap=(p:XY[],y:number,c:string,holes:XY[][]=[])=>{
    t.g.cap(outlineAt(t.grid,p),holes.map(ring=>outlineAt(t.grid,ring)),y,c,MEMBRANE)
  }
  // Four distinct membrane fields. The open slot behind East Food
  // Court has fabric at lower level and a clear view down both ends.
  const all=mainRoofOutline
  cap(cut(all,firstStep,-1),westDeck,brick)
  cap(cut(cut(all,firstStep,1),millEnd,-1),linkDeck,warm)
  cap(trimV(cut(cut(all,millEnd,1),seam,-1),-10.478,1),eastDeck,brick,[skylight])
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
  t.g.cap(outlineAt(t.grid,westHigh),[],westOfficeY,warm,MEMBRANE)
  t.edges(westHigh,(e,i,w)=>{
    const face=i>=6&&i<=10
    const h=face?8.642:7.808
    e.box(w/2,h-.031,-.118,w+.043,.067,.275,drip,ALUMINUM)
    e.block(0,w,7.364,h-.061,-.231,0,'#ca9159',SANDED)
    if(i===8||i===9)return westOffice(e,i,w,detail)
    if(face){
      const n=i===7?2:1
      const repeat=w/n
      e.block(0,w,3.424,4.693,-.24,0,straw,BUFF_BLOCK)
      e.block(.066,w-.066,4.356,7.584,-.51,-.264,seal)
      e.block(0,w,6.921,7.374,-.219,0,'#d29c62',SANDED)
      for(let j=0;j<n;j++){
        const a=j*repeat,b=a+repeat
        const d=repeat<3.93?.484:.772
        if(w<3.2){
          e.block(0,w,4.692,6.922,-.223,0,straw,BUFF_BLOCK)
          continue
        }
        e.block(a,a+d,4.692,6.924,-.22,0,straw,BUFF_BLOCK)
        e.block(b-d,b,4.692,6.924,-.22,0,straw,BUFF_BLOCK)
        shopfront(e,a+d,b-d,4.693,6.921,-.149,Math.max(2,Math.round((repeat-2*d)/1.08)),detail,-1,graphite,1.812)
      }
      fins(e,w,7.348,Array.from({length:2*n},(_,j)=>(.39+j)*repeat/2),detail,1.136)
      if(detail)parapetBand(e,w,4.382)
    }else e.block(0,w,3.381,7.367,-.172,0,'#d9a975',SANDED)
  })
  penthouse(t,elevator,4.53,7.591,'#be966f',warm,detail)
  if(detail){
    for(const [x,v,h] of [[-47.69,-22.423,8.837],[-38.133,-22.167,8.413],
      [-40.201,-8.929,8.081],[-51.025,-10.133,8.134]]){
      t.box(x,(h+7.62)/2,v,1.998,h-7.621,1.38,pewter,LOUVER)
      t.box(x,h+.023,v,2.089,.057,1.436,cream)
    }
  }
}

function crystalPlant(t:Section,detail:boolean){
  // The north bay contains a glazed strip, an exposed truss frame
  // and two ducts. There is daylight between the horizontal members.
  const light=glassService[0][0],w=glassService[2][0]-light
  const f=t.turn(light,-13.192)
  for(const z of [0,11.271])f.box(w/2,5.124,z,w,3.137,.2,pewter,LOUVER)
  for(const x of [0,w])f.box(x,5.049,5.635,.232,3.29,11.27,pewter)
  for(let i=0;i<2;i++){
    const v=.102+i*5.612
    const a=f.at(0,6.55+(i===1?.31:0),v)
    const b=f.at(0,6.55+(i===0?.31:0),v+5.612)
    const c=f.at(w,6.55+(i===0?.31:0),v+5.612)
    const d=f.at(w,6.55+(i===1?.31:0),v)
    f.g.quad(a,b,c,d,'#718282',GLASS,12,3)
    if(detail)for(let j=0;j<=14;j++){
      const x=w*j/14
      f.pipe([x,6.571+(i===1?.31:0),v],[x,6.571+(i===0?.31:0),v+5.612],.058,pewter)
    }
  }
  crystalTruss(t,detail)
}

export function mainRoof(t:Section,detail:boolean){
  sheeting(t,detail)
  upperOffices(t,detail)
  penthouse(t,eastMid,3.87,6.406,'#c9aa8b','#c6bcac',detail)
  crystalPlant(t,detail)
  studentEnergy(t,detail)
}
