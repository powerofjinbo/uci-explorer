import {ALUMINUM,SOLAR} from './mesh'
import type {Section} from './construction'

type Rack={a:number,b:number,v:number,count:number}
export const racks:Rack[]=[]
for(let j=0;j<6;j++){
  // The two north banks sit slightly out of register. Two long rows
  // wrap behind the plant screen and break at the service path.
  racks.push(
    {a:-38.573,b:-23.446,v:-2.766-2.402*j,count:18},
    {a:23.278,b:38.321,v:-2.994-2.391*j,count:18})
  if(j<4)racks.push(
    {a:j===0?-33.79:-38.578,b:-23.48,v:2.984+2.371*j,count:j===0?12:18},
    {a:21.501,b:36.558,v:2.858+2.419*j,count:18})
  else{
    const v=12.563+(j-4)*2.406
    racks.push({a:-38.432,b:-.935,v,count:45},{a:3.075,b:38.271,v:v+.021,count:42})
  }
}

export const rackHalf=.816
export const rackHeight=(delta:number)=>26.724-.348*delta

export function mstbSolar(s:Section,detail:boolean,roof:(x:number,z:number)=>number){
  const p=s.at,aluminium='#bdbcb4'
  for(const {a,b,v,count} of racks){
    const d=rackHalf,h=rackHeight(-d),l=rackHeight(d)
    s.g.quad(p(a,h,v-d),p(a,l,v+d),p(b,l,v+d),p(b,h,v-d),'#344559',SOLAR,count,1)
    s.g.mapUV(0,0,0,1,count,1,count,0)
    s.face(a,b,l-.072,l,v+d,aluminium,ALUMINUM)
    // Northern upstand and the two ends of the shallow module frame.
    s.g.quad(p(a,h-.072,v-d),p(a,h,v-d),p(b,h,v-d),p(b,h-.072,v-d),aluminium,ALUMINUM)
    if(!detail)continue
    for(const [x,k] of [[a,-1],[b,1]]){
      const z=v-k*d,t=v+k*d,hi=rackHeight(-k*d),lo=rackHeight(k*d)
      s.g.quad(p(x,hi,z),p(x,lo,t),p(x,lo-.072,t),p(x,hi-.072,z),aluminium,ALUMINUM)
    }
    // Narrow paired feet on the membrane. All stands follow the roof
    // pitch locally, while the exposed glass keeps the same solar tilt.
    const n=Math.ceil(count/2)
    for(let i=0;i<n;i++){
      const x=a+(b-a)*(i+.5)/n
      const z0=v-.597,z1=v+.604
      const t0=roof(x,z0),t1=roof(x,z1)
      s.g.quad(p(x-.081,t0+.034,z0),p(x-.081,t1+.034,z1),p(x+.081,t1+.034,z1),
        p(x+.081,t0+.034,z0),'#aaa694',ALUMINUM)
      for(const z of [z0,z1]){
        const floor=roof(x,z),top=rackHeight(z-v)
        s.face(x-.037,x+.037,floor,top,z,'#9e9d93',ALUMINUM)
        s.g.quad(p(x-.037,floor,z-.078),p(x-.037,top,z-.078),
          p(x+.037,top,z-.078),p(x+.037,floor,z-.078),'#817d71',ALUMINUM)
      }
    }
  }
}
