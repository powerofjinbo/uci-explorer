import type { Section } from './construction'
import { ALUMINUM, FOYER, LIGHT, WOOD } from './mesh'
import { corner, first, floor, glassFront, lowColumns, pitch } from './barclayPlan'

// The mezzanine and stair are seen through both glazed walls. The lower
// and upper runs fold on the same landing, between the doors and lounge.
// Furniture and rear partitions are inferred where the glazing reflects.
const top=1.674,rail='#a4917a',walnut='#874938',trim='#615445',soffit='#dcd4c3'
function returnStair(s:Section){
  const risers=11,h=(top-floor)/(risers*2),d=.298
  const a=2.454,t=a+risers*d,w=1.503,v=-7.491
  s.block(t,t+1.621,floor+h*risers-.178,floor+h*risers,v-w,v+w,soffit,FOYER)
  for(const k of [0,1]){
    const sign=k?1:-1
    const y=(i:number)=>(k?top:floor)-sign*h*i
    const x=(i:number)=>a+d*i
    const edge=v+sign*w
    for(let i=0;i<risers;i++){
      const hi=y(k?i:i+1)
      s.box(x(i+.5),hi-.138,v+sign*w*.5,d+.006,.276,w,soffit,FOYER)
      s.box(x(i+.5),hi-.014,v+sign*w*.5,d+.011,.032,w,'#ac947b')
      if(i%3===0)s.box(x(i),y(i)+.479,edge,.034,1.123,.045,rail,ALUMINUM)
    }
    s.pipe([a,y(0)+1.042,edge],[t,y(risers)+1.042,edge],.031,trim,6)
    s.pipe([a,y(0)+.58,edge],[t,y(risers)+.58,edge],.016,rail,5)
    s.box(t+1.623,y(risers)+.503,edge,.041,1.067,.041,rail)
    s.box(t+.809,y(risers)+1.042,edge,1.65,.054,.062,trim)
  }
  s.box(t+1.623,floor+risers*h+1.042,v,.05,.054,w*2,trim)
  for(const u of [-1.754,7.41]){
    s.box(u,floor+1.854,-5.847,.267,3.791,.231,trim)
    s.box(u,floor+1.263,-5.735,.304,1.103,.037,'#d3b388',FOYER)
  }
}

export function barclayLobby(s:Section){
  const p=s.at,r=corner-.063,f=glassFront-.072,a=first-.187,z=glassFront-3*pitch-.205
  s.g.tri(p(a,floor,f),p(r,floor,f),p(r,floor,z),'#cab9a0',FOYER)
  s.g.tri(p(a,4.774,f),p(r,4.774,z),p(r,4.774,f),soffit,FOYER)
  s.block(a,2.451,top-.381,top,-5.892,f,soffit,FOYER)
  s.block(2.451,r,top-.381,top,-5.892,f,soffit,FOYER)
  s.block(7.392,r,top-.386,top,-24.949,-5.892,soffit,FOYER)
  s.block(a,r,top,top+.196,f-.113,f,trim)
  s.block(r-.106,r,top,top+.196,z,f-.121,trim)
  returnStair(s)
  const rear=s.turn(1.071,first+glassFront-1.067,-Math.PI/4)
  for(const u of [-11.617,-7.714,-3.798,.045,3.887,7.729,11.585]){
    rear.block(u-1.911,u+1.911,floor,top-.023,0,.177,walnut,WOOD)
    rear.block(u-1.916,u+1.916,top,4.766,0,.175,'#cfb08b',FOYER)
    rear.block(u-1.537,u+1.537,floor,floor+2.914,.169,.201,'#503528')
    for(const d of [-1,1]){
      rear.block(u+.748*d-.703,u+.748*d+.703,floor+.035,floor+2.843,.2,.263,'#8e553a',WOOD)
      rear.box(u+d*.631,floor+1.071,.34,1.158,.054,.042,rail)
    }
    rear.box(u,3.177,.195,1.204,1.663,.117,trim)
    rear.box(u,3.189,.261,1.075,1.532,.04,u<0?'#a66342':'#406572',FOYER)
    rear.box(u,3.553,.286,.859,.265,.026,'#f5d9ad',FOYER)
  }
  // Warm recessed lights on the two slabs. The belts are also visible
  // in daylight as dark lines reflected in the corner glazing.
  for(const y of [top-.405,4.744]){
    for(let j=0;j<3;j++){
      const u=lowColumns[j]+pitch*.5
      for(const d of [-1,0,1]){
        const x=u+d*2.156
        s.box(x,y,-3.606,.154,.05,.124,'#ffefcb',LIGHT)
        s.box(10.651,y,-3.579-j*pitch-d*2.15,.127,.05,.163,'#ffefcb',LIGHT)
      }
    }
  }
  for(const x of lowColumns.slice(1))s.box(x,4.704,-5.096,.086,.162,5.528,trim)
  for(const z of [-6.391,-13.874,-21.386])s.box(9.416,4.691,z,4.917,.161,.076,trim)
  // A low counter behind the east face with a pair of display panels.
  s.box(9.689,floor+.552,-12.877,1.352,1.077,5.314,walnut,WOOD)
  s.box(9.687,floor+1.124,-12.884,1.563,.094,5.431,soffit,FOYER)
  for(const z of [-14.12,-11.425]){
    s.box(9.526,floor+1.442,z,.093,.392,.634,'#4b3d36')
    s.box(9.577,floor+1.466,z,.023,.307,.57,'#607879',FOYER)
  }
  for(const [x,z] of [[4.07,-4.04],[8.914,-4.19],[9.534,-17.58],[.462,-8.66]]){
    s.box(x,floor+.255,z,2.044,.498,.916,'#756459',FOYER)
    s.box(x,floor+.642,z-.342,2.044,.462,.213,'#9a7761',FOYER)
  }
}
