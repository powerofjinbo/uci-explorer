import type {Section} from './construction'
import {channelLetters} from './studentLetters'
import {ALUMINUM,GLASS,MEMBRANE,PLINTH_BLOCK,SANDED,WALL,shade} from './mesh'
import {outlineAt} from './surveySites'
import {rect} from './plazaPlan'
import {eastPier,grade,namePier,stairTower as tower,towerPlan,type P} from './croulPlan'
import {ashlar,cast,doors,jambs,maroon,steel,tint} from './croulWall'

const quarter=Math.PI/2,foot=grade-.6
export type Hole={a:number,b:number,y:number,top:number,door?:boolean}

// Rectangular apertures in a flat block wall. Columns between the jambs
// keep their full height, so coursing never shifts next to an opening.
export function pierced(s:Section,w:number,y:number,top:number,holes:Hole[],c:string,start=0){
  const cuts=[...new Set([start,w,...holes.flatMap(h=>[h.a,h.b])])].sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i]
    let q=y
    for(const h of holes.filter(h=>h.a<=a+.001&&h.b>=b-.001).sort((m,n)=>m.y-n.y)){
      if(h.y-q>.004)s.face(a,b,q,h.y,0,c,PLINTH_BLOCK,b-a,h.y-q)
      q=h.top
    }
    if(top-q>.004)s.face(a,b,q,top,0,c,PLINTH_BLOCK,b-a,top-q)
  }
}

function punched(s:Section,h:Hole,detail:boolean){
  const {a,b,y,top}=h,d=.29
  jambs(s,a,b,y,top,0,-d,ashlar)
  s.face(a,b,y,top,-d,tint,GLASS)
  s.box((a+b)/2,y-.05,-.1,b-a+.02,.1,.42,cast,SANDED)
  if(!detail)return
  for(const u of [a+.035,b-.035])s.box(u,(y+top)/2,-d+.04,.07,top-y,.09,maroon,ALUMINUM)
  for(const q of [y+.035,top-.035])s.box((a+b)/2,q,-d+.04,b-a,.07,.09,maroon,ALUMINUM)
}

// A thin cast cap runs around the parapet and exposes the sunken roof.
function crown(s:Section,path:P[],rim:number,well:number,t:number){
  s.g.cap(outlineAt(s.grid,path),[],well,'#b3a88f',MEMBRANE)
  s.edges(path,(e,_i,w)=>{
    e.turn(w,-t,Math.PI).face(0,w,well-.02,rim,0,shade(ashlar,.93),PLINTH_BLOCK,w,rim-well)
    e.box(w/2,rim-.03,-t/2,w+.03,.075,t+.05,cast,SANDED)
  })
}

// Separate cast letters are mounted on both block colours. Each row
// projects just clear of the joints, with a bevel to pick up the sky.
// The dark oxidised faces read almost black from the mall. Only the
// returns keep some of the ochre of the metal.
export const lettering={face:'#574832',side:'#6b5536',back:'#2e271f'}
export function inscription(s:Section,name:string,w:number,y:number,h:number,z=.006){
  const {face,side,back}=lettering
  // Smaller letters stand only a centimetre proud of the recessed CMU.
  // The gaps are wide enough for their thin serifs to read obliquely.
  const small=h<.22
  channelLetters(s,name,w,y-h/2,h,z,face,side,back,small?.0105:.0165,small?.00075:.0012,false,small?19:12)
}

export function croulPiers(s:Section,detail:boolean){
  const n=namePier,e=eastPier
  const name=rect(n.a,n.v,n.b,n.d) as P[]
  s.edges(name,(t,_i,w)=>t.face(0,w,foot,n.rim-.04,0,ashlar,PLINTH_BLOCK,w,n.rim-foot))
  crown(s,name,n.rim,n.well,.22)
  s.edges(rect(e.a,e.v,e.b,e.d) as P[],(t,i,w)=>{
    // The two square windows belong to the lobby landing, on the east face.
    if(i===1){
      const holes=[17.93,22.14].map(y=>({a:e.d-5.1,b:e.d-3.87,y,top:y+1.17}))
      pierced(t,w,foot,e.rim-.04,holes,ashlar)
      for(const h of holes)punched(t,h,detail)
    }else t.face(0,w,foot,e.rim-.04,0,ashlar,PLINTH_BLOCK,w,e.rim-foot)
  })
  crown(s,rect(e.a,e.v,e.b,e.d) as P[],e.rim,e.well,.24)
  if(detail){
    const face=s.turn(n.b,18.48,-quarter)
    inscription(face,'JOHN V. CROUL HALL',4.53,18.385,.292)
    inscription(s.turn(26.97,e.d),'417',.499,18.15,.209)
    // The expansion joint next to the lettering splits the wide face.
    s.turn(n.b,n.d,-quarter).face(2.35,2.366,grade,n.rim-.1,.004,'#77736b')
  }
}

export function stairTower(s:Section,detail:boolean){
  const w=tower.d-tower.v,at=(v:number)=>v-tower.v
  const slits=[[-2.11,24.86],[-5.17,23.47],[-2.09,20.78],[-5.27,19.17]]
    .map(([v,y])=>({a:at(v),b:at(v)+.95,y,top:y+1.12}))
  const exit:Hole={a:at(-2.32),b:at(-1.34),y:grade-.09,top:17.6,door:true}
  s.edges(towerPlan,(t,i,l)=>{
    const front=i===towerPlan.length-1
    if(!front){
      t.face(0,l,foot,tower.rim-.04,0,ashlar,PLINTH_BLOCK,l,tower.rim-foot)
      return
    }
    pierced(t,w,foot,tower.rim-.04,[...slits,exit],ashlar)
    for(const h of slits)punched(t,h,detail)
    jambs(t,exit.a,exit.b,exit.y,exit.top,0,-.24,ashlar)
    doors(t,exit.a,exit.b,exit.y+.02,-.24,false,detail)
  })
  crown(s,towerPlan,tower.rim,tower.roof,.23)
  if(!detail)return
  // Dome cameras lean out from the parapet over the west path.
  for(const v of [tower.v+.32,tower.d-.3]){
    s.pipe([tower.a+.1,tower.rim,v],[tower.a+.02,tower.rim+.31,v],.024,steel,6)
    s.pipe([tower.a+.02,tower.rim+.31,v],[tower.a-.55,tower.rim+.27,v],.024,steel,6)
    s.post(tower.a-.55,tower.rim-.02,v,.11,.27,'#e3e1da',10,.07)
    s.post(tower.a-.55,tower.rim-.17,v,.06,.15,'#33383c',10,.11)
  }
  const side=s.turn(tower.a,tower.d)
  side.box(.62,18.35,.06,.27,.27,.11,'#c98276',WALL)
  if(detail){
    inscription(s.turn(tower.a,-3.5,quarter),'417',.404,18.02,.171)
  }
}
