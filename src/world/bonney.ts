import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,AGED_BRONZE,GLASS,MEMBRANE,SANDED,type Batch} from './mesh'
import {bonneyGrid,outlineAt} from './surveySites'
import {annex,floor} from './bonneyPlan'
import {labWalls,lamp,bronze} from './bonneyWalls'
import {labRoof,red} from './bonneyRoof'
import {bonneyLobby} from './bonneyLobby'

const stone='#dbc09a',beam='#d8b58d',trim='#deceb1'
function bay(t:Section,w:number,near:boolean,blind=false){
  const n=Math.max(1,Math.round(w/1.337))
  t.face(0,w,3.21,floor+.135,0,'#ac9174',SANDED)
  t.face(0,w,floor+.13,6.64,-.15,blind?'#49615e':'#314649',GLASS,n)
  t.box(w/2,4.169,-.069,w,.085,.181,bronze,AGED_BRONZE)
  t.box(w/2,6.625,-.08,w,.119,.16,bronze,AGED_BRONZE)
  if(!near)return
  for(let i=0;i<=n;i++)t.box(w*i/n,5.384,-.09,.049,2.509,.155,bronze,AGED_BRONZE)
  for(const y of [4.85,6.364])t.box(w/2,y,-.082,w,.047,.139,bronze,AGED_BRONZE)
  for(const x of [0,w])t.box(x,5.35,-.082,.065,2.53,.215,bronze,AGED_BRONZE)
}

function gardenEntry(t:Section,near:boolean){
  // The short east return of the canopy meets the north-facing bay.
  const x=39.65-35.015,a=x-.588,b=x+.588
  bay(t.turn(2.78),a-2.78,near)
  bay(t.turn(b),9.59-b,near)
  t.block(a,b,3.25,floor,-.32,.144,trim)
  t.face(a,b,floor,6.64,-.154,'#364a4a',GLASS)
  for(const u of [a,b])t.box(u,5.325,-.084,.073,2.63,.175,bronze,AGED_BRONZE)
  for(const y of [4.083,6.283,6.606])t.box(x,y,-.081,b-a,.084,.149,bronze,AGED_BRONZE)
  if(!near)return
  t.box(b-.104,5.061,.013,.052,.382,.069,bronze,AGED_BRONZE)
  for(const y of [4.896,5.224])t.box(b-.104,y,-.057,.05,.045,.162,bronze)
}

function lowerWing(s:Section,near:boolean){
  s.g.cap(outlineAt(s.grid,annex),[],7.602,red,MEMBRANE)
  s.edges(annex,(t,i,w)=>{
    if(i>=8)return // both edges terminate inside the glazed room
    t.block(0,w,6.636,7.964,-.269,0,beam,SANDED)
    t.box(w/2,7.994,-.133,w+.019,.06,.304,trim,ALUMINUM)
    if(near){
      const n=Math.max(1,Math.round(w/2.93))
      for(let j=1;j<n;j++)t.face(j*w/n-.012,j*w/n+.012,6.639,7.96,.006,'#997f69')
      t.face(0,w,6.665,6.692,.007,'#977c62')
      if(w>5)lamp(t,w*.52,7.632)
    }
    const solid=(a:number,b:number)=>t.face(a,b,3.19,6.64,0,stone,SANDED)
    if(i===0||i===1)bay(t,w,near,true)
    else if(i===2){
      solid(0,2.78)
      gardenEntry(t,near)
    }else if(i===5){
      // Deep piers on the lawn side divide three dark ribbons.
      for(let j=0;j<3;j++){
        const a=w*j/3,b=w*(j+1)/3
        solid(a,a+1.976)
        bay(t.turn(a+1.976),b-a-1.976,near,j===2)
      }
    }else if(i===3){
      solid(0,2.475)
      bay(t.turn(2.475),5.951,near)
      solid(8.426,w)
    }else solid(0,w)
  })
}

export function bonney(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,bonneyGrid)
  labWalls(s,text)
  labRoof(s,!!text)
  lowerWing(s,!!text)
  bonneyLobby(s,text,film)
}
