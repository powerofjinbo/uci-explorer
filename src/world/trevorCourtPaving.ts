import {ASPHALT,CONCRETE,EXPOSED,MOWN,MULCH,SANDED,type XYZ} from './mesh'
import type {Section} from './construction'
import type {CourtGrade} from './highBayGrade'
import type {Finish} from './studentGradeField'
import type {XY} from './surveySites'
import {between,mix,prop,stepStations,type Flight} from './trevorCourtPlan'
import {gateFlights} from './trevorCourtLane'
import {southRuns,westRun} from './trevorCourtSouth'
import {theatreField} from './trevorCourtSite'

const surface:Record<Finish,[string,number]>={
  walk:['#cfc4b3',CONCRETE],road:['#b3a994',EXPOSED],stone:['#b9ad9c',EXPOSED],
  step:['#ccbeac',EXPOSED],curb:['#bfb6a6',SANDED],stall:['#575856',ASPHALT],
  earth:['#74593f',MULCH],red:['#ad8c74',EXPOSED],gutter:['#908576',EXPOSED],
}

type Side={a:XYZ;b:XYZ;t0:number;t1:number;finish:Finish}
type SetStyle=(u:number,v:number,f:Finish)=>[string,number]

// Along a stair the lawn can have one long edge facing several short
// treads. Split their common line at every station and reveal only the
// height difference, including on the rotated faces of the arts centre.
export function paving(s:Section,field:CourtGrade,style:SetStyle){
  const lines=new Map<string,Side[]>()
  const {g,at}=s
  const add=(a:XYZ,b:XYZ,finish:Finish)=>{
    let dx=b[0]-a[0],dz=b[2]-a[2]
    const length=Math.hypot(dx,dz)
    if(length<.00001)return
    if(Math.abs(dx)>=Math.abs(dz)?dx<0:dz<0){const p=b;b=a;a=p;dx=-dx;dz=-dz}
    const x=dx/length,z=dz/length
    const k=[x,z,x*a[2]-z*a[0]].map(q=>Math.round(q*1e6)).join()
    const t0=x*a[0]+z*a[2]
    const side={a,b,t0,t1:t0+length,finish}
    const list=lines.get(k)
    if(list)list.push(side)
    else lines.set(k,[side])
  }
  for(const {a,b,c,finish} of field.faces){
    if(finish!=='step')g.tri(at(...a),at(...b),at(...c),...style((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3,finish))
    add(a,b,finish);add(b,c,finish);add(c,a,finish)
  }
  const corner=(r:Side,t:number):XYZ=>{
    const a=prop(t,r.t0,r.t1)
    return [mix(r.a[0],r.b[0],a),mix(r.a[1],r.b[1],a),mix(r.a[2],r.b[2],a)]
  }
  const face=(a:XYZ,b:XYZ,c:XYZ,d:XYZ)=>{
    const u=at(...a),v=at(...b),w=at(...c),z=at(...d)
    const tone='#b8ac9a'
    if(Math.abs(a[1]-d[1])>.0001){
      g.tri(u,v,z,tone,SANDED);g.tri(z,v,u,tone,SANDED)
    }
    if(Math.abs(b[1]-c[1])>.0001){
      g.tri(z,v,w,tone,SANDED);g.tri(w,v,z,tone,SANDED)
    }
  }
  for(const spans of lines.values()){
    const cuts=[...new Set(spans.flatMap(e=>[e.t0,e.t1]))].sort((x,y)=>x-y)
    for(let i=1;i<cuts.length;i++){
      const lo=cuts[i-1],hi=cuts[i],mid=(lo+hi)/2
      if(hi-lo<.00001)continue
      const [l,r]=spans.filter(k=>k.t0<mid&&k.t1>mid)
      if(!l||l.finish==='step'&&(!r||r.finish==='step'))continue
      const a=corner(l,lo),b=corner(l,hi)
      if(!r){
        face(a,b,[b[0],b[1]-.682,b[2]],[a[0],a[1]-.682,a[2]])
        continue
      }
      const c=corner(r,hi),d=corner(r,lo)
      if(Math.abs(a[1]-d[1])+Math.abs(b[1]-c[1])<.0002)continue
      if((a[1]-d[1])*(b[1]-c[1])<0){
        const f=(a[1]-d[1])/(a[1]-d[1]+c[1]-b[1]),p=corner(l,lo+f*(hi-lo))
        face(a,p,p,d);face(p,b,c,p)
      }else face(a,b,c,d)
    }
  }
}

export function cap(s:Section,a:XYZ,b:XYZ,width:number,height:number,tint='#d1c3b2',m=SANDED){
  const x=b[0]-a[0],z=b[2]-a[2],l=Math.hypot(x,z)
  if(l<.001)return
  const dx=-z*width/(2*l),dz=x*width/(2*l)
  const p=([u,y,v]:XYZ,k:number,h=0)=>s.at(u+dx*k,y-h,v+dz*k)
  const g=s.g
  g.quad(p(a,-1),p(a,1),p(b,1),p(b,-1),tint,m)
  if(height<=0)return
  g.quad(p(a,1,height),p(b,1,height),p(b,1),p(a,1),tint,m)
  g.quad(p(b,-1,height),p(a,-1,height),p(a,-1),p(b,-1),tint,m)
  g.quad(p(a,-1,height),p(a,1,height),p(a,1),p(a,-1),tint,m)
  g.quad(p(b,1,height),p(b,-1,height),p(b,-1),p(b,1),tint,m)
}

export function stripe(s:Section,f:CourtGrade,a:XY,b:XY,w=.014,color='#8f8476',h=.005){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.57)
  const p=(i:number):XYZ=>{
    const [x,z]=between(a,b,i/n),y=f.level(x,z)
    if(y===undefined)throw new RangeError('Joint outside the arts paving at '+[x,z])
    return [x,y+h,z]
  }
  for(let i=1;i<=n;i++)cap(s,p(i-1),p(i),w,0,color,0)
}

function nosings(s:Section,f:Flight){
  const xs=stepStations(f)
  for(let i=0;i<xs.length;i++){
    const u=xs[i]+.051,y=mix(f.bottom,f.top,(i+1)/f.n)+.005
    s.lid(u-.037,u+.037,f.near+.062,f.far-.062,y,'#e1d9ca',SANDED)
    s.lid(u+.046,u+.054,f.near+.072,f.far-.072,y,'#706a62')
  }
}
export function theatrePaving(s:Section){
  const f=theatreField
  paving(s,f,(_,z,finish)=>finish==='road'&&z>33?['#819153',MOWN]:surface[finish])
  for(const t of [...gateFlights,...southRuns,westRun])nosings(s,t)
  for(let i=0;i<3;i++){
    const z=-14.2+.30*i+.046
    s.lid(8.54,10.245,z-.037,z+.037,-.474-(i+1)*.1615+.004,'#dcd4c5')
  }
  // Saw cuts in the long returns and the service apron.
  const cut=(x:number,z:number,u:number,v:number)=>stripe(s,f,[x,z],[u,v])
  for(const x of [-33.013,-30.02,-26.964,-23.918])cut(x,-23.53,x,x<-29.09?-12.89:-10.5)
  for(const z of [-20.46,-17.41,-14.37])cut(-34.99,z,-21.81,z)
  for(const x of [-18.81,-15.76,-12.71,-9.66])cut(x,-23.53,x,-20.39)
  for(const z of [-39.98,-36.94,-33.89,-30.84,-27.79,-24.74,-21.69]){
    cut(19.49,z,z< -31.4?23.34:27.36,z)
    cut(z< -31.4?36.43:35.99,z,38.54,z)
  }
  for(const x of [3.434,5.923])cut(x,-20.36,x,-14.22)
  for(const z of [-18.221,-15.81])cut(1.81,z,6.96,z)
  for(const v of [20.415,23.464,26.513,29.562])cut(16.8,v,19.04,v)
  for(const u of [-.066,4.733,10.27,15.62])cut(u,31.16,u,33.616)
  for(const v of [28.824,31.146,33.635,35.641,37.122,39.59])cut(-9.61,v,-7.17,v)
  for(const x of [-22.21,-21.56,-20.91])stripe(s,f,[x,33.74],[x+.60,35.17],.084,'#e4ddce')
}
