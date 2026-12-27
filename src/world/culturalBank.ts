import {westWall} from './culturalPlan'
import type {Path} from './campus'
import {cultureGrid,metric,plan,type XY} from './surveySites'

// The Aldrich Hall service lane widens past the door of the lower studio.
// Keep its end nodes and the part of the curve behind Aldrich Hall.
export function reconcileLane(paths:Path[]){
  const p=paths.find(p=>p.n==='Aldrich Hall Service Road'&&p.p.length===28&&p.p[0]===70.57)
  if(!p)return
  const bend:XY[]=[
    [.644,-12.259],[3.172,-11.193],[5.372,-10.112],[7.182,-9.154],
    [8.632,-8.123],[9.913,-6.884],[10.942,-5.628],[11.712,-4.348],
    [12.244,-3.163],[12.648,-1.988],[12.916,-.685],[13.046,.684],
    [13.166,3.214],[13.312,6.73],[13.479,9.231],[13.569,11.826],
    [13.564,13.136],[13.791,16.762],[14.337,19.281],[14.517,23.917],
  ]
  p.p=[...p.p.slice(0,14),...bend.flatMap(q=>plan(cultureGrid,...q)),...p.p.slice(-2)]
  p.widths=[...Array(7).fill(p.w),...Array(14).fill(4.916),5.06,5.427,6.526,6.864,7.048,6.82,p.w]
}

// Cross sections from the inner kerb to the angled stucco wall, in
// eighths of the grass width. The bank falls almost a metre in the last
// half metre before the doors. A one-metre grid obscures the threshold.
export const bankEnd=1.047,bankTop=-13.694
const sections=[
  [bankTop,5.108,.861,1.398,1.792,2.026,2.058,2.079,2.107,2.118,2.139],
  [-13,6.664,.835,1.215,1.65,1.945,1.96,2.058,2.07,2.195,2.238],
  [-12,8.64,.801,1.24,1.47,1.6,1.738,1.775,1.875,2.14,2.195],
  [-11,10.169,.773,1.055,1.17,1.29,1.44,1.59,1.965,2.17,2.22],
  [-10,11.395,.726,.78,1.01,1.115,1.34,1.565,1.968,2.187,2.26],
  [-9,12.324,.695,.733,.88,.995,1.385,1.685,2.055,2.205,2.215],
  [-8,13.21,.65,.729,.905,1.105,1.438,1.669,2.015,2.155,2.225],
  [-7,13.872,.61,.75,1.055,1.327,1.52,1.883,2.075,2.205,2.22],
  [-6,14.439,.579,.697,.99,1.375,1.635,1.952,2.095,2.18,2.225],
  [-5,14.909,.535,.76,1.125,1.399,1.68,1.945,2.035,2.16,2.175],
  [-4,15.254,.511,.865,1.24,1.415,1.795,1.99,2.025,2.08,2.145],
  [-3,15.541,.48,.956,1.182,1.435,1.72,2.01,2.05,2.085,2.09],
  [-2,15.72,.456,.855,1.12,1.305,1.65,1.915,1.98,2.092,2.12],
  [-1,15.859,.43,.566,.925,1.115,1.49,1.64,1.681,1.83,1.935],
  [0,15.977,.379,.525,.781,.886,1.015,1.19,1.42,1.562,1.631],
  [.264,16.041,.365,.44,.625,.82,.995,1.105,1.42,1.525,1.565],
  [.53,16.12,.348,.42,.59,.73,.78,.85,.895,.985,1.125],
  [.798,16.082,.318,.365,.43,.475,.532,.545,.553,.565,.585],
  [bankEnd,15.965,.298,.298,.298,.298,.298,.298,.298,.298,.298],
]
const n=32
const mix=(a:number,b:number,f:number)=>a+(b-a)*f
const tangent=(a:number,b:number)=>a*b<=0?0:2*a*b/(a+b)
function cubic(a:number,b:number,c:number,d:number,t:number){
  const s=t*t*(3-2*t)
  return mix(b,c,s)+t*(1-t)*((1-t)*tangent(b-a,c-b)-t*tangent(c-b,d-c))
}
function row(v:number,left:number,y:number[]){
  const step=(westWall(v)+.081-left)/n
  return {v,left,step,y:Array.from({length:n+1},(_,i)=>{
    const t=i*8/n,j=Math.min(7,Math.floor(t))
    return cubic(y[j-1]??2*y[0]-y[1],y[j],y[j+1],y[j+2]??2*y[8]-y[7],t-j)
  })}
}
function subdivide(){
  const rows=[]
  for(let i=0;i<sections.length;i++){
    const [v,x,...h]=sections[i]
    rows.push(row(v,x,h))
    if(i===sections.length-1)break
    const [z,u,...k]=sections[i+1]
    const a=sections[i-1],b=sections[i+2]
    const count=Math.ceil((z-v)/.25)
    for(let j=1;j<count;j++){
      const f=j/count
      rows.push(row(mix(v,z,f),mix(x,u,f),h.map((y,l)=>
        cubic(a?.[l+2]??2*y-k[l],y,k[l],b?.[l+2]??2*k[l]-y,f))))
    }
  }
  return rows
}
export const bankRows=subdivide()
// The thin upper lip meets the fascia below the diagonal porch. The
// ground on the other side of the fascia is the terrace, 8 cm higher.
const bends=[[9.561197,-13.856878],[14.95821,-13.72507],[16.032779,-14.013]]
function turfBack(x:number){
  if(x<=bends[0][0])return bends[0][1]
  for(let i=1;i<bends.length;i++){
    const [u,v]=bends[i-1],[a,b]=bends[i]
    if(x<=a)return mix(v,b,(x-u)/(a-u))
  }
  return bends[2][1]
}
export const lipCuts=[
  ...bankRows[0].y.map((_,i)=>bankRows[0].left+i*bankRows[0].step),
  ...bends.map(b=>b[0]),
].sort((a,b)=>a-b).map(x=>[x,turfBack(x),bankLevel(x,bankTop,.001)!])
export function bankLevel(u:number,v:number,tol=0){
  if(u<4.49-tol||u>19.33+tol||v<turfBack(u)-tol||v>bankEnd+tol)return
  let lo=0,hi=bankRows.length-1
  while(hi-lo>1){
    const mid=(lo+hi)>>1
    if(v>bankRows[mid].v)lo=mid
    else hi=mid
  }
  // Share the diagonal used by the two rendering triangles, including
  // at the tight corner where the widths of adjacent sections differ.
  const a=bankRows[lo],b=bankRows[hi]
  const f=Math.max(0,Math.min(1,(v-a.v)/(b.v-a.v)))
  const x=u-mix(a.left,b.left,f),w=mix(a.step,b.step,f)
  if(x< -tol||x>w*n+tol)return
  const l=Math.max(0,Math.min(n,x/w)),i=Math.min(n-1,Math.floor(l))
  const d=(l-i)*w
  return mix(a.y[i],b.y[i],f)+(b.y[i+1]-b.y[i])*Math.min(f,d/b.step)+
    (a.y[i+1]-a.y[i])*Math.max(0,(d-f*b.step)/a.step)
}

// The foliage is instanced in world axes. Return the local tangent in
// those axes and stay one clump radius back from the kerb and the wall.
export function besideKerb(x:number,z:number){
  if(x<59||x>82||z< -228||z> -202)return false
  const [u,v]=metric(cultureGrid,x,z)
  return bankLevel(u,v,.811)!==undefined
}

export function cutGrass(x:number,z:number){
  if(x<59||x>82||z< -228||z> -202)return
  const [u,v]=metric(cultureGrid,x,z),y=bankLevel(u,v,-.151)
  if(y===undefined)return
  const r=.049
  const du=(bankLevel(u+r,v)!-bankLevel(u-r,v)!)/(2*r)
  const dv=(bankLevel(u,v+r)!-bankLevel(u,v-r)!)/(2*r)
  const {c,s}=cultureGrid
  return {y,dx:du*c-dv*s,dz:du*s+dv*c}
}
