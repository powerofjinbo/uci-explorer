import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,SANDED,type Batch} from './mesh'
import {channelLetters} from './studentLetters'
import {pscbGrid} from './surveySites'
import {columns,cream,dado,deck,deckSoffit,doors,east,ends,floor,front,guard,lintel,mid,
  roomEnd,skirt,soffit,trim,west,wine} from './pscbPlan'
import {classrooms} from './pscbFacade'
import {pscbRoof} from './pscbRoof'
import {pscbStair,strap} from './pscbStair'

const turn=Math.PI/2,end=2*mid+roomEnd

function gallery(s:Section,detail:boolean){
  s.block(doors,front-.224,deckSoffit,deck,-roomEnd,end,trim,SANDED)
  s.block(front-.224,front,soffit,guard,west,east,cream,SANDED)
  const side=s.turn(front,0,-turn)
  for(let j=0;j<columns.length;j++){
    const v=columns[j]
    s.box(front-.305,(soffit+skirt)/2,v,.61,soffit-skirt,.61,cream,SANDED)
    const foot=detail?floor+.058:floor-.55
    s.box(front-.305,(skirt+foot)/2,v,.61,skirt-foot,.61,dado,SANDED)
    if(j%2){
      s.box(front-.084,guard+.133,v,.141,.194,5.17,wine,ALUMINUM)
      strap(side,-v,detail)
      if(detail){
        side.face(-v-.007,-v+.007,soffit,guard,.004,'#d0c2ac')
        side.box(-v,guard-.044,.011,5.123,.079,.035,'#dcd0bf',SANDED)
      }
    }else s.box(front-.305,(guard+lintel)/2,v,.61,lintel-guard,.61,cream,SANDED)
    if(!detail)continue
    s.box(front-.306,floor-.307,v,.522,.732,.523,'#8c8172',SANDED)
    s.box(front-.305,skirt,v,.616,.029,.616,'#b1a99b')
    if(j%2)continue
    side.face(-v-.01,-v+.01,lintel,22.665,.004,'#c1b8a8')
  }
}

export function pscb(g:Batch,text?:Inscriptions){
  const s=new Section(g,pscbGrid),detail=!!text
  classrooms(s,detail)
  gallery(s,detail)
  for(const sign of ends)pscbStair(s,sign,detail)
  pscbRoof(s,detail)
  if(text){
    const wall=s.turn(3.63,west,Math.PI)
    for(const line of inscription){
      channelLetters(wall,line.title,line.width,line.y-.08,.16,.004,
        '#42332d','#584136','#2e2422',.017,.00082,false,16)
    }
  }
}

export const inscription=[
  {title:'PHYSICAL SCIENCES',width:2.26,y:17.228},
  {title:'CLASSROOM BUILDING',width:2.576,y:16.902},
]
