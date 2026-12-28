import type {Section} from './construction'
import {ALLOY_SCREEN,ALUMINUM,EXPOSED,LIGHT,type Batch} from './mesh'
import {floors,grade,midLandings,sign,skew,stairSE,stairSW,deckLevel,eastDeck} from './merageOnePlan'
import {dogleg,mergePalette as c} from './merageOneKit'
import {verticalSign} from './merageOneLetters'

const quarter=Math.PI/2
// Landing heights come straight from the scan, including the slight
// difference between the east stair and the office floors.
export const landings=[grade,floors[1],deckLevel,eastDeck,24.55]

function lights(s:Section,x:number,v:number,levels:number[]){
  for(const y of levels){
    s.post(x,y-.32,v,.11,.07,'#74797b',12,.11,ALUMINUM)
    s.post(x,y-.327,v,.09,.008,'#ffe3b2',12,.09,LIGHT)
  }
}

function eastStair(s:Section,detail:boolean){
  // +u leads away from the bar, +v faces the courtyard.
  const {along:[a,b],across,run}=stairSE,t=s.turn(0,0,skew).turn(b,0,quarter),w=b-a
  dogleg(t,{floors:landings,mids:midLandings,near:across[0]+.45,start:run[0],end:run[1],far:across[1],
    lower:[.04,w/2-.05],upper:[w/2+.05,w-.02],width:[.01,w]},detail)
  // Floor landings run back to the angled south wall of the bar.
  for(const y of landings.slice(1))t.block(across[0]-.35,across[0]+.5,y-.24,y,w*.35,w,c.concrete,EXPOSED)
  t.block(run[0]+.9,run[0]+1.15,grade-.5,midLandings[0]-.3,.1,w/2,c.concrete,EXPOSED)
  t.block(run[1]+.7,run[1]+.95,grade-.5,midLandings[0]-.2,.2,w-.2,c.concrete,EXPOSED)
  if(!detail)return
  lights(t,run[0]-1.1,w*.55,landings.slice(1))
  lights(t,run[1]+1.05,w/2,midLandings)
}

function westStair(s:Section,film:Batch|undefined,detail:boolean){
  const {along,across,run}=stairSW,base=s.turn(0,0,skew)
  // The upper flights lie closest to the wall; +u runs west.
  const t=base.turn(0,across[1],Math.PI),w=across[1]-across[0]
  dogleg(t,{floors:landings.map((y,i)=>i===3?floors[3]:y),mids:midLandings,near:-along[1],start:-run[1],end:-run[0],far:-along[0],
    lower:[.02,w/2-.05],upper:[w/2+.05,w-.03],width:[0,w]},detail)
  for(const [u,v] of [[along[0]+.35,across[0]+.4],[along[0]+.35,across[1]-.35],[along[1]-.4,across[1]-.35]])
    base.block(u-.14,u+.14,grade-.5,24.3,v-.14,v+.14,c.concrete,EXPOSED)
  base.block(run[0]-.1,run[0]+.15,grade-.5,midLandings[0]-.2,across[0]+.2,across[1]-.2,c.concrete,EXPOSED)
  if(detail){
    lights(t,-along[1]+1,w/2,landings.slice(1))
    lights(t,-along[0]-1,w/2,midLandings)
  }
  signScreen(base,film)
}

// Perforated metal veil in front of the half landings. It carries the
// school name in separate dark letters, facing the west plaza.
function signScreen(base:Section,film:Batch|undefined){
  const {along,across:[a,b],y,top,text}=sign,t=base.turn(along,a,quarter),w=b-a
  if(film){
    const p=t.at
    film.quad(p(w,y,0),p(w,top,0),p(0,top,0),p(0,y,0),'#c5c8c5',ALLOY_SCREEN,w,top-y)
    film.quad(p(0,y,-.01),p(0,top,-.01),p(w,top,-.01),p(w,y,-.01),'#c5c8c5',ALLOY_SCREEN,w,top-y)
  }else{
    t.face(0,w,y,top,0,'#aeb1ae',ALUMINUM)
    t.turn(w,-.01,Math.PI).face(0,w,y,top,0,'#aeb1ae',ALUMINUM)
  }
  for(const x of [.03,w-.03])t.box(x,(y+top)/2,-.05,.06,top-y,.1,'#a9adab',ALUMINUM)
  for(const h of [y,...[8.8,10.9,13.1,15.5,17.8,20.1,22],top])t.box(w/2,h,-.05,w,.055,.09,'#a9adab',ALUMINUM)
  // Outriggers reach back to the landings and a sloping cap closes the top.
  for(const h of midLandings)for(const x of [.12,w-.12])t.box(x,h-.12,-.2,.07,.09,.4,'#8d9291',ALUMINUM)
  t.box(w/2,top+.06,-.32,w+.08,.07,.78,'#c9ccc8',ALUMINUM)
  if(!film){t.block(1.08,1.7,...text,.02,.05,'#6a6e70',ALUMINUM);return}
  verticalSign(t,1.06,text[1],text[0],.075)
  // Stand-offs hold the letters clear of the veil.
  for(let h=text[0]+.3;h<text[1];h+=.62)for(const x of [1.16,1.52])t.pipe([x,h,0],[x,h,.08],.012,'#7b807f',4)
}

export function merageOneStairs(s:Section,film:Batch|undefined,detail:boolean){
  eastStair(s,detail)
  westStair(s,film,detail)
}
