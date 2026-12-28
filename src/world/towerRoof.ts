import type {Section} from './construction'
import {MEMBRANE,SANDED,shade} from './mesh'
import type {XY} from './surveySites'
import {sweep} from './engineeringTowerForms'
import {towerPlant} from './engineeringTowerPlant'
import {beam,capInside,capRear,eave,hip,longArm,roof,shortArm,slotDepth,trench} from './engineeringTowerPlan'

const chalk='#cfcabf',membrane='#c5b494',cream='#d9d2c0',wall='#ab9d88',fascia='#514f4b',stone='#b8b29f'

// Flat decks of the four arms. The outer part stops at the slot, which is
// cut back behind the coping.
function decks(s:Section){
  s.lid(-13.9,13.9,-capInside,capInside,roof,chalk,MEMBRANE)
  for(let k=0;k<4;k++){
    const t=s.turn(0,0,k*Math.PI/2),e=k%2?longArm:shortArm
    const inner=k%2?13.9:capInside,back=e-slotDepth
    t.lid(-capInside,capInside,inner,back,roof,chalk,MEMBRANE)
    for(const sign of [-1,1]){
      const [a,b]=[sign*2.3,sign*capInside].sort((x,y)=>x-y)
      t.lid(a,b,back,e+capRear,roof,chalk,MEMBRANE)
    }
  }
}

// The central roof is hipped on a square plan. An equipment gallery cuts
// through it from west to east, between two walls that stand clear of the
// slopes, and two upstand beams cross the other pair of faces.
function hipped(s:Section,detail:boolean){
  const top=hip(eave),g=s.g
  const cut=trench.south+trench.w/2-.05
  for(let k=0;k<4;k++){
    const t=s.turn(0,0,k*Math.PI/2),q=t.at
    // Solid wall below the eaves. Its finish is only visible over the
    // glazed corners in the photographs.
    t.face(-eave+.22,eave-.22,roof,top-.16,eave-.22,wall,SANDED)
    sweep(t,-eave,eave,[[eave-.3,top-.18],[eave,top-.18],[eave,top]] as XY[],fascia)
    if(k%2===0)g.quad(q(-cut,hip(cut),cut),q(-eave,top,eave),q(eave,top,eave),q(cut,hip(cut),cut),membrane,MEMBRANE)
    else for(const sign of [-1,1]){
      const outer=q(sign*eave,top,eave),foot=q(sign*cut,top,eave),head=q(sign*cut,hip(cut),cut)
      if(sign>0)g.tri(foot,outer,head,membrane,MEMBRANE)
      else g.tri(outer,foot,head,membrane,MEMBRANE)
    }
  }
  const {u,w,top:rim}=beam
  for(const side of [-1,1])for(const sign of [-1,1]){
    const a=sign*u-w/2,b=sign*u+w/2
    const [near,far]=[side*(cut-.05),side*(eave-.02)].sort((x,y)=>x-y)
    s.block(a,b,top-.3,rim-.08,near,far,stone)
    s.block(a-.03,b+.03,rim-.08,rim,near,far,cream)
  }
  for(const v of [trench.north,trench.south]){
    s.block(-trench.end,trench.end,top-.3,trench.top-.08,v-trench.w/2,v+trench.w/2,stone)
    s.block(-trench.end-.03,trench.end+.03,trench.top-.08,trench.top,v-trench.w/2-.03,v+trench.w/2+.03,cream)
  }
  const n=trench.north+trench.w/2,m=trench.south-trench.w/2
  s.block(-trench.end+.02,trench.step,top-.3,trench.floor,n-.02,m+.02,'#a59679')
  s.block(trench.step,trench.end-.02,top-.3,trench.upper,n-.02,m+.02,'#c2b394')
  s.block(-trench.end,-trench.end+.2,trench.floor,46.77,n,m,stone)
  if(!detail)return
  // Timber treads for the crossing over the northern slope.
  for(let i=0;i<12;i++){
    const v=-10.8+i*.632
    s.box(1.2,hip(-v)+.055,v,.74,.09,.3,'#7d7466')
  }
}

export function towerRoof(s:Section,detailed:boolean){
  decks(s)
  hipped(s,detailed)
  towerPlant(s,detailed)
  // Cover the joint between the copings and the walls of the central roof.
  if(detailed)for(const sign of [-1,1])for(const side of [-1,1])
    s.box(sign*(eave-.12),roof+.09,side*(eave-.12),.5,.18,.5,shade(chalk,.96))
}
