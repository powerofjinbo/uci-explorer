import type {Section} from './construction'
import {ALUMINUM,BOND,MEMBRANE,STANDING_SEAM,type XYZ} from './mesh'
import {signs} from './plazaPlan'
import {outlineAt,type XY} from './surveySites'
import {arch,body,cap,coping,copingDepth,lintel,soffit,crownBand,eastChain,fin,finTop,flank,flat,front,lip,offset,
  party,partyChain,rear,rearEdge,rise,roofPlan,sideCap,spring,westChain,wide,type Vault} from './socialLecturePlan'
import {buff,cope,crownSoldiers,joint,ochre,soldiers,trim} from './socialLectureBrick'

const metalRoof='#ab4f49',ribLight='#bd645a',ribDark='#87403c'
const membrane='#5b453d',eaveTint='#d8cdbc',patina='#4b4440',castDrain='#b9b6ad'
export const seam=.39

// The pans are 390 mm wide in both aerials. Stretch the shared finish to
// that module and stand a narrow lock over each of its joints.
function pans(s:Section,v:Vault,start:number,end:number,n:number,detail:boolean){
  const {at,g}=s
  const half=Math.asin(v.edge/v.radius),k=.465/seam
  for(let i=0;i<n;i++){
    const a=(2*i/n-1)*half,b=a+2*half/n
    const x=v.radius*Math.sin(a),u=v.radius*Math.sin(b)
    const y=arch(x,v),h=arch(u,v)
    g.quad(at(x,y,start),at(x,y,end),at(u,h,end),at(u,h,start),metalRoof,STANDING_SEAM)
    g.mapUV(start*k,v.radius*a,end*k,v.radius*a,end*k,v.radius*b,start*k,v.radius*b)
    if(!detail)continue
    for(let j=Math.ceil((start+.03)/seam);j*seam<end-.03;j++){
      const z=j*seam
      const p=at(x,y+.032,z),q=at(u,h+.032,z)
      g.quad(at(x,y-.004,z-.012),p,q,at(u,h-.004,z-.012),ribDark,ALUMINUM)
      g.quad(p,at(x,y-.004,z+.012),at(u,h-.004,z+.012),q,ribLight,ALUMINUM)
      if(!i)g.tri(at(x,y-.004,z-.012),at(x,y-.004,z+.012),p,ribDark,ALUMINUM)
      if(i===n-1)g.tri(at(u,h-.004,z+.012),at(u,h-.004,z-.012),q,ribDark,ALUMINUM)
    }
  }
}

// An end wall with a curved crest. The section faces out, and `behind`
// gives the roof level that meets the back of the wall.
function endWall(s:Section,a:number,b:number,n:number,low:number,crest:(x:number)=>number,behind:(x:number)=>number){
  const {at,g}=s
  let along=0
  for(let i=0;i<n;i++){
    const x=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n
    const y=crest(x),h=crest(u),yy=y-coping,hh=h-coping
    const o=lip,k=-copingDepth
    g.quad(at(u,low,0),at(u,hh-crownBand,0),at(x,yy-crownBand,0),at(x,low,0),buff,BOND,1,1,.88)
    crownSoldiers(s,x,u,yy-crownBand,hh-crownBand,crownBand,0,along)
    along+=Math.hypot(u-x,h-y)
    g.quad(at(x,y,k),at(x,y,o),at(u,h,o),at(u,h,k),trim,ALUMINUM)
    g.quad(at(u,hh,o),at(u,h,o),at(x,y,o),at(x,yy,o),trim,ALUMINUM)
    g.quad(at(x,yy,o),at(x,yy,0),at(u,hh,0),at(u,hh,o),ochre)
    g.quad(at(x,behind(x)-.03,k),at(x,y,k),at(u,h,k),at(u,behind(u)-.03,k),trim,ALUMINUM)
  }
  for(const [x,d] of [[a,-1],[b,1]] as const){
    const y=crest(x),q:[number,number][]=[[-copingDepth,y-coping],[-copingDepth,y],[lip,y],[lip,y-coping]]
    const p=q.map(([v,h])=>at(x,h,v)) as XYZ[]
    if(d<0)p.reverse()
    g.quad(p[0],p[1],p[2],p[3],trim,ALUMINUM)
  }
}

function walls(s:Section,detail:boolean){
  const n=detail?26:10
  endWall(s,-body,body,n,lintel,x=>arch(x,front)+rise.front,x=>arch(x,front))
  // The step between the barrels and the rear gable run out level over
  // the flat strips at either flank.
  const outline=(d:number)=>(x:number)=>Math.max(cap,arch(Math.min(Math.abs(x),flank),wide)+d)
  const surface=(x:number)=>Math.abs(x)<wide.edge?arch(x,wide):flat
  endWall(s.turn(0,spring),-flank,11.39,detail?40:16,flat-.03,outline(rise.step),surface)
  endWall(s.turn(0,rear,Math.PI),-flank,flank,detail?40:16,flat-.03,outline(rise.rear),surface)

  // Straight returns of the narrow barrel above the two wings.
  for(const d of signs){
    const t=s.turn(d*body,0,-d*Math.PI/2)
    const a=d>0?0:spring,b=d>0?-spring:0,bottom=sideCap-coping-crownBand
    const [near,far]=d>0?[a,1.067]:[-1.067,b]
    t.face(near,far,soffit,flat,0,buff,BOND)
    t.face(a,b,flat,bottom,0,buff,BOND)
    soldiers(t,a,b,bottom,sideCap-coping,0)
    t.box((a+b)/2,sideCap-coping/2,(lip-copingDepth)/2,b-a,coping,copingDepth+lip,trim,ALUMINUM)
    // At its rear end this wall stands a little above the stepped coping.
    const [p,q]=d>0?[-body,-front.edge]:[front.edge,body]
    s.turn(0,spring,Math.PI).face(p,q,arch(body,wide),sideCap-coping,0,buff,BOND)
  }
}

function parapets(s:Section){
  for(const chain of [westChain,eastChain]){
    const o=offset(chain,lip),n=offset(chain,-copingDepth)
    const inside=offset(chain,-copingDepth+.02)
    for(let i=0;i+1<chain.length;i++){
      cope(s,o[i],o[i+1],n[i],n[i+1],cap-coping,cap)
      const [x,z]=inside[i],[a,b]=inside[i+1]
      const at=s.at
      s.g.quad(at(x,flat-.02,z),at(x,cap-coping,z),at(a,cap-coping,b),at(a,flat-.02,b),membrane,MEMBRANE)
    }
  }
}

// The membrane turns up against Plaza A. Its curb closes the space below
// the head of the neighbouring gallery, 35 cm above this roof.
function curb(s:Section){
  const o=partyChain,n=offset(o,-party.depth),end=o.length-1
  const wall=(a:XY,b:XY)=>{
    const p=([x,z]:XY,y:number):XYZ=>s.at(x,y,z)
    s.g.quad(p(a,flat-.02),p(a,party.top),p(b,party.top),p(b,flat-.02),membrane,MEMBRANE)
  }
  for(let i=0;i<end;i++){
    const p=([x,z]:XY):XYZ=>s.at(x,party.top,z)
    s.g.quad(p(n[i]),p(o[i]),p(o[i+1]),p(n[i+1]),membrane,MEMBRANE)
    wall(n[i],n[i+1])
  }
  wall(o[0],n[0])
  wall(n[end],o[end])
}

function fins(s:Section,detail:boolean){
  const {at,g}=s,n=detail?9:4,start=rear-.02
  for(const d of signs){
    const x=d*fin.inner,u=d*fin.outer,mid=(x+u)/2,half=(fin.outer-fin.inner)/2+.025
    for(let i=0;i<n;i++){
      const z=start+(fin.end-start)*i/n,q=start+(fin.end-start)*(i+1)/n
      const y=finTop(z),h=i===n-1?cap-.004:finTop(q)
      for(const e of signs){
        const w=mid+e*(half-.025),c=mid+e*half
        const side=[at(w,flat-.02,z),at(w,y-coping,z),at(w,h-coping,q),at(w,flat-.02,q)] as XYZ[]
        const edge=[at(c,y-coping,z),at(c,y,z),at(c,h,q),at(c,h-coping,q)] as XYZ[]
        if(e>0){side.reverse();edge.reverse()}
        g.quad(side[0],side[1],side[2],side[3],buff,BOND,1,1,.88)
        g.quad(edge[0],edge[1],edge[2],edge[3],trim,ALUMINUM)
      }
      g.quad(at(mid-half,h,q),at(mid-half,y,z),at(mid+half,y,z),at(mid+half,h,q),trim,ALUMINUM)
    }
    // The last stretch is level with the parapet that it joins.
    const inner=rearEdge+copingDepth,z=(fin.end+inner)/2,l=fin.end-inner
    s.box(mid,(flat+cap-coping)/2,z,2*half-.05,cap-coping-flat,l,buff,BOND)
    s.box(mid,cap-coping/2-.004,z,2*half,coping,l,trim,ALUMINUM)
  }
}

function eaves(s:Section){
  for(const d of signs){
    const strip=(a:number,b:number,y:number,h:number,v:number,end:number)=>{
      const p=d>0?[a,b]:[b,a],q=d>0?[y,h]:[h,y],at=s.at
      s.g.quad(at(d*p[0],q[0],v),at(d*p[0],q[0],end),at(d*p[1],q[1],end),at(d*p[1],q[1],v),eaveTint,ALUMINUM)
    }
    strip(front.edge-.03,body-copingDepth+.01,13.063,13.075,spring,-copingDepth)
    strip(wide.edge-.03,flank-copingDepth+.02,10.686,10.632,rear+copingDepth,spring-copingDepth)
  }
}

// Paired cast drains and low clamps. All of these positions appear in
// the aerials. Only their diameter and height have been estimated.
export const drains=[[-.44,-28.79],[.31,-28.79],[-8.57,-10.28],[-8.03,-10.79],[-8.93,-4.33],[-9.48,-3.83],
  [-8.82,-27.28],[-8.22,-26.72],[11.69,-8.33],[8.78,-6.24],[8.88,-6.94]] as const
export const clamps={x:2.2,start:-33*seam,pitch:2*seam,count:15}

function fittings(s:Section){
  for(const [x,z] of drains){
    s.post(x,flat-.01,z,.165,.034,patina,12,.158)
    s.post(x,flat+.02,z,.121,.093,castDrain,12,.069)
  }
  for(const d of signs)for(let i=0;i<clamps.count;i++){
    const x=d*clamps.x
    s.box(x,arch(x,wide)+.047,clamps.start-i*clamps.pitch,.29,.086,.19,patina,ALUMINUM)
  }
  s.pipe([11.24,flat+.05,-7.12],[11.31,flat+.05,-10.87],.024,eaveTint,6)
  for(const [x,z] of [[11.24,-7.12],[11.31,-10.87]])s.box(x,flat+.033,z,.06,.086,.06,eaveTint,ALUMINUM)
  const h=arch(body,front)+rise.front-coping
  for(const x of [-5.588,-3.556,-2.54,-.508,.508,2.54,3.556,5.588])
    joint(s,x,soffit,arch(x,front)+rise.front-coping,0)
  for(const d of signs)joint(s.turn(d*body,0,-d*Math.PI/2),d*.2032,soffit,h,0)
}

export function lectureRoof(s:Section,detail:boolean){
  s.g.cap(outlineAt(s.grid,roofPlan),[],flat,membrane,MEMBRANE)
  pans(s,front,spring,-copingDepth,detail?18:8,detail)
  pans(s,wide,rear+copingDepth,spring-copingDepth,detail?32:12,detail)
  walls(s,detail)
  parapets(s)
  curb(s)
  fins(s,detail)
  eaves(s)
  if(detail)fittings(s)
}
