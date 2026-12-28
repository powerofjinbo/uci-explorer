import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,DISPLAY_GLASS,LOUVER,PLINTH_BLOCK,SANDED,type Batch} from './mesh'
import {beallGrid} from './surveySites'
import {annex,base,cafe,gallery,link,red} from './beallPlan'
import {beallCafe,lime} from './beallCafe'
import {beallFront} from './beallFront'
import {beallGallery} from './beallGallery'
import {beallRoof} from './beallRoof'
import {metal,quarter,reveal} from './beallTrim'

function lowRoofs(s:Section,detail:boolean){
  s.block(cafe.e,gallery.w,base,4.358,gallery.n,cafe.s,lime,SANDED)
  s.block(gallery.e,red.w,base,4.109,link.n,link.s-.126,'#a69b8d',SANDED)
  const c=s.turn(0,link.s),x=5.816,h=2.343,y=.418
  c.face(gallery.e,red.w,base,y,0,'#b9aa91',PLINTH_BLOCK)
  c.face(gallery.e,x,y,h,0,'#afa38f',SANDED)
  c.face(x,red.w,y,h,0,'#62808a',DISPLAY_GLASS,2,2)
  c.face(gallery.e,red.w,h,4.109,0,'#b0a696',SANDED)
  for(const j of [x,6.825,red.w-.023])c.box(j,(y+h)/2,.031,.055,h-y,.098,metal,ALUMINUM)
  for(const k of [y,1.485,h])c.box((x+red.w)/2,k,.037,red.w-x,.059,.107,metal,ALUMINUM)
  // The shallow rear wing steps back at the loading shutter.
  const w=annex.e
  s.block(red.w,w-.151,base,4.119,annex.n,red.n,'#b8aa96',PLINTH_BLOCK)
  const t=s.turn(w,0,-quarter),a=3.446,b=5.986,deck=-1.526,head=2.904
  t.face(-red.n,a,base,4.119,0,'#c2b4a4',PLINTH_BLOCK)
  t.face(b,-annex.n,base,4.119,0,'#c2b4a4',PLINTH_BLOCK)
  t.face(a,b,head,4.119,0,'#c2b4a4',PLINTH_BLOCK)
  t.face(a,b,base,deck,0,'#c2b4a4',PLINTH_BLOCK)
  s.turn(0,annex.n,Math.PI).face(-w,-w+.151,base,4.119,0,'#b8aa96',PLINTH_BLOCK)
  reveal(t,a,b,deck,head,.145,'#958980')
  t.face(a,b,deck,head,-.145,'#ada697',LOUVER)
  t.box((a+b)/2,head,.057,b-a+.215,.216,.298,'#a59b8f',ALUMINUM)
  if(!detail)return
  for(const y of [a,b])t.box(y,(head+deck)/2,-.017,.081,head-deck,.156,metal,ALUMINUM)
  for(let j=0;j<38;j++)t.face(a,b,deck+j*.116,deck+j*.116+.012,-.139,'#817a6f')
  t.box(4.868,3.869,.101,.236,.147,.216,'#42413d',ALUMINUM)
  t.box(4.868,3.796,.162,.173,.059,.128,'#dedac7')
}

export function beall(g:Batch,text?:Inscriptions){
  const s=new Section(g,beallGrid)
  beallFront(s,text)
  beallGallery(s,text)
  beallCafe(s,text)
  lowRoofs(s,!!text)
  beallRoof(s,!!text)
}
