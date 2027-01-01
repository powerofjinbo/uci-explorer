import type {Section} from './construction'
import {CONCRETE,FORMED,LIGHT,type Tint} from './mesh'
import {
  approachY,back,bays,deckV,east,end,flatY,front,innerEast,innerWest,levels,maxFloor,
  north,onMain,onSlope,posts,seam,slope,south,start,upperWest,west,westPortal,
} from './scpsPlan'

export const cast='#e4e0d6',white='#eeece6',inside='#c1bdb1',sand='#d2a577',peach='#deb688'
export const bronze='#b29a7f',rail='#c7cdcd',navy='#204371',steel='#695b54'
type Height=(u:number,v:number)=>number

// Deck edges sit in perimeter beams or in the two sides of the ramp wall.
// Keep their tops and soffits independent where the northern lane slopes.
export function plate(s:Section,a:number,b:number,c:number,d:number,h:Height,t=.204,color:Tint=inside){
  const p=s.at,A=h(a,c),B=h(a,d),C=h(b,d),D=h(b,c)
  s.g.quad(p(a,A,c),p(a,B,d),p(b,C,d),p(b,D,c),color,CONCRETE)
  if(t)s.g.quad(p(a,A-t,c),p(b,D-t,c),p(b,C-t,d),p(a,B-t,d),'#c9c6be',CONCRETE)
}
function slabs(s:Section){
  for(let i=0;i<5;i++){
    const xs=[west,innerWest,upperWest,...(i?[]:[-37.68,-34.77]),start,end,innerEast,east]
    const vs=i===4?deckV:[north,...(i?[]:[north+4.2]),back,seam,front,...(i?[]:[south-4.2]),south]
    for(let j=1;j<xs.length;j++)for(let k=1;k<vs.length;k++){
      const a=xs[j-1],b=xs[j],c=vs[k-1],d=vs[k],u=(a+b)/2,v=(c+d)/2
      if(!onMain(u,v)||i>maxFloor(u,v))continue
      if(onSlope(u,v)){
        if(i===4)continue
        plate(s,a,b,c,d,(x,z)=>slope(i,x,z),.222)
      }else{
        const ramp=!i&&westPortal(u,v)
        plate(s,a,b,c,d,(x,z)=>ramp?approachY(z):flatY(i,x,z),i?.205:0)
      }
    }
  }
  s.block(start,end,-8.92,4.987,seam-.139,seam+.139,cast,FORMED)
  // Keep the last high landing and the first low landing clear of the
  // drop at their closed end. The intervening decks flow into each ramp.
  s.block(start-.122,start+.134,-8.94,-7.578,north+.23,seam-.119,cast,FORMED)
  s.block(end-.144,end+.127,3.448,4.973,north+.23,seam-.119,cast,FORMED)
  s.block(upperWest,upperWest+.253,3.436,5.067,north,south,cast,FORMED)
  s.block(innerWest,innerWest+.264,.414,1.845,back,front,cast,FORMED)
  for(const v of [back,front-.264])
    s.block(innerWest,upperWest,.41,1.845,v,v+.264,cast,FORMED)
  for(const [u,v] of posts){
    const i=maxFloor(u,v)
    const h=flatY(i,u,v)
    const t=i===4?5.064:i===3?1.842:-1.26
    const top=v===seam||v===8.67?h-.062:t
    s.block(u-.332,u+.332,-8.838,top,v-.332,v+.332,white,FORMED)
  }
  // The entry beam spans three openings without either of the usual
  // columns interrupting the booth or the two inbound vehicle lanes.
  for(const u of [15.54,21.15])
    s.block(u-.332,u+.332,-2.128,5.064,south-.692,south-.028,white,FORMED)
}

function retaining(s:Section){
  const edge=(a:number,b:number,c:number,d:number,h=-5.789)=>s.block(a,b,-9.08,h,c,d,cast,FORMED)
  edge(west,west+1.32,back,front,-7.715)
  edge(east-1.32,east,back,front)
  for(const [a,b] of [[west,innerWest+1.32],[innerEast-1.32,east]]){
    edge(a,b,back,back+1.32,b>0?-5.823:-7.77)
    edge(a,b,front-1.32,front,b>0?-5.823:-7.77)
  }
  for(const x of [innerWest,innerEast-1.32]){
    edge(x,x+1.32,north,back,x>0?-6.27:-7.74)
    edge(x,x+1.32,front,south,x>0?-5.81:-7.74)
  }
  for(const [a,b,h] of [[innerWest,-37.68,-7.70],[-34.77,-19,-7.59],[-19,innerEast,-5.791]]){
    edge(a,b,south-1.32,south,h)
    edge(a,b,north,north+1.32,-7.73)
  }
  for(const v of [north,south-4.2])for(const u of [-37.76,-34.77])
    s.block(u,u+.08,-8.855,-8.02,v,v+4.2,cast)
}

// The deep ribs and strip luminaires are visible through the open sides.
// Their undersides follow the two distinct grades on either side of a pier.
function ceiling(s:Section){
  const p=s.at,g=s.g
  for(let i=1;i<=4;i++)for(const [j,u] of bays.entries()){
    if(!j||j===bays.length-1)continue
    const x=u-.177,z=u+.177
    for(const [a,b] of [[north+.21,seam],[seam,8.67],[8.67,south-.21]]){
      if(i>maxFloor(u,(a+b)/2))continue
      const ramp=onSlope(u,(a+b)/2)
      if(ramp&&i===4)continue
      const h=(v:number)=>ramp?slope(i,u,v):flatY(i,u,v)
      const ya=h(a)-.556,yb=h(b)-.556
      g.quad(p(x,ya,a),p(x,yb,b),p(x,yb+.464,b),p(x,ya+.464,a),cast)
      g.quad(p(z,ya+.464,a),p(z,yb+.464,b),p(z,yb,b),p(z,ya,a),cast)
      g.quad(p(x,ya,a),p(z,ya,a),p(z,yb,b),p(x,yb,b),'#b7b5ae')
      if(j%2===1){
        const y=(ya+yb)/2-.038,v=(a+b)/2
        g.quad(p(x+.042,y,v-.826),p(z-.042,y,v-.826),p(z-.042,y,v+.826),p(x+.042,y,v+.826),'#eee9d6',LIGHT)
      }
    }
  }
}

function striping(s:Section){
  const p=s.at,c='#e8e4d6'
  for(let i=0;i<=4;i++){
    for(const [a,b] of [[north+1.41,-23.01],[-15.86,seam-.56],[seam+.56,-4.42],[2.83,8.12],[9.19,14.46],[21.97,south-1.57]]){
      const ramp=b<seam
      if(ramp&&i===4)continue
      for(let j=ramp?5:2;j<(ramp?14:16);j++){
        if(i===0&&(j===2||j===3)&&(a===north+1.41||a===21.97))continue
        if(i===1&&a===21.97&&j>=10)continue
        if(i>=2&&a===21.97&&j>=14)continue
        for(const u of [bays[j],(bays[j]+bays[j+1])/2]){
          if(ramp&&(u<start||u>end))continue
          const h=(v:number)=>(ramp?slope(i,u,v):flatY(i,u,v))+.017
          s.g.quad(p(u-.042,h(a),a),p(u-.042,h(b),b),p(u+.042,h(b),b),p(u+.042,h(a),a),c)
        }
      }
    }
    for(let j=1;j<18;j++){
      const v=back+.08+2.62*j
      if(i<3)s.lid(west+1.41,innerWest+.421,v-.047,v+.047,(i===2?-2.201:levels[i]+.018),c)
      if(i!==1||v> -12.04)s.lid(innerEast-.44,east-1.45,v-.047,v+.047,flatY(i,east,v)+.018,c)
    }
  }
}
export function scpsFrame(s:Section,near:boolean){
  slabs(s)
  retaining(s)
  if(near){
    ceiling(s)
    striping(s)
  }
}
