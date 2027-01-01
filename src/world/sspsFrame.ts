import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {ALUMINUM,CONCRETE,FORMED,LIGHT,SANDED} from './mesh'
import {centre,lightWell} from './sspsJoint'
import {
  back,columns,e,east,endPiers,floorY,front,gateLeft,gateRight,gateZ,left,level,lift,mouth,north,onSlope,piers,posts,
  rampEnd,rampStart,recess,right,slope,w,west,wings,type Wing,
} from './sspsPlan'
import type {XY} from './surveySites'

export const cast='#d5c9b8',coping='#e3ddcf',beam='#c0b2a0',guard='#bc9a81',concrete='#c4bdb1'
export const rail='#77797a',navy='#224569',white='#ebece6'
const soffit='#c5bdaf',t=.208

function wingFloor(s:Section,q:Wing,i:number){
  const p=s.at,g=s.g
  const plate=(a:number,b:number,c:number,d:number,ramp=false)=>{
    const y=(u:number,v:number)=>ramp?slope(q,i,u):floorY(q,i,u,v)
    const A=y(a,c),B=y(a,d),C=y(b,d),D=y(b,c)
    g.quad(p(a,A,c),p(a,B,d),p(b,C,d),p(b,D,c),concrete,CONCRETE)
    if(i||ramp)g.quad(p(a,A-t,c),p(b,D-t,c),p(b,C-t,d),p(a,B-t,d),soffit,CONCRETE)
  }
  // Only the two highest floors and the approach to the pedestrian bridge
  // have cross falls. Coalesce flat spans on the lower decks.
  const us=i>=5?q.breaks:q===w?[west,-64.15,...(i===2?[lift[0],lift[1]]:[]),q.seam]:[q.seam,66.72,east]
  for(let j=1;j<us.length;j++){
    const a=us[j-1],b=us[j]
    plate(a,b,a===west||b===east?-20.69:north,back)
    plate(a,b,front,a===west?24.82:b===east?23.07:q.south)
  }
  if(q===w){
    plate(west,-64.15,back,front)
    plate(-64.15,-53,back,front)
    plate(-53,rampStart,back,front)
    if(i<6)plate(rampStart,q.seam,back,front,true)
  }else{
    plate(rampEnd,66.72,back,front)
    plate(66.72,east,back,front)
    if(i<6)plate(q.seam,rampEnd,back,front,true)
  }
}

// Beam webs and the soffit only. At each ramp the middle beam follows
// the sloping deck independently of the adjacent parking aisles.
function framing(s:Section,q:Wing,j:number){
  const p=s.at,g=s.g
  for(let i=1;i<=6;i++)for(const u of posts[j]){
    const span=(a:number,b:number,y:number,h:number)=>{
      const l=u-.18,r=u+.18,d=y-.501,f=h-.501
      g.quad(p(l,d,a),p(l,f,b),p(l,f+.326,b),p(l,d+.326,a),cast)
      g.quad(p(r,d+.326,a),p(r,f+.326,b),p(r,f,b),p(r,d,a),cast)
      g.quad(p(l,d,a),p(r,d,a),p(r,f,b),p(l,f,b),beam)
    }
    const y=(v:number)=>floorY(q,i,u,v)
    span(north+.33,back,y(north),y(back))
    span(front,q.south-.33,y(front),y(q.south))
    if(!onSlope(u,0))span(back,front,y(back),y(front))
    else if(i<6)span(back,front,slope(q,i,u),slope(q,i,u))
    for(const v of [-15.91,20.3]){
      const h=y(v)-.521
      g.quad(p(u-.071,h,v-.618),p(u+.071,h,v-.618),p(u+.071,h,v+.618),p(u-.071,h,v+.618),'#ede9d7',LIGHT)
    }
  }
}

function lanes(s:Section,q:Wing){
  const p=s.at,g=s.g
  for(let i=0;i<7;i++){
    for(let j=0;j<=21;j++){
      const u=q===w?-61.62+j*2.515:12.78+j*2.515
      const mark=(v:number,d:number,ramp=false)=>{
        const h=(a:number,b:number)=>(ramp?slope(q,i,a):floorY(q,i,a,b))+.013
        const a=u-.051,b=u+.051
        g.quad(p(a,h(a,v),v),p(a,h(a,d),d),p(b,h(b,d),d),p(b,h(b,v),v),'#e3e0d2')
      }
      mark(north+.44,north+5.24)
      if(q===e||u<lift[0]-.17)mark(q.south-5.23,q.south-.44)
      if(onSlope(u,0)&&i<6)mark(back+.45,back+5.244,true)
    }
  }
}

// A stepped cast spandrel runs continuously behind the wide piers. Break
// it at the kiosk and both third-floor approaches, retaining the exposed
// edge of the slab over each opening.
function sill(n:Section,a:number,b:number,d:number,y:number,near:boolean){
  if(b-a<.02)return
  const x=(a+b)*.5,l=b-a
  n.box(x,y+.408,d-.187,l,1.266,.282,guard,FORMED)
  if(near){
    n.box(x,y+1.063,d-.182,l,.063,.337,coping,SANDED)
    n.face(a,b,y-.211,y+.037,d-.039,cast,FORMED)
  }
}
function jambs(n:Section,a:number,b:number,d:number,near:boolean){
  n.block(a,b,.19,22.47,d-.509,d,cast,FORMED)
  if(!near)return
  n.box((a+b)*.5,22.5,d-.234,b-a+.05,.086,.576,coping)
  if(b-a<2.84)return
  const count=Math.round((b-a)/2.72)
  for(let j=1;j<count;j++){
    const x=a+(b-a)*j/count
    n.face(x-.016,x+.016,1.58,22.44,d+.004,'#9c8d7b')
  }
  for(const y of level.slice(1))n.face(a,b,y-.02,y+.018,d+.004,'#9c8d7b')
}
function outer(s:Section,q:Wing,j:number,near:boolean){
  const backWall=s.turn(0,0,Math.PI),end=s.turn(0,0,j?-Math.PI/2:Math.PI/2)
  const f=j?-1:1,d=j?east:-west
  const [l,r]=j?[q.seam,66.72]:[-64.15,q.seam]
  for(const [a,b] of piers[j]){
    jambs(backWall,-b,-a,-north,near)
    if(!j)jambs(s,a,b,q.south,near)
  }
  const edge=j?23.07:24.82
  for(const [a,b] of endPiers)jambs(end,j?-b:a,j?-a:b,d,near)
  // The north-west and north-east corners step inward by one short bay.
  const [a,b]=j?[66.72,east]:[west,-64.15]
  jambs(backWall,-b,-a,20.69,near)
  jambs(end,j?20.69:north,j?-north:-20.69,j?a:-b,near)
  if(!j)jambs(end,23.02,24.82,d,near)
  else{
    // MPAA is built against the east wing. No open bays face its rooms.
    s.block(q.seam,east,.38,22.35,q.south-.224,q.south,cast,FORMED)
    end.block(-23.07,20.69,.06,level[1]-.12,d-1.23,d-.065,cast,FORMED)
  }
  for(const [i,y] of level.entries()){
    sill(backWall,-r,-l,-north,y,near)
    if(!j){
      sill(s,l,lift[0]+.038,q.south,y,near)
      if(i!==2)sill(s,lift[1]-.038,r,q.south,y,near)
    }
    if(i||j)sill(end,j?-edge:-20.69,j?20.69:edge,d,y,near)
    else sill(end,16.18,edge,d,y,near)
  }
  const uv=(v:number)=>q.point(q.seam,v)
  const z=uv(north)[1],x=q.side(recess)
  const length=Math.hypot(uv(north)[0]-x,z-recess)
  const corner=end.turn(f*north,-f*q.seam)
  for(const y of level)sill(corner,j?-length:0,j?0:length,0,y,near)
}

function jointFrame(s:Section,near:boolean){
  const p=s.at
  for(const [i,field] of centre.entries()){
    for(const {a,b,c} of field.faces){
      s.g.tri(p(...a),p(...b),p(...c),concrete,CONCRETE)
      if(i)s.g.tri(p(a[0],a[1]-t,a[2]),p(c[0],c[1]-t,c[2]),p(b[0],b[1]-t,b[2]),soffit,CONCRETE)
    }
  }
  const run=(a:XY,b:XY,y:number)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1]
    sill(s.turn(a[0],a[1],Math.atan2(dz,dx)),0,Math.hypot(dx,dz),0,y,near)
  }
  for(const [i,y] of level.entries()){
    run([e.side(recess),recess],[w.side(recess),recess],y)
    run(w.point(w.seam,w.south),[left,mouth],i===2?7.43:y)
    if(i===1){
      run([right,mouth],[gateLeft,gateZ(gateLeft)],y)
      run([gateRight,gateZ(gateRight)],e.point(e.seam,e.south),y)
    }else run([right,mouth],e.point(e.seam,e.south),y)
    if(i===2)continue
    if(i<2)run([left,mouth],[right,mouth],y)
    else{
      run([left,24.96],[right,24.96],y)
      run([left,mouth],[left,24.96],y)
      run([right,24.96],[right,mouth],y)
    }
  }
  // The pedestrian ramp is one storey above the Stanford entrance.
  // Close the buried floor below the exit on the same skew as its wall.
  const [x,z]=e.point(e.seam,e.south)
  const edge=s.turn(right,mouth,Math.atan2(z-mouth,x-right))
  edge.block(0,Math.hypot(x-right,z-mouth),.57,level[1]-.201,-.4,-.068,cast,FORMED)
  for(const u of [left-.32,right+.32])s.block(u-.332,u+.332,.37,22.454,mouth-.591,mouth+.043,cast,FORMED)
  for(const [a,b] of [[[left,back],[right,back]],[[right,back],[right,lightWell]],
    [[right,lightWell],[left,lightWell]],[[left,lightWell],[left,back]]] as [XY,XY][])run(a,b,21.051)
}

function elevator(s:Section,text?:Inscriptions){
  const [a,b,c,d]=lift
  s.block(a,b,.6,25.94,c-.17,d,cast,FORMED)
  s.lid(a+.16,b-.16,c+.14,d-.17,25.949,'#6e544f')
  s.curb(a,b,c,d,25.936,26.13,cast,coping,.146)
  if(!text)return
  const n=s.turn(0,0,Math.PI),back=-c+.194
  for(const [i,y] of level.entries()){
    for(const x of [14.514,17.217]){
      n.face(x-.825,x+.825,y,y+2.388,back,rail,ALUMINUM)
      n.face(x-.712,x+.712,y,y+2.22,back+.008,'#837e76',ALUMINUM)
      n.face(x-.013,x+.013,y,y+2.22,back+.018,'#423f3b')
      n.face(x-.14,x+.14,y+2.275,y+2.357,back+.016,white,LIGHT)
    }
    n.face(18.39,19.18,y+.945,y+2.13,back,navy)
    text.put(n.at(18.785,y+1.574,back+.009),n.grid.angle,String(i+1),.465,.59,white)
  }
}

export function sspsFrame(s:Section,text?:Inscriptions){
  const near=!!text
  jointFrame(s,near)
  for(const [j,q] of wings.entries()){
    const n=s.turn(0,0,q.turn)
    for(let i=0;i<7;i++)wingFloor(n,q,i)
    outer(n,q,j,near)
    for(const [wing,u,v] of columns)if(wing===q)n.block(u-.31,u+.31,.42,21.27,v-.31,v+.31,cast,FORMED)
    const a=j?q.seam:rampStart,b=j?rampEnd:q.seam
    for(const v of [back,front])n.block(a,b,.6,21.879,v-.139,v+.139,cast,FORMED)
    const high=j?q.seam:rampStart,low=j?rampEnd:q.seam
    n.block(high-.142,high+.142,20.506,22.244,back,front,cast,FORMED)
    n.block(low-.142,low+.142,.6,2.244,back,front,cast,FORMED)
    if(!j)elevator(n,text)
    if(near){
      framing(n,q,j)
      lanes(n,q)
    }
  }
}
