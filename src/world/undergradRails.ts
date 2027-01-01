import type {Section} from './construction'
import {courtPaving} from './highBayPaving'
import {ALUMINUM,type XYZ} from './mesh'
import {cePaving,ceRails,pereiraFlights,pereiraPaving,pereiraRails} from './undergradApproach'

function rails(s:Section,lines:typeof ceRails,near:boolean){
  const colour='#5e5b52'
  const posts=new Set<string>()
  for(const [[x,z],[u,v],h,k] of lines){
    const at=(t:number,y:number):XYZ=>[x+(u-x)*t,h+(k-h)*t+y,z+(v-z)*t]
    const n=near?Math.ceil(Math.hypot(u-x,v-z)/1.76):1
    const cap=.923
    s.pipe(at(0,cap),at(1,cap),.031,colour,near?6:4)
    if(near)s.pipe(at(0,.528),at(1,.528),.02,colour,5)
    for(let i=0;i<=n;i++){
      const t=i/n
      const [x,y,z]=at(t,0)
      const key=[x,y,z].map(a=>a.toFixed(3)).join(',')
      if(posts.has(key))continue
      posts.add(key)
      if(near){
        s.post(x,y-.057,z,.026,cap+.062,colour,6)
        s.post(x,y-.023,z,.073,.049,'#878377',6,.073,ALUMINUM)
      }else s.box(x,y+.417,z,.05,1.012,.05,colour)
    }
  }
}

export function ceApproach(s:Section,near:boolean){
  const joint=courtPaving(s,cePaving)
  rails(s,ceRails,near)
  if(!near)return
  for(const u of [-15.92,-14.29,-12.66]){
    joint([u,-13.351],[u,-11.69])
    joint([u,-11.157],[u,-9.493])
  }
  for(const v of [-8.181,-6.321,-4.461,-2.601,-.741]){
    joint([-11.175,v],[-8.837,v])
    joint([9.465,v],[12.917,v])
  }
  for(const v of [3.812,5.918,8.024,10.13,12.236]){
    joint([-11.82-.18*v,v],[-7.344+.791*(v-3.812),v])
  }
  for(const v of [-12.481,-12.161,-11.841,-11.521,-11.201])
    joint([-8.224,v+.045],[-6.276,v+.045],.04,'#837566')
  for(const u of [13.984,13.639,13.293])
    joint([u-.045,-12.69],[u-.045,-10.72],.04,'#837566')
}

export function pereiraApproach(s:Section,near:boolean){
  const joint=courtPaving(s,pereiraPaving)
  rails(s,pereiraRails,near)
  for(const {start,end,lo,hi,count,back,front} of pereiraFlights){
    for(let i=0;i<count;i++){
      const edge=start+(end-start)*i/count
      const h=lo+(hi-lo)*(i+1)/count
      s.lid(edge-.071,edge-.021,back+.041,front-.041,h+.004,'#61584d')
    }
  }
  if(!near)return
  for(const u of [1.523,3.525,5.57,8.556,11.036,14.227,20.136]){
    joint([u,5.077],[u,7.55])
  }
}
