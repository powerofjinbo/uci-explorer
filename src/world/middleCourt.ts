import type {Section} from './construction'
import {CLIPPED_HEDGE,EXPOSED,FORMED,MULCH} from './mesh'
import {courtPaving} from './highBayPaving'
import {mirkwood,stair,type Hall} from './middlePlan'
import {courts,nosing,screens,stepY,wallCap,wallEdge} from './middleSite'

const rail='#464845',stone='#c5b6a4',edge='#aba08e'
function approach(s:Section,near:boolean){
  const {left,right,start,end,n,hi,lo}=stair
  const l=left+.08,r=right-.08
  const upper=hi+.072,lower=stepY(n-1)+.072
  for(let i=0;i<n;i++){
    const v=nosing(i),y=stepY(i+1)
    s.face(l,r,y,stepY(i),v,edge,FORMED)
    if(i===n-1)continue
    s.lid(l,r,v,nosing(i+1),y,stone,EXPOSED)
    if(near)s.lid(l+.017,r-.017,nosing(i+1)-.044,nosing(i+1),y+.004,'#847968')
  }
  for(const u of [left,right]){
    const foot=start-.314,toe=end+.39
    for(const [a,b,y,t] of [[foot,start,hi,hi],[start,end,hi,lo],[end,toe,lo,lo]]){
      s.pipe([u,y+.94,a],[u,t+.94,b],.035,rail,6)
      if(near)s.pipe([u,y+.56,a],[u,t+.56,b],.021,rail,5)
    }
    for(const [v,y] of [[foot,hi],[start,hi],[end,lo],[toe,lo]]){
      const inner=v===start||v===end
      s.post(u,y-.153,v,inner?.027:.036,inner?1.095:1.12,rail,6)
      if(near&&inner)s.post(u,(v===start?upper:lower)-.089,v,.062,.122,'#605f58',7)
    }
    const p=s.at,a=u-.08,b=u+.08
    s.g.quad(p(a,upper,start),p(a,lower,end),p(b,lower,end),p(b,upper,start),stone)
    s.face(a,b,lo-.39,lower,end,edge)
    s.face(b,a,lo-.39,upper,start,edge)
    for(const x of [a,b]){
      const q=p(x,upper,start),r=p(x,lower,end),c=p(x,lo-.39,end),d=p(x,lo-.39,start)
      if(x===b)s.g.quad(q,r,c,d,edge)
      else s.g.quad(r,q,d,c,edge)
    }
  }
  // Low retaining wall between the Brandywine planter and the court.
  const p=s.at,{back,front}=wallEdge
  const points=[-10.02,-8.489,-5.426,-2.236,.86]
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],y=wallCap(a),t=wallCap(b)
    for(const v of [back,front]){
      const q=p(a,lo-.42,v),r=p(b,lo-.42,v),c=p(b,t,v),d=p(a,y,v)
      if(v===front)s.g.quad(q,r,c,d,stone,FORMED)
      else s.g.quad(r,q,d,c,stone,FORMED)
    }
    s.g.quad(p(a,y,back),p(a,y,front),p(b,t,front),p(b,t,back),edge)
  }
  s.turn(-10.02,back,Math.PI/2).face(0,front-back,lo-.42,wallCap(-10.02),0,stone,FORMED)
  s.turn(.86,front,-Math.PI/2).face(0,front-back,lo-.42,wallCap(.86),0,stone,FORMED)
}

function planting(s:Section,near:boolean){
  const colors=['#3b5329','#526935','#627838','#687b38','#607631','#4f652a','#3c5326']
  for(const {a,b,back,front,top,rim} of screens){
    if(rim){
      const y=a<-16?11.342:11.29
      s.block(a-rim,b+rim,10.87,y,back-rim,front+rim,stone,FORMED)
      if(near)s.lid(a,b,back,front,y+.007,'#76553f',MULCH)
    }
    const n=near?Math.ceil((b-a)/.59):2
    const row=(i:number)=>{
      const x=a+(b-a)*i/n,tip=i===0||i===n
      const fall=tip?.151:0
      const l=back+fall+.047*Math.sin(x*3),r=front-fall+.03*Math.sin(x*6)
      const h=top-fall-.029+.035*Math.cos(x*5)
      const p=(v:number,y:number)=>s.at(x,y,v)
      return [p(l+.14,11),p(l,h-.318),p(l+.064,h-.118),p(l+.216,h-.014),
        p(r-.217,h),p(r-.069,h-.084),p(r,h-.277),p(r-.115,11)]
    }
    let q=row(0)
    for(let i=1;i<=n;i++){
      const t=row(i)
      for(let j=0;j<7;j++)s.g.quad(q[j],q[j+1],t[j+1],t[j],colors[j],CLIPPED_HEDGE)
      q=t
    }
    for(const end of [row(0).reverse(),q]){
      for(let i=0;i<3;i++)s.g.quad(end[i],end[i+1],end[6-i],end[7-i],colors[i],CLIPPED_HEDGE)
    }
  }
}

export function middleCourt(s:Section,h:Hall,near:boolean){
  const field=courts.get(h.id)!.field
  const joint=courtPaving(s,field)
  if(h===mirkwood){
    approach(s,near)
    planting(s,near)
  }
  if(!near)return
  for(const v of [-15.02,-13.27,-11.84])joint([-.99,v*h.side],[3.414,v*h.side])
  const start=h===mirkwood?stair.end+.01:-18.926
  joint([1.055,start*h.side],[1.055,-10.55*h.side])
}
