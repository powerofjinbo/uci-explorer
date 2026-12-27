import type {XY} from './surveySites'

// v increases from the service lane towards Ring Mall. The two
// parallel staircases reach that walk at different elevations.
export type Run={a:number,b:number,lo:number,hi:number,n:number}
export type Stairway={u:number,end:number,start:number,top:number,
  flights:Run[],lower:number,upper:number}
export const central:Stairway={
  u:.072,end:5.59,start:8.014,top:18.616,lower:6.473,upper:8.444,
  flights:[
    {a:10.322,b:12.676,lo:6.478,hi:7.431,n:7},
    {a:14.943,b:17.281,lo:7.493,hi:8.418,n:7},
  ]
}
export const outer:Stairway={
  u:53.493,end:58.03,start:6.887,top:19.31,lower:6.48,upper:8.939,
  flights:[
    {a:7.62,b:9.195,lo:6.513,hi:7.258,n:5},
    {a:11.175,b:12.961,lo:7.308,hi:8.082,n:6},
    {a:15.033,b:16.801,lo:8.115,hi:8.897,n:6},
  ]
}
export const walkStairs=[central,outer]
export const treadAt=(f:Run,i:number)=>f.a+(f.b-f.a)*i/(f.n-1)
export const topAt=(f:Run,i:number)=>f.lo+(f.hi-f.lo)*(i+1)/f.n
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export type Pavement={x:number,r:number,z:number,b:number,
  h:[number,number,number,number],kind:number}
export const pavement:Pavement[]=[]
type Heights=Pavement['h']
function panel(x:number,r:number,z:number,b:number,h:Heights,kind=0){
  pavement.push({x,r,z,b,h,kind})
}
export function height(p:Pavement,x:number,z:number){
  const i=(x-p.x)/(p.r-p.x),j=(z-p.z)/(p.b-p.z)
  const [a,b,c,d]=p.h
  return j>i?a+(b-a)*j+(c-b)*i:a+(c-d)*j+(d-a)*i
}
for(const {u,end,start,top,flights,lower,upper} of walkStairs){
  let v=start,h=lower
  for(const f of flights){
    panel(u,end,v,f.a,[h,f.lo,f.lo,h])
    for(let j=0;j<f.n-1;j++){
      const k=topAt(f,j)
      panel(u,end,treadAt(f,j),treadAt(f,j+1),[k,k,k,k],1)
    }
    v=f.b
    h=f.hi
  }
  panel(u,end,v,top,[h,upper,upper,h])
}

// The ramp falls about 1.79 m beneath the facade of the short wing.
// A separate return heads around its east end, behind the bike stands.
export const southEdge=14.187
export const rampU=[15.827,18.853,29.915,34.564,43.237,49.381]
export function gallery(x:number,z:number){
  return Math.max(6.561,Math.min(8.394,9.213-.065435*x+.016215*z))
}
for(let i=1;i<rampU.length;i++){
  const a=rampU[i-1],b=rampU[i]
  const z=i===1?9.611:i<=2?12.701:i<5?9.612:8.483
  panel(a,b,z,southEdge,[gallery(a,z),gallery(a,southEdge),gallery(b,southEdge),gallery(b,z)],2)
}
panel(5.59,15.827,9.611,12.875,[8.452,8.445,8.39,8.39],2)
panel(-19.365,-5.519,9.596,13.183,[8.963,8.974,8.881,8.86],2)
panel(-5.519,.072,7.915,11.42,[6.694,6.57,6.51,6.474])
panel(43.237,49.381,6.658,8.483,[6.505,6.561,6.561,6.492])
panel(49.381,53.493,6.887,10.092,[6.495,6.588,6.604,6.48])
panel(49.381,51.677,10.092,southEdge,[6.588,6.581,6.603,6.604])

// From the overhanging corner of plaza B to the service lane.
// The line z=-18.84 coincides with the end of B's hardscape.
type Row=[number,number,number,number]
const lane:Row[]=[
  [1.063,6.392,6.366,6.466],[5.481,6.378,6.311,6.443],
  [9.312,6.419,6.398,6.481],[13.505,6.497,6.446,6.483],
  [20.486,6.469,6.427,6.536],[29.911,6.481,6.454,6.563],
  [33.265,6.469,6.463,6.576],[42.752,6.37,6.422,6.552],
  [49.381,6.308,6.372,6.455],
]
for(let i=1;i<lane.length;i++){
  const [a,u,v,w]=lane[i-1],[b,p,q,r]=lane[i]
  const z=i<=3?-8.01:i===4||i===6||i===7?-9.592:i===5?-12.725:-6.601
  panel(a,b,-18.839,-16.319,[u,v,q,p],3)
  panel(a,b,-16.319,z,[v,w,r,q],3)
}
// Join the apron to the original walk along the return from B.
// The top edge follows the surveyed road camber. A flush gutter along
// the west curb keeps the cut underneath the lane out of sight.
export const northGutter=[
  [31.461,33.265,-21.493,6.539,6.495],[33.265,35.771,-20.051,6.484,6.504],
  [35.771,39.526,-19.433,6.524,6.426],[39.526,42.752,-20.251,6.413,6.362],
  [42.752,47.063,-20.712,6.343,6.294]
] as const
function streetY(x:number){
  for(let i=1;i<lane.length;i++){
    const [u,a]=lane[i-1],[v,b]=lane[i]
    if(x<=v)return mix(a,b,(x-u)/(v-u))
  }
  throw RangeError('Gutter outside lane')
}
for(const [a,b,z,y,h] of northGutter)panel(a,b,z,-18.839,[y,streetY(a),streetY(b),h],3)
panel(-5.558,1.063,-12.146,-8.003,[6.76,6.693,6.466,6.431])
panel(-19.348,-5.558,-13.399,-9.658,[7.654,7.659,7.641,7.68])
panel(49.381,58.03,-13.319,-6.601,[6.389,6.455,6.404,6.341],3)
panel(46.228,49.381,-6.601,6.658,[6.481,6.528,6.499,6.455])
panel(49.381,58.03,-6.601,6.887,[6.455,6.499,6.48,6.404])

// Planting holes interrupt the paving next to the loading lane. Do
// not use the bare-earth terrain for roots in raised beds.
export type EcologyBed={x:number,z:number,w:number,d:number,soil:number,rim:number,rect:XY[]}
export const ecoBeds:EcologyBed[]=[]
function bed(x:number,z:number,w:number,d:number,soil:number,rim:number){
  ecoBeds.push({x,z,w,d,soil,rim,rect:[[x-w,z-d],[x-w,z+d],[x+w,z+d],[x+w,z-d]]})
}
bed(37.058,-14.014,4.251,1.273,6.651,6.786)
bed(44.707,-10.291,1.304,2.337,6.581,6.708)
bed(50.154,-.187,.742,6.472,6.716,6.833)
bed(16.712,-15.366,3.128,1.634,6.614,6.723)
bed(16.79,-18.699,3.789,1.095,6.652,6.766)
bed(22.968,-18.591,1.307,1.061,6.614,6.736)
bed(46.59,11.1,2.883,2.103,6.845,6.94)

export function laneLevel(x:number,z:number){
  if(x< -19.37||x>58.04||z< -21.51||z>19.32)return
  for(const p of ecoBeds)if(Math.abs(x-p.x)<p.w&&Math.abs(z-p.z)<p.d)return p.soil
  for(const p of pavement)if(x>=p.x&&x<=p.r&&z>=p.z&&z<p.b)return height(p,x,z)
}
