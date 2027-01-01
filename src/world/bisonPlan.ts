import type {XY} from './surveySites'

// Bison Modular (515) on Biological Court. Positions in metres, measured
// against the ground and coping returns in the same frame as the model.
export const bisonId=365429816
export const floor=9.205,soffit=12.134,coping=13.113
export const rear=-12.061,front=14.528,left=-17.719,right=18.61
export const ends={w:-21.404,e:22.31,n:-7.006,s:10.88}
export const court={w:-2.769,e:3.646,n:.374}
function perimeter(k:number):XY[]{
  const a=left-k,b=right+k,n=rear-k,s=front+k
  const d=ends.n-k,f=ends.s+k,l=ends.w-k,r=ends.e+k
  const w=court.w+k,e=court.e-k,t=court.n+k
  return [[a,n],[b,n],[b,d],[r,d],[r,f],[b,f],[b,s],[e,s],
    [e,t],[w,t],[w,s],[a,s],[a,f],[l,f],[l,d],[a,d]]
}
// The eaves project almost a metre beyond the wall returns on all
// four sides. The central court remains open all the way out.
export const bisonWalls=perimeter(0),bisonOutline=perimeter(.934)
export const capOutline=perimeter(.791)

// Drainage changes direction at the two long seams. The rear row sheds
// to either end. The wings shed to the front, then to two corner sumps.
export function membrane(u:number,v:number){
  const d=Math.abs(u-.43)
  if(v< -3.19){
    const fold=Math.min(1,(-v-3.19)/1.889)
    const hip=Math.min(1,Math.max(0,(d-17.16)/1.06))*Math.max(0,Math.min(1,(v+8.18)/.49))
    const back=12.833-.0216*Math.min(17.2,d)+.016*Math.max(0,-v-10.52)
    const row=12.822+(back-12.822)*fold
    return row+(12.759-.02125*v-row)*hip
  }
  const edge=12.759-.02125*v
  return edge+.022*Math.max(0,Math.abs(d-12.69)-.37*(15.4-v))*(v<=5?0:Math.min(1,(v-5)/6.35))
}
export const machines=[
  [-19.02,1.408,1.38,1.63,14.113],[-12.32,-1.583,1.28,1.86,14.086],
  [-12.37,7.681,1.33,1.91,13.946],[13.302,7.969,1.325,1.934,13.899],
  [13.42,-1.57,1.274,1.91,14.103],[19.968,.19,1.344,1.614,14.12],
  [-3.386,-9.291,2.302,1.805,14.203],[1.932,-9.334,2.312,1.827,14.244],
] as const

// In each local stair frame +u is downhill. The inner edge of each
// platform meets the face of the modular unit under the projecting eave.
export const stairs=[
  {u:-9.932,v:-12.989,turn:Math.PI,depth:1.62,width:1.856,count:7,foot:7.959},
  {u:10.291,v:-12.963,turn:0,depth:1.65,width:1.804,count:4,foot:8.519},
  {u:-22.34,v:-3.988,turn:-Math.PI/2,depth:1.93,width:1.872,count:8,foot:7.784},
  {u:23.183,v:-3.794,turn:-Math.PI/2,depth:1.665,width:1.746,count:2,foot:8.887},
]
export const tread=.319
export function landing(j:number,x:number,z:number):XY{
  const {u,v,turn}=stairs[j]
  const c=Math.cos(turn),s=Math.sin(turn)
  return [u+x*c-z*s,v+x*s+z*c]
}
