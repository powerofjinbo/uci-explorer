import type {Section} from './construction'
import {CONCRETE,type XYZ} from './mesh'
import {plan,type XY} from './surveySites'
import {cheek,curve,finStart,finTop,fins,foot,half,lowerFloor,pierFace,ramp,rampY,stair,terrace,terraceY} from './studioFourPlan'
import {sheet,studioFourTint as tint,tube} from './studioFourShell'

const ground=-2.6

function straightSteps(s:Section){
  for(let i=1;i<stair.count;i++){
    const u=stair.edge+(i-1)*stair.tread
    s.block(u-.02,u+stair.tread,ground,-i*stair.rise,stair.north,stair.south,tint.riser)
    s.lid(u-.02,u+stair.tread,stair.north,stair.south,-i*stair.rise+.002,tint.concrete,CONCRETE)
  }
  const last=stair.edge+(stair.count-1)*stair.tread
  // The cheeks fall with the flight and finish in a low square end.
  for(const v of [stair.north-cheek,stair.south,curve.start-cheek]){
    const [a,b]=[v,v+cheek],y0=.03,y1=-.5,front=last+.12
    const t=s.turn(0,0,Math.PI)
    sheet(s,[front,ground,b],[front,y1,b],[stair.edge-.05,y0,b],[stair.edge-.05,ground,b],tint.concrete)
    sheet(t,[-stair.edge+.05,ground,-a],[-stair.edge+.05,y0,-a],[-front,y1,-a],[-front,ground,-a],tint.concrete)
    sheet(s,[front,y1,b],[front,y1,a],[stair.edge-.05,y0,a],[stair.edge-.05,y0,b],tint.concrete)
    s.turn(0,0,Math.PI/2).face(a,b,-.05,y0,-stair.edge+.05,tint.concrete)
    s.turn(0,0,-Math.PI/2).face(-b,-a,ground,y1,front,tint.concrete)
  }
}
function curvedSteps(s:Section,detail:boolean){
  const n=detail?20:8
  for(let i=curve.radii.length-1;i>=0;i--){
    const r=curve.radii[i],y=i?-i*curve.rise+.002:0
    const edge:XY[]=[[curve.u+r,curve.start]]
    for(let j=0;j<=n;j++){
      const t=Math.PI/2*j/n
      edge.push([curve.u+r*Math.cos(t),curve.v+r*Math.sin(t)])
    }
    edge.push([curve.end,curve.v+r])
    const outline:XY[]=[...edge,[curve.end,half],[pierFace-.1,half],[pierFace-.1,curve.start]]
    s.g.cap(outline.flatMap(([u,v])=>plan(s.grid,u,v)),[],y,tint.concrete,CONCRETE)
    for(let j=1;j<edge.length;j++){
      const [a,b]=[edge[j-1],edge[j]]
      sheet(s,[a[0],ground,a[1]],[a[0],y,a[1]],[b[0],y,b[1]],[b[0],ground,b[1]],tint.riser)
    }
    // The flight stops against the terrace, where its end stays visible.
    const under=i<curve.radii.length-1?-(i+1)*curve.rise:ground
    s.turn(0,0,Math.PI/2).face(half,curve.v+r,under,y,-curve.end,tint.riser)
  }
}
function landing(s:Section){
  const {edge}=stair,wall=s.turn(0,0,-Math.PI/2)
  s.lid(pierFace-.6,edge,ramp.top,curve.start,0,tint.concrete,CONCRETE)
  const end=rampY(ramp.end)
  s.g.quad(s.at(ramp.inner,end,ramp.end),s.at(ramp.inner,0,ramp.top),s.at(edge,0,ramp.top),s.at(edge,end,ramp.end),tint.concrete,CONCRETE)
  wall.face(-curve.start,-ramp.top,ground,0,edge,tint.riser)
  // A low curb and retaining face carry the rail beside the falling walk.
  const y=(v:number)=>rampY(v)+.08
  for(const [a,b] of [[ramp.end,ramp.top],[ramp.top,stair.north-cheek]]){
    const p=(v:number,h:number,u:number):XYZ=>[-v,h,u]
    sheet(wall,p(a,ground,edge+.01),p(a,y(a),edge+.01),p(b,y(b),edge+.01),p(b,ground,edge+.01),tint.concrete)
    sheet(wall,p(a,y(a),edge+.01),p(a,y(a),edge-.15),p(b,y(b),edge-.15),p(b,y(b),edge+.01),tint.concrete)
    const back=s.turn(0,0,Math.PI/2)
    sheet(back,[b,y(b)-.09,-edge+.15],[b,y(b),-edge+.15],[a,y(a),-edge+.15],[a,y(a)-.09,-edge+.15],tint.concrete)
  }
  s.turn(0,0,Math.PI).face(-edge,-ramp.inner,ground,end,-ramp.end,tint.concrete)
  s.turn(0,0,Math.PI).face(-edge-.01,-edge+.15,ground,y(ramp.end),-ramp.end,tint.concrete)
  s.face(edge-.15,edge+.01,-.1,y(ramp.top),stair.north-cheek,tint.concrete)
  // North of the corner pier the far side of the walk is exposed as well.
  const side=s.turn(0,0,Math.PI/2),near=-5
  sheet(side,[near,ground,-ramp.inner],[near,rampY(near),-ramp.inner],[ramp.end,end,-ramp.inner],[ramp.end,ground,-ramp.inner],tint.concrete)
}
// Galvanised pipe with one top rail beside the walk and separate sloping
// grips beside each flight.
function rails(s:Section){
  const u=stair.edge-.07,r=.021
  const posts=[-1.8,-2.95,-4.1,-5.25,-6.4,-7.55,-8.7],top=(v:number)=>rampY(v)+.95
  for(const v of posts)tube(s,[u,rampY(v),v],[u,top(v),v],r,tint.rail)
  tube(s,[u,top(-1.8),-1.8],[u,top(ramp.top),ramp.top],r,tint.rail)
  tube(s,[u,top(ramp.top),ramp.top],[u,top(-8.95),-8.95],r,tint.rail)
  const low=stair.edge+(stair.count-1)*stair.tread,drop=-stair.count*stair.rise
  for(const [v,end,base] of [[stair.north+.09,low,drop],[stair.south-.09,low,drop],[curve.start+.09,curve.u+curve.radii[2],-3*curve.rise]]){
    const a=stair.edge-.12,b=end+.03
    tube(s,[a,0,v],[a,.98,v],r,tint.rail)
    tube(s,[b,base,v],[b,base+.94,v],r,tint.rail)
    tube(s,[a-.28,.9,v],[a+.05,.9,v],r*.9,tint.rail)
    tube(s,[a+.05,.9,v],[b,base+.86,v],r*.9,tint.rail)
    tube(s,[b,base+.86,v],[b+.29,base+.86,v],r*.9,tint.rail)
    tube(s,[a-.28,.9,v],[a-.28,.74,v],r*.9,tint.rail)
    tube(s,[b+.29,base+.86,v],[b+.29,base+.7,v],r*.9,tint.rail)
  }
}
function deck(s:Section){
  const {edge,bay,bayStart,bayEnd,west,wellEnd,wellSide,thickness}=terrace,t=thickness
  const slab=(a:number,b:number,v:number,w:number)=>{
    const mid=(a+b)/2,h=(q:number)=>terraceY(mid,q),across=[s.turn(0,0,Math.PI/2),s.turn(0,0,-Math.PI/2)]
    s.g.quad(s.at(a,h(v),v),s.at(a,h(w),w),s.at(b,h(w),w),s.at(b,h(v),v),tint.paving,CONCRETE)
    s.g.quad(s.at(b,-t,v),s.at(b,-t,w),s.at(a,-t,w),s.at(a,-t,v),tint.trim)
    s.face(a,b,-t,h(w),w,tint.trim)
    s.turn(0,0,Math.PI).face(-b,-a,-t,h(v),-v,tint.trim)
    sheet(across[0],[w,-t,-a],[w,h(w),-a],[v,h(v),-a],[v,-t,-a],tint.trim)
    sheet(across[1],[-v,-t,b],[-v,h(v),b],[-w,h(w),b],[-w,-t,b],tint.trim)
  }
  const turn=7.3
  slab(bayEnd,curve.end,half-.05,edge)
  slab(wellEnd,bayEnd,half-.05,turn)
  slab(wellEnd,bayEnd,turn,edge)
  slab(bayStart,bayEnd,edge,bay)
  slab(west,wellEnd,wellSide,turn)
  slab(west,wellEnd,turn,edge)
  // The inner wall appears below the projecting edge in the lower returns.
  s.block(wellEnd,curve.end,foot,-t,7.2,7.4,tint.base)
  s.block(wellEnd,wellEnd+.18,foot,-t,half-.05,7.2,tint.base)
  s.block(curve.end-.16,curve.end,foot,-t,half-.05,7.2,tint.base)
  for(const u of [west+.22,(west+wellEnd)/2,wellEnd-.1])s.block(u-.16,u+.16,foot,-t,7.24,7.56,tint.base)
  // One enclosed volume stands at the end of the open lower passage.
  s.block(-10.35,wellEnd,lowerFloor-.35,-1.17,5.2,wellSide-.02,'#cbb3a2')
  s.block(bayStart,bayEnd,0,.26,bay-.19,bay,tint.stucco)
  for(const u of fins){
    const end=u<bayEnd?bay-.19:edge
    s.block(u-.15,u+.15,0,finTop-.07,finStart,end,tint.stucco)
    s.block(u-.19,u+.19,finTop-.07,finTop,finStart-.04,end+(u<bayEnd?0:.04),tint.coping)
  }
}

export function studioFourPlatforms(s:Section,detail:boolean){
  landing(s)
  straightSteps(s)
  curvedSteps(s,detail)
  deck(s)
  if(detail)rails(s)
}
