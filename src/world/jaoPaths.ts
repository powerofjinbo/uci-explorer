import {RIVER_GRAVEL, SANDED, AGED_BRONZE, type XYZ, local, shade} from './mesh'
import {type Inscriptions, placement} from './craft'
import {jaoBay,jaoChannel,type Section} from './jaoMap'
import {jaoHedge} from './jaoPlanting'
import type {JaoField} from './jaoGarden'
import {jaoBases, jaoSites, jaoTablets, overlookHedge} from './jaoPlan'

function strip(f:JaoField,rows:Section[],dry:boolean){
  const {g,ground,rng}=f
  const h=dry?.027:.031
  const point=([z,l,r]:Section,t:number,off=0,dy=0):XYZ=>{
    const x=l+(r-l)*t+off
    return [x,ground(x,z)+h+dy,z]
  }
  const n=dry?9:12
  for(let j=0;j<rows.length-1;j++){
    const p=rows[j],q=rows[j+1]
    for(let k=0;k<n;k++){
      const a=k/n,b=(k+1)/n
      const tint=dry?shade('#ae9f93',.868+.206*rng()):'#c3b59e'
      g.quad(point(p,a),point(q,a),point(q,b),point(p,b),tint,dry?RIVER_GRAVEL:SANDED)
    }
    for(const i of [0,1]){
      if(!dry&&i===1)continue
      // At a bed, the concrete circle replaces the metal edging. Keep
      // the gravel just under the outer lip, away from the mulch inside.
      if(dry&&[p,q].some(v=>jaoSites.some(s=>
        Math.hypot(v[i+1]-s.x,v[0]-s.z)<jaoBases[s.id].bed+.02)))continue
      const margin=dry?.031:.137,t=1-2*i,lip=dry?.048:.008
      const a=i?p:q,b=i?q:p,c=dry?'#826854':'#cdbfa8'
      const A=point(a,i,0,lip),B=point(b,i,0,lip)
      const innerA=point(a,i,t*margin,lip),innerB=point(b,i,t*margin,lip)
      g.quad(point(a,i,0,-.086),A,B,point(b,i,0,-.086),c)
      g.quad(A,innerA,innerB,B,c,dry?0:SANDED)
      g.quad(innerA,point(a,i,t*margin,-.011),point(b,i,t*margin,-.011),innerB,c)
    }
  }
  for(const j of [0,rows.length-1]){
    const p=rows[j]
    for(let k=0;k<n;k++){
      const a=j?(k+1)/n:k/n,b=j?k/n:(k+1)/n
      g.quad(point(p,a,0,-.066),point(p,a),point(p,b),point(p,b,0,-.066),dry?'#907866':'#ad9e8f')
    }
  }
}

export function jaoStream(f:JaoField,stone:(f:JaoField,x:number,z:number,r:number,high:boolean)=>void){
  const rows=jaoChannel()
  strip(f,rows,true)
  // Low stones dominate the dry channel. The much larger cobbles in
  // Li Bai's circle are separate and should stay inside its stone rim.
  for(const [z0,l,r] of rows){
    const n=Math.round((r-l)/.365)
    for(let j=0;j<n;j++){
      const x=l+(r-l)*(j+.27+.46*f.rng())/n,z=z0+.214*(f.rng()-.5)
      const radius=.067+.081*f.rng()
      if(jaoSites.some(s=>Math.hypot(x-s.x,z-s.z)<jaoBases[s.id].bed+radius*.78))continue
      stone(f,x,z,radius,false)
    }
  }
}

function marker(f:JaoField,text:Pick<Inscriptions,'put'>|undefined,x:number,z:number,angle:number,name:string){
  const {g,ground}=f
  const title=name.length>12,w=title?.737:.575,d=.463,tilt=1.18
  const h=ground(x,z)+(title?.57:.437)
  const P=placement(x,h,z,angle),base=local(x,z,angle),s=Math.sin(tilt),c=Math.cos(tilt)
  const at=(u:number,v:number,offset:number):XYZ=>P(u,v*c+offset*s,-v*s+offset*c)
  const edges=(a:number,b:number,t:number)=>[at(-a,b,t),at(a,b,t),at(a,-b,t),at(-a,-b,t)]
  const top=edges(w*.5,d*.5,0)
  const bottom=top.map((_,i):XYZ=>{
    const [px,pz]=base((i===1||i===2?1:-1)*(w*.5+.018),(i<2?-1:1)*(d*.5+.024))
    return [px,ground(px,pz)-.048,pz]
  })
  const cap=(q:XYZ[],tint:string,m:number)=>g.quad(q[0],q[3],q[2],q[1],tint,m)
  const walls=(l:XYZ[],u:XYZ[],tint:string,m:number)=>{
    for(let k=0;k<4;k++)g.quad(l[k],u[k],u[(k+1)%4],l[(k+1)%4],tint,m)
  }
  walls(bottom,top,'#b9b09e',SANDED)
  cap(top,'#d1c8b8',SANDED)
  const plate=edges(w*.5-.041,d*.5-.042,.014)
  walls(edges(w*.5-.041,d*.5-.042,0),plate,'#534638',AGED_BRONZE)
  cap(plate,'#554938',AGED_BRONZE)
  // Only the verified names are lettered. The remaining lines are
  // represented at the scale of the raised strokes in the cast tablet.
  text?.put(at(0,title?.026:.106,.019),angle,name,title?.565:.219,title?.044:.059,'#efdfb9',tilt)
  const rule=(v:number,width:number,half:number)=>{
    g.quad(at(-width,v-half,.017),at(width,v-half,.017),at(width,v+half,.017),at(-width,v+half,.017),'#b19a72')
  }
  if(title){
    rule(.097,.235,.0024)
    rule(-.054,.235,.0024)
  }else for(let k=0;k<8;k++)rule(.044-.021*k,.132+.046*f.rng(),.0028)
  for(const a of [-1,1])for(const b of [-1,1]){
    const u=a*(w*.5-.063),v=b*(d*.5-.062)
    g.tri(at(u-.009,v-.005,.018),at(u+.009,v-.005,.018),at(u,v+.01,.018),'#cead71')
  }
}

export function jaoOverlook(f:JaoField,text:Pick<Inscriptions,'put'>|undefined){
  strip(f,jaoBay,false)
  for(const line of overlookHedge)jaoHedge(f,line)
  for(const p of jaoTablets)marker(f,text,p.x,p.z,p.angle,p.name)
}
