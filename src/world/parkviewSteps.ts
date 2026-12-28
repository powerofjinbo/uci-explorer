import type {Section} from './construction'
import {ALUMINUM,EXPOSED,SANDED} from './mesh'
import {parkviewMainSteps,parkviewWestSteps} from './parkviewPlan'

const concrete='#c5baaa',handrail='#b8b9b5'
type Run=typeof parkviewMainSteps

// In both runs v is the first riser and d is the last, not the back of
// the landing. The wide stair has two paired internal handrail lines.
function flight(s:Section,r:Run,detail:boolean){
  const {a,b,v,d,low,high,n}=r,up=(high-low)/n,run=(d-v)/(n-1)
  const width=b-a,mid=(a+b)/2,main=r===parkviewMainSteps
  for(let i=0;i<n;i++){
    const z=v+i*run,y=low+(i+1)*up
    s.block(a,b,low-.52,y,z,z+run,concrete,EXPOSED)
    if(!detail)continue
    s.box(mid,y-.022,z-.008,width,.042,.034,'#d3cbbf',SANDED)
    s.box(mid,y+.003,z+.032,width-.02,.008,.033,'#938c81',SANDED)
    if(main)for(const x of [1,2])s.box(a+x*width/3,y+.003,z+run*.57,.01,.009,run-.068,'#8e887f')
  }
  for(const x of (main?[a-.089,b+.089]:[a-.084])){
    const p=s.at,l=x-.089,h=x+.089
    const y0=low+up+.144,y1=high+.144,t0=v-.055,t1=d+.055
    s.g.quad(p(l,y0,t0),p(l,y1,t1),p(h,y1,t1),p(h,y0,t0),concrete,SANDED)
    s.g.quad(p(l,low-.46,t0),p(l,y0,t0),p(h,y0,t0),p(h,low-.46,t0),concrete,SANDED)
    s.g.quad(p(h,low-.46,t0),p(h,y0,t0),p(h,y1,t1),p(h,low-.46,t1),concrete,SANDED)
    s.g.quad(p(l,low-.46,t1),p(l,y1,t1),p(l,y0,t0),p(l,low-.46,t0),concrete,SANDED)
    s.g.quad(p(h,low-.46,t1),p(h,y1,t1),p(l,y1,t1),p(l,low-.46,t1),concrete,SANDED)
  }

  const rail=(x:number,base:number)=>{
    const y0=low+up+.898,y1=high+.898,radius=.021
    const tube=(z:number,y:number,end:number,h:number)=>
      s.pipe([x,y,z],[x,h,end],radius,handrail,detail?9:5)
    tube(v,y0,d,y1)
    const posts=main?1:3
    for(let i=0;i<=posts;i++){
      const f=i/posts,z=v+(d-v)*f+.026,y=y0+(y1-y0)*f
      s.post(x,y-.938+base,z,.021,.96-base,handrail,detail?9:5,.021,ALUMINUM)
      if(detail)s.post(x,y-.901+base,z,.054,.027,'#899193',10,.043,ALUMINUM)
    }
    for(const [z,y,sign] of [[v,y0,-1],[d,y1,1]]){
      const tip=z+.272*sign
      tube(z,y,tip,y)
      if(!detail)continue
      // The rail curves down into a parallel return at both landings.
      let last=tip,h=y
      for(let i=1;i<=8;i++){
        const t=Math.PI*i/8,q=tip+sign*.119*Math.sin(t),height=y-.119*(1-Math.cos(t))
        tube(last,h,q,height)
        last=q
        h=height
      }
      tube(last,h,z+.026,h)
    }
  }
  rail(a-.069,.14)
  rail(main?b+.069:b-.087,main?.14:0)
  if(main)for(const f of [1/3,2/3]){
    const x=a+f*width
    if(detail){rail(x-.062,0);rail(x+.062,0)}
    else rail(x,0)
  }
}

export function parkviewSteps(s:Section,detail:boolean){
  flight(s,parkviewMainSteps,detail)
  flight(s,parkviewWestSteps,detail)
}
