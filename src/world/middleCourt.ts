import type {Section} from './construction'
import {EXPOSED,FORMED} from './mesh'
import {courtPaving} from './highBayPaving'
import {mirkwood,stair,type Hall} from './middlePlan'
import {courts,nosing,stepY,wallCap,wallEdge} from './middleSite'

const rail='#464845',stone='#c5b6a4',edge='#aba08e'
function approach(s:Section,near:boolean){
  const {left,right,start,end,n,hi,lo}=stair
  for(let i=0;i<n;i++){
    const v=nosing(i),y=stepY(i+1)
    s.face(left,right,y,stepY(i),v,edge,FORMED)
    if(i===n-1)continue
    s.lid(left,right,v,nosing(i+1),y,stone,EXPOSED)
    if(near)s.lid(left,right,nosing(i+1)-.044,nosing(i+1),y+.004,'#847968')
  }
  for(const u of [left,right]){
    const foot=start-.314,toe=end+.39
    for(const [a,b,y,t] of [[foot,start,hi,hi],[start,end,hi,lo],[end,toe,lo,lo]]){
      s.pipe([u,y+.94,a],[u,t+.94,b],.035,rail,6)
      if(near)s.pipe([u,y+.56,a],[u,t+.56,b],.021,rail,5)
    }
    for(const [v,y] of [[foot,hi],[start,hi],[end,lo],[toe,lo]]){
      s.post(u,y-.153,v,.026,1.095,rail,6)
    }
    const p=s.at,a=u-.08,b=u+.08
    s.g.quad(p(a,hi+.072,start),p(a,lo+.072,end),p(b,lo+.072,end),p(b,hi+.072,start),stone)
    for(const x of [a,b]){
      const q=p(x,hi+.072,start),r=p(x,lo+.072,end),c=p(x,lo-.39,end),d=p(x,lo-.39,start)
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

export function middleCourt(s:Section,h:Hall,near:boolean){
  const field=courts.get(h.id)!.field
  const joint=courtPaving(s,field)
  if(h===mirkwood)approach(s,near)
  if(!near)return
  for(const v of [-15.02,-13.27,-11.84])joint([-.99,v*h.side],[3.414,v*h.side])
  joint([1.055,-17.72*h.side],[1.055,-10.55*h.side])
}
