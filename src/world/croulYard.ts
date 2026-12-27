import type {Section} from './construction'
import {ALUMINUM,EXPOSED,SANDED,shade} from './mesh'
import {east,grade,north} from './croulPlan'
import {bridge,enclosure,rim,stair,wellWall as t,wells} from './croulSite'
import {concrete,steel} from './croulWall'

const wall='#b3ab9d',cap='#cdc4b3',floor='#a19a8d'

// Freestanding wall with a cast coping. Heights are absolute.
function screen(s:Section,a:number,v:number,b:number,d:number,y:number,top:number){
  s.block(a,b,y,top-.05,v,d,wall,EXPOSED)
  s.box((a+b)/2,top-.022,(v+d)/2,b-a+.04,.06,d-v+.04,cap,SANDED)
}

// Upper two runs of the enclosed stair, as far as laser returns resolve.
function flight(s:Section){
  const {a,b,end,v,mid,d,top,n,rise}=stair,going=(b-a)/n,low=top-n*rise
  const runs=[{z0:mid+.05,z1:d,y:top,dir:1},{z0:v,z1:mid-.05,y:low,dir:-1}]
  for(const {z0,z1,y,dir} of runs){
    for(let i=0;i<n;i++){
      const u=dir>0?a+i*going:b-(i+1)*going,h=y-(i+1)*rise
      s.block(u,u+going,h-.24,h,z0,z1,floor,EXPOSED)
      const nose=dir>0?u+.035:u+going-.035
      s.box(nose,h+.003,(z0+z1)/2,.05,.008,z1-z0-.03,'#4d4a45')
    }
    const p=(u:number,h:number,z:number):[number,number,number]=>[u,h,z]
    const u0=dir>0?a:b,u1=dir>0?b:a
    for(const z of [z0+.07,z1-.07]){
      s.pipe(p(u0,y+.88,z),p(u1,y-n*rise+.88,z),.021,steel,7)
      for(let i=0;i<=2;i++){
        const f=.04+.46*i,x=u0+(u1-u0)*f,h=y-n*rise*f
        s.post(x,h-.12,z,.018,1,steel,6)
      }
    }
  }
  s.block(b,end,low-.24,low,v,d,floor,EXPOSED)
  s.block(a,b,low-2.4,top-.9,mid-.05,mid+.05,wall,EXPOSED)
}

export function croulYard(s:Section){
  for(const p of wells){
    s.lid(p.a,p.b,p.v,p.d+.02,p.floor,floor,EXPOSED)
    // Basement wall under the split-face base course.
    const f=s.turn(east,north,Math.PI),w=p.b-p.a
    f.face(east-p.b,east-p.a,p.floor-.1,grade-.45,.02,concrete,EXPOSED,w,4)
    for(let u=1.22;u<w;u+=2.44)f.face(east-p.b+u-.005,east-p.b+u+.005,p.floor,grade-.5,.024,'#8d8474')
    f.face(east-p.b,east-p.a,p.floor+2.42,p.floor+2.432,.024,'#8d8474')
    screen(s,p.a-t,p.v-t,p.b+t,p.v,p.floor-.2,rim)
    // Floor drain at the low corner of the paving.
    s.box((p.a+p.b)/2,p.floor+.004,p.v+1.1,.42,.012,.42,'#4b4a47',ALUMINUM)
  }
  const [l,r]=wells,z=north-.12
  screen(s,l.a-t,l.v,l.a,z,l.floor-.2,rim)
  screen(s,r.b,r.v,r.b+t,z,r.floor-.2,rim)
  screen(s,l.b,l.v,bridge.a,z,l.floor-.2,rim)
  // The east parapet opens at the head of the stair.
  screen(s,bridge.b,stair.d,r.a,z,r.floor-.2,rim)
  s.block(bridge.b,r.a,r.floor-.2,stair.top-.02,r.v,stair.d,wall,EXPOSED)
  s.box((bridge.b+r.a)/2,stair.top-.01,(r.v+stair.d)/2,t,.05,stair.d-r.v,cap,SANDED)
  s.box((bridge.a+bridge.b)/2,14.02,(l.v+z)/2,bridge.b-bridge.a,.3,z-l.v,shade(wall,.86),EXPOSED)
  screen(s,stair.a,stair.d,stair.end+t,stair.d+t*.85,r.floor-.2,rim)
  screen(s,stair.end,stair.v,stair.end+t,stair.d,r.floor-.2,rim)
  flight(s)
}

// Walled equipment pen beside the service pad. A plain cabinet inside is
// visible in both orthophotos, but no photograph shows its fittings.
export function servicePen(s:Section){
  const {a,b,v,d,rim:top}=enclosure,w=.24,y=13.6
  screen(s,a,v,b,v+w,y,top)
  screen(s,a,d-w,b,d,y,top)
  screen(s,a,v+w,a+w,d-w,y,top)
  screen(s,b-w,v+w,b,d-w,y,top)
  s.lid(a+w,b-w,v+w,d-w,14.12,floor,EXPOSED)
  s.block(-20.1,-18.1,14.12,15.62,-22.7,-20.8,'#b6b5ac',ALUMINUM)
  s.box(-19.1,15.65,-21.75,2.08,.06,1.98,'#a3a29a',ALUMINUM)
}
