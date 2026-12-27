import type { Section } from './construction'
import { pier } from './craft'
import { AGGREGATE, ALUMINUM, EXPOSED, LIGHT, LOUVER, SANDSTONE, TILES } from './mesh'
import { channelLetters } from './studentLetters'
import { ash, bridge, bronze, ivory, landing, length, lower, parkSteps, shell, span, unit, upper } from './kriegerPlan'

// Cast in place at the outer edge of the slabs. Each slotted guard
// has a low kick wall, a set of splayed blades and a broad coping.
export function guard(s:Section,a:number,b:number,y:number,d:number,detail:boolean,left=false,right=false){
  const n=Math.max(1,Math.round((b-a)/unit)),step=(b-a)/n
  s.block(a+(left?.232:0),b-(right?.232:0),y-.023,y+.591,d-.232,d-.018,shell,SANDSTONE)
  s.block(a+(left?.469:0),b-(right?.469:0),y+.991,y+1.119,d-.469,d+.091,ivory,SANDSTONE)
  for(let j=0;j<n;j++){
    const x=a+step*(j+.5)
    if(detail){
      pier(s.g,s.at,x,[[y+.442,.131,d-.241,d+.006],[y+.998,.278,d-.389,d+.061]],ivory)
      if(j>0){
        const u=a+step*j
        s.face(u-.005,u+.005,y+.011,y+.59,d-.016,'#b2aa9f')
      }
    }else s.face(x-.096,x+.096,y+.586,y+1.009,d-.039,ivory)
  }
}

function platform(s:Section,a:number,b:number,y:number,z:number,d:number,color:string){
  s.block(a,b,y-.364,y-.006,z,d,shell,SANDSTONE)
  s.lid(a,b,z,d,y,color,TILES)
  s.g.mapUV(a,z,a,d,b,d,b,z)
}

function name(s:Section){
  const t=s.turn(0,0,Math.PI/2),v=landing.x-.018
  const cast=(x:number,text:string,l:number,h:number)=>
    channelLetters(t.turn(x),text,l,upper+.163,h,v+.008,
      '#4c4136','#43362d','#392f28',.041,.003,false,35)
  cast(-8.634,'600',.964,.305)
  cast(5.908,'MURRAY KRIEGER HALL',6.339,.254)
  t.box(2.426,upper+.298,v+.018,.392,.212,.034,'#514437',ALUMINUM)
  for(let k=0;k<3;k++)t.face(2.322,2.529,upper+.252+k*.044,upper+.257+k*.044,v+.037,'#9a8766')
}

// The bridge spans the low plaza on three piers. Each beam deepens
// towards the stem and flares out under the edges of the deck.
function colonnade(s:Section,detail:boolean){
  const {left,right,v,y,piers}=bridge
  const x=(left+right)/2,width=(right-left)/2
  const t=s.turn(x,0,Math.PI/2)
  platform(s,left,right,y,landing.z,v,'#b98661')
  for(const sign of [-1,1]){
    const side=sign>0?t:s.turn(x,0,-Math.PI/2)
    guard(side,sign>0?landing.z:-v,sign>0?v:-landing.z,y,width,detail)
    if(detail)for(const p of [12.811,20.546,28.463]){
      side.box(p*sign,y+.193,width-.234,.436,.203,.037,ash,ALUMINUM)
      side.turn(p*sign,width-.258,Math.PI).face(-.171,.171,y+.118,y+.258,0,bronze,LOUVER)
    }
  }
  for(const p of piers){
    pier(s.g,s.at,x,[[-2.517,.969,p-.408,p+.408],[.971,.969,p-.408,p+.408],
      [1.283,1.163,p-.408,p+.408],[1.538,2.043,p-.391,p+.391],
      [1.707,2*width-.161,p-.222,p+.222],[1.855,2*width-.083,p-.195,p+.195]],'#b2a690')
    if(detail){
      for(const sign of [-1,1]){
        s.box(x+sign*1.742,1.708,p,2.792,.285,.38,'#baad99',EXPOSED)
        s.box(x+sign*1.659,1.783,p+1.138,.306,.105,.306,'#615c53',ALUMINUM)
        s.box(x+sign*1.659,1.724,p+1.138,.247,.022,.247,'#dfd6b6',LIGHT)
      }
      s.box(x,.137,p,.991,2.348,.846,'#c1b29b',AGGREGATE)
    }
  }
}

export function kriegerDeck(s:Section,detail:boolean){
  const {x,z,entry,entryTop,cut}=landing
  for(const sign of [-1,1]){
    const t=sign>0?s:s.turn(0,0,Math.PI)
    platform(t,sign>0?-length:-cut,sign>0?cut:length,upper,span-.076,z,'#b98764')
    platform(t,sign>0?cut:-length,sign>0?length:-cut,lower,span-.076,z,'#b28969')
    if(sign===1){
      guard(t,-x,bridge.left,upper,z,detail)
      guard(t,cut,parkSteps.left,lower,z,detail)
      guard(t,parkSteps.right,x,lower,z,detail)
    }else{
      guard(t,-cut,x,upper,z,detail)
      guard(t,-x,-cut,lower,z,detail)
    }
  }
  // The top tread starts inside the two ends of the sign wall.
  platform(s,-x,-length,upper,-z,-entry,'#ba8760')
  platform(s,-entryTop,-length,upper,-entry,entry,'#ba8760')
  platform(s,-x,-length,upper,entry,z,'#ba8760')
  platform(s,length,x,lower,-z,z,'#b68b6c')
  const ring=s.turn(0,0,Math.PI/2)
  guard(ring,-z,-entry,upper,x,detail,true)
  guard(ring,entry,z,upper,x,detail,false,true)
  guard(s.turn(0,0,-Math.PI/2),-z,z,lower,x,detail,true,true)
  guard(ring.turn(0,-cut,Math.PI),span,z,upper,0,detail,false,true)

  // The outer return stands over the lower garden. Leave the narrow
  // view between the flared piers open under the elevated entrance.
  for(const k of [-3,-1,1,3]){
    const v=k*2.286
    pier(s.g,s.at,-32.741,[[-3.215,.667,v-.333,v+.333],[1.272,.667,v-.333,v+.333],
      [1.857,1.14,v-.81,v+.81]],'#aa9c85')
  }
  for(const sign of [-1,1])for(let i=0;i<7;i++){
    const u=(i-3)*9.144,d=sign*7.83
    const h=u<cut?upper:lower
    s.box(u,(h-3.792)/2,d,.544,h+3.067,.558,'#9d9384',EXPOSED)
    s.box(u,h-.501,d,1.147,.33,3.468,ash)
  }
  if(detail)name(s)
  colonnade(s,detail)
}
