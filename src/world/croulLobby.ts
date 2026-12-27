import type {Section} from './construction'
import {AGED_BRONZE,ALUMINUM,EXPOSED,LIGHT,PLINTH_BLOCK,SANDED,TERRAZZO,WOOD,shade,type XYZ} from './mesh'
import {outlineAt,type XY} from './surveySites'
import {bend,drum,eastPier,glassEnd,glassV,grade,namePier,onGlass,run,type P} from './croulPlan'
import {ashlar,concrete,maroon} from './croulWall'

// The plan of the balconies and stair is read through the glazing and
// from two public interior photographs. It has no laser coverage.
export const floors=[grade+.01,18.87,23.12]
const chrome='#c3c8c7',glass='#9fb8b4',white='#e4e1d8',copper='#a85f36'
const balcony:P[]=[[namePier.b,1.6],[eastPier.a+.4,1.6],[eastPier.a,4],[15.45,8.8],[13.9,9.7],[namePier.b,9.7]]

function rail(s:Section,a:XYZ,b:XYZ){
  const lift=(p:XYZ,h:number):XYZ=>[p[0],p[1]+h,p[2]]
  s.pipe(lift(a,1.06),lift(b,1.06),.024,chrome,7)
  s.pipe(lift(a,.84),lift(b,.84),.015,chrome,6)
  const w=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(w/1.25))
  for(let i=0;i<=n;i++){
    const f=i/n,p:XYZ=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]
    s.pipe(lift(p,.04),lift(p,1.04),.011,glass,4)
  }
}

function slab(s:Section,path:P[],y:number,t:number){
  s.g.cap(outlineAt(s.grid,path as XY[]),[],y,'#6b665e',TERRAZZO)
  const p=s.at,n=path.length
  for(let i=1;i<n-1;i++){
    const [a,b,c]=[path[0],path[i],path[i+1]]
    s.g.tri(p(a[0],y-t,a[1]),p(b[0],y-t,b[1]),p(c[0],y-t,c[1]),shade(white,.85),SANDED)
  }
  s.edges(path as XY[],(e,_i,w)=>{
    e.face(0,w,y-.19,y+.03,0,concrete,EXPOSED)
    e.face(0,w,y-t,y-.19,-.02,white,SANDED)
  })
}

// Two parallel flights turn on a rounded half landing near the bend.
function stair(s:Section){
  const theta=Math.atan2(run[1],run[0]),t=s.turn(...bend,theta)
  const first=1.55,going=.302,n=13,tread='#b9b09f'
  const lane=[[-3.55,-2.15],[-5.15,-3.75]]
  for(let k=0;k<2;k++){
    const y=floors[k],top=floors[k+1],r=(top-y)/(2*n),end=first+n*going
    const mid=y+n*r
    for(let j=0;j<n;j++){
      const u=end-(j+1)*going,h=y+(j+1)*r
      t.block(u,u+going+.02,h-.2,h,...lane[0] as P,tread,EXPOSED)
      const x=first+j*going,q=mid+(j+1)*r
      t.block(x-.02,x+going,q-.2,q,...lane[1] as P,tread,EXPOSED)
    }
    // Solid sloping plates carry the open treads and glass guard panels.
    for(const [a,b] of lane)for(const v of [a-.035,b+.035]){
      const up=a===lane[1][0],lo=up?mid:y,hi=up?top:mid
      const x0=up?first:end,x1=up?end:first
      const p=t.at,A=p(x0,lo-.2,v),B=p(x0,lo+.16,v),C=p(x1,hi+.13,v),D=p(x1,hi-.24,v)
      s.g.quad(A,B,C,D,concrete,EXPOSED);s.g.quad(D,C,B,A,concrete,EXPOSED)
      rail(t,[x0,lo+.05,v],[x1,hi+.05,v])
    }
    const c=(lane[1][0]+lane[0][1])/2,R=(lane[0][1]-lane[1][0])/2,m=14
    for(let i=0;i<m;i++){
      const at=(j:number,h:number):XYZ=>{
        const a=Math.PI*(.5+j/m)
        return t.at(first+R*Math.cos(a)*.92,h,c+R*Math.sin(a))
      }
      const o=(h:number)=>t.at(first,h,c)
      s.g.tri(o(mid),at(i,mid),at(i+1,mid),'#77716a',TERRAZZO)
      s.g.tri(o(mid),at(i+1,mid),at(i,mid),'#77716a',TERRAZZO)
      s.g.tri(o(mid-.22),at(i+1,mid-.22),at(i,mid-.22),concrete,EXPOSED)
      s.g.tri(o(mid-.22),at(i,mid-.22),at(i+1,mid-.22),concrete,EXPOSED)
      s.g.quad(at(i,mid-.22),at(i,mid+.03),at(i+1,mid+.03),at(i+1,mid-.22),concrete,EXPOSED)
      s.g.quad(at(i+1,mid-.22),at(i+1,mid+.03),at(i,mid+.03),at(i,mid-.22),concrete,EXPOSED)
      s.g.rod(at(i,mid+1.1),at(i+1,mid+1.1),.024,chrome,6)
    }
    t.post(first-.35,floors[0],c,.24,mid-.22-floors[0],concrete,16,.24,EXPOSED)
    t.block(end,end+1.6,top-.22,top,lane[1][0],lane[0][1],'#77716a',TERRAZZO)
  }
}

function drumWall(s:Section){
  // Copper sheets with raised horizontal laps follow the round rooms.
  const n=30,a0=-.32,a1=2.72,r=drum.r+.03
  for(let i=0;i<n;i++){
    const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n
    const p=(q:number,y:number,d=0)=>s.at(drum.x+(r+d)*Math.cos(q),y,drum.z+(r+d)*Math.sin(q))
    for(let j=0;j<18;j++){
      const y=floors[0]+j*.625,h=Math.min(25.7,y+.61)
      if(y>25.6)break
      const c=shade(copper,.86+.05*((i*5+j*3)%7)/2)
      s.g.quad(p(a,y),p(a,h),p(b,h),p(b,y),c,AGED_BRONZE)
      s.g.quad(p(a,h-.01,.012),p(a,h+.012,.012),p(b,h+.012,.012),p(b,h-.01,.012),'#6b3c25',ALUMINUM)
    }
  }
}

export function croulLobby(s:Section){
  const n=namePier,floor:P[]=[[n.b,1.6],[eastPier.a+3.6,1.6],[glassEnd[0]-.12,glassEnd[1]],[bend[0]-.05,glassV-.12],[n.b,glassV-.12]]
  s.g.cap(outlineAt(s.grid,floor as XY[]),[],floors[0],'#5f5d58',TERRAZZO)
  drumWall(s)
  // Ground-face masonry returns indoors as both side walls of the lobby.
  const left=s.turn(n.b+.01,glassV,-Math.PI/2)
  left.face(0,14.3,floors[0],25.72,0,shade(ashlar,.9),PLINTH_BLOCK,14.3,11.1)
  s.turn(eastPier.a,eastPier.d+.01).face(0,3.7,floors[0],25.72,0,shade(ashlar,.92),PLINTH_BLOCK,3.7,11.1)
  s.turn(eastPier.a-.01,eastPier.v,Math.PI/2).face(0,3.63,floors[0],25.72,0,shade(ashlar,.86),PLINTH_BLOCK,3.63,11.1)
  for(const y of floors.slice(1)){
    slab(s,balcony,y,.86)
    for(let i=2;i<balcony.length-1;i++){
      const [a,b]=[balcony[i],balcony[i+1]]
      rail(s,[a[0],y,a[1]-.05],[b[0],y,b[1]-.05])
    }
    for(const [u,v] of [[10.4,7.6],[12.5,7.6],[15,6.7],[17.6,4.6]])
      s.post(u,y-.875,v,.08,.02,'#fff1d2',10,.08,LIGHT)
  }
  stair(s)
  for(const [u,v] of [[10.15,14.9],[16.45,14.7],[14.2,8.4],[19.7,3.9]] as P[])
    s.post(u,floors[0],v,.28,25.7-floors[0],'#c9c2b0',18,.28,EXPOSED)
  for(const q of [4.05,8.05]){
    const [u,v]=onGlass(q,-.75)
    s.post(u,floors[0],v,.28,25.7-floors[0],'#c9c2b0',18,.28,EXPOSED)
  }
  // Slatted cedar ceiling with drop pendants.
  const p=s.at,h=25.71
  for(let i=1;i<floor.length-1;i++){
    const [a,b,c]=[floor[0],floor[i],floor[i+1]]
    s.g.tri(p(a[0],h,a[1]),p(b[0],h,b[1]),p(c[0],h,c[1]),'#8d5c34',WOOD)
  }
  for(let v=2;v<15.6;v+=.4){
    const right=v<5.6?eastPier.a+3.4:glassEnd[0]-(v-5.58)*.7255
    s.box((n.b+right)/2,h-.05,v,right-n.b-.2,.075,.13,'#a06a3c',WOOD)
  }
  for(const [u,v] of [[11.3,12.2],[13.6,13.4],[18.6,10.8],[20.9,7.6]]){
    s.pipe([u,24.2,v],[u,h,v],.009,maroon,4)
    s.post(u,24.1,v,.26,.05,'#a45e41',18,.08)
    s.post(u,23.98,v,.075,.12,'#fff4dc',10,.09,LIGHT)
  }
}
