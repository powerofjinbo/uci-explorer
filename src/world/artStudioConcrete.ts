import type {Section} from './construction'
import {ALUMINUM,CONCRETE,FORMED,LIGHT,MEMBRANE,shade,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {pitch,slab} from './artStudioPlan'

export const stone='#c4bbae',beam='#b4ab9e',putty='#d2c9ba',joint='#736d63'
export const crimson='#b12e3c',frame='#303c42',door='#26353e',steel='#a5aba9'
export const north=Math.PI,west=Math.PI/2,east=-west

// Cast piers have projecting arrises and a continuous, flared head. The
// outer reveals follow the same curve as the face as it meets the slab.
export function capital(s:Section,x:number,z:number,base:number,detail:boolean,tint=crimson,h=slab){
  const {c,s:sin}=s.grid
  const ring=(r:number):XY[]=>{
    if(!detail)return [[-r,r],[r,r],[r,-r],[-r,-r]]
    const w=r-.108,a=r-.051
    return [[-r,r],[-w,r],[-w,a],[w,a],[w,r],[r,r],[r,w],[a,w],[a,-w],[r,-w],
      [r,-r],[w,-r],[w,-a],[-w,-a],[-w,-r],[-r,-r],[-r,-w],[-a,-w],[-a,w],[-r,w]]
  }
  const rise=1.893,half=.367,flare=.548
  const normal=(a:XY,b:XY,t:number):XYZ=>{
    const u=a[1]-b[1],v=b[0]-a[0]
    const dy=-(Math.sign(a[0])*u+Math.sign(a[1])*v)*2*flare*t/rise
    const d=Math.hypot(u,dy,v)
    return [(c*u-sin*v)/d,dy/d,(sin*u+c*v)/d]
  }
  let prev=ring(half),last=base,b=0
  const at=(p:XY,y:number)=>s.at(x+p[0],y,z+p[1])
  for(const t of detail?[0,.19,.38,.56,.72,.866,1]:[0,.5,1]){
    const q=ring(half+flare*t*t),y=h-rise*(1-t)
    for(let i=0;i<q.length;i++){
      const j=(i+1)%q.length
      const v1=normal(prev[i],prev[j],b),v2=normal(q[i],q[j],t)
      const k=i%5
      const paint=detail&&k!==2?shade(tint,k===1||k===3?.62:1.074):tint
      s.g.smoothPanel([at(prev[j],last),at(q[j],y),at(q[i],y),at(prev[i],last)],
        [v1,v2,v2,v1],paint,CONCRETE,0,last,Math.hypot(q[j][0]-q[i][0],q[j][1]-q[i][1]),y-last)
    }
    prev=q;last=y;b=t
  }
  // This small square closes the exposed webs at the column head.
  s.block(x-.916,x+.916,h-.009,h+.047,z-.916,z+.916,tint,CONCRETE)
}

// The three-foot pan joists are visible through the whole crossing, so
// only the exposed regions are subdivided. A single sheet closes the
// backs of all the wells. The solid slab remains in the distance mesh.
export function waffle(s:Section,l:number,r:number,n:number,f:number,detail:boolean,h=slab){
  const p=s.at,d=detail?.252:0
  const flat=(x:number,u:number,z:number,v:number,y:number,tint:string)=>{
    s.g.quad(p(x,y,z),p(u,y,z),p(u,y,v),p(x,y,v),tint,CONCRETE)
  }
  flat(l,r,n,f,h+d,detail?'#8f877a':'#a7a093')
  if(!detail)return
  const nx=Math.round((r-l)/pitch),nz=Math.round((f-n)/pitch)
  const w=(r-l)/nx,b=(f-n)/nz
  for(let j=0;j<nz;j++){
    const z=n+b*j,Z=z+b,a=j?.062:.112,B=j===nz-1?.112:.062
    flat(l,r,z,z+a,h,beam)
    flat(l,r,Z-B,Z,h,beam)
    for(let i=0;i<nx;i++){
      const x=l+i*w,X=x+w,y=z+a,Y=Z-B,u=x+(i?.06:.117),U=X-(i===nx-1?.117:.06)
      flat(x,u,y,Y,h,beam);flat(U,X,y,Y,h,beam)
      const ring=(m:number,H:number)=>[p(u+m,H,y+m),p(U-m,H,y+m),p(U-m,H,Y-m),p(u+m,H,Y-m)]
      const lo=ring(0,h),hi=ring(.078,h+d)
      for(let k=0;k<4;k++){
        const idx=(k+1)%4
        s.g.quad(lo[k],lo[idx],hi[idx],hi[k],k%2?'#a59e90':'#aba495',CONCRETE)
      }
    }
  }
}
export function fascia(s:Section,outline:XY[],bottom:number,top:number,height:number,detail:boolean){
  s.edges(outline,(t,_i,len)=>{
    t.face(0,len,bottom,height,0,stone,CONCRETE)
    t.turn(0,-.12,north).face(-len,0,top-.022,height,0,beam,FORMED,len/.88,.2)
    t.lid(0,len,-.12,0,height,'#c2bdb2',ALUMINUM)
    if(!detail)return
    t.face(0,len,height-.063,height,.006,'#cecac0',ALUMINUM)
    t.face(0,len,bottom,bottom+.027,.004,'#958c7d')
    for(let x=1.82;x<len-.112;x+=1.83)t.face(x-.005,x+.005,bottom+.027,height-.063,.004,joint)
  })
}
export function lowRoof(s:Section,x:number,u:number,z:number,v:number,h:number,tint='#ac7464',cap=.136){
  s.block(x,u,h-.255,h-.006,z,v,stone,CONCRETE)
  s.lid(x,u,z,v,h,tint,MEMBRANE)
  s.curb(x,u,z,v,h-.009,h+cap-.054,'#b0a596','#d2cabe',.119)
}
export function downlight(s:Section,x:number,z:number,y=slab){
  s.post(x,y-.054,z,.109,.06,'#615d53',10,.112,ALUMINUM)
  const point=(i:number,r:number)=>s.at(x+r*Math.cos(i*Math.PI/5),y-.055,z+r*Math.sin(i*Math.PI/5))
  for(let k=0;k<10;k++){
    s.g.quad(point(k,.109),point(k+1,.109),point(k+1,.085),point(k,.085),'#615d53')
    s.g.tri(s.at(x,y-.055,z),point(k,.085),point(k+1,.085),'#f6dcbe',LIGHT)
  }
}
export function louvres(t:Section,x:number,w:number,y:number,h:number,detail:boolean){
  t.box(x,y+h/2,.026,w,h,.081,frame)
  if(!detail)return
  t.face(x-w/2+.053,x+w/2-.053,y+.058,y+h-.058,.069,'#202629')
  for(let z=y+.099;z<y+h-.075;z+=.071)t.face(x-w/2+.063,x+w/2-.063,z,z+.027,.081,'#5f645f')
}
