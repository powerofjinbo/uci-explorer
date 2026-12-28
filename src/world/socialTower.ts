import {Section} from './construction'
import {type Batch,GLASS,RIBS,SANDSTONE} from './mesh'
import type {Inscriptions} from './craft'
import {socialGrid} from './surveySites'
import {towerCrown} from './socialRoofs'
import {bay,bronze,cream,glass,pavement,plusMinus,shade,towerWidth,white,zinc} from './socialPlan'
import {body,coreWalls,galleries,upperFlight} from './socialTowerEnds'
import {colonnade,screenWall} from './socialTowerFacade'
import {towerLetters} from './socialTowerLetters'

// Court level, below the elevated deck. No photograph reaches this wall, so
// its bays and paired doors are kept from the first survey.
function court(s:Section,detail:boolean){
  const w=towerWidth,low=pavement,high=10.351,d=8.346
  s.block(-w,w,low-.375,high,6.569,d-.091,cream,SANDSTONE)
  const y=low+.315,top=high-.763
  if(!detail){
    s.face(-w,w,y,top,8.444,white,RIBS,36)
    return
  }
  s.face(-w,w,y,top,d,glass,GLASS,36)
  s.block(-w,w,low-.295,y,d-.125,8.593,cream,SANDSTONE)
  s.block(-w,w,top,high,d-.108,8.597,white,SANDSTONE)
  for(let k=-18;k<=18;k++){
    const u=k*bay,opening=k===-8||k===7
    s.box(u,.5*(y+top),8.381,opening?.16:.475,top-y+.012,.412,white,SANDSTONE)
    if(k<18)s.box(u+.762,y+.09,8.384,1.033,.174,.067,bronze)
  }
  for(const x of [-8*bay,8*bay]){
    s.block(x-1.338,x+1.338,low,high-.416,8.592,8.679,shade,SANDSTONE)
    s.ribbon(x-1.053,x+1.053,low+.03,low+2.776,8.702,2,'#293d42',bronze,.073,low+2.208)
    for(const i of plusMinus)s.pipe([x+i*.141,low+.827,8.821],[x+i*.141,low+1.362,8.821],.022,zinc)
  }
}

export function socialTower(g:Batch,text?:Inscriptions){
  const s=new Section(g,socialGrid),detail=!!text
  body(s,detail)
  for(const side of plusMinus){
    const f=s.turn(0,0,side===1?0:Math.PI)
    screenWall(f,detail)
    colonnade(f,detail)
    court(f,detail)
  }
  coreWalls(s,detail)
  galleries(s,detail)
  upperFlight(s,detail)
  towerCrown(s,detail)
  if(detail)towerLetters(s)
}
