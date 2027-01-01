import type {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {CONCRETE} from './mesh'
import {sixWalls} from './studentHealthPlan'
import {clinicFlight,front,fiveFlight,sixFlight,five,six,type Flight} from './studentHealthSite'

export function flightMesh(s:Section,f:Flight,detail:boolean){
  const {x,z,angle,steps,run,half,low,high}=f
  const t=s.turn(x,z,angle),rise=(high-low)/steps
  const steel='#545553',cast='#c7bba9'
  for(let i=0;i<steps;i++){
    const a=run*i/steps,b=run*(i+1)/steps,y=low+rise*(i+1)
    t.block(a,b,y-rise-.399,y,-half,half,cast,CONCRETE)
    if(detail)t.lid(a+.032,a+.066,-half+.1,half-.1,y+.003,'#736a5c')
  }
  for(const v of [half-.099,.099-half]){
    const n=Math.ceil(run/1.396),r=.035
    for(let i=0;i<=n;i++){
      const a=.081+(run-.162)*i/n,y=low+(high-low)*(a/run)+rise*.5
      t.box(a,y+.399,v,.058,1.024,.058,steel)
    }
    for(const y of detail?[.418,.92]:[.92]){
      const c=low+rise*.5+y,d=high+rise*.5+y
      t.pipe([0,c,v],[run,d,v],r,steel,6)
      if(y===.92){
        t.pipe([-.228,c,v],[0,c,v],r,steel,6)
        t.pipe([run,d,v],[run+.208,d,v],r,steel,6)
      }
    }
  }
}
export function clinicPaving(s:Section,detail:boolean){
  const joint=courtPaving(s,front)
  flightMesh(s,clinicFlight,detail)
  if(!detail)return
  for(const x of [-26.841,-25.051,-23.091])joint([x,-5.786],[x,4.291])
  for(const z of [-8.682,-6.349,6.087,8.544,10.554])
    joint([-23.911,z],[z< -7?-16.559:z>9?-18.199:-21.29,z])
  for(const z of [-3.717,-1.605,.755,2.691])joint([-26.865,z],[-21.293,z])
  for(const x of [20.021,21.924,23.819,25.602])joint([x,5.812],[x,8.19])
  for(const z of [30.101,31.21,32.458])joint([.755,z],[3.161,z])
}

export function classPaving(s:Section,detail:boolean,south:boolean){
  const field=south?six:five
  const joint=courtPaving(s,field)
  flightMesh(s,south?sixFlight:fiveFlight,detail)
  if(!detail)return
  if(south){
    for(const [[l],,[r,v]] of sixWalls){
      const n=Math.round((r-l)/2.439)
      for(let i=1;i<n;i++){
        const x=l+i*(r-l)/n
        joint([x,v+.033],[x,8.091])
      }
    }
    joint([37.347,9.717],[41.203,9.717])
  }else{
    for(const x of [-22.552,-20.485,-18.419,-16.477])joint([x,-1.349],[x,.839])
    for(const x of [-14.612,7.681,9.578,11.467,13.339,15.073])joint([x,-2.328],[x,1.794])
  }
}
