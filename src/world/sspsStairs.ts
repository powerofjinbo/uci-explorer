import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,CONCRETE,FORMED} from './mesh'
import {eastHalf,eastLip} from './sspsCourt'
import {cast,concrete,coping,guard,navy,rail,white} from './sspsFrame'
import {e,east,level,treadCount,turns,w,type Turn} from './sspsPlan'

// All flights use a stair-local frame. The tread noses advance in +v,
// with a full riser at the start of the outward flight and at the end
// of the return. This matches tread() at the transition onto the landing.
function flight(s:Section,a:number,b:number,l:number,y:number,h:number,near:boolean){
  const g=s.g,p=s.at
  if(near){
    const n=treadCount,d=l/n,r=(h-y)/n
    // Close each exposed step against the inclined cheek at the rail.
    // The other edge of the flight is already embedded in the side wall.
    for(let j=0;j<n;j++){
      const z=d*j,t=y+j*r
      if(r>0){
        s.lid(a,b,z,z+d,t+r,concrete,CONCRETE)
        g.quad(p(a,t,z),p(a,t+r,z),p(b,t+r,z),p(b,t,z),cast)
        g.tri(p(b,t,z),p(b,t+r,z),p(b,t+r,z+d),cast)
      }else{
        s.lid(a,b,z,z+d,t,concrete,CONCRETE)
        s.face(a,b,t+r,t,z+d,cast)
        g.tri(p(a,t,z),p(a,t+r,z+d),p(a,t,z+d),cast)
      }
    }
  }else g.quad(p(a,y,0),p(a,h,l),p(b,h,l),p(b,y,0),concrete)
  g.quad(p(a,y-.178,0),p(b,y-.178,0),p(b,h-.178,l),p(a,h-.178,l),cast)
  for(const u of [a,b]){
    const A=p(u,y-.178,0),B=p(u,h-.178,l),C=p(u,h,l),D=p(u,y,0)
    if(u===a)g.quad(A,B,C,D,cast)
    else g.quad(D,C,B,A,cast)
    const v=u===a?a+.073:b-.073
    s.pipe([v,y+.912,0],[v,h+.912,l],.037,rail,4)
    if(near){
      for(const z of [.012,l-.031]){
        const t=y+(h-y)*z/l
        s.pipe([v,t-.128,z],[v,t+.916,z],.04,rail,4)
      }
    }
  }
}

function tower(s:Section,t:Turn,text?:Inscriptions){
  const {width:b,run:l,depth:d}=t,m=b*.5
  s.block(-.022,.149,.5,21.57,-.243,l,guard,FORMED)
  s.block(b-.15,b+.015,.5,21.57,-.243,d,guard,FORMED)
  for(const u of [.126,b-.126])s.block(u-.109,u+.109,.52,21.98,d-.28,d,cast,FORMED)
  for(let i=0;i<6;i++){
    const y=level[i],h=level[i+1],k=(y+h)*.5
    flight(s,.139,m,l,y,k,!!text)
    flight(s,m,b-.139,l,h,k,!!text)
    s.block(.021,b-.021,k-.182,k,l,d,concrete,CONCRETE)
    const cap=(a:number,c:number)=>{
      s.block(a,c,k-.239,k+.94,d-.187,d-.029,guard,FORMED)
      if(text)s.box((a+c)*.5,k+.965,d-.091,c-a,.052,.217,coping)
    }
    if(t.q===e&&i===1){
      cap(0,t.z-eastLip[1])
      cap(t.z-eastLip[0],b)
    }else cap(0,b)
    if(t.q!==w||i){
      s.block(.019,.15,k-.211,k+.97,l,d,guard,FORMED)
      if(text)s.box(.084,k+1,(l+d)*.5,.192,.059,d-l,coping)
    }
  }
  // The short exposed returns on the first and last full floors.
  for(const [u,a,h] of [[m,b,level[0]],[0,m,level[6]]]){
    s.block(u,a,h-.214,h+1.034,-.125,.014,cast,FORMED)
    if(text)s.box((u+a)*.5,h+1.064,-.058,a-u,.064,.173,coping)
  }
  if(text){
    const n=s.turn(0,0,Math.PI)
    for(const [i,y] of level.entries()){
      n.face(-.293,.305,y+.995,y+1.919,.249,navy)
      text.put(n.at(.006,y+1.48,.258),n.grid.angle,String(i+1),.29,.42,white)
      s.box(m,y+.014,-.148,b,.021,.05,'#d1ae66')
    }
  }
}

export function sspsStairs(s:Section,text?:Inscriptions){
  for(const t of turns){
    const n=s.turn(0,0,t.q.turn)
    tower(n.turn(t.at,t.z,t.angle),t,text)
  }
  const n=s.turn(0,0,e.turn)
  n.block(66.72,east,.4,22.814,27.55,e.south,cast,FORMED)
  n.block(east-.412,east-.017,.55,eastHalf-.179,23.075,27.56,cast,FORMED)
  n.box(69.27,22.89,28.87,5.13,.157,2.675,coping,ALUMINUM)
}
