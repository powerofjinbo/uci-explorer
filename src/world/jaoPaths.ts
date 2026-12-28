import {EXPOSED, SANDED, AGED_BRONZE, type XYZ, local, shade} from './mesh'
import {type Inscriptions, placement} from './craft'
import {jaoHedge} from './jaoPlanting'
import type {JaoField} from './jaoGarden'
import {jaoBases, jaoSites, jaoTablets, overlookHedge} from './jaoPlan'

// Reflectance sections resolve the contrasting surfaces below the tree
// canopy. Each row records z, west and east edges in campus metres.
type Section=[number,number,number]
const creek:Section[]=[
  [-208.59,-25.46,-24.83],[-207.88,-25.88,-24.603],[-206.96,-26.123,-24.536],
  [-205.12,-26.526,-24.678],[-203.28,-26.704,-25.002],[-201.65,-26.801,-25.302],
  [-200.36,-26.992,-25.314],[-198.68,-27.98,-25.13],[-197.33,-28.777,-24.82],
  [-196.12,-29.48,-24.51],[-195.36,-29.735,-24.284],[-194.58,-28.817,-24.055],[-192.77,-28.037,-23.424],
  [-191.32,-27.613,-23.566],[-189.35,-27.06,-23.49],[-187.99,-26.102,-23.555],
  [-186.19,-25.126,-23.805],[-184.85,-25.05,-23.852],[-183.34,-25.787,-23.767],
  [-181.47,-26.094,-23.608],[-179.58,-26.328,-23.358],[-178.19,-26.408,-23.456],
  [-176.28,-26.238,-23.975],[-174.24,-26.005,-24.393],[-172.78,-25.695,-24.688],
  [-171.87,-25.45,-24.952],
]
const bay:Section[]=[
  [-204.16,-17.49,-16.247],[-202.937,-18.019,-15.975],[-201.667,-18.591,-15.601],
  [-200.211,-18.988,-15.191],[-198.544,-19.266,-14.667],[-197.04,-19.228,-14.345],
  [-195.43,-18.843,-13.81],[-193.974,-18.407,-13.502],[-192.44,-17.619,-13.112],
  [-191.29,-16.671,-12.776],[-190.032,-15.543,-12.628],[-188.872,-14.53,-12.389],
  [-187.849,-13.274,-12.143],
]

// Match the sampled lawn at both edges. Intermediate stations keep the
// curved bands close to the two terrain triangles of each metre square.
function stations(row:Section[],ds:number){
  const line:Section[]=[]
  for(let i=0;i<row.length-1;i++){
    const p=row[i],q=row[i+1],n=Math.ceil((q[0]-p[0])/ds)
    const before=row[Math.max(i-1,0)],after=row[Math.min(i+2,row.length-1)]
    for(let j=0;j<n;j++){
      const t=j/n
      const edge=(k:number)=>{
        const a=(q[k]-before[k])*(q[0]-p[0])/(q[0]-before[0])
        const b=(after[k]-p[k])*(q[0]-p[0])/(after[0]-p[0])
        return p[k]+(q[k]-p[k])*t*t*(3-2*t)+a*t*(1-t)**2-b*t*t*(1-t)
      }
      line.push([p[0]+(q[0]-p[0])*t,edge(1),edge(2)])
    }
  }
  line.push(row[row.length-1])
  return line
}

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
      g.quad(point(p,a),point(q,a),point(q,b),point(p,b),tint,dry?EXPOSED:SANDED)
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
  const rows=stations(creek,.327)
  for(const row of rows)for(const s of jaoSites){
    const dz=row[0]-s.z,r=jaoBases[s.id].bed-.038
    if(Math.abs(dz)>=r)continue
    const dx=Math.sqrt(r*r-dz*dz)
    if(s.x<(row[1]+row[2])*.5)row[1]=Math.max(row[1],s.x+dx)
    else row[2]=Math.min(row[2],s.x-dx)
  }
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
  strip(f,stations(bay,.377),false)
  for(const line of overlookHedge)jaoHedge(f,line)
  for(const p of jaoTablets)marker(f,text,p.x,p.z,p.angle,p.name)
}
