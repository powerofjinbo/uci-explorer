import type {Section} from './construction'
import {AGED_BRONZE,EXPOSED,LIGHT,SANDED,type XYZ} from './mesh'
import {linkAngle,linkDepth,linkEnd,linkHalf,linkPosts,onLink} from './pslhPlan'
import {bone,bronze,bronzeEdge,cast,sand,shadow} from './pslhCast'

export const screenTop=22.22,soffit=17.712,windowBase=19.273,windowTop=20.72
export const lightBays=linkPosts.slice(1,-2).map((s,i)=>(s+linkPosts[i+2])/2)
const half=.776,front=linkDepth

function pictureLight(t:Section,detail:boolean){
  t.box(0,18.427,.028,.411,.415,.061,bronze,AGED_BRONZE)
  t.box(0,18.457,.365,.052,.054,.629,bronze,AGED_BRONZE)
  t.box(0,18.919,.681,.051,.937,.056,bronze,AGED_BRONZE)
  t.box(0,19.383,.643,1.221,.173,.176,bronze,AGED_BRONZE)
  if(!detail)return
  t.box(0,19.475,.645,1.086,.017,.127,'#fff0db',LIGHT)
  t.box(0,19.46,.728,1.226,.013,.016,bronzeEdge)
  t.box(0,19.336,.733,.183,.07,.015,shadow)
  for(const k of [-1,1]){
    t.box(k*.588,19.391,.645,.031,.195,.206,bronzeEdge)
    t.post(.136*k,18.426,.063,.011,.015,'#c09a71',6)
  }
}

// Distances increase from the lecture hall to the classroom building.
// The five upper openings are through-holes. The two end openings
// carry all the way down to the plaza.
export function linkScreen(s:Section,detail:boolean){
  const at=(k:number,d:number,y:number):XYZ=>{
    const [x,z]=onLink(k,d)
    return s.at(x,y,z)
  }
  const steps=(a:number,b:number)=>{
    const q=[a]
    for(let j=0;j<=(detail?44:20);j++){
      const k=linkEnd*j/(detail?44:20)
      if(k>a+.001&&k<b-.001)q.push(k)
    }
    return [...q,b]
  }
  const skin=(a:number,b:number,d:number,y:number,D:number,Y:number,c:string,finish=SANDED)=>{
    const width=Math.hypot(D-d,Y-y),r=(Y-y)/width,h=(d-D)/width
    const normal=(k:number):XYZ=>{
      const q=s.grid.angle-linkAngle(k)
      return [r*Math.cos(q),h,r*Math.sin(q)]
    }
    const ks=steps(a,b)
    for(let i=1;i<ks.length;i++){
      const p=ks[i-1],q=ks[i],u=normal(p),v=normal(q)
      s.g.smoothPanel([at(p,d,y),at(p,D,Y),at(q,D,Y),at(q,d,y)],[u,u,v,v],c,finish,p,0,q-p,width)
    }
  }
  const close=(k:number,y:number,Y:number,dir:number,c:string)=>{
    const a=front*dir
    s.g.quad(at(k,a,y),at(k,a,Y),at(k,-a,Y),at(k,-a,y),c,SANDED,.72,Y-y)
  }
  const block=(a:number,b:number,y:number,Y:number,c:string,finish=SANDED)=>{
    skin(a,b,front,y,front,Y,c,finish)
    skin(a,b,-front,Y,-front,y,c,finish)
  }
  const lid=(a:number,b:number,y:number,c:string,up=true)=>{
    const d=up?front:-front
    skin(a,b,d,y,-d,y,c)
  }

  const start=linkPosts[0]-linkHalf,end=linkPosts[7]+linkHalf
  const left=linkPosts[1]-linkHalf,right=linkPosts[6]+linkHalf
  const groove=(k:number,y:number,Y:number)=>{
    if(!detail)return
    const d=front+.002
    skin(k-.008,k+.008,d,y,d,Y,'#ac967a',0)
  }
  // Keep the exposed ends of the piers continuous into the newel above.
  for(const [i,x] of linkPosts.entries()){
    const a=x-linkHalf,b=x+linkHalf,last=i===0||i===7
    const z=last?windowTop:soffit
    block(a,b,13.58,14.95,sand,EXPOSED)
    block(a,b,14.95,z,cast)
    close(a,13.58,z,-1,cast)
    close(b,13.58,z,1,cast)
    if(!last)groove(x,soffit,screenTop)
  }
  close(left,soffit,windowTop,-1,cast)
  close(right,soffit,windowTop,1,cast)
  block(start,end,windowTop,screenTop,cast)
  lid(start,end,screenTop,bone)
  close(start,windowTop,screenTop,-1,cast)
  close(end,windowTop,screenTop,1,cast)
  lid(linkPosts[0]+linkHalf,left,windowTop,cast,false)
  lid(right,linkPosts[7]-linkHalf,windowTop,cast,false)
  for(const [i,k] of lightBays.entries()){
    const a=k-half,b=k+half,p=linkPosts[i+1],q=linkPosts[i+2]
    const l=i===0?left:p,r=i===4?right:q
    block(l,r,soffit,windowBase,cast)
    lid(p+linkHalf,q-linkHalf,soffit,cast,false)
    block(l,a,windowBase,windowTop,cast)
    block(b,r,windowBase,windowTop,cast)
    close(a,windowBase,windowTop,1,bone)
    close(b,windowBase,windowTop,-1,bone)
    lid(a,b,windowBase,bone)
    lid(a,b,windowTop,bone,false)
    pictureLight(s.turn(...onLink(k,front),-Math.PI/2-linkAngle(k)),detail)
    if(detail){
      for(const x of [a-.056,b+.056])groove(x,windowBase-.047,windowTop+.052)
    }
  }
  if(!detail)return
  for(const [a,b,y] of [[left,right,18.756],[start,end,21.364]]){
    skin(a,b,front+.003,y-.007,front+.003,y+.007,'#ac987e',0)
  }
}
