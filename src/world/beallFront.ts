import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {ALUMINUM,BRONZE,LIGHT,PLINTH_BLOCK,SANDED} from './mesh'
import {red as b,base,endDoor} from './beallPlan'
import {canopy,flag,pull,quarter,reveal} from './beallTrim'
import {channelLetters} from './studentLetters'

export const plaster='#ab312e',darkRed='#842322',edge='#a53733'
const baseBlock='#ccb491'
function entrance(s:Section,detail:boolean){
  // This facade looks along the local u axis. Its lettering runs
  // from the plaza corner towards the pair of doors at the alley.
  const t=s.turn(b.e,0,-quarter)
  const l=-b.s,r=-b.n,a=-endDoor.b,z=-endDoor.a,d=.082,h=2.09
  t.face(l,a,base,b.belt,0,baseBlock,PLINTH_BLOCK)
  t.face(z,r,base,b.belt,0,baseBlock,PLINTH_BLOCK)
  t.face(a,z,base,b.floor,0,baseBlock,PLINTH_BLOCK)
  t.face(l,a,b.belt,b.h-.073,0,plaster,SANDED)
  t.face(z,r,b.belt,b.h-.073,0,plaster,SANDED)
  t.face(a,z,h,b.h-.073,0,plaster,SANDED)
  reveal(t,a,z,b.floor,h,d,'#812721')
  const m=(a+z)*.5
  for(const x of [a,z,m])t.box(x,(h+b.floor)/2,-.053,.042,h-b.floor+.018,.083,darkRed,ALUMINUM)
  for(const [lo,hi] of [[a,m],[m,z]]){
    t.face(lo,hi,b.floor,h,-d,'#96271f',ALUMINUM)
    if(!detail)continue
    const left=lo===a,lock=left?hi-.091:lo+.091
    pull(t,lock,b.floor+.109,-d,2.287,.022)
    const hinge=left?lo+.021:hi-.021
    for(const y of [-.268,.94,1.934])t.box(hinge,y,-.012,.045,.073,.044,'#594f42',BRONZE)
    t.box((hi+lo)*.5,b.floor+.028,-.069,hi-lo,.045,.045,'#a69077',ALUMINUM)
  }
  t.box(m,h,-.047,z-a+.043,.056,.092,darkRed,ALUMINUM)
  canopy(t,-3.58,.477,2.834,1.711,detail,true)
  if(!detail)return
  // Two exposed gussets above the lintel tuck behind its outside lip.
  for(const u of [-3.493,.37]){
    t.box(u,2.948,.014,.092,.267,.038,darkRed,ALUMINUM)
    t.pipe([u,3.045,.019],[u,2.841,1.263],.045,darkRed,4)
  }
  t.face(-3.763,-3.751,b.belt,b.h-.043,.006,'#932825')
  t.box(-3.139,1.121,.037,.184,.17,.082,'#282320',ALUMINUM)
  t.box(-3.083,1.144,.08,.031,.024,.01,'#ffda90',LIGHT)
  t.box(.046,.142,.016,.083,.137,.036,'#c6b6a4')
  t.box(m+.19,.871,-.071,.118,.323,.019,'#2d5580',ALUMINUM)
  t.box(m+.19,.967,-.058,.098,.046,.008,'#dfddd4')
  t.post(2.314,.756,.064,.091,.114,darkRed,9)
  t.pipe([2.314,.821,.034],[2.314,.821,.151],.069,'#a44132',10)
  // Permanent cast-metal text. Temporary exhibition posters changed
  // between the two photographic surveys.
  for(const [label,u,y,w,h] of [
    ['712',-9.691,2.612,.501,.253],['DON AND JOAN',-7.013,2.713,1.598,.132],
    ['BEALL CENTER',-7.019,2.236,3.456,.317],['FOR ART AND TECHNOLOGY',-7.017,1.759,6.036,.283],
  ] as const)channelLetters(t.turn(u),label,w,y,h,.012,'#e0d5c3','#837565','#643d32',.041,0,true,10)
}

export function beallFront(s:Section,text?:Inscriptions){
  const h=b.h-.073
  // Keep the core back from the entrance so the door recess and footing
  // return are visible even at the distant detail level.
  s.block(b.w,b.e-.114,base,b.belt,b.n,b.s,baseBlock,PLINTH_BLOCK)
  s.turn(b.w,0,quarter).face(b.n,b.s,b.belt,h,0,plaster,SANDED)
  for(const k of [-1,1]){
    const t=s.turn(b.e,k>0?b.s:b.n,k>0?0:Math.PI)
    const l=k>0?-.114:0,r=k>0?0:.114
    t.face(l,r,base,b.belt,0,baseBlock,PLINTH_BLOCK)
    t.face(k>0?b.w-b.e:0,k>0?0:b.e-b.w,b.belt,h,0,plaster,SANDED)
  }
  entrance(s,!!text)
  const t=s.turn(0,b.s)
  flag(t,24.213,7.251,3.764,.493,'BEALL',text)
  if(!text)return
  for(const x of [16.843,24.244])t.face(x-.006,x+.006,b.belt,h,.004,'#962823')
  // Small cantilever and shield visible above the southeast corner.
  const x=25.846
  t.box(x,7.367,-.081,.178,.11,.167,edge,ALUMINUM)
  t.pipe([x,7.388,-.084],[x+.651,7.576,.371],.034,'#453831',7)
  t.post(x+.651,7.502,.371,.101,.095,'#6d6559',9,.122)
  t.post(x+.651,7.466,.371,.136,.046,'#ded8c5',10,.124)
  t.post(x+.651,7.411,.371,.066,.066,'#414142',9,.086)
}
