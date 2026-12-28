import type {Section} from './construction'
import {ALUMINUM,MEMBRANE,SANDED,STANDING_SEAM,shade} from './mesh'
import {house,houseCrown,houseLoop,housePlanes,level,stage,stageCrown,stageLoop,stagePlanes,
  type Crown,type P,type Plane} from './trevorTheatrePlan'
import {crownMetal,curbWhite,drape,fascia,maroon,offset,pad,rect,steel,stucco,sweep,white} from './trevorTheatreFabric'

// The plaster starts to lean outwards more than two metres below the lip.
export const flare=(k:Crown,y:number)=>(k.out-.02)*Math.max(0,Math.min(1,(y-k.start)/(k.lip-k.start)))**2.6

function cornice(s:Section,path:P[],closed:boolean,k:Crown,detail:boolean){
  const n=detail?9:3
  const lower=Array.from({length:n+1},(_,i):P=>{
    const y=k.start+(k.lip-k.start)*(i/n)**.72
    return [flare(k,y),y]
  })
  sweep(s,path,closed,lower,stucco)
  const brow=k.crown[0][1]
  sweep(s,path,closed,[[k.out-.02,k.lip],[k.out+.012,k.lip],[k.out+.012,k.lip+.045],[k.out,k.lip+.045]],maroon,ALUMINUM,false)
  sweep(s,path,closed,[[k.out,k.lip+.045],[k.out,brow-.045]],fascia,SANDED,false)
  sweep(s,path,closed,[[k.out,brow-.045],[k.out+.035,brow-.045],[k.out+.035,brow+.012],[k.out-.04,brow+.018]],maroon,ALUMINUM,false)
  sweep(s,path,closed,detail?k.crown:k.crown.filter((_,i)=>i%2===0),crownMetal,STANDING_SEAM)
  const top=k.coping,edge=k.crown.at(-1)![0]
  sweep(s,path,closed,[[edge,top-.05],[edge+.03,top-.05],[edge+.03,top+.012]],crownMetal,ALUMINUM,false)
  sweep(s,path,closed,[[edge+.03,top+.012],[k.inner-.02,top+.012],[k.inner-.02,top-.05],[k.inner,top-.05]],
    curbWhite,ALUMINUM,false)
  if(!detail)return
  // Rolled ribs run down the crown. The shader seams share their spacing.
  const count=closed?path.length:path.length-1,profile=k.crown.filter((_,i)=>i%2===0||i===k.crown.length-1)
  for(let i=0;i<count;i++){
    const a=path[i],b=path[(i+1)%path.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    const t=s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),p=t.at
    for(let j=2;j*.465<l-.9;j++){
      const u=j*.465,w=.019,h=.036
      for(let m=0;m<profile.length-1;m++){
        const [d,y]=profile[m],[e,z]=profile[m+1],r=Math.hypot(e-d,z-y),x=(z-y)/r*h,q=(d-e)/r*h
        const A=p(u+w,y+q,d+x),B=p(u+w,z+q,e+x),C=p(u-w,z+q,e+x),D=p(u-w,y+q,d+x)
        s.g.quad(A,B,C,D,shade(crownMetal,1.06),ALUMINUM)
        s.g.quad(p(u+w,y,d),p(u+w,z,e),B,A,shade(crownMetal,.86),ALUMINUM)
        s.g.quad(D,C,p(u-w,z,e),p(u-w,y,d),shade(crownMetal,.86),ALUMINUM)
      }
    }
  }
  // Caps close the ribbed sheets along each hip.
  for(let i=closed?0:1;i<(closed?path.length:path.length-1);i++){
    for(let m=0;m<profile.length-1;m++){
      const q=offset(path,i,profile[m][0],closed),r=offset(path,i,profile[m+1][0],closed)
      s.pipe([q[0],profile[m][1]+.02,q[1]],[r[0],profile[m+1][1]+.02,r[1]],.042,crownMetal,6)
    }
  }
}

function walls(s:Section,path:P[],closed:boolean,top:number,foot:(i:number)=>number){
  for(let i=0;i<(closed?path.length:path.length-1);i++){
    const a=path[i],b=path[(i+1)%path.length],w=Math.hypot(b[0]-a[0],b[1]-a[1])
    s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])).face(0,w,foot(i),top,0,stucco,SANDED,w,top-foot(i))
  }
}

// The inside face of each parapet follows the fall of the membrane.
function inside(s:Section,a:P,b:P,planes:Plane[],top:number,breaks:number[]=[]){
  const at=(f:number):P=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],stops=[0,...breaks,1]
  for(let i=1;i<stops.length;i++){
    const p=at(stops[i-1]),q=at(stops[i])
    s.g.quad(s.at(p[0],level(planes,...p)-.05,p[1]),s.at(p[0],top,p[1]),s.at(q[0],top,q[1]),
      s.at(q[0],level(planes,...q)-.05,q[1]),curbWhite,MEMBRANE,1,1)
  }
}

export const stageInner={w:stage.w-stageCrown.inner,e:stage.e+stageCrown.inner,n:stage.n-stageCrown.inner,s:stage.s+stageCrown.inner}
export const houseInner={w:house.w-houseCrown.inner,e:house.e+houseCrown.inner,n:house.n-houseCrown.inner,s:house.s+houseCrown.inner,
  neckN:house.neckN-houseCrown.inner,neckS:house.neckS+houseCrown.inner}

function membranes(s:Section){
  const a=stageInner,b=houseInner
  drape(s,rect(a.w,a.n,a.e,a.s),stagePlanes,white)
  for(const area of [rect(stage.e,b.neckN,b.e,b.neckS),rect(b.w,b.n,b.e,b.neckN),rect(b.w,b.neckS,b.e,b.s)])
    drape(s,area,housePlanes,white)
  const half=[.5]
  // Follow the outer wall loop; each sheet is wound towards the roof.
  inside(s,[a.w,a.n],[a.w,a.s],stagePlanes,stageCrown.coping,[.2,.8])
  inside(s,[a.w,a.s],[a.e,a.s],stagePlanes,stageCrown.coping,half)
  inside(s,[a.e,a.s],[a.e,a.n],stagePlanes,stageCrown.coping,[.2,.8])
  inside(s,[a.e,a.n],[a.w,a.n],stagePlanes,stageCrown.coping,half)
  const y=houseCrown.coping
  inside(s,[b.w,b.s],[b.e,b.s],housePlanes,y,half)
  inside(s,[b.e,b.s],[b.e,b.n],housePlanes,y,[.2,.8])
  inside(s,[b.e,b.n],[b.w,b.n],housePlanes,y,half)
  inside(s,[b.w,b.n],[b.w,b.neckN],housePlanes,y)
  inside(s,[b.w,b.neckN],[stage.e,b.neckN],housePlanes,y)
  inside(s,[stage.e,b.neckS],[b.w,b.neckS],housePlanes,y)
  inside(s,[b.w,b.neckS],[b.w,b.s],housePlanes,y)
}

// Grey walkway mats, traced on both aerials after removing the parallax.
export const stageMats:P[][]=[
  [[-27.3,-8.6],[-25.2,6.5]],[[-25.2,8],[-27.1,20.7]],
  [[-26.8,-9],[-21.8,-7.4],[-16.8,-9]],[[-27.1,21.3],[-21.9,20.1],[-16.9,21.3]],[[-15.8,-8.2],[-15.8,-2.9]],
]
export const houseMats:P[][]=[
  [[-12,-3.85],[.75,-3.85]],[[.45,-6.4],[.45,-4.3]],[[-12.7,-3.3],[-11.7,6.8]],[[-11.7,8.3],[-12.8,15.5]],
  [[-12.1,15.9],[-6,15.1],[-.4,18.6]],
]
export function mats(s:Section,paths:P[][],planes:Plane[],w=.86){
  for(const path of paths)for(let i=0;i<path.length-1;i++){
    const [a,b]=[path[i],path[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),du=(b[0]-a[0])/l,dv=(b[1]-a[1])/l
    const x=-dv*w/2,z=du*w/2
    drape(s,[[a[0]-x,a[1]-z],[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z]],planes,pad,.022)
  }
}

export const hatches:P[]=[[-22.75,4.2],[-20.35,4.2],[-22.75,8.45],[-20.35,8.45]]
export const vents:P[]=[[-25.1,-7.2],[-25.1,18.35]]
function fixtures(s:Section,detail:boolean){
  // Four smoke hatches above the stage have weathered through their paint.
  for(const [i,[u,v]] of hatches.entries()){
    const y=level(stagePlanes,u,v),top=19.31
    s.block(u-1.03,u+1.03,y-.12,top-.07,v-1.85,v+1.85,'#c9c1b8',ALUMINUM)
    s.block(u-1.07,u+1.07,top-.07,top,v-1.89,v+1.89,i%2?'#cbb9b0':'#b98e82',ALUMINUM)
    if(!detail)continue
    s.box(u,top+.008,v,.05,.03,3.78,'#8d7b72',ALUMINUM)
    for(const [x,z,w,d] of [[-.5,-.9,.62,1.1],[.52,.75,.7,1.3],[-.45,1.05,.5,.9]])
      s.lid(u+x-w/2,u+x+w/2,v+z*(i%3?1:-1)-d/2,v+z*(i%3?1:-1)+d/2,top+.004,'#9b5f52')
  }
  const cowl=(u:number,v:number,y:number,r:number,h:number)=>{
    s.post(u,y-.1,v,r*.72,h*.55+.1,steel,detail?16:8)
    s.post(u,y+h*.55,v,r,h*.3,'#8d9292',detail?16:8)
    s.post(u,y+h*.85,v,r,h*.15,'#9da2a1',detail?16:8,r*.35)
  }
  for(const [u,v] of vents)cowl(u,v,level(stagePlanes,u,v),.38,1.02)
  cowl(-7.6,18.6,level(housePlanes,-7.6,18.6),.27,.55)
  if(!detail)return
  // Sump at the walkway junction, scuppers and a stepover on the parapet.
  const y=level(stagePlanes,-25.2,7.25)
  s.box(-25.2,y+.1,7.25,.92,.24,.92,'#878c8d',ALUMINUM)
  for(const v of [-5.2]){
    s.box(-13.98,18.82,v,1.6,.045,.62,'#c79d7c',ALUMINUM)
    for(const z of [-.29,.29])s.pipe([-14.75,18.4,v+z],[-14.55,19.55,v+z],.02,'#b98d6c',6)
  }
  for(const [u,v] of [[-27.5,-8.9],[-15.2,-8.9],[-27.5,21.5],[-15.2,21.5]]){
    s.post(u,level(stagePlanes,u,v)-.01,v,.17,.06,'#75787a',12);s.post(u,level(stagePlanes,u,v)+.05,v,.11,.07,'#4b4f51',10,.07)
  }
  for(const [u,v] of [[.6,-6.6],[.6,19.2],[-13.1,-4],[-13.1,16.6]]){
    s.post(u,level(housePlanes,u,v)-.01,v,.17,.06,'#75787a',12);s.post(u,level(housePlanes,u,v)+.05,v,.11,.07,'#4b4f51',10,.07)
  }
}

export function trevorTheatreCrown(s:Section,detail:boolean){
  walls(s,stageLoop,true,stageCrown.start,i=>i===1?3.4:i===2?-4.1:-8.6)
  walls(s,houseLoop,false,houseCrown.start,i=>i===3?-1.5:i<3?-5.2:-4.1)
  // Side walls of the stage continue below the auditorium roof line.
  for(const [a,b] of [[stage.s,house.neckS],[house.neckN,stage.n]])
    s.turn(stage.e,a,-Math.PI/2).face(0,a-b,-8.6,3.4,0,stucco,SANDED,a-b,12)
  cornice(s,stageLoop,true,stageCrown,detail)
  cornice(s,houseLoop,false,houseCrown,detail)
  membranes(s)
  mats(s,detail?stageMats:stageMats.slice(0,2),stagePlanes)
  mats(s,detail?houseMats:houseMats.slice(0,2),housePlanes)
  fixtures(s,detail)
}
